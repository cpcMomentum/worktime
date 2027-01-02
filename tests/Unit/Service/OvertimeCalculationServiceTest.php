<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Db\OvertimePayout;
use OCA\WorkTime\Db\OvertimePayoutMapper;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\HolidayService;
use OCA\WorkTime\Service\OvertimeCalculationService;
use OCA\WorkTime\Service\TimeEntryService;
use OCA\WorkTime\Service\WorkScheduleService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCA\WorkTime\Service\UserTimeZone;
use PHPUnit\Framework\TestCase;

/**
 * Covers the net overtime balance formula used by the payout guard (#426):
 * net = Σ monthly overtime (up to today) + carryover − already paid out.
 *
 * getMonthlyStats() itself is exercised by CompensatoryOvertimeTest and
 * ProportionalOvertimeTodayTest; here it is stubbed so the balance aggregation
 * (month loop, future-month cutoff, carryover, payout subtraction) is asserted
 * in isolation.
 */
class OvertimeCalculationServiceTest extends TestCase {

    private EmployeeService $employeeService;
    private TimeEntryService $timeEntryService;
    private AbsenceService $absenceService;
    private HolidayService $holidayService;
    private YearlyCarryoverService $carryoverService;
    private OvertimePayoutMapper $payoutMapper;

    /**
     * @param int $perMonthOvertime overtime minutes each month's stats reports
     */
    private function makeService(int $perMonthOvertime, string $today): OvertimeCalculationService {
        $this->employeeService = $this->createMock(EmployeeService::class);
        $this->timeEntryService = $this->createMock(TimeEntryService::class);
        $this->absenceService = $this->createMock(AbsenceService::class);
        $this->holidayService = $this->createMock(HolidayService::class);
        $this->carryoverService = $this->createMock(YearlyCarryoverService::class);
        $this->payoutMapper = $this->createMock(OvertimePayoutMapper::class);

        $employee = new Employee();
        $employee->setId(1);
        $employee->setFederalState('BY');
        $this->employeeService->method('find')->willReturn($employee);
        $this->timeEntryService->method('findByEmployeeAndMonth')->willReturn([]);
        $this->absenceService->method('findByEmployeeAndMonth')->willReturn([]);
        $this->holidayService->method('findByMonth')->willReturn([]);

        return new class(
            $this->createMock(WorkScheduleService::class),
            $this->carryoverService,
            $this->payoutMapper,
            $this->employeeService,
            $this->timeEntryService,
            $this->absenceService,
            $this->holidayService,
            $this->createMock(UserTimeZone::class),
            $this->createMock(\OCA\WorkTime\License\FeatureMonths::class),
            $this->createMock(\OCA\WorkTime\Service\TimeSurchargeService::class),
            $perMonthOvertime,
            $today,
        ) extends OvertimeCalculationService {
            public function __construct(
                WorkScheduleService $ws,
                YearlyCarryoverService $co,
                OvertimePayoutMapper $pm,
                EmployeeService $es,
                TimeEntryService $ts,
                AbsenceService $as,
                HolidayService $hs,
                UserTimeZone $dtz,
                \OCA\WorkTime\License\FeatureMonths $fm,
                \OCA\WorkTime\Service\TimeSurchargeService $sm,
                private int $perMonthOvertime,
                private string $pinnedToday,
            ) {
                parent::__construct($ws, $co, $pm, $es, $ts, $as, $hs, $dtz, $fm, $sm);
            }

            protected function currentDate(): DateTime {
                return new DateTime($this->pinnedToday);
            }

            public function getMonthlyStats(
                Employee $employee,
                int $year,
                int $month,
                array $timeEntries,
                array $absences,
                array $holidays,
                bool $fullMonth = false
            ): array {
                return ['overtimeMinutes' => $this->perMonthOvertime];
            }
        };
    }

    private function employeeWithId(int $id): Employee {
        $employee = new Employee();
        $employee->setId($id);
        return $employee;
    }

