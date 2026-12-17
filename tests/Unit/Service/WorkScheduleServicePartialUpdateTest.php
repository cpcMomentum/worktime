<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use OCA\WorkTime\Db\WorkSchedule;
use OCA\WorkTime\Db\WorkScheduleMapper;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\ValidationException;
use OCA\WorkTime\Service\WorkScheduleService;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class WorkScheduleServicePartialUpdateTest extends TestCase {

	private WorkScheduleService $service;
	private WorkScheduleMapper $mapper;
	private WorkSchedule $schedule;

	protected function setUp(): void {
		$this->mapper = $this->createMock(WorkScheduleMapper::class);
		$employeeMapper = $this->createMock(EmployeeMapper::class);
		$timeEntryMapper = $this->createMock(TimeEntryMapper::class);
		$companySettings = $this->createMock(CompanySettingsService::class);
		$auditLog = $this->createMock(AuditLogService::class);
		$logger = $this->createMock(LoggerInterface::class);
		$l = $this->createMock(IL10N::class);
		$timeZone = $this->createMock(UserTimeZone::class);

		$l->method('t')->willReturnArgument(0);
		$companySettings->method('getMaxDailyHours')->willReturn(12.0);
		$timeZone->method('getTimeZone')->willReturn(new \DateTimeZone('Europe/Berlin'));

		$this->schedule = new WorkSchedule();
		$this->schedule->setId(5);
		$this->schedule->setEmployeeId(7);
		$this->schedule->setValidFrom(new \DateTime('2026-01-01'));
		$this->schedule->setMonHours('6.00');
		$this->schedule->setTueHours('6.00');
		$this->schedule->setWedHours('6.00');
		$this->schedule->setThuHours('6.00');
		$this->schedule->setFriHours('4.00');
		$this->schedule->setSatHours('0.00');
		$this->schedule->setSunHours('0.00');
		$this->schedule->setVacationDays(27);

		$this->mapper->method('find')->willReturn($this->schedule);
		$this->mapper->method('update')->willReturnArgument(0);
		// The active-schedule sync runs after the update and swallows its own errors.
		$this->mapper->method('findByEmployeeId')->willReturn([$this->schedule]);

		$this->service = new WorkScheduleService(
			$this->mapper,
			$employeeMapper,
			$timeEntryMapper,
			$companySettings,
			$auditLog,
			$logger,
			$l,
			$timeZone,
		);
	}

	public function testUpdateWithoutAFullDayHoursArrayKeepsTheOtherDays(): void {
		$this->service->update(5, 7, ['tue' => 4.5], 27, '');

		$this->assertSame('6.00', $this->schedule->getMonHours());
		$this->assertSame('4.50', $this->schedule->getTueHours());
		$this->assertSame('4.00', $this->schedule->getFriHours());
	}

	public function testUpdateWithoutVacationDaysKeepsTheStoredValue(): void {
		$this->service->update(5, 7, ['tue' => 4.5], null, '');

		$this->assertSame(27, $this->schedule->getVacationDays());
	}

	public function testUpdateWithVacationDaysStillChangesIt(): void {
		$this->service->update(5, 7, [], 31, '');

		$this->assertSame(31, $this->schedule->getVacationDays());
	}

	/** @return array<string, array{mixed}> */
	public static function unusableHours(): array {
		return [
			'null' => [null],
			'text' => ['abc'],
			'empty string' => [''],
			'list' => [[1, 2]],
			'boolean' => [true],
		];
	}

	/** @dataProvider unusableHours */
	public function testUnusableHoursAreRejectedAndChangeNothing(mixed $value): void {
		$this->mapper->expects($this->never())->method('update');

		try {
			$this->service->update(5, 7, ['mon' => $value, 'tue' => 4.5], null, '');
			$this->fail('expected a validation error');
		} catch (ValidationException $e) {
			$this->assertSame(['mon'], array_keys($e->getErrors()));
		}

		$this->assertSame('6.00', $this->schedule->getMonHours());
		$this->assertSame('6.00', $this->schedule->getTueHours());
	}

	public function testNumericStringsAndZeroAreAccepted(): void {
		$this->service->update(5, 7, ['mon' => '7.5', 'fri' => 0], null, '');

		$this->assertSame('7.50', $this->schedule->getMonHours());
		$this->assertSame('0.00', $this->schedule->getFriHours());
	}

	/** @return array<string, array{array<mixed>}> */
	public static function requestsWithoutAKnownField(): array {
		return [
			'empty' => [[]],
			'list' => [[8, 8, 8, 8, 8, 0, 0]],
			'unknown keys' => [['monday' => 8]],
		];
	}

	/** @dataProvider requestsWithoutAKnownField */
	public function testARequestWithoutAnyKnownFieldIsRejected(array $dayHours): void {
		$this->mapper->expects($this->never())->method('update');
		$this->expectException(ValidationException::class);

		$this->service->update(5, 7, $dayHours, null, '');
	}

	/** @return array<string, array{mixed}> */
	public static function unusableVacationDays(): array {
		return [
			'text' => ['abc'],
			'empty string' => [''],
			'list' => [[1]],
			'boolean' => [true],
			'fraction' => [30.5],
			'negative' => [-1],
			'too many' => [366],
			'huge' => ['1e999'],
		];
	}

	/** @dataProvider unusableVacationDays */
	public function testUnusableVacationDaysAreRejectedAndChangeNothing(mixed $value): void {
		$this->mapper->expects($this->never())->method('update');

		try {
			$this->service->update(5, 7, ['mon' => 8], $value, '');
			$this->fail('expected a validation error');
		} catch (ValidationException $e) {
			$this->assertSame(['vacationDays'], array_keys($e->getErrors()));
		}

		$this->assertSame(27, $this->schedule->getVacationDays());
		$this->assertSame('6.00', $this->schedule->getMonHours());
	}

	public function testWholeNumbersFromJsonAreAcceptedAsVacationDays(): void {
		$this->service->update(5, 7, [], '24', '');
		$this->assertSame(24, $this->schedule->getVacationDays());

		$this->service->update(5, 7, [], 25.0, '');
		$this->assertSame(25, $this->schedule->getVacationDays());

		$this->service->update(5, 7, [], 0, '');
		$this->assertSame(0, $this->schedule->getVacationDays());
	}

	/** @return array<string, array{mixed}> */
	public static function hoursOutOfRange(): array {
		return ['negative' => [-1], 'above the maximum' => [13], 'huge' => ['1e999']];
	}

	/** @dataProvider hoursOutOfRange */
	public function testHoursOutOfRangeAreRejected(mixed $value): void {
		$this->mapper->expects($this->never())->method('update');
		$this->expectException(ValidationException::class);

		$this->service->update(5, 7, ['mon' => $value], null, '');
	}

	public function testANewProfileRejectsHoursThatAreNoNumber(): void {
		$this->mapper->expects($this->never())->method('insert');

		try {
			$this->service->create(7, '2026-12-01', ['mon' => 'abc'], 30, '');
			$this->fail('expected a validation error');
		} catch (ValidationException $e) {
			$this->assertSame(['mon'], array_keys($e->getErrors()));
		}
	}
}
