<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\YearlyCarryover;
use OCA\WorkTime\Db\YearlyCarryoverMapper;
use OCA\WorkTime\Migration\Version000036Date20261123000000;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\DB\Exception as DbException;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;

/**
 * #889: parallel auto-saves must not create a second active carryover.
 */
class YearlyCarryoverServiceTest extends TestCase {

	private YearlyCarryoverMapper $mapper;
	private AuditLogService $audit;
	private EmployeeMapper $employees;
	private YearlyCarryoverService $service;

	protected function setUp(): void {
		$this->mapper = $this->createMock(YearlyCarryoverMapper::class);
		$this->audit = $this->createMock(AuditLogService::class);
		$this->employees = $this->createMock(EmployeeMapper::class);
		$l = $this->createMock(IL10N::class);
		$l->method('t')->willReturnArgument(0);
		$this->service = new YearlyCarryoverService($this->mapper, $this->audit, $l, $this->employees);
	}

	private function row(int $id, ?DateTime $updatedAt = null, bool $locked = false): YearlyCarryover {
		$c = new YearlyCarryover();
		$c->setId($id);
		$c->setEmployeeId(4);
		$c->setYear(2026);
		$c->setUpdatedAt($updatedAt ?? new DateTime('2026-11-01 10:00:00'));
		if ($locked) {
			$c->setLockedAt(new DateTime('2026-11-02 10:00:00'));
		}
		return $c;
	}

	/** @return array<string, array{0: string, 1: string, 2: ?int}> */
	public static function bookedYearProvider(): array {
		return [
			'inside the booked source year' => ['2025-12-28', '2025-12-28', 2026],
			'over the turn of the year' => ['2025-12-29', '2026-01-05', 2026],
			'first day of the new year' => ['2026-01-01', '2026-01-02', null],
			'the year before the source year' => ['2024-12-30', '2024-12-31', null],
		];
	}

	/** @dataProvider bookedYearProvider */
	public function testFindsTheBookedCarryoverARangeWouldChange(string $start, string $end, ?int $expected): void {
		$this->mapper->method('findActiveByEmployeeAndYear')->willReturnCallback(
			fn (int $employeeId, int $year): YearlyCarryover => $employeeId === 4 && $year === 2026
				? $this->row(1, null, true)
				: throw new DoesNotExistException('')
		);

		$this->assertSame($expected, $this->service->bookedCarryoverYear(4, new DateTime($start), new DateTime($end)));
	}

	public function testFindsACarryoverBookedForTheLastYearOfTheRange(): void {
		$this->mapper->method('findActiveByEmployeeAndYear')->willReturnCallback(
			fn (int $employeeId, int $year): YearlyCarryover => $year === 2027
				? $this->row(1, null, true)
				: throw new DoesNotExistException('')
		);

		$this->assertSame(2027, $this->service->bookedCarryoverYear(4, new DateTime('2025-12-29'), new DateTime('2026-01-05')));
	}

	public function testAnOpenCarryoverIsNotBooked(): void {
		$this->mapper->method('findActiveByEmployeeAndYear')->willReturn($this->row(1));

		$this->assertNull($this->service->bookedCarryoverYear(4, new DateTime('2025-12-28'), new DateTime('2025-12-28')));
	}

	public function testUpsertInsertsWhenNoActiveRowExists(): void {
		$this->mapper->method('findActiveByEmployeeAndYear')->willThrowException(new DoesNotExistException(''));
		$this->mapper->expects($this->once())->method('insert')
			->willReturnCallback(function (YearlyCarryover $c): YearlyCarryover {
				$c->setId(1);
				return $c;
			});
		$this->mapper->expects($this->never())->method('update');
		$this->audit->expects($this->once())->method('logCreate');

		$result = $this->service->upsert(4, 2026, 120, 2.5, null, 'admin');

		$this->assertSame(120, $result->getOvertimeMinutes());
		$this->assertSame('2.5', $result->getVacationDays());
	}

	public function testUpsertUpdatesWinnerRowOnUniqueRace(): void {
		// Both requests saw no active row; the parallel one inserted first, the
		// unique index rejects ours. We must update that row, not answer 500.
		$winner = $this->row(7);
		$winner->setOvertimeMinutes(60);
		$this->mapper->method('findActiveByEmployeeAndYear')
			->willReturnOnConsecutiveCalls($this->throwException(new DoesNotExistException('')), $winner);
		$unique = $this->createMock(DbException::class);
		$unique->method('getReason')->willReturn(DbException::REASON_UNIQUE_CONSTRAINT_VIOLATION);
		$this->mapper->method('insert')->willThrowException($unique);
		$this->mapper->expects($this->once())->method('update')
			->willReturnCallback(fn (YearlyCarryover $c): YearlyCarryover => $c);
		$this->audit->expects($this->once())->method('logUpdate');
		$this->audit->expects($this->never())->method('logCreate');

		$result = $this->service->upsert(4, 2026, 180, 3.0, 'zuletzt', 'admin');

		$this->assertSame(7, $result->getId());
		$this->assertSame(180, $result->getOvertimeMinutes());
		$this->assertSame('3.0', $result->getVacationDays());
		$this->assertSame('zuletzt', $result->getNote());
	}