    public function testNetBalanceSumsMonthsPlusCarryoverMinusPaidOut(): void {
        // "today" = 2026-03-15 → months Jan/Feb/Mar accrue, April onward is skipped.
        $service = $this->makeService(perMonthOvertime: 100, today: '2026-03-15');
        $this->carryoverService->method('getOvertimeCarryoverMinutes')->willReturn(50);
        $this->payoutMapper->method('sumMinutesByEmployeeAndYear')->willReturn(120);

        // 3 × 100 + 50 − 120 = 230
        $this->assertSame(230, $service->getNetOvertimeMinutes(1, 2026));
    }

    public function testCalculateYearUsesTheGivenEmployeeInsteadOfTheStoredOne(): void {
        $service = $this->makeService(perMonthOvertime: 100, today: '2026-03-15');
        $this->carryoverService->method('getOvertimeCarryoverMinutes')->willReturn(50);
        $changed = $this->employeeWithId(1);
        $changed->setTimeBalanceStartDate(new DateTime('2026-02-01'));
        $changed->setTimeBalanceOpeningMinutes(1000);

        $this->assertSame(1300, $service->calculateYear($changed, 2026)['totalOvertimeMinutes']);
        $this->assertSame(350, $service->getNetOvertimeMinutes(1, 2026));
    }

    public function testListsSingleDeductionsFromTheTimeBalanceStartWithoutTheNote(): void {
        $service = $this->makeService(perMonthOvertime: 0, today: '2026-12-15');
        $rows = [];
        foreach ([['2026-11-30', 90, 'forfeit'], ['2026-09-01', 600, null], ['2026-08-31', 300, null]] as [$day, $minutes, $kind]) {
            $row = new OvertimePayout();
            $row->setPayoutDate(new DateTime($day));
            $row->setMinutes($minutes);
            $row->setKind($kind);
            $row->setNote('Interner Vermerk von HR');
            $rows[] = $row;
        }
        $this->payoutMapper->method('findByEmployeeAndYear')->with(1, 2026)->willReturn($rows);
        $employee = $this->employeeWithId(1);

        $this->assertCount(3, $service->listDeductions($employee, 2026));
        $employee->setTimeBalanceStartDate(new DateTime('2026-09-01'));
        $this->assertSame([
            ['date' => '2026-11-30', 'minutes' => 90, 'kind' => 'forfeit'],
            ['date' => '2026-09-01', 'minutes' => 600, 'kind' => 'payout'],
        ], $service->listDeductions($employee, 2026));
    }

    public function testFutureMonthsAreExcludedFromBalance(): void {
        // "today" = 2026-01-10 → only January accrues.
        $service = $this->makeService(perMonthOvertime: 480, today: '2026-01-10');
        $this->carryoverService->method('getOvertimeCarryoverMinutes')->willReturn(0);
        $this->payoutMapper->method('sumMinutesByEmployeeAndYear')->willReturn(0);

        $this->assertSame(480, $service->getNetOvertimeMinutes(1, 2026));
    }

    public function testExistingPayoutsCanDriveBalanceNegative(): void {
        // Carryover 60, one month of 100 overtime, but 400 already paid out.
        $service = $this->makeService(perMonthOvertime: 100, today: '2026-01-10');
        $this->carryoverService->method('getOvertimeCarryoverMinutes')->willReturn(60);
        $this->payoutMapper->method('sumMinutesByEmployeeAndYear')->willReturn(400);

        // 100 + 60 − 400 = -240
        $this->assertSame(-240, $service->getNetOvertimeMinutes(1, 2026));
    }

    public function testYearBalanceReturnsCarryoverPaidOutAndTotal(): void {
        $service = $this->makeService(perMonthOvertime: 0, today: '2026-03-15');
        $this->carryoverService->method('getOvertimeCarryoverMinutes')->with(7, 2025)->willReturn(50);
        $this->payoutMapper->method('sumMinutesByEmployeeAndYear')->with(7, 2025)->willReturn(120);

        $this->assertSame([
            'monthsOvertimeMinutes' => 300,
            'carryoverMinutes' => 50,
            'carryoverIsOpeningBalance' => false,
            'paidOutMinutes' => 120,
            'forfeitedMinutes' => 0,
            'totalOvertimeMinutes' => 230,
        ], $service->getYearOvertimeBalance($this->employeeWithId(7), 2025, 300));
    }

