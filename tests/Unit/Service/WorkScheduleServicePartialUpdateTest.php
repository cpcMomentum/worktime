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
use OCA\WorkTime\Service\WorkScheduleService;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

/**
 * #962: a partial update must not silently reset the fields it does not send.
 */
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
		$this->service->update(5, 7, ['tue' => 4.5], null, '');

		$this->assertSame('6.00', $this->schedule->getMonHours());
		$this->assertSame('4.50', $this->schedule->getTueHours());
		$this->assertSame('4.00', $this->schedule->getFriHours());
	}

	public function testUpdateWithoutVacationDaysKeepsTheStoredValue(): void {
		$this->service->update(5, 7, [], null, '');

		$this->assertSame(27, $this->schedule->getVacationDays());
	}

	public function testUpdateWithVacationDaysStillChangesIt(): void {
		$this->service->update(5, 7, [], 31, '');

		$this->assertSame(31, $this->schedule->getVacationDays());
	}
}