	public function testUpsertRethrowsOtherDatabaseErrors(): void {
		$this->mapper->method('findActiveByEmployeeAndYear')->willThrowException(new DoesNotExistException(''));
		$other = $this->createMock(DbException::class);
		$other->method('getReason')->willReturn(DbException::REASON_CONNECTION_LOST);
		$this->mapper->method('insert')->willThrowException($other);
		$this->mapper->expects($this->never())->method('update');

		$this->expectException(DbException::class);
		$this->service->upsert(4, 2026, 180, 3.0, null, 'admin');
	}

	public function testCancelAndReplaceFreesTheActiveSlotFirst(): void {
		$existing = $this->row(7, null, true);
		$this->mapper->method('find')->willReturn($existing);
		$order = [];
		$this->mapper->method('update')->willReturnCallback(function (YearlyCarryover $c) use (&$order): YearlyCarryover {
			$order[] = 'update:' . $c->getActiveKey();
			return $c;
		});
		$this->mapper->method('insert')->willReturnCallback(function (YearlyCarryover $c) use (&$order): YearlyCarryover {
			$order[] = 'insert:' . $c->getActiveKey();
			$c->setId(8);
			return $c;
		});

		$result = $this->service->cancelAndReplace(7, 90, 1.0, 'Korrektur', 'admin');

		// Cancelled row gets its own id as key before the replacement takes key 0.
		$this->assertSame(['update:7', 'insert:0'], $order);
		$this->assertSame(7, $result->getReplacesId());
	}

	public function testRepairKeepsLockedRowThenMostRecentThenHighestId(): void {
		$old = $this->row(1, new DateTime('2026-11-01 10:00:00'));
		$recent = $this->row(2, new DateTime('2026-11-01 10:00:05'));
		$sameTimeHigherId = $this->row(3, new DateTime('2026-11-01 10:00:05'));
		$rows = [$old, $recent, $sameTimeHigherId];
		usort($rows, [Version000036Date20261123000000::class, 'compareKeeper']);
		$this->assertSame(3, $rows[0]->getId());

		$locked = $this->row(4, new DateTime('2026-10-01 10:00:00'), true);
		$rows = [$old, $recent, $locked];
		usort($rows, [Version000036Date20261123000000::class, 'compareKeeper']);
		$this->assertSame(4, $rows[0]->getId());
	}

	private function balanceStartsOn(string $date): void {
		$employee = new Employee();
		$employee->setTimeBalanceStartDate(new DateTime($date));
		$this->employees->method('find')->with(4)->willReturn($employee);
	}

	public function testHoursOfTheStartYearCannotBeChangedButVacationCan(): void {
		$this->balanceStartsOn('2026-09-01');
		$row = $this->row(7);
		$row->setOvertimeMinutes(-300);
		$this->mapper->method('findActiveByEmployeeAndYear')->willReturn($row);
		$this->mapper->expects($this->once())->method('update')->willReturnArgument(0);

		$this->assertSame('4.0', $this->service->upsert(4, 2026, -300, 4.0, null, 'admin')->getVacationDays());

		$this->expectException(\RuntimeException::class);
		$this->service->upsert(4, 2026, 0, 4.0, null, 'admin');
	}

	public function testANewCarryoverUpToTheStartYearTakesNoHours(): void {
		$this->balanceStartsOn('2026-09-01');
		$this->mapper->method('findActiveByEmployeeAndYear')->willThrowException(new DoesNotExistException(''));
		$this->mapper->expects($this->never())->method('insert');

		$this->expectException(\RuntimeException::class);
		$this->service->upsert(4, 2025, 60, 0.0, null, 'admin');
	}

	public function testTheYearAfterTheStartStaysEditable(): void {
		$this->balanceStartsOn('2025-09-01');
		$this->mapper->method('findActiveByEmployeeAndYear')->willReturn($this->row(7));
		$this->mapper->method('update')->willReturnArgument(0);

		$this->assertSame(90, $this->service->upsert(4, 2026, 90, 0.0, null, 'admin')->getOvertimeMinutes());
	}

	public function testACorrectionOfTheStartYearKeepsTheHours(): void {
		$this->balanceStartsOn('2026-09-01');
		$this->mapper->method('find')->willReturn($this->row(7, null, true));
		$this->mapper->expects($this->never())->method('insert');

		$this->expectException(\RuntimeException::class);
		$this->service->cancelAndReplace(7, 90, 1.0, 'Korrektur', 'admin');
	}
}