    public function testYearBalanceSplitsForfeitedFromPaidOutHours(): void {
        $service = $this->makeService(perMonthOvertime: 0, today: '2026-03-15');
        $this->carryoverService->method('getOvertimeCarryoverMinutes')->willReturn(50);
        $this->payoutMapper->method('sumMinutesByEmployeeAndYear')->with(7, 2025)->willReturn(120);
        $this->payoutMapper->method('sumForfeitedMinutesByEmployeeAndYear')->with(7, 2025)->willReturn(30);

        $this->assertSame([
            'monthsOvertimeMinutes' => 300,
            'carryoverMinutes' => 50,
            'carryoverIsOpeningBalance' => false,
            'paidOutMinutes' => 90,
            'forfeitedMinutes' => 30,
            'totalOvertimeMinutes' => 230,
        ], $service->getYearOvertimeBalance($this->employeeWithId(7), 2025, 300));
    }

    public function testNetBalanceEqualsYearBalanceTotal(): void {
        $service = $this->makeService(perMonthOvertime: -45, today: '2026-05-31');
        $this->carryoverService->method('getOvertimeCarryoverMinutes')->willReturn(600);
        $this->payoutMapper->method('sumMinutesByEmployeeAndYear')->willReturn(30);

        $this->assertSame(
            $service->getYearOvertimeBalance($this->employeeWithId(1), 2026, 5 * -45)['totalOvertimeMinutes'],
            $service->getNetOvertimeMinutes(1, 2026),
        );
    }

    // ---------------------------------------------------------------------
    // #443 C: paid-absence credit must honour half-day holidays
    // ---------------------------------------------------------------------

