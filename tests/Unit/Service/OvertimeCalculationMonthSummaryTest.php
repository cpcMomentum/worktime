<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\Employee;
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

class OvertimeCalculationMonthSummaryTest extends TestCase {

	private const DAY = '2026-04-15';

	private EmployeeService $employeeService;
	private TimeEntryService $timeEntryService;
	private AbsenceService $absenceService;
	private HolidayService $holidayService;
	private Employee $employee;
	private ?DateTime $entryDate = null;
	private ?DateTime $exitDate = null;

	public function entryDate(): ?DateTime {
		return $this->entryDate;
	}

	public function exitDate(): ?DateTime {
		return $this->exitDate;
	}

	private function makeService(): OvertimeCalculationService {
		$schedule = $this->createMock(WorkScheduleService::class);
		$schedule->method('countWorkingDays')->willReturn(1.0);
		$schedule->method('calculateTargetMinutes')->willReturn(525);
		$schedule->method('getDailyMinutesForDate')->willReturn(525);

		$test = $this;
		$this->employee = new class($test) extends Employee {
			public function __construct(private OvertimeCalculationMonthSummaryTest $test) {
			}
			public function getId(): int {
				return 1;
			}
			public function getEntryDate(): ?DateTime {
				return $this->test->entryDate();
			}
			public function getExitDate(): ?DateTime {
				return $this->test->exitDate();
			}
		};
		$this->employee->setFederalState('BY');

		$this->employeeService = $this->createMock(EmployeeService::class);
		$this->employeeService->method('find')->willReturn($this->employee);
		$this->timeEntryService = $this->createMock(TimeEntryService::class);
		$this->absenceService = $this->createMock(AbsenceService::class);
		$this->holidayService = $this->createMock(HolidayService::class);
		$this->holidayService->method('findByMonth')->willReturn([]);

		return new OvertimeCalculationService(
			$schedule,
			$this->createMock(YearlyCarryoverService::class),
			$this->createMock(OvertimePayoutMapper::class),
			$this->employeeService,
			$this->timeEntryService,
			$this->absenceService,
			$this->holidayService,
			$this->createConfiguredMock(UserTimeZone::class, ['getTimeZone' => new \DateTimeZone('Europe/Berlin')]),
			$this->createMock(\OCA\WorkTime\License\FeatureMonths::class),
			$this->createMock(\OCA\WorkTime\Service\TimeSurchargeService::class),
		);
	}

	private function entry(int $minutes, bool $emergency = false, int $approved = 0): TimeEntry {
		$entry = new TimeEntry();
		$entry->setDate(new DateTime(self::DAY));
		$entry->setWorkMinutes($minutes);
		if ($emergency) {
			$entry->setIsEmergency(1);
			$entry->setEmergencyApproved($approved);
		}
		return $entry;
	}

	private function vacation(): Absence {
		$absence = new Absence();
		$absence->setStatus(Absence::STATUS_APPROVED);
		$absence->setType(Absence::TYPE_VACATION);
		$absence->setStartDate(new DateTime(self::DAY));
		$absence->setEndDate(new DateTime(self::DAY));
		$absence->setScopeValue(1.0);
		return $absence;
	}

	public function testSummaryMatchesMonthlyStats(): void {
		$service = $this->makeService();
		$entries = [$this->entry(300), $this->entry(120)];
		$this->timeEntryService->method('findByEmployeeAndMonth')->willReturn($entries);
		$this->absenceService->method('findByEmployeeAndMonth')->willReturn([]);

		$stats = $service->getMonthlyStats($this->employee, 2026, 4, $entries, [], []);
		$summary = $service->getMonthWorkSummary(1, 2026, 4);

		$this->assertSame($stats['workedMinutes'], $summary['totalWorkMinutes']);
		$this->assertSame(420, $summary['totalWorkMinutes']);
		$this->assertSame(7.0, $summary['totalWorkHours']);
		$this->assertSame($stats['entryCount'], $summary['entryCount']);
		$this->assertSame(2, $summary['entryCount']);
	}

	public function testUnapprovedEmergencyWorkIsNotCounted(): void {
		$service = $this->makeService();
		$entries = [$this->entry(300), $this->entry(120, true, 0)];
		$this->timeEntryService->method('findByEmployeeAndMonth')->willReturn($entries);
		$this->absenceService->method('findByEmployeeAndMonth')->willReturn([$this->vacation()]);

		$summary = $service->getMonthWorkSummary(1, 2026, 4);

		$this->assertSame(300, $summary['totalWorkMinutes']);
		$this->assertSame(5.0, $summary['totalWorkHours']);
		$this->assertSame(1, $summary['entryCount']);
	}

	public function testApprovedEmergencyWorkIsCounted(): void {
		$service = $this->makeService();
		$entries = [$this->entry(300), $this->entry(120, true, 1)];
		$this->timeEntryService->method('findByEmployeeAndMonth')->willReturn($entries);
		$this->absenceService->method('findByEmployeeAndMonth')->willReturn([$this->vacation()]);

		$summary = $service->getMonthWorkSummary(1, 2026, 4);

		$this->assertSame(420, $summary['totalWorkMinutes']);
		$this->assertSame(2, $summary['entryCount']);
	}

	public function testFutureMonthYieldsZeros(): void {
		$service = $this->makeService();
		$this->timeEntryService->method('findByEmployeeAndMonth')->willReturn([$this->entry(300)]);
		$this->absenceService->method('findByEmployeeAndMonth')->willReturn([]);

		$this->assertSame(
			['totalWorkMinutes' => 0, 'totalWorkHours' => 0.0, 'entryCount' => 0],
			$service->getMonthWorkSummary(1, 2099, 1)
		);
	}

	public function testMonthBeforeEmploymentYieldsZeros(): void {
		$service = $this->makeService();
		$this->entryDate = new DateTime('2026-06-01');
		$this->timeEntryService->method('findByEmployeeAndMonth')->willReturn([$this->entry(300)]);
		$this->absenceService->method('findByEmployeeAndMonth')->willReturn([]);

		$this->assertSame(
			['totalWorkMinutes' => 0, 'totalWorkHours' => 0.0, 'entryCount' => 0],
			$service->getMonthWorkSummary(1, 2026, 4)
		);
	}

	public function testMonthAfterEmploymentYieldsZeros(): void {
		$service = $this->makeService();
		$this->exitDate = new DateTime('2026-02-28');
		$this->timeEntryService->method('findByEmployeeAndMonth')->willReturn([$this->entry(300)]);
		$this->absenceService->method('findByEmployeeAndMonth')->willReturn([]);

		$this->assertSame(
			['totalWorkMinutes' => 0, 'totalWorkHours' => 0.0, 'entryCount' => 0],
			$service->getMonthWorkSummary(1, 2026, 4)
		);
	}

	public function testEmptyMonthYieldsZeros(): void {
		$service = $this->makeService();
		$this->timeEntryService->method('findByEmployeeAndMonth')->willReturn([]);
		$this->absenceService->method('findByEmployeeAndMonth')->willReturn([]);

		$this->assertSame(
			['totalWorkMinutes' => 0, 'totalWorkHours' => 0.0, 'entryCount' => 0],
			$service->getMonthWorkSummary(1, 2026, 4)
		);
	}
}
