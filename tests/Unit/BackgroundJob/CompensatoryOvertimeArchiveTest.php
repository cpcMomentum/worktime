<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\BackgroundJob;

use DateTime;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Db\OvertimePayoutMapper;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\HolidayService;
use OCA\WorkTime\Service\OvertimeCalculationService;
use OCA\WorkTime\Service\TimeEntryService;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\WorkScheduleService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use PHPUnit\Framework\TestCase;

/**
 * Regression test for #186: a Freizeitausgleich (compensatory) day must REDUCE the
 * overtime balance, not net to zero. The archived monthly PDF takes its figures from
 * OvertimeCalculationService::getMonthlyStats, so the behaviour is asserted there.
 */
class CompensatoryOvertimeArchiveTest extends TestCase {

	private function makeService(WorkScheduleService $schedule): OvertimeCalculationService {
		return new OvertimeCalculationService(
			$schedule,
			$this->createMock(YearlyCarryoverService::class),
			$this->createMock(OvertimePayoutMapper::class),
			$this->createMock(EmployeeService::class),
			$this->createMock(TimeEntryService::class),
			$this->createMock(AbsenceService::class),
			$this->createMock(HolidayService::class),
			$this->createConfiguredMock(UserTimeZone::class, ['getTimeZone' => new \DateTimeZone('Europe/Berlin')]),
			$this->createMock(\OCA\WorkTime\License\FeatureMonths::class),
			$this->createMock(\OCA\WorkTime\Service\TimeSurchargeService::class),
		);
	}

	/**
	 * @param object[] $entries
	 * @param object[] $absences
	 */
	private function overtimeFor(WorkScheduleService $schedule, array $entries, array $absences): int {
		$stats = $this->makeService($schedule)->getMonthlyStats($this->employee(), 2026, 4, $entries, $absences, []);
		return $stats['overtimeMinutes'];
	}

	private function schedule(int $targetMinutes, int $dailyMinutes, int $workingDays): WorkScheduleService {
		$schedule = $this->createMock(WorkScheduleService::class);
		$schedule->method('countWorkingDays')->willReturn((float)$workingDays);
		$schedule->method('calculateTargetMinutes')->willReturn($targetMinutes);
		$schedule->method('getDailyMinutesForDate')->willReturn($dailyMinutes);
		return $schedule;
	}

	private function employee(): Employee {
		return new class extends Employee {
			public function getId(): int {
				return 1;
			}
		};
	}

	private function timeEntry(int $workMinutes): TimeEntry {
		$entry = new TimeEntry();
		$entry->setWorkMinutes($workMinutes);
		return $entry;
	}

	private function compensatoryDay(string $date): Absence {
		$absence = new Absence();
		$absence->setType(Absence::TYPE_COMPENSATORY);
		$absence->setStatus(Absence::STATUS_APPROVED);
		$absence->setStartDate(new DateTime($date));
		$absence->setEndDate(new DateTime($date));
		return $absence;
	}

	public function testCompensatoryDayReducesArchivedOvertimeByOneDailyTarget(): void {
		$schedule = $this->schedule(targetMinutes: 4800, dailyMinutes: 480, workingDays: 10);

		$overtime = $this->overtimeFor(
			$schedule,
			[$this->timeEntry(4320)],
			[$this->compensatoryDay('2026-04-15')],
		);

		// Worked 4320 against a 4800 target that stays intact for FZA: 4320 - 4800 = -480.
		$this->assertSame(-480, $overtime);
	}

	public function testHolidayCountOnlyIncludesScheduledHolidays(): void {
		$schedule = $this->schedule(targetMinutes: 4800, dailyMinutes: 480, workingDays: 10);
		$schedule->method('countHolidayDays')->willReturn(2.0);

		// Three holiday records (Easter), of which Easter Sunday does not lower the target.
		$holidays = [new Holiday(), new Holiday(), new Holiday()];
		$stats = $this->makeService($schedule)->getMonthlyStats($this->employee(), 2026, 4, [], [], $holidays);

		$this->assertSame(2.0, $stats['holidayCount']);
	}
}