    private function serviceWithDailyMinutes(int $dailyMinutes): OvertimeCalculationService {
        $ws = $this->createMock(WorkScheduleService::class);
        $ws->method('getDailyMinutesForDate')->willReturn($dailyMinutes);
        return new OvertimeCalculationService(
            $ws,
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

    private function holiday(string $date, float $scope): Holiday {
        $h = new Holiday();
        $h->setDate(new DateTime($date));
        $h->setScopeValue($scope);
        return $h;
    }

    private function absenceMinutes(OvertimeCalculationService $s, float $absenceScope, array $holidays): int {
        $m = new \ReflectionMethod($s, 'calculateAbsenceMinutes');
        $m->setAccessible(true);
        // single day 2026-12-24, full-day paid absence over it
        return $m->invoke($s, 1, new DateTime('2026-12-24'), new DateTime('2026-12-24'), $absenceScope, $holidays);
    }

    public function testHalfDayHolidayCreditsRemainingHalfToPaidAbsence(): void {
        // 8h/day, full-day vacation over a half-holiday (scope 0.5): the reduced
        // 240-min target must be balanced by 240 credited absence minutes, not 0.
        $service = $this->serviceWithDailyMinutes(480);
        $this->assertSame(240, $this->absenceMinutes($service, 1.0, [$this->holiday('2026-12-24', 0.5)]));
    }

    public function testFullDayHolidayCreditsZero(): void {
        // Control: a full holiday (scope 1.0) still credits 0 (target is also 0).
        $service = $this->serviceWithDailyMinutes(480);
        $this->assertSame(0, $this->absenceMinutes($service, 1.0, [$this->holiday('2026-12-24', 1.0)]));
    }

    // ---------------------------------------------------------------------
    // #443 G: future-month display must weight absence days by scope
    // ---------------------------------------------------------------------

    private function futureMonthService(string $pinnedToday, ?WorkScheduleService $schedule = null): OvertimeCalculationService {
        $ws = $schedule;
        if ($ws === null) {
            $ws = $this->createMock(WorkScheduleService::class);
            // Single-day ranges → 1 working day; whole-month call is irrelevant here.
            $ws->method('countWorkingDays')->willReturn(1.0);
            $ws->method('calculateTargetMinutes')->willReturn(480);
            // One holiday on a working day, 2026-06-04; the count follows the range it is asked for.
            $ws->method('countHolidayDays')->willReturnCallback(
                static fn (int $id, DateTime $start, DateTime $end) => ($start <= new DateTime('2026-06-04') && $end >= new DateTime('2026-06-04')) ? 1.0 : 0.0
            );
        }

        return new class(
            $ws,
            $this->createMock(YearlyCarryoverService::class),
            $this->createMock(OvertimePayoutMapper::class),
            $this->createMock(EmployeeService::class),
            $this->createMock(TimeEntryService::class),
            $this->createMock(AbsenceService::class),
            $this->createMock(HolidayService::class),
            $this->createMock(UserTimeZone::class),
            $this->createMock(\OCA\WorkTime\License\FeatureMonths::class),
            $this->createMock(\OCA\WorkTime\Service\TimeSurchargeService::class),
            $pinnedToday,
        ) extends OvertimeCalculationService {
            public function __construct(
                WorkScheduleService $ws,
                YearlyCarryoverService $co,
                OvertimePayoutMapper $pm,
                EmployeeService $es,
                TimeEntryService $ts,
                AbsenceService $as,
                HolidayService $hs,
                UserTimeZone $dtz,
                \OCA\WorkTime\License\FeatureMonths $fm,
                \OCA\WorkTime\Service\TimeSurchargeService $sm,
                private string $pinnedToday,
            ) {
                parent::__construct($ws, $co, $pm, $es, $ts, $as, $hs, $dtz, $fm, $sm);
            }

            protected function currentDate(): DateTime {
                return new DateTime($this->pinnedToday);
            }
        };
    }

    public function testFutureMonthHalfDayAbsenceCountsAsHalf(): void {
        // "today" pinned before June 2026 → June is a future month. An approved
        // half-day (scope 0.5) absence must show as 0.5 days, not 1.0 (#443 G).
        $service = $this->futureMonthService('2026-01-01');

        $employee = new Employee();
        $employee->setId(1);

        $absence = new Absence();
        $absence->setStatus(Absence::STATUS_APPROVED);
        $absence->setScopeValue(0.5);
        $absence->setStartDate(new DateTime('2026-06-15'));
        $absence->setEndDate(new DateTime('2026-06-15'));

        $stats = $service->getMonthlyStats($employee, 2026, 6, [], [$absence], []);

        $this->assertTrue($stats['isFutureMonth']);
        $this->assertSame(0.5, $stats['paidAbsenceDays']);
        $this->assertSame(0.5, $stats['absenceDays']);
    }

    // ---------------------------------------------------------------------
    // #497: no target (Soll) accrues during a resting spell
    // ---------------------------------------------------------------------

    public function testRestingSpellRemovesMonthlyTarget(): void {
        // "today" after June → June is a past month. An open resting spell covering
        // June leaves no Soll, so no minus hours pile up (the reported bug).
        $service = $this->futureMonthService('2026-07-15');
        $employee = new Employee();
        $employee->setId(1);
        $employee->setRestingFrom(new DateTime('2026-05-01')); // open spell (no until)

        $stats = $service->getMonthlyStats($employee, 2026, 6, [], [], []);

        $this->assertSame(0, $stats['monthlyTargetMinutes']);
        $this->assertSame(0, $stats['targetMinutes']);
        $this->assertSame(0, $stats['overtimeMinutes']);
    }

    private function tueToFriSchedule(): WorkScheduleService {
        $ws = $this->createMock(WorkScheduleService::class);
        $workingDays = static function (int $id, DateTime $start, DateTime $end): array {
            $days = [];
            for ($d = clone $start; $d <= $end; $d->modify('+1 day')) {
                if ((int)$d->format('N') >= 2 && (int)$d->format('N') <= 5) {
                    $days[$d->format('Y-m-d')] = 1.0;
                }
            }
            return $days;
        };
        $ws->method('getWorkingDayValues')->willReturnCallback($workingDays);
        $ws->method('countWorkingDays')->willReturnCallback(static fn (...$a) => (float)count($workingDays(...$a)));
        $ws->method('calculateTargetMinutes')->willReturnCallback(static fn (...$a) => count($workingDays(...$a)) * 474);
        return $ws;
    }

    private function restingEmployee(?string $from, ?string $until): Employee {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setEntryDate(new DateTime('2026-11-01'));
        $employee->setRestingFrom($from !== null ? new DateTime($from) : null);
        $employee->setRestingUntil($until !== null ? new DateTime($until) : null);
        return $employee;
    }

    public function testRestingDaysOfAnOpenSpellAreLimitedToTheMonth(): void {
        $service = $this->futureMonthService('2026-12-08', $this->tueToFriSchedule());

        $stats = $service->getMonthlyStats($this->restingEmployee('2026-10-27', null), 2026, 11, [], [], []);

        $this->assertSame(16, $stats['restingDays']);
        $this->assertSame('2026-11-03', $stats['restingDates'][0]);
        $this->assertSame('2026-11-27', end($stats['restingDates']));
        $this->assertSame(0, $stats['monthlyTargetMinutes']);
    }

    public function testRestingDaysAreReportedForAFutureMonth(): void {
        $service = $this->futureMonthService('2026-10-15', $this->tueToFriSchedule());

        $stats = $service->getMonthlyStats($this->restingEmployee('2026-11-24', '2026-12-04'), 2026, 11, [], [], []);

        $this->assertTrue($stats['isFutureMonth']);
        $this->assertSame(['2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27'], $stats['restingDates']);
    }

    public function testNoRestingDaysBeforeTheEntryDate(): void {
        $service = $this->futureMonthService('2026-12-08', $this->tueToFriSchedule());

        $stats = $service->getMonthlyStats($this->restingEmployee('2026-10-01', '2026-11-06'), 2026, 10, [], [], []);

        $this->assertSame(0, $stats['restingDays']);
        $this->assertSame([], $stats['restingDates']);
    }

    public function testRestingDaysOfAPastSpellAreReported(): void {
        $service = $this->futureMonthService('2026-12-08', $this->tueToFriSchedule());
        $employee = $this->restingEmployee('2026-11-03', '2026-11-06');

        $stats = $service->getMonthlyStats($employee, 2026, 11, [], [], []);

        $this->assertSame(12.0, $stats['workingDays']);
        $this->assertSame(5688, $stats['monthlyTargetMinutes']);
        $this->assertSame(4, $stats['restingDays']);
        $this->assertSame(['2026-11-03', '2026-11-04', '2026-11-05', '2026-11-06'], $stats['restingDates']);
    }

    public function testNoRestingDaysWithoutSpell(): void {
        $service = $this->futureMonthService('2026-07-15');
        $employee = new Employee();
        $employee->setId(1);

        $stats = $service->getMonthlyStats($employee, 2026, 6, [], [], []);

        $this->assertSame(0, $stats['restingDays']);
        $this->assertSame([], $stats['restingDates']);
    }

    public function testWithoutRestingMonthlyTargetIsCharged(): void {
        // Control: same month without a resting spell keeps the full target (480).
        $service = $this->futureMonthService('2026-07-15');
        $employee = new Employee();
        $employee->setId(1);

        $stats = $service->getMonthlyStats($employee, 2026, 6, [], [], []);

        $this->assertSame(480, $stats['monthlyTargetMinutes']);
    }

    // ---------------------------------------------------------------------
    // #797: the holiday count matches the holidays that lower the target
    // ---------------------------------------------------------------------

    public function testHolidayCountUsesTheScheduleAwareCount(): void {
        $service = $this->futureMonthService('2026-07-15');
        $employee = new Employee();
        $employee->setId(1);

        // Two holiday records, but only one falls on a working day.
        $stats = $service->getMonthlyStats($employee, 2026, 6, [], [], [$this->holiday('2026-06-04', 1.0), $this->holiday('2026-06-07', 1.0)]);

        $this->assertSame(1.0, $stats['holidayCount']);
    }

    public function testHolidayBeforeEntryDateIsNotCounted(): void {
        $service = $this->futureMonthService('2026-07-15');
        $employee = new Employee();
        $employee->setId(1);
        $employee->setEntryDate(new DateTime('2026-06-15'));

        $stats = $service->getMonthlyStats($employee, 2026, 6, [], [], [$this->holiday('2026-06-04', 1.0)]);

        $this->assertSame(0.0, $stats['holidayCount']);
    }

    public function testHolidayDuringRestingSpellIsNotCounted(): void {
        $service = $this->futureMonthService('2026-07-15');
        $employee = new Employee();
        $employee->setId(1);
        $employee->setRestingFrom(new DateTime('2026-05-01'));

        $stats = $service->getMonthlyStats($employee, 2026, 6, [], [], [$this->holiday('2026-06-04', 1.0)]);

        $this->assertSame(0.0, $stats['holidayCount']);
    }

    public function testFutureMonthInRestingSpellShowsNoWorkingDaysOrHolidays(): void {
        $service = $this->futureMonthService('2026-01-01');
        $employee = new Employee();
        $employee->setId(1);
        $employee->setRestingFrom(new DateTime('2026-05-01'));

        $stats = $service->getMonthlyStats($employee, 2026, 6, [], [], [$this->holiday('2026-06-04', 1.0)]);

        $this->assertTrue($stats['isFutureMonth']);
        $this->assertSame(0.0, $stats['workingDays']);
        $this->assertSame(0.0, $stats['workingDaysMonth']);
        $this->assertSame(0.0, $stats['holidayCount']);
        $this->assertSame(0, $stats['dailyMinutes']);
    }

    public function testFutureMonthWithoutRestingKeepsWorkingDaysAndHolidays(): void {
        $service = $this->futureMonthService('2026-01-01');
        $employee = new Employee();
        $employee->setId(1);

        $stats = $service->getMonthlyStats($employee, 2026, 6, [], [], [$this->holiday('2026-06-04', 1.0)]);

        $this->assertSame(1.0, $stats['workingDays']);
        $this->assertSame(1.0, $stats['holidayCount']);
        $this->assertSame(480, $stats['dailyMinutes']);
    }

    public function testRangeHolidayCountUsesTheScheduleAwareCount(): void {
        $service = $this->futureMonthService('2026-07-15');
        $employee = new Employee();
        $employee->setId(1);

        $stats = $service->getRangeStats($employee, new DateTime('2026-06-01'), new DateTime('2026-06-30'), [], [], [$this->holiday('2026-06-04', 1.0), $this->holiday('2026-06-07', 1.0)]);

        $this->assertSame(1.0, $stats['holidayCount']);
    }

    // ---------------------------------------------------------------------
    // Arbeitstag-Karte für die Abwesenheitsanzeige
    // ---------------------------------------------------------------------

    /** The stubbed map echoes the range it was asked for: [start => 1.0, end => 1.0]. */
    private function workingDayValuesService(string $pinnedToday): OvertimeCalculationService {
        $ws = $this->createMock(WorkScheduleService::class);
        $ws->method('getWorkingDayValues')->willReturnCallback(
            static fn (int $id, DateTime $start, DateTime $end) => [$start->format('Y-m-d') => 1.0, $end->format('Y-m-d') => 1.0]
        );

        return new class(
            $ws,
            $this->createMock(YearlyCarryoverService::class),
            $this->createMock(OvertimePayoutMapper::class),
            $this->createMock(EmployeeService::class),
            $this->createMock(TimeEntryService::class),
            $this->createMock(AbsenceService::class),
            $this->createMock(HolidayService::class),
            $this->createMock(UserTimeZone::class),
            $this->createMock(\OCA\WorkTime\License\FeatureMonths::class),
            $this->createMock(\OCA\WorkTime\Service\TimeSurchargeService::class),
            $pinnedToday,
        ) extends OvertimeCalculationService {
            public function __construct(
                WorkScheduleService $ws,
                YearlyCarryoverService $co,
                OvertimePayoutMapper $pm,
                EmployeeService $es,
                TimeEntryService $ts,
                AbsenceService $as,
                HolidayService $hs,
                UserTimeZone $dtz,
                \OCA\WorkTime\License\FeatureMonths $fm,
                \OCA\WorkTime\Service\TimeSurchargeService $sm,
                private string $pinnedToday,
            ) {
                parent::__construct($ws, $co, $pm, $es, $ts, $as, $hs, $dtz, $fm, $sm);
            }

            protected function currentDate(): DateTime {
                return new DateTime($this->pinnedToday);
            }
        };
    }

    private function employeeWithPeriod(?string $entry = null, ?string $exit = null): Employee {
        $employee = new Employee();
        $employee->setId(1);
        if ($entry !== null) {
            $employee->setEntryDate(new DateTime($entry));
        }
        if ($exit !== null) {
            $employee->setExitDate(new DateTime($exit));
        }
        return $employee;
    }

    public function testMonthlyStatsCarryWorkingDayValuesOfTheMonth(): void {
        $stats = $this->workingDayValuesService('2026-07-15')->getMonthlyStats($this->employeeWithPeriod(), 2026, 6, [], [], []);

        $this->assertSame(['2026-06-01', '2026-06-30'], array_keys($stats['workingDayValues']));
    }

    public function testFutureMonthStatsCarryWorkingDayValues(): void {
        $stats = $this->workingDayValuesService('2026-01-01')->getMonthlyStats($this->employeeWithPeriod(), 2026, 6, [], [], []);

        $this->assertTrue($stats['isFutureMonth']);
        $this->assertSame(['2026-06-01', '2026-06-30'], array_keys($stats['workingDayValues']));
    }

    public function testMonthlyWorkingDayValuesAreClippedToEmploymentPeriod(): void {
        $stats = $this->workingDayValuesService('2026-07-15')->getMonthlyStats($this->employeeWithPeriod('2026-06-10', '2026-06-20'), 2026, 6, [], [], []);

        $this->assertSame(['2026-06-10', '2026-06-20'], array_keys($stats['workingDayValues']));
    }

    public function testWorkingDayValuesAreEmptyBeforeEntryAndAfterExit(): void {
        $service = $this->workingDayValuesService('2026-07-15');

        $before = $service->getMonthlyStats($this->employeeWithPeriod('2026-07-10'), 2026, 6, [], [], []);
        $after = $service->getMonthlyStats($this->employeeWithPeriod(null, '2026-05-31'), 2026, 6, [], [], []);

        $this->assertSame([], $before['workingDayValues']);
        $this->assertSame([], $after['workingDayValues']);
    }

    public function testRangeStatsCarryWorkingDayValuesOfTheClippedRange(): void {
        $service = $this->workingDayValuesService('2026-07-15');

        $stats = $service->getRangeStats($this->employeeWithPeriod(), new DateTime('2026-05-20'), new DateTime('2026-06-19'), [], [], []);
        $clipped = $service->getRangeStats($this->employeeWithPeriod('2026-06-01'), new DateTime('2026-05-20'), new DateTime('2026-06-19'), [], [], []);
        $outside = $service->getRangeStats($this->employeeWithPeriod(null, '2026-05-01'), new DateTime('2026-05-20'), new DateTime('2026-06-19'), [], [], []);

        $this->assertSame(['2026-05-20', '2026-06-19'], array_keys($stats['workingDayValues']));
        $this->assertSame(['2026-06-01', '2026-06-19'], array_keys($clipped['workingDayValues']));
        $this->assertSame([], $outside['workingDayValues']);
    }
}
