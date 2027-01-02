<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\AbsenceMapper;
use OCA\WorkTime\Db\ActivePunch;
use OCA\WorkTime\Db\ActivePunchMapper;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\CompanySettingMapper;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Db\HolidayMapper;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\Notification\NotificationService;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\ForbiddenException;
use OCA\WorkTime\Service\HolidayService;
use OCA\WorkTime\Service\ProjectService;
use OCA\WorkTime\Service\TimeEntryService;
use OCA\WorkTime\Service\ValidationException;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\MonthCloseService;
use OCA\WorkTime\Service\WorkScheduleService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCA\WorkTime\Service\UserTimeZone;
use OCP\IDBConnection;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

/**
 * Covers the closed-month locking paths of AbsenceService::delete() (#148/#296).
 *
 * The locking logic itself lives in TimeEntryService; AbsenceService delegates
 * to it. These tests therefore use a REAL TimeEntryService (driven by a mocked
 * TimeEntryMapper) so the lock behaviour is exercised end-to-end, while focusing
 * on the absence-specific branching — in particular the STATUS_APPROVED bypass
 * for sick/child_sick absences in a closed month.
 */
class AbsenceServiceTest extends TestCase {

    private AbsenceService $service;
    private AbsenceMapper $absenceMapper;
    private EmployeeMapper $employeeMapper;
    private HolidayMapper $holidayMapper;
    private TimeEntryMapper $timeEntryMapper;
    private AuditLogService $auditLogService;
    private NotificationService $notificationService;
    private WorkScheduleService $workScheduleService;
    private HolidayService $holidayService;
    private YearlyCarryoverService $carryoverService;
    private CompanySettingsService $companySettingsService;
    private ActivePunchMapper $activePunchMapper;
    private IDBConnection $db;
    /** @var array<int,int> Per-year override for getVacationDaysForYear (#501). */
    private array $scheduleEntitlementByYear = [];
    private LoggerInterface $logger;
    private IL10N $l;
    /** @var array<string,bool> */
    private array $boolSettings = [];
    private bool $monthClosed = false;

    protected function setUp(): void {
        $this->absenceMapper = $this->createMock(AbsenceMapper::class);
        $this->employeeMapper = $this->createMock(EmployeeMapper::class);
        $this->holidayMapper = $this->createMock(HolidayMapper::class);
        $this->timeEntryMapper = $this->createMock(TimeEntryMapper::class);
        $this->auditLogService = $this->createMock(AuditLogService::class);
        $this->notificationService = $this->createMock(NotificationService::class);
        $this->workScheduleService = $this->createMock(WorkScheduleService::class);
        $this->holidayService = $this->createMock(HolidayService::class);
        $this->carryoverService = $this->createMock(YearlyCarryoverService::class);
        $this->logger = $this->createMock(LoggerInterface::class);
        $this->l = $this->createMock(IL10N::class);
        $this->l->method('t')->willReturnCallback(
            fn(string $text, array $parameters = []): string => $parameters === [] ? $text : vsprintf($text, $parameters)
        );

        // Real TimeEntryService so the lock helpers (lockedMonthsInRange,
        // requireReasonForLockedMonths, auditReason, reopenMonth) run for real.
        $settingsMapper = $this->createMock(CompanySettingMapper::class);
        $settingsMapper->method('getValueAsBool')
            ->willReturnCallback(fn(string $key): bool => $this->boolSettings[$key] ?? false);
        $projectService = $this->createMock(ProjectService::class);
        $projectService->method('isProjectAllowedForEmployee')->willReturn(true);
        $timeEntryDateTimeZone = $this->createMock(UserTimeZone::class);
        $timeEntryDateTimeZone->method('getTimeZone')->willReturn(new \DateTimeZone('Europe/Berlin'));
        $monthClose = $this->createMock(MonthCloseService::class);
        $monthClose->method('isClosed')->willReturnCallback(fn (): bool => $this->monthClosed);
        $timeEntryService = new TimeEntryService(
            $this->timeEntryMapper,
            $settingsMapper,
            $this->employeeMapper,
            $this->absenceMapper,
            $this->auditLogService,
            $this->notificationService,
            $projectService,
            $this->logger,
            $this->l,
            $timeEntryDateTimeZone,
            $monthClose,
            $this->createMock(\OCA\WorkTime\Service\ProjectBudgetService::class),
            $this->createMock(\OCA\WorkTime\Service\ExpenseAllowanceService::class),
            $this->createMock(\OCA\WorkTime\Db\YearlyCarryoverMapper::class),
        );

        $this->companySettingsService = $this->createMock(CompanySettingsService::class);
        $this->activePunchMapper = $this->createMock(ActivePunchMapper::class);
        $this->db = $this->createMock(IDBConnection::class);
        $dateTimeZone = $this->createMock(UserTimeZone::class);
        // Europe/Berlin (UTC+1/2), NOT UTC: a UTC mock hides the #665 timezone bug
        // where local midnight lands before UTC midnight and drops the conflict.
        $dateTimeZone->method('getTimeZone')->willReturn(new \DateTimeZone('Europe/Berlin'));

        $this->service = new AbsenceService(
            $this->absenceMapper,
            $this->employeeMapper,
            $this->holidayMapper,
            $timeEntryService,
            $this->auditLogService,
            $this->notificationService,
            $this->workScheduleService,
            $this->holidayService,
            $this->carryoverService,
            $this->companySettingsService,
            $this->activePunchMapper,
            $this->db,
            $dateTimeZone,
            $this->logger,
            $this->l
        );

        // #501: remainingVacationDays() now takes the base entitlement from the
        // year's work-schedule profile (getVacationDaysForYear), not the employee
        // cache field. Every existing test was written under the invariant that
        // the two are equal, so mirror the employee's cached vacation_days here.
        // A test that needs a genuine year-over-year divergence fills
        // $scheduleEntitlementByYear[$year] to override a single year.
        $this->scheduleEntitlementByYear = [];
        $this->workScheduleService->method('getVacationDaysForYear')->willReturnCallback(
            fn(int $employeeId, int $year): float => (float)($this->scheduleEntitlementByYear[$year]
                ?? $this->employeeMapper->find($employeeId)->getVacationDays())
        );
    }

    /**
     * An active employee for EmployeeMapper::find(). Needed because the resting
     * guard (#486) reads getIsActive(), and an unconfigured mock would report 0
     * and block every write path.
     */
    private function expectActiveEmployee(int $id = 1): Employee {
        $employee = new Employee();
        $employee->setId($id);
        $employee->setIsActive(true);
        $this->employeeMapper->method('find')->willReturn($employee);

        return $employee;
    }

    private function expectRestingEmployee(int $id = 1): Employee {
        $employee = new Employee();
        $employee->setId($id);
        $employee->setIsActive(false);
        $employee->setLockedReason('Ausgeschieden');
        $this->employeeMapper->method('find')->willReturn($employee);

        return $employee;
    }

    /**
     * Resting employees must not gain new absences (#486).
     */
    public function testCreateBlockedForRestingEmployee(): void {
        $this->expectRestingEmployee();
        $this->absenceMapper->expects($this->never())->method('insert');

        $this->expectException(ForbiddenException::class);
        $this->service->create(1, Absence::TYPE_VACATION, '2020-06-10', '2020-06-12');
    }

    private function expectLeavingEmployee(string $exitDate): void {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setIsActive(true);
        $employee->setExitDate(new DateTime($exitDate));
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->absenceMapper->method('insert')->willReturnArgument(0);
        $this->absenceMapper->method('update')->willReturnArgument(0);
    }

    /** Past years are locked, so the dates have to stay ahead of the clock. */
    private function nextYear(string $monthDay): string {
        return ((int)date('Y') + 1) . '-' . $monthDay;
    }

    /** @return array<string, array{string}> */
    public static function employeeAbsenceTypes(): array {
        return ['vacation' => [Absence::TYPE_VACATION], 'sick' => [Absence::TYPE_SICK]];
    }

    /** @dataProvider employeeAbsenceTypes */
    public function testCreateBlockedWhenEndingAfterExitDate(string $type): void {
        $this->expectLeavingEmployee($this->nextYear('06-11'));
        $this->absenceMapper->expects($this->never())->method('insert');

        try {
            $this->service->create(1, $type, $this->nextYear('06-10'), $this->nextYear('06-12'));
            $this->fail('Expected ValidationException for an absence reaching past the exit date');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('endDate'));
        }
    }

    public function testCreateAllowedUpToExitDate(): void {
        $this->expectLeavingEmployee($this->nextYear('06-12'));
        $this->absenceMapper->expects($this->once())->method('insert');

        $this->service->create(1, Absence::TYPE_SICK, $this->nextYear('06-10'), $this->nextYear('06-12'));
    }

    public function testCreateAllowedAfterExitDateWithHrOverride(): void {
        $this->expectLeavingEmployee($this->nextYear('06-11'));
        $this->absenceMapper->expects($this->once())->method('insert');

        $this->service->create(1, Absence::TYPE_SICK, $this->nextYear('06-10'), $this->nextYear('06-12'), null, 'BY', '', 1.0, null, true);
    }

    public function testUpdateAllowedAfterExitDateWithHrOverride(): void {
        $this->expectLeavingEmployee($this->nextYear('06-11'));
        $this->absenceMapper->method('find')->willReturn($this->makeAbsence(
            Absence::TYPE_SICK,
            Absence::STATUS_APPROVED,
            new DateTime($this->nextYear('06-10')),
            new DateTime($this->nextYear('06-11'))
        ));

        $updated = $this->service->update(99, Absence::TYPE_SICK, $this->nextYear('06-10'), $this->nextYear('06-12'), null, 'BY', '', 1.0, null, true);

        $this->assertSame($this->nextYear('06-12'), $updated->getEndDate()->format('Y-m-d'));
    }

    public function testUpdateCannotExtendPastExitDateButCanShortenToIt(): void {
        $this->expectLeavingEmployee($this->nextYear('06-11'));
        $absence = $this->makeAbsence(
            Absence::TYPE_SICK,
            Absence::STATUS_APPROVED,
            new DateTime($this->nextYear('06-10')),
            new DateTime($this->nextYear('06-15'))
        );
        $this->absenceMapper->method('find')->willReturn($absence);

        $updated = $this->service->update(99, Absence::TYPE_SICK, $this->nextYear('06-10'), $this->nextYear('06-11'));
        $this->assertSame($this->nextYear('06-11'), $updated->getEndDate()->format('Y-m-d'));

        try {
            $this->service->update(99, Absence::TYPE_SICK, $this->nextYear('06-10'), $this->nextYear('06-12'));
            $this->fail('Expected ValidationException for an absence reaching past the exit date');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('endDate'));
        }
    }

    public function testUpdateBlockedForRestingEmployee(): void {
        $this->expectRestingEmployee();
        $absence = $this->makeAbsence(
            Absence::TYPE_VACATION,
            Absence::STATUS_PENDING,
            new DateTime('2020-06-10'),
            new DateTime('2020-06-12')
        );
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->absenceMapper->expects($this->never())->method('update');

        $this->expectException(ForbiddenException::class);
        $this->service->update(99, Absence::TYPE_VACATION, '2020-06-10', '2020-06-12');
    }

    /**
     * Cancelling stays open for HR on purpose: an already-approved absence must remain
     * settleable after the employee went resting (#486).
     */
    public function testCancelStillAllowedForRestingEmployee(): void {
        $this->expectRestingEmployee();
        $absence = $this->makeAbsence(
            Absence::TYPE_VACATION,
            Absence::STATUS_APPROVED,
            new DateTime('2020-06-10'),
            new DateTime('2020-06-12')
        );
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->absenceMapper->method('update')->willReturnArgument(0);

        $result = $this->service->cancel(99, 'admin', true);

        $this->assertSame(Absence::STATUS_CANCELLED, $result->getStatus());
    }

    private function makeAbsence(string $type, string $status, DateTime $start, DateTime $end): Absence {
        $absence = new Absence();
        $absence->setId(99);
        $absence->setEmployeeId(1);
        $absence->setType($type);
        $absence->setStatus($status);
        $absence->setStartDate($start);
        $absence->setEndDate($end);
        return $absence;
    }

    private function pastYearDate(string $monthDay): DateTime {
        $pastYear = (int)(new DateTime())->format('Y') - 1;
        return new DateTime("$pastYear-$monthDay");
    }

    private function currentMonthDate(string $day): DateTime {
        $now = new DateTime();
        return new DateTime($now->format('Y-m') . "-$day");
    }

    public function testDeleteBlocksEmployeeInLockedMonth(): void {
        $this->expectActiveEmployee();
        // A pending vacation in a past (locked) year must not be deletable by an
        // employee (no HR override, no reason).
        $absence = $this->makeAbsence(
            Absence::TYPE_VACATION,
            Absence::STATUS_PENDING,
            $this->pastYearDate('06-10'),
            $this->pastYearDate('06-12')
        );
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->absenceMapper->expects($this->never())->method('delete');

        $this->expectException(ValidationException::class);
        $this->service->delete(99, 'user1', null, false);
    }

    public function testDeleteRequiresReasonForHrInLockedMonth(): void {
        $this->expectActiveEmployee();
        // HR override but no reason → still blocked.
        $absence = $this->makeAbsence(
            Absence::TYPE_VACATION,
            Absence::STATUS_PENDING,
            $this->pastYearDate('06-10'),
            $this->pastYearDate('06-12')
        );
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->absenceMapper->expects($this->never())->method('delete');

        $this->expectException(ValidationException::class);
        $this->service->delete(99, 'admin', null, true);
    }

    public function testDeleteApprovedVacationStillBlockedInOpenMonth(): void {
        // An APPROVED vacation in the current (not fully approved → open) month
        // must stay undeletable even for HR with a reason — the override only
        // bypasses the approved-block for CLOSED months. HR should cancel instead.
        $this->expectActiveEmployee();
        $absence = $this->makeAbsence(
            Absence::TYPE_VACATION,
            Absence::STATUS_APPROVED,
            $this->currentMonthDate('10'),
            $this->currentMonthDate('12')
        );
        $this->absenceMapper->method('find')->willReturn($absence);
        // Month is NOT fully approved → not locked.
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 1, 'rejected' => 0]);
        $this->absenceMapper->expects($this->never())->method('delete');

        $this->expectException(ForbiddenException::class);
        $this->service->delete(99, 'admin', 'genug lange Begründung', true);
    }

    public function testDeleteApprovedSickAllowedInOpenMonth(): void {
        $this->expectActiveEmployee();
        // Absence-specific bypass: APPROVED sick leave is informational and may be
        // deleted even though it is approved — the sick/child_sick exclusion lets
        // it through in an open month for everyone.
        $absence = $this->makeAbsence(
            Absence::TYPE_SICK,
            Absence::STATUS_APPROVED,
            $this->currentMonthDate('10'),
            $this->currentMonthDate('11')
        );
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 1, 'rejected' => 0]);
        $this->absenceMapper->expects($this->once())->method('delete')->with($absence);

        $this->service->delete(99, 'user1', null, false);
    }

    public function testDeleteApprovedChildSickAllowedInOpenMonth(): void {
        $this->expectActiveEmployee();
        // Same bypass for child-sick leave.
        $absence = $this->makeAbsence(
            Absence::TYPE_CHILD_SICK,
            Absence::STATUS_APPROVED,
            $this->currentMonthDate('10'),
            $this->currentMonthDate('10')
        );
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 1, 'rejected' => 0]);
        $this->absenceMapper->expects($this->once())->method('delete')->with($absence);

        $this->service->delete(99, 'user1', null, false);
    }

    public function testDeleteHrCorrectionInClosedMonthDeletesAndRecordsReason(): void {
        $this->expectActiveEmployee();
        // HR deletes an approved vacation in a past (locked) year WITH a valid
        // reason: the override bypasses the approved-block, the deletion goes
        // through, the reason lands in the audit log and the month is reopened.
        $absence = $this->makeAbsence(
            Absence::TYPE_VACATION,
            Absence::STATUS_APPROVED,
            $this->pastYearDate('06-10'),
            $this->pastYearDate('06-12')
        );
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->absenceMapper->expects($this->once())->method('delete')->with($absence);

        // The locked month holds one approved time entry, so reopening it has a
        // real effect (approved → draft) and triggers the reopen notification.
        $approvedEntry = new TimeEntry();
        $approvedEntry->setId(7);
        $approvedEntry->setEmployeeId(1);
        $approvedEntry->setDate($this->pastYearDate('06-11'));
        $approvedEntry->setStatus(TimeEntry::STATUS_APPROVED);
        $this->timeEntryMapper->method('findByEmployeeAndMonth')->willReturn([$approvedEntry]);
        $this->timeEntryMapper->expects($this->once())->method('update');

        // Reason must be written to the audit log.
        $this->auditLogService->expects($this->once())
            ->method('logDelete')
            ->with(
                'admin',
                'absence',
                99,
                $this->callback(fn(array $values): bool =>
                    isset($values['reason']) && $values['reason'] === 'Korrektur nach Rückfrage'
                )
            );

        // Past June is a single locked month → exactly one reopen notification.
        $this->notificationService->expects($this->once())
            ->method('notifyTimeEntriesReopened');

        $this->service->delete(99, 'admin', 'Korrektur nach Rückfrage', true);
    }

    /**
     * Regression (#approve-without-profile): an HR/Admin approver that has no own
     * employee profile (approverEmployeeId === null) must still be able to approve.
     * The absence becomes APPROVED with approvedBy left null — no exception, no
     * "Approver not found" abort.
     */
    public function testApproveSucceedsWithoutApproverEmployeeProfile(): void {
        $pending = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_PENDING, new DateTime('2026-07-13'), new DateTime('2026-07-13'));
        $this->absenceMapper->method('find')->with(99)->willReturn($pending);
        $this->absenceMapper->method('update')->willReturnArgument(0);

        $result = $this->service->approve(99, null, 'admin');

        $this->assertSame(Absence::STATUS_APPROVED, $result->getStatus());
        $this->assertNull($result->getApprovedBy());
        $this->assertNotNull($result->getApprovedAt());
    }

    // ---------------------------------------------------------------------
    // #360: Überlappungs-Schutz Abwesenheit ↔ Zeiteinträge
    // ---------------------------------------------------------------------

    /**
     * #360: a FULL-day absence over days that already contain time entries is a
     * logical contradiction (work + take the whole day off) and must be hard-
     * blocked — the absence is never inserted.
     */
    public function testFullDayAbsenceBlockedWhenTimeEntriesExist(): void {
        $this->expectActiveEmployee();
        $this->absenceMapper->method('findOverlapping')->willReturn([]);

        $entry = new TimeEntry();
        $entry->setId(5);
        $entry->setEmployeeId(1);
        $entry->setDate($this->currentMonthDate('11'));
        $entry->setStatus(TimeEntry::STATUS_DRAFT);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([$entry]);

        $this->absenceMapper->expects($this->never())->method('insert');

        $this->expectException(ValidationException::class);
        $this->service->create(
            1,
            Absence::TYPE_COMPENSATORY,
            $this->currentMonthDate('10')->format('Y-m-d'),
            $this->currentMonthDate('12')->format('Y-m-d'),
            null,
            'BY',
            'user1',
            1.0
        );
    }

    /**
     * #360: a HALF-day absence may coexist with time entries (the overtime
     * calculation handles the reduced target). It must NOT be blocked — the
     * absence is inserted normally.
     */
    public function testHalfDayAbsenceAllowedDespiteTimeEntries(): void {
        $this->expectActiveEmployee();
        $this->absenceMapper->method('findOverlapping')->willReturn([]);

        $entry = new TimeEntry();
        $entry->setId(5);
        $entry->setEmployeeId(1);
        $entry->setDate($this->currentMonthDate('11'));
        $entry->setStatus(TimeEntry::STATUS_DRAFT);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([$entry]);

        // Current month is open (a draft entry) → not locked.
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        // Schedule-aware working-day count for setDays().
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(1.0);
        $this->absenceMapper->method('insert')->willReturnArgument(0);

        $this->absenceMapper->expects($this->once())->method('insert');

        $result = $this->service->create(
            1,
            Absence::TYPE_COMPENSATORY,
            $this->currentMonthDate('11')->format('Y-m-d'),
            $this->currentMonthDate('11')->format('Y-m-d'),
            null,
            'BY',
            'user1',
            0.5
        );

        $this->assertSame(Absence::STATUS_PENDING, $result->getStatus());
    }

    // ---------------------------------------------------------------------
    // #625: stundenweise Krankheit — Gate, serverseitige Deckelung, Koexistenz
    // ---------------------------------------------------------------------

    /** Gemeinsames Setup fuer einen erfolgreichen create-Aufruf am currentMonthDate('11'). */
    private function primeSuccessfulCreate(): void {
        $this->expectActiveEmployee();
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(1.0);
        $this->absenceMapper->method('insert')->willReturnArgument(0);
    }

    private function createSick(string $start, string $end, ?int $absenceMinutes): Absence {
        return $this->service->create(
            1, Absence::TYPE_SICK, $start, $end, null, 'BY', 'user1', 1.0, null, false, $absenceMinutes
        );
    }

    public function testHourlySickCappedToDailyTargetWhenEnabled(): void {
        $this->primeSuccessfulCreate();
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->companySettingsService->method('isHourlySickEnabled')->willReturn(true);
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn(480);

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        // 600 angefragt, Tagessoll 480 -> serverseitig auf 480 gedeckelt.
        $result = $this->createSick($day, $day, 600);

        $this->assertSame(480, $result->getAbsenceMinutes());
        $this->assertSame(Absence::STATUS_APPROVED, $result->getStatus());
    }

    public function testHourlySickCoexistsWithTimeEntry(): void {
        $this->primeSuccessfulCreate();
        $entry = new TimeEntry();
        $entry->setEmployeeId(1);
        $entry->setDate($this->currentMonthDate('11'));
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([$entry]);
        $this->companySettingsService->method('isHourlySickEnabled')->willReturn(true);
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn(480);

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        // Trotz vorhandenem Zeiteintrag kein Konflikt (Halbtag-analog).
        $result = $this->createSick($day, $day, 300);

        $this->assertSame(300, $result->getAbsenceMinutes());
        // #625 (Review-Fix): persistierte days spiegeln den Krank-Anteil 300/480.
        $this->assertSame('0.625', $result->getDays());
    }

    public function testHourlySickIgnoredWhenFeatureDisabled(): void {
        $this->primeSuccessfulCreate();
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->companySettingsService->method('isHourlySickEnabled')->willReturn(false);

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        // Feature aus -> Feld ignoriert, ganztaegige Krankmeldung wie bisher.
        $result = $this->createSick($day, $day, 300);

        $this->assertNull($result->getAbsenceMinutes());
    }

    public function testHourlySickPreservedOnEditWhenFeatureDisabled(): void {
        // #625 Review: schaltet der Admin das Feature spaeter aus, darf ein blosses
        // Bearbeiten (Feld wird gar nicht mehr gesendet -> absenceMinutes=null) die
        // bestehenden Krank-Minuten nicht still auf Ganztag umwerten.
        $this->expectActiveEmployee();
        $day = $this->currentMonthDate('11');
        $existing = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_APPROVED, $day, $day);
        $existing->setAbsenceMinutes(300);
        $this->absenceMapper->method('find')->willReturn($existing);
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(1.0);
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn(480);
        $this->absenceMapper->method('update')->willReturnArgument(0);
        // Feature aus.
        $this->companySettingsService->method('isHourlySickEnabled')->willReturn(false);

        $iso = $day->format('Y-m-d');
        $result = $this->service->update(
            5, Absence::TYPE_SICK, $iso, $iso, null, 'BY', 'user1', 1.0, null, false, null
        );

        $this->assertSame(300, $result->getAbsenceMinutes());
    }

    public function testHourlySickPreservedOnEditIsCappedToNewDayTarget(): void {
        // Review: preserving the old minutes verbatim (without capping) could push
        // days above 1.0 if the edit moves the absence to a day with a smaller
        // work-schedule target (e.g. a part-time day).
        $this->expectActiveEmployee();
        $day = $this->currentMonthDate('11');
        $existing = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_APPROVED, $day, $day);
        $existing->setAbsenceMinutes(300);
        $this->absenceMapper->method('find')->willReturn($existing);
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(1.0);
        // New target day only has 120 minutes scheduled (e.g. part-time).
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn(120);
        $this->absenceMapper->method('update')->willReturnArgument(0);
        $this->companySettingsService->method('isHourlySickEnabled')->willReturn(false);

        $iso = $this->currentMonthDate('12')->format('Y-m-d');
        $result = $this->service->update(
            5, Absence::TYPE_SICK, $iso, $iso, null, 'BY', 'user1', 1.0, null, false, null
        );

        $this->assertSame(120, $result->getAbsenceMinutes());
        $this->assertSame('1', $result->getDays());
    }

    private function holidayOn(DateTime $day, float $scope): Holiday {
        $holiday = new Holiday();
        $holiday->setDate($day);
        $holiday->setScopeValue($scope);
        return $holiday;
    }

    private function primeHourlySickOnHoliday(DateTime $day, float $holidayScope, int $dailyMinutes = 480, string $state = 'BY', bool $enabled = true): void {
        $this->expectActiveEmployee();
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->holidayMapper->method('findHolidaysInRange')
            ->with($this->anything(), $this->anything(), $state)
            ->willReturn([$this->holidayOn($day, $holidayScope)]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(1.0);
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn($dailyMinutes);
        $this->absenceMapper->method('insert')->willReturnArgument(0);
        $this->companySettingsService->method('isHourlySickEnabled')->willReturn($enabled);
    }

    public function testHourlySickOnFullHolidayIsRejected(): void {
        $day = $this->currentMonthDate('11');
        $this->primeHourlySickOnHoliday($day, 1.0);

        try {
            $this->createSick($day->format('Y-m-d'), $day->format('Y-m-d'), 480);
            $this->fail('ValidationException expected');
        } catch (ValidationException $e) {
            $this->assertSame(
                ['absenceMinutes' => ['Feiertag, an diesem Tag gibt es kein Soll']],
                $e->getErrors()
            );
        }
    }

    public function testHourlySickOnHalfHolidayIsAcceptedAndCappedToHalfTarget(): void {
        $day = $this->currentMonthDate('11');
        $this->primeHourlySickOnHoliday($day, 0.5);

        $result = $this->createSick($day->format('Y-m-d'), $day->format('Y-m-d'), 480);

        $this->assertSame(240, $result->getAbsenceMinutes());
        $this->assertSame('0.5', $result->getDays());
    }

    public function testHourlySickOnHalfHolidayBelowCapKeepsRequestedMinutes(): void {
        $day = $this->currentMonthDate('11');
        $this->primeHourlySickOnHoliday($day, 0.5);

        $result = $this->createSick($day->format('Y-m-d'), $day->format('Y-m-d'), 120);

        $this->assertSame(120, $result->getAbsenceMinutes());
        $this->assertSame('0.25', $result->getDays());
    }

    public function testHourlySickOnFullHolidayIsRejectedOnUpdate(): void {
        $day = $this->currentMonthDate('11');
        $this->primeHourlySickOnHoliday($day, 1.0);
        $existing = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_APPROVED, $day, $day);
        $this->absenceMapper->method('find')->willReturn($existing);
        $this->absenceMapper->method('update')->willReturnArgument(0);

        $iso = $day->format('Y-m-d');
        $this->expectException(ValidationException::class);
        $this->service->update(5, Absence::TYPE_SICK, $iso, $iso, null, 'BY', 'user1', 1.0, null, false, 300);
    }

    private function updateOnFullHoliday(DateTime $oldDay, DateTime $newDay, int $oldMinutes, int $newMinutes): Absence {
        $this->primeHourlySickOnHoliday($newDay, 1.0);
        $existing = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_APPROVED, $oldDay, $oldDay);
        $existing->setAbsenceMinutes($oldMinutes);
        $this->absenceMapper->method('find')->willReturn($existing);
        $this->absenceMapper->method('update')->willReturnArgument(0);

        return $this->service->update(
            5, Absence::TYPE_SICK, $newDay->format('Y-m-d'), $newDay->format('Y-m-d'),
            'neue Notiz', 'BY', 'user1', 1.0, null, false, $newMinutes
        );
    }

    public function testEditingOnlyTheNoteOfHourlySickOnFullHolidayIsAllowed(): void {
        $day = $this->currentMonthDate('11');

        $result = $this->updateOnFullHoliday($day, $day, 300, 300);

        $this->assertSame(300, $result->getAbsenceMinutes());
        $this->assertSame('0.625', $result->getDays());
    }

    public function testChangingMinutesOfHourlySickOnFullHolidayIsRejected(): void {
        $day = $this->currentMonthDate('11');
        $this->expectException(ValidationException::class);
        $this->updateOnFullHoliday($day, $day, 300, 240);
    }

    public function testMovingHourlySickOntoFullHolidayIsRejected(): void {
        $this->expectException(ValidationException::class);
        $this->updateOnFullHoliday($this->currentMonthDate('10'), $this->currentMonthDate('11'), 300, 300);
    }

    public function testHourlySickOnFullHolidayWithFeatureDisabledIsNotRejected(): void {
        $day = $this->currentMonthDate('11');
        $this->expectActiveEmployee();
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([$this->holidayOn($day, 1.0)]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(0.0);
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn(480);
        $this->absenceMapper->method('insert')->willReturnArgument(0);
        $this->companySettingsService->method('isHourlySickEnabled')->willReturn(false);

        $result = $this->createSick($day->format('Y-m-d'), $day->format('Y-m-d'), 480);

        $this->assertNull($result->getAbsenceMinutes());
    }

    private function updateHourlySick(Absence $existing, DateTime $day, ?int $minutes, ?string $note = null): Absence {
        $this->absenceMapper->method('find')->willReturn($existing);
        $this->absenceMapper->method('update')->willReturnArgument(0);
        $iso = $day->format('Y-m-d');
        return $this->service->update(5, Absence::TYPE_SICK, $iso, $iso, $note, 'BY', 'user1', 1.0, null, false, $minutes);
    }

    private function storedHourlySick(DateTime $day, int $minutes): Absence {
        $existing = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_APPROVED, $day, $day);
        $existing->setAbsenceMinutes($minutes);
        $existing->setDays('1');
        return $existing;
    }

    public function testChangedMinutesOnHalfHolidayAreCappedToHalfTarget(): void {
        $day = $this->currentMonthDate('11');
        $this->primeHourlySickOnHoliday($day, 0.5);

        $result = $this->updateHourlySick($this->storedHourlySick($day, 300), $day, 480);

        $this->assertSame(240, $result->getAbsenceMinutes());
        $this->assertSame('0.5', $result->getDays());
    }

    public function testNoteOnlyEditOnHalfHolidayKeepsStoredMinutesAndDays(): void {
        $day = $this->currentMonthDate('11');
        $this->primeHourlySickOnHoliday($day, 0.5);

        $result = $this->updateHourlySick($this->storedHourlySick($day, 480), $day, 480, 'neue Notiz');

        $this->assertSame(480, $result->getAbsenceMinutes());
        $this->assertSame('1', $result->getDays());
    }

    public function testNoteOnlyEditOnHalfHolidayWithFeatureDisabledKeepsStoredMinutes(): void {
        $day = $this->currentMonthDate('11');
        $this->primeHourlySickOnHoliday($day, 0.5, 480, 'BY', false);

        $result = $this->updateHourlySick($this->storedHourlySick($day, 480), $day, null, 'neue Notiz');

        $this->assertSame(480, $result->getAbsenceMinutes());
        $this->assertSame('1', $result->getDays());
    }

    public function testNoteOnlyEditOnFullHolidayWithFeatureDisabledKeepsStoredMinutes(): void {
        $day = $this->currentMonthDate('11');
        $this->primeHourlySickOnHoliday($day, 1.0, 480, 'BY', false);

        $result = $this->updateHourlySick($this->storedHourlySick($day, 300), $day, null, 'neue Notiz');

        $this->assertSame(300, $result->getAbsenceMinutes());
    }

    public function testMovingHourlySickOntoFullHolidayWithFeatureDisabledIsRejected(): void {
        $holiday = $this->currentMonthDate('11');
        $this->primeHourlySickOnHoliday($holiday, 1.0, 480, 'BY', false);

        try {
            $this->updateHourlySick($this->storedHourlySick($this->currentMonthDate('10'), 300), $holiday, null);
            $this->fail('ValidationException expected');
        } catch (ValidationException $e) {
            $this->assertSame(['absenceMinutes' => ['Feiertag, an diesem Tag gibt es kein Soll']], $e->getErrors());
        }
    }

    public function testHourlySickOnHalfHolidayUsesTheGivenFederalState(): void {
        $day = $this->currentMonthDate('11');
        $this->primeHourlySickOnHoliday($day, 0.5, 480, 'NW');

        $iso = $day->format('Y-m-d');
        $result = $this->service->create(1, Absence::TYPE_SICK, $iso, $iso, null, 'NW', 'user1', 1.0, null, false, 480);

        $this->assertSame(240, $result->getAbsenceMinutes());
    }

    public function testHourlySickOnNonWorkingDayIsNotRejectedAndStaysFullDay(): void {
        $day = $this->currentMonthDate('11');
        $this->primeHourlySickOnHoliday($day, 1.0, 0);

        $result = $this->createSick($day->format('Y-m-d'), $day->format('Y-m-d'), 300);

        $this->assertNull($result->getAbsenceMinutes());
    }

    public function testHourlySickIgnoredForMultiDayRange(): void {
        $this->primeSuccessfulCreate();
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->companySettingsService->method('isHourlySickEnabled')->willReturn(true);
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn(480);

        // Mehrtaegig -> absenceMinutes gilt nicht (nur Einzeltag).
        $result = $this->createSick(
            $this->currentMonthDate('10')->format('Y-m-d'),
            $this->currentMonthDate('12')->format('Y-m-d'),
            300
        );

        $this->assertNull($result->getAbsenceMinutes());
    }

    // ---------------------------------------------------------------------
    // #345: Status-Kalender — Sichtbarkeit offener Anträge (Datenschutz)
    // ---------------------------------------------------------------------

    private function ovEmployee(int $id, ?int $supervisorId, string $visibility): \OCA\WorkTime\Db\Employee {
        $e = new \OCA\WorkTime\Db\Employee();
        $e->setId($id);
        $e->setUserId('u' . $id);
        $e->setFirstName('E');
        $e->setLastName((string)$id);
        $e->setSupervisorId($supervisorId);
        $e->setAbsenceVisibility($visibility);
        $e->setAbsenceDetail('hidden');
        $e->setIsActive(true);
        return $e;
    }

    private function ovAbsence(int $employeeId, string $status): Absence {
        $a = new Absence();
        $a->setEmployeeId($employeeId);
        $a->setType('vacation');
        $a->setStatus($status);
        $a->setStartDate(new DateTime('2026-06-10'));
        $a->setEndDate(new DateTime('2026-06-12'));
        return $a;
    }

    /**
     * #345: A supervisor sees their team member's OPEN (pending) requests in the
     * team calendar — needed for capacity planning.
     */
    public function testAbsenceOverviewIncludesPendingForSupervisorTeam(): void {
        $member = $this->ovEmployee(1, 10, 'none'); // team member of supervisor 10
        $this->employeeMapper->method('findAllActive')->willReturn([$member]);
        $this->absenceMapper->method('findByEmployeeAndMonth')->willReturn([
            $this->ovAbsence(1, Absence::STATUS_APPROVED),
            $this->ovAbsence(1, Absence::STATUS_PENDING),
        ]);

        // Viewer is supervisor (employeeId 10); subtree contains member id 1.
        $result = $this->service->getAbsenceOverview(2026, 6, 'sv', false, 10, [1]);

        $this->assertCount(1, $result);
        $statuses = array_column($result[0]['absences'], 'status');
        $this->assertContains(Absence::STATUS_PENDING, $statuses);
        $this->assertContains(Absence::STATUS_APPROVED, $statuses);
    }

    /**
     * #345 (Datenschutz): A normal colleague must NOT see another employee's open
     * requests — only approved absences, via findApprovedByEmployeeAndMonth.
     */
    public function testAbsenceOverviewHidesPendingFromPeers(): void {
        $colleague = $this->ovEmployee(1, 5, 'team');
        $viewer = $this->ovEmployee(2, 5, 'team');
        $this->employeeMapper->method('findAllActive')->willReturn([$colleague]);
        $this->employeeMapper->method('find')->willReturn($viewer);
        $this->absenceMapper->method('findApprovedByEmployeeAndMonth')->willReturn([
            $this->ovAbsence(1, Absence::STATUS_APPROVED),
        ]);

        // Viewer is a normal employee (id 2), not privileged, no subtree.
        $result = $this->service->getAbsenceOverview(2026, 6, 'peer', false, 2, []);

        $this->assertCount(1, $result);
        $statuses = array_column($result[0]['absences'], 'status');
        $this->assertSame([Absence::STATUS_APPROVED], $statuses);
        $this->assertNotContains(Absence::STATUS_PENDING, $statuses);
        // Detail 'hidden': masked type with a translated name.
        $this->assertSame(Absence::TYPE_MASKED, $result[0]['absences'][0]['type']);
        $this->assertSame('Abwesend', $result[0]['absences'][0]['typeName']);
    }

    public function testAbsenceOverviewExposesDepartmentId(): void {
        $withDept = $this->ovEmployee(1, 5, 'team');
        $withDept->setDepartmentId(7);
        $withoutDept = $this->ovEmployee(2, 5, 'team');
        $this->employeeMapper->method('findAllActive')->willReturn([$withDept, $withoutDept]);
        $this->employeeMapper->method('find')->willReturn($withoutDept);
        $this->absenceMapper->method('findApprovedByEmployeeAndMonth')->willReturn([]);

        $result = $this->service->getAbsenceOverview(2026, 6, 'peer', false, 2, []);

        $byId = array_column($result, null, 'employeeId');
        $this->assertSame(7, $byId[1]['departmentId']);
        $this->assertArrayHasKey('departmentId', $byId[2]);
        $this->assertNull($byId[2]['departmentId']);
    }

    // ---------------------------------------------------------------------
    // #439: Jahresübergreifende Abwesenheiten — anteilige Zählung pro Jahr
    // ---------------------------------------------------------------------

    public function testVacationDaysInYearFullyWithinReturnsStoredDays(): void {
        $absence = $this->makeAbsence(
            Absence::TYPE_VACATION,
            Absence::STATUS_APPROVED,
            new DateTime('2026-06-10'),
            new DateTime('2026-06-12')
        );
        $absence->setDays('3.00');

        // Fully inside the year → returns the stored value, no recomputation.
        $this->assertSame(3.0, $this->service->vacationDaysInYear($absence, 2026, 'BW'));
    }

    public function testVacationDaysInYearNoOverlapReturnsZero(): void {
        $absence = $this->makeAbsence(
            Absence::TYPE_VACATION,
            Absence::STATUS_APPROVED,
            new DateTime('2025-06-10'),
            new DateTime('2025-06-12')
        );
        $absence->setDays('3.00');

        $this->assertSame(0.0, $this->service->vacationDaysInYear($absence, 2026, 'BW'));
    }

    public function testVacationDaysInYearSpanningCountsOnlyInYearPortion(): void {
        // Christmas → New Year vacation: 3 working days in 2025, 1 in 2026.
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturnCallback(
            static fn(int $empId, DateTime $start, DateTime $end, array $holidays): float
                => $start->format('Y') === '2025' ? 3.0 : 1.0
        );

        $absence = $this->makeAbsence(
            Absence::TYPE_VACATION,
            Absence::STATUS_APPROVED,
            new DateTime('2025-12-29'),
            new DateTime('2026-01-02')
        );
        // Stored total days (4) must be IGNORED for the spanning case — each year
        // gets only its clipped portion, so no double counting across the two years.
        $absence->setDays('4.00');

        $this->assertSame(3.0, $this->service->vacationDaysInYear($absence, 2025, 'BW'));
        $this->assertSame(1.0, $this->service->vacationDaysInYear($absence, 2026, 'BW'));
    }

    public function testGetVacationStatsDeductsOnlyInYearPortionOfSpanningVacation(): void {
        $employee = new \OCA\WorkTime\Db\Employee();
        $employee->setFederalState('BW');
        $this->employeeMapper->method('find')->with(1)->willReturn($employee);

        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturnCallback(
            static fn(int $empId, DateTime $start, DateTime $end, array $holidays): float
                => $start->format('Y') === '2025' ? 3.0 : 1.0
        );

        $spanning = $this->makeAbsence(
            Absence::TYPE_VACATION,
            Absence::STATUS_APPROVED,
            new DateTime('2025-12-29'),
            new DateTime('2026-01-02')
        );
        $spanning->setDays('4.00');
        // The year query (overlap) surfaces the spanning absence for 2025.
        $this->absenceMapper->method('findByEmployeeAndYear')->with(1, 2025)->willReturn([$spanning]);

        $stats = $this->service->getVacationStats(1, 2025, 30);

        // Only the 3 in-year days count against 2025, not the full 4.
        $this->assertSame(3.0, $stats['used']);
        $this->assertSame(27.0, $stats['remaining']);
    }

    // ---------------------------------------------------------------------
    // #528: Validierungsmeldungen laufen ueber die Uebersetzung
    // ---------------------------------------------------------------------

    /**
     * Die Kontingentmeldung wurde frueher per sprintf() hartkodiert und erschien
     * dadurch auch bei deutscher Oberflaeche auf Englisch. Der Test prueft das
     * Ergebnis: die Meldung kommt aus dem Uebersetzungskatalog und traegt beide
     * Zahlen. Der IL10N-Mock in setUp() gibt den Quelltext zurueck und fuellt
     * die %s-Platzhalter — kommt der Text nicht durch t(), fehlen die Zahlen.
     */
    public function testQuotaMessageIsTranslatedAndCarriesBothNumbers(): void {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setFederalState('BW');
        $employee->setVacationDays(10);
        $employee->setIsActive(true);
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->carryoverService->method('getVacationCarryoverDays')->willReturn(0.0);
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->absenceMapper->method('insert')->willReturnArgument(0);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')->willReturn(
            ['draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]
        );
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(12.0);

        try {
            $this->service->create(1, Absence::TYPE_VACATION, $this->nextYear('09-01'), $this->nextYear('09-16'), null, 'BW');
            $this->fail('Expected the quota check to reject the request');
        } catch (ValidationException $e) {
            $message = $e->getFieldErrors('vacationQuota')[0];
            $this->assertStringContainsString('Urlaubstage', $message, 'Meldung kommt nicht aus dem Katalog');
            $this->assertStringContainsString('10.0', $message, 'Verfuegbare Tage fehlen');
            $this->assertStringContainsString('12.0', $message, 'Beantragte Tage fehlen');
            $this->assertStringNotContainsString('%s', $message, 'Platzhalter nicht ersetzt');
        }
    }

    /**
     * Gegenprobe fuer die uebrigen umgestellten Meldungen: ueberlappende
     * Abwesenheit meldet sich ebenfalls deutsch.
     */
    public function testOverlapMessageIsTranslated(): void {
        $this->expectActiveEmployee();
        $existing = $this->makeAbsence(
            Absence::TYPE_VACATION,
            Absence::STATUS_APPROVED,
            new DateTime('2026-09-01'),
            new DateTime('2026-09-03')
        );
        $this->absenceMapper->method('findOverlapping')->willReturn([$existing]);

        try {
            $this->service->create(1, Absence::TYPE_VACATION, '2026-09-02', '2026-09-04');
            $this->fail('Expected the overlap check to reject the request');
        } catch (ValidationException $e) {
            $this->assertStringContainsString('Abwesenheit', $e->getFieldErrors('startDate')[0]);
        }
    }

    // ---------------------------------------------------------------------
    // #522: im Eintrittsjahr bereits verbrauchte Urlaubstage
    // ---------------------------------------------------------------------

    /**
     * @param string|null $used DECIMAL(4,1) wie aus der DB, null = nichts hinterlegt
     */
    private function entryYearEmployee(int $vacationDays, ?string $entryDate, ?string $used): Employee {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setFederalState('BW');
        $employee->setVacationDays($vacationDays);
        $employee->setIsActive(true);
        if ($entryDate !== null) {
            $employee->setEntryDate(new DateTime($entryDate));
        }
        $employee->setVacationDaysUsed($used);
        // #522/#590: these cases model a takeover/continuation (leave carried over,
        // days already used elsewhere) -> full entitlement minus used, as before.
        // A genuine new hire (Teilurlaub) is covered separately below.
        $employee->setVacationTransferred(true);

        $this->employeeMapper->method('find')->willReturn($employee);
        $this->carryoverService->method('getVacationCarryoverDays')->willReturn(0.0);

        return $employee;
    }

    public function testEntryYearQuotaIsReducedByAlreadyUsedDays(): void {
        $this->entryYearEmployee(30, '2026-08-01', '12.5');

        $this->assertSame(17.5, $this->service->effectiveVacationDays(1, 2026));
    }

    /**
     * Halbe Tage muessen exakt durchschlagen — sowohl der bereits verbrauchte
     * Wert als auch der Vorjahresuebertrag (#525) werden ohne Rundung verrechnet.
     */
    public function testEntryYearDeductionKeepsHalfDaysExact(): void {
        $this->entryYearEmployee(30, '2026-08-01', '0.5');

        $this->assertSame(29.5, $this->service->effectiveVacationDays(1, 2026));
    }

    /**
     * Der Wert gehoert ausschliesslich ins Eintrittsjahr. Ab dem Folgejahr gilt
     * wieder der volle Jahresanspruch — sonst haette der Mitarbeiter dauerhaft
     * zu wenig Urlaub, ohne dass es jemandem auffaellt.
     */
    public function testYearAfterEntryGetsFullEntitlement(): void {
        $this->entryYearEmployee(30, '2026-08-01', '12.5');

        $this->assertSame(30.0, $this->service->effectiveVacationDays(1, 2027));
    }

    public function testYearBeforeEntryIsUnaffected(): void {
        $this->entryYearEmployee(30, '2026-08-01', '12.5');

        $this->assertSame(30.0, $this->service->effectiveVacationDays(1, 2025));
    }

    public function testWithoutEntryDateNothingIsDeducted(): void {
        $this->entryYearEmployee(30, null, '12.5');

        $this->assertSame(30.0, $this->service->effectiveVacationDays(1, 2026));
    }

    public function testBestandsdatenOhneWertRechnenWieBisher(): void {
        $this->entryYearEmployee(30, '2026-08-01', null);

        $this->assertSame(30.0, $this->service->effectiveVacationDays(1, 2026));
    }

    /**
     * Uebertrag und Verbrauch greifen gemeinsam: Anspruch + exaktem Uebertrag
     * minus exaktem Verbrauch.
     */
    public function testCarryoverAndEntryYearDeductionCombine(): void {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setFederalState('BW');
        $employee->setVacationDays(30);
        $employee->setIsActive(true);
        $employee->setEntryDate(new DateTime('2026-08-01'));
        $employee->setVacationDaysUsed('12.5');
        $employee->setVacationTransferred(true);
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->carryoverService->method('getVacationCarryoverDays')->willReturn(5.0);

        $this->assertSame(22.5, $this->service->effectiveVacationDays(1, 2026));
    }

    /**
     * #525: ein Uebertrag von 12,5 schlaegt exakt mit 12,5 aufs Guthaben durch,
     * nicht mit 13. Kein Eintrittsjahr, keine Verrechnung — nur Anspruch plus
     * exaktem Uebertrag.
     */
    public function testEffectiveVacationDaysCountsHalfDayCarryoverExactly(): void {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setFederalState('BW');
        $employee->setVacationDays(30);
        $employee->setIsActive(true);
        $employee->setEntryDate(new DateTime('2020-01-01'));
        $employee->setVacationTransferred(true);
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->carryoverService->method('getVacationCarryoverDays')->willReturn(12.5);

        $this->assertSame(42.5, $this->service->effectiveVacationDays(1, 2026));
    }

    // ---------------------------------------------------------------------
    // #590: echter Neuzugang im Eintrittsjahr -> Teilurlaub (kein Übernahme)
    // ---------------------------------------------------------------------

    private function newHireEmployee(?string $used, string $entryDate = '2026-08-01'): Employee {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setFederalState('BW');
        $employee->setVacationDays(30);
        $employee->setIsActive(true);
        $employee->setEntryDate(new DateTime($entryDate));
        $employee->setVacationDaysUsed($used);
        $employee->setVacationTransferred(false); // genuine new hire
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->carryoverService->method('getVacationCarryoverDays')->willReturn(0.0);
        // Entry up to 01.07. is the full entitlement, later entry is pro-rata (5/12 * 30 = 13).
        $this->workScheduleService->method('getVacationDaysForEntryYear')->willReturn(
            $entryDate <= '2026-07-01' ? 30.0 : 13.0
        );
        return $employee;
    }

    /** S1: Berufseinsteiger, nichts anderswo -> Teilurlaub 13, nicht 30. */
    public function testNewHireGetsProratedEntitlement(): void {
        $this->newHireEmployee(null);

        $this->assertSame(13.0, $this->service->effectiveVacationDays(1, 2026));
    }

    /** S3: anderswo bereits voller Jahresurlaub gewährt -> § 6 -> 0. */
    public function testNewHireWithFullPriorGrantGetsZero(): void {
        $this->newHireEmployee('30');

        $this->assertSame(0.0, $this->service->effectiveVacationDays(1, 2026));
    }

    /** § 6-Deckel: min(Teilurlaub, voll − anderswo). 30 − 20 = 10 < 13 -> 10. */
    public function testNewHireIsCappedByRemainingAnnualEntitlement(): void {
        $this->newHireEmployee('20');

        $this->assertSame(10.0, $this->service->effectiveVacationDays(1, 2026));
    }

    /** 0-Boden: anderswo mehr als der volle Anspruch -> nie negativ. */
    public function testNewHireNeverGoesNegative(): void {
        $this->newHireEmployee('35');

        $this->assertSame(0.0, $this->service->effectiveVacationDays(1, 2026));
    }

    // Exit year: pro-rata entitlement; overdrawn days are not reclaimed.

    private function leaverEmployee(?float $exitEntitlement, float $carryover = 0.0): Employee {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setFederalState('BW');
        $employee->setVacationDays(30);
        $employee->setIsActive(true);
        $employee->setEntryDate(new DateTime('2020-01-01'));
        $employee->setExitDate(new DateTime('2026-03-31'));
        $employee->setVacationTransferred(true);
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->carryoverService->method('getVacationCarryoverDays')->willReturn($carryover);
        $this->workScheduleService->method('getVacationDaysForExitYear')->willReturn($exitEntitlement);
        return $employee;
    }

    public function testExitYearQuotaIsTheExitEntitlement(): void {
        $this->leaverEmployee(8.0);

        $this->assertSame(8.0, $this->service->effectiveVacationDays(1, 2026));
    }

    public function testExitYearQuotaKeepsCarryover(): void {
        $this->leaverEmployee(8.0, 3.0);

        $this->assertSame(11.0, $this->service->effectiveVacationDays(1, 2026));
    }

    public function testExitYearBaseEntitlementShownLikeTheQuota(): void {
        $this->leaverEmployee(8.0);

        $this->assertSame(8.0, $this->service->baseVacationEntitlement(1, 2026));
    }

    public function testNoExitYearBaseEntitlementIsTheFullYear(): void {
        $this->leaverEmployee(null);

        $this->assertSame(30.0, $this->service->baseVacationEntitlement(1, 2026));
    }

    public function testEntryYearBaseEntitlementShowsTeilurlaub(): void {
        $this->newHireEmployee(null);

        $this->assertSame(13.0, $this->service->baseVacationEntitlement(1, 2026));
    }

    public function testExitYearWithinQuotaKeepsRemainingAndShowsNoHint(): void {
        $this->leaverEmployee(8.0);
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);

        $stats = $this->service->getVacationStats(1, 2026, 8.0);
        $this->assertSame(8.0, $stats['remaining']);
        $this->assertFalse($stats['exitNoRefund']);
    }

    public function testExitYearOverdrawnRemainingIsZeroWithHint(): void {
        $this->leaverEmployee(8.0);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(10.0);
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([
            $this->absenceWithDays(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, '2026-02-02', '2026-02-13', '10.00'),
        ]);

        $stats = $this->service->getVacationStats(1, 2026, 8.0);

        $this->assertSame(0.0, $stats['remaining']);
        $this->assertTrue($stats['exitNoRefund']);
        $this->assertSame(10.0, $stats['used']);
    }

    public function testNegativeBalanceOutsideExitYearStaysNegative(): void {
        $this->leaverEmployee(null);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(10.0);
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([
            $this->absenceWithDays(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, '2026-02-02', '2026-02-13', '10.00'),
        ]);

        $stats = $this->service->getVacationStats(1, 2026, 8.0);

        $this->assertSame(-2.0, $stats['remaining']);
        $this->assertFalse($stats['exitNoRefund']);
    }

    public function testVacationBalanceAtExitYearClampsRemainingAndShowsExitEntitlement(): void {
        $this->leaverEmployee(8.0);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(10.0);
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([
            $this->absenceWithDays(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, '2026-02-02', '2026-02-13', '10.00'),
        ]);

        $balance = $this->service->vacationBalanceAt(1, new DateTime('2026-03-31'));

        $this->assertSame(8.0, $balance['entitlement']);
        $this->assertSame(0.0, $balance['remaining']);
    }

    // Wartezeit § 4 BUrlG: Teilurlaub (§ 5 Abs. 1 a) nur bei Eintritt nach dem 1. Juli.

    /** Eintritt 1. April, Berufseinsteiger -> voller Anspruch 30, nicht Teilurlaub. */
    public function testNewHireInFirstHalfGetsFullEntitlement(): void {
        $this->newHireEmployee(null, '2026-04-01');

        $this->assertSame(30.0, $this->service->effectiveVacationDays(1, 2026));
    }

    /** Eintritt 1. April, anderswo 5 gewährt -> § 6: 30 − 5 = 25. */
    public function testNewHireInFirstHalfIsReducedByPriorGrant(): void {
        $this->newHireEmployee('5', '2026-04-01');

        $this->assertSame(25.0, $this->service->effectiveVacationDays(1, 2026));
    }

    /** Eintritt 1. April, anderswo mehr als voll gewährt -> nie negativ. */
    public function testNewHireInFirstHalfNeverGoesNegative(): void {
        $this->newHireEmployee('35', '2026-04-01');

        $this->assertSame(0.0, $this->service->effectiveVacationDays(1, 2026));
    }

    /** Grenzfall: Eintritt 1. Juli -> Wartezeit endet am 31.12. -> voller Anspruch. */
    public function testNewHireOnFirstOfJulyGetsFullEntitlement(): void {
        $this->newHireEmployee(null, '2026-07-01');

        $this->assertSame(30.0, $this->service->effectiveVacationDays(1, 2026));
    }

    /** Grenzfall: Eintritt 2. Juli -> Wartezeit nicht mehr erfüllbar -> Teilurlaub. */
    public function testNewHireOnSecondOfJulyGetsProratedEntitlement(): void {
        $this->newHireEmployee(null, '2026-07-02');

        $this->assertSame(13.0, $this->service->effectiveVacationDays(1, 2026));
    }

    /** Folgejahr: kein Eintrittsjahr mehr -> voller Anspruch, unabhängig vom Kennzeichen. */
    public function testNewHireGetsFullEntitlementInFollowingYear(): void {
        $this->newHireEmployee(null);

        $this->assertSame(30.0, $this->service->effectiveVacationDays(1, 2027));
    }

    /**
     * Der eigentliche Zweck: die Kontingentpruefung beim Beantragen muss den
     * Abzug kennen, nicht nur die Anzeige. 20 beantragte Tage passen in 30, aber
     * nicht mehr in die verbleibenden 17,5.
     */
    public function testRequestingMoreThanTheReducedQuotaIsRejected(): void {
        $this->entryYearEmployee(30, $this->nextYear('08-01'), '12.5');

        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        // Bewusst gestubbt, obwohl hier nichts eingefuegt werden darf: faellt der
        // Abzug weg, soll der Test an fail() scheitern und nicht an einem
        // TypeError aus dem ungestubbten Mapper.
        $this->absenceMapper->method('insert')->willReturnArgument(0);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')->willReturn(
            ['draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]
        );
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(20.0);

        try {
            $this->service->create(1, Absence::TYPE_VACATION, $this->nextYear('09-01'), $this->nextYear('09-28'), null, 'BW');
            $this->fail('Expected the quota check to reject the request');
        } catch (ValidationException $e) {
            // Auf das Quota-Feld festnageln: der Test soll nicht versehentlich
            // von einer anderen Validierung gruen gehalten werden.
            $this->assertTrue($e->hasError('vacationQuota'), 'Expected a vacationQuota error, got: ' . json_encode($e->getErrors()));
            $this->assertStringContainsString('17.5', $e->getFieldErrors('vacationQuota')[0]);
        }
    }

    /**
     * Gegenprobe: dieselbe Buchung passt, wenn nichts verbraucht ist.
     */
    public function testRequestingWithinTheFullQuotaIsAccepted(): void {
        $this->entryYearEmployee(30, $this->nextYear('08-01'), null);

        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->absenceMapper->method('insert')->willReturnArgument(0);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')->willReturn(
            ['draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]
        );
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(20.0);

        $absence = $this->service->create(1, Absence::TYPE_VACATION, $this->nextYear('09-01'), $this->nextYear('09-28'), null, 'BW');

        $this->assertSame(Absence::TYPE_VACATION, $absence->getType());
    }

    // ---------------------------------------------------------------------
    // #15: Betriebsferien — zentrale Urlaubsbuchung für alle/ausgewählte MA
    // ---------------------------------------------------------------------

    private function cvEmployee(int $id, string $first, int $vacationDays): \OCA\WorkTime\Db\Employee {
        $e = new \OCA\WorkTime\Db\Employee();
        $e->setId($id);
        $e->setUserId('u' . $id);
        $e->setFirstName($first);
        $e->setLastName('Test');
        $e->setFederalState('BW');
        $e->setVacationDays($vacationDays);
        $e->setIsActive(true);
        return $e;
    }

    public function testCompanyVacationBooksEligibleAndSkipsInsufficient(): void {
        // Emp 1 has 30 vacation days, Emp 2 only 3. The Betriebsferien needs 5.
        $emp1 = $this->cvEmployee(1, 'Anna', 30);
        $emp2 = $this->cvEmployee(2, 'Bea', 3);
        $this->employeeMapper->method('find')->willReturnCallback(
            static fn(int $id) => $id === 1 ? $emp1 : $emp2
        );
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]); // no prior vacation
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]); // no conflicts

        $inserted = [];
        $this->absenceMapper->method('insert')->willReturnCallback(
            static function (Absence $a) use (&$inserted): Absence {
                $a->setId(100 + count($inserted));
                $inserted[] = $a;
                return $a;
            }
        );

        $result = $this->service->createCompanyVacation('2026-08-03', '2026-08-07', [1, 2], 'Betriebsferien', 'admin');

        // Emp 1 booked, Emp 2 skipped (not enough vacation).
        $this->assertCount(1, $result['booked']);
        $this->assertSame(1, $result['booked'][0]['employeeId']);
        $this->assertSame(5.0, $result['booked'][0]['days']);

        $this->assertCount(1, $result['skipped']);
        $this->assertSame(2, $result['skipped'][0]['employeeId']);
        $this->assertSame('insufficient_vacation', $result['skipped'][0]['reason']);

        // Exactly one absence was inserted, marked central + approved vacation.
        $this->assertCount(1, $inserted);
        $this->assertTrue($inserted[0]->isCentral());
        $this->assertSame(Absence::STATUS_APPROVED, $inserted[0]->getStatus());
        $this->assertSame(Absence::TYPE_VACATION, $inserted[0]->getType());
    }

    public function testCompanyVacationSkipsEmployeesWithTimeEntryConflict(): void {
        $emp = $this->cvEmployee(1, 'Anna', 30);
        $this->employeeMapper->method('find')->willReturn($emp);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);

        // A time entry exists in the period → full-day absence conflict (#360).
        $entry = new TimeEntry();
        $entry->setEmployeeId(1);
        $entry->setDate(new DateTime('2026-08-04'));
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([$entry]);
        $this->absenceMapper->expects($this->never())->method('insert');

        $result = $this->service->createCompanyVacation('2026-08-03', '2026-08-07', [1], null, 'admin');

        $this->assertCount(0, $result['booked']);
        $this->assertCount(1, $result['skipped']);
        $this->assertSame('time_entry_conflict', $result['skipped'][0]['reason']);
    }

    // ---------------------------------------------------------------------
    // #15 Stufe 2: Überhang-Behandlung (closure / compensatory / negative)
    // ---------------------------------------------------------------------

    /**
     * Weekday-aware working days (Mon-Fri = 1.0), so the day-walk of the
     * split logic sees realistic single-day values.
     */
    private function mockWeekdayWorkingDays(): void {
        $this->workScheduleService->method('countWorkingDays')->willReturnCallback(
            static function (int $empId, DateTime $start, DateTime $end, array $holidays): float {
                $days = 0.0;
                for ($d = clone $start; $d <= $end; $d->modify('+1 day')) {
                    if ((int)$d->format('N') <= 5) {
                        $days += 1.0;
                    }
                }
                return $days;
            }
        );
    }

    /** @return Absence[] collected inserts */
    private function &collectInserts(): array {
        $inserted = [];
        $this->absenceMapper->method('insert')->willReturnCallback(
            static function (Absence $a) use (&$inserted): Absence {
                $a->setId(100 + count($inserted));
                $inserted[] = $a;
                return $a;
            }
        );
        return $inserted;
    }

    public function testCompanyVacationClosureSplitsWhenQuotaExhausted(): void {
        // 3 remaining vacation days, 5 working days needed → 3 Tage Urlaub
        // (Mo-Mi), 2 Tage Betriebsschließung (Do-Fr).
        $emp = $this->cvEmployee(1, 'Anna', 3);
        $this->employeeMapper->method('find')->willReturn($emp);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $inserted = &$this->collectInserts();

        $result = $this->service->createCompanyVacation(
            '2026-08-03', '2026-08-07', [1], 'Sommer', 'admin', AbsenceService::OVERAGE_CLOSURE
        );

        $this->assertCount(1, $result['booked']);
        $this->assertSame(3.0, $result['booked'][0]['vacationDays']);
        $this->assertSame(2.0, $result['booked'][0]['overageDays']);
        $this->assertSame(5.0, $result['booked'][0]['days']);
        $this->assertCount(0, $result['skipped']);

        $this->assertCount(2, $inserted);
        $this->assertSame(Absence::TYPE_VACATION, $inserted[0]->getType());
        $this->assertSame('2026-08-03', $inserted[0]->getStartDate()->format('Y-m-d'));
        $this->assertSame('2026-08-05', $inserted[0]->getEndDate()->format('Y-m-d'));
        $this->assertSame(3.0, (float)$inserted[0]->getDays());

        $this->assertSame(Absence::TYPE_COMPANY_CLOSURE, $inserted[1]->getType());
        $this->assertSame('2026-08-06', $inserted[1]->getStartDate()->format('Y-m-d'));
        $this->assertSame('2026-08-07', $inserted[1]->getEndDate()->format('Y-m-d'));
        $this->assertSame(2.0, (float)$inserted[1]->getDays());

        // Both entries are approved, central, and tied to the same group.
        foreach ($inserted as $a) {
            $this->assertTrue($a->isCentral());
            $this->assertSame(Absence::STATUS_APPROVED, $a->getStatus());
            $this->assertSame($result['group'], $a->getCentralGroup());
        }
    }

    public function testCompanyVacationClosureBooksSingleVacationEntryWhenQuotaSuffices(): void {
        $emp = $this->cvEmployee(1, 'Anna', 30);
        $this->employeeMapper->method('find')->willReturn($emp);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $inserted = &$this->collectInserts();

        $result = $this->service->createCompanyVacation(
            '2026-08-03', '2026-08-07', [1], null, 'admin', AbsenceService::OVERAGE_CLOSURE
        );

        $this->assertCount(1, $inserted);
        $this->assertSame(Absence::TYPE_VACATION, $inserted[0]->getType());
        $this->assertSame(5.0, (float)$inserted[0]->getDays());
        $this->assertSame(5.0, $result['booked'][0]['vacationDays']);
        $this->assertSame(0.0, $result['booked'][0]['overageDays']);
    }

    public function testCompanyVacationClosureBooksWholePeriodAsClosureWhenNoVacationLeft(): void {
        $emp = $this->cvEmployee(1, 'Anna', 0);
        $this->employeeMapper->method('find')->willReturn($emp);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $inserted = &$this->collectInserts();

        $result = $this->service->createCompanyVacation(
            '2026-08-03', '2026-08-07', [1], null, 'admin', AbsenceService::OVERAGE_CLOSURE
        );

        $this->assertCount(1, $inserted);
        $this->assertSame(Absence::TYPE_COMPANY_CLOSURE, $inserted[0]->getType());
        $this->assertSame('2026-08-03', $inserted[0]->getStartDate()->format('Y-m-d'));
        $this->assertSame('2026-08-07', $inserted[0]->getEndDate()->format('Y-m-d'));
        $this->assertSame(0.0, $result['booked'][0]['vacationDays']);
        $this->assertSame(5.0, $result['booked'][0]['overageDays']);
    }

    public function testCompanyVacationCompensatoryUsesCompensatoryTypeForOverage(): void {
        $emp = $this->cvEmployee(1, 'Anna', 3);
        $this->employeeMapper->method('find')->willReturn($emp);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $inserted = &$this->collectInserts();

        $this->service->createCompanyVacation(
            '2026-08-03', '2026-08-07', [1], null, 'admin', AbsenceService::OVERAGE_COMPENSATORY
        );

        $this->assertCount(2, $inserted);
        $this->assertSame(Absence::TYPE_VACATION, $inserted[0]->getType());
        $this->assertSame(Absence::TYPE_COMPENSATORY, $inserted[1]->getType());
    }

    public function testCompanyVacationNegativeBooksEverythingAsVacation(): void {
        // Only 3 vacation days left, but OVERAGE_NEGATIVE books all 5 as
        // vacation — the account goes into advance on next year.
        $emp = $this->cvEmployee(1, 'Anna', 3);
        $this->employeeMapper->method('find')->willReturn($emp);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $inserted = &$this->collectInserts();

        $result = $this->service->createCompanyVacation(
            '2026-08-03', '2026-08-07', [1], null, 'admin', AbsenceService::OVERAGE_NEGATIVE
        );

        $this->assertCount(1, $inserted);
        $this->assertSame(Absence::TYPE_VACATION, $inserted[0]->getType());
        $this->assertSame(5.0, (float)$inserted[0]->getDays());
        $this->assertCount(0, $result['skipped']);
        $this->assertSame(5.0, $result['booked'][0]['vacationDays']);
    }

    public function testCompanyVacationSplitIsYearAware(): void {
        // 2026-12-28 (Mon) – 2027-01-05 (Tue), 2 vacation days per year.
        // 2026: Mon 28 + Tue 29 vacation, Wed 30 + Thu 31 closure.
        // 2027: fresh quota — Fri 1 + Mon 4 vacation, Tue 5 closure.
        $emp = $this->cvEmployee(1, 'Anna', 2);
        $this->employeeMapper->method('find')->willReturn($emp);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $inserted = &$this->collectInserts();

        $result = $this->service->createCompanyVacation(
            '2026-12-28', '2027-01-05', [1], null, 'admin', AbsenceService::OVERAGE_CLOSURE
        );

        $this->assertCount(4, $inserted);

        $this->assertSame(Absence::TYPE_VACATION, $inserted[0]->getType());
        $this->assertSame('2026-12-28', $inserted[0]->getStartDate()->format('Y-m-d'));
        $this->assertSame('2026-12-29', $inserted[0]->getEndDate()->format('Y-m-d'));

        $this->assertSame(Absence::TYPE_COMPANY_CLOSURE, $inserted[1]->getType());
        $this->assertSame('2026-12-30', $inserted[1]->getStartDate()->format('Y-m-d'));
        $this->assertSame('2026-12-31', $inserted[1]->getEndDate()->format('Y-m-d'));

        $this->assertSame(Absence::TYPE_VACATION, $inserted[2]->getType());
        $this->assertSame('2027-01-01', $inserted[2]->getStartDate()->format('Y-m-d'));
        $this->assertSame('2027-01-04', $inserted[2]->getEndDate()->format('Y-m-d'));

        $this->assertSame(Absence::TYPE_COMPANY_CLOSURE, $inserted[3]->getType());
        $this->assertSame('2027-01-05', $inserted[3]->getStartDate()->format('Y-m-d'));
        $this->assertSame('2027-01-05', $inserted[3]->getEndDate()->format('Y-m-d'));

        $this->assertSame(4.0, $result['booked'][0]['vacationDays']);
        $this->assertSame(3.0, $result['booked'][0]['overageDays']);
    }

    // ---------------------------------------------------------------------
    // #454: Überlappung mit bestehenden persönlichen Abwesenheiten
    // ---------------------------------------------------------------------

    /** A stored, approved absence covering [$start, $end] for findOverlapping stubs. */
    private function cvExistingAbsence(string $start, string $end): Absence {
        $a = new Absence();
        $a->setEmployeeId(1);
        $a->setType(Absence::TYPE_VACATION);
        $a->setStartDate(new DateTime($start));
        $a->setEndDate(new DateTime($end));
        $a->setStatus(Absence::STATUS_APPROVED);
        return $a;
    }

    public function testCompanyVacationSkipsDaysCoveredByExistingAbsence(): void {
        // Mon–Fri Betriebsferien, but the employee already has own vacation
        // Wed–Thu. Only Mon, Tue and Fri get booked; the central entry must not
        // span the already-absent days (would double-count).
        $emp = $this->cvEmployee(1, 'Anna', 30);
        $this->employeeMapper->method('find')->willReturn($emp);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->absenceMapper->method('findOverlapping')->willReturn([
            $this->cvExistingAbsence('2026-08-05', '2026-08-06'),
        ]);
        $inserted = &$this->collectInserts();

        $result = $this->service->createCompanyVacation('2026-08-03', '2026-08-07', [1], null, 'admin');

        $this->assertCount(1, $result['booked']);
        $this->assertSame(3.0, $result['booked'][0]['days']);
        $this->assertSame(3.0, $result['booked'][0]['vacationDays']);
        $this->assertSame(2.0, $result['booked'][0]['skippedDays']);
        $this->assertCount(0, $result['skipped']);

        // Two entries: Mon–Tue and Fri; nothing touching Wed/Thu.
        $this->assertCount(2, $inserted);
        $this->assertSame('2026-08-03', $inserted[0]->getStartDate()->format('Y-m-d'));
        $this->assertSame('2026-08-04', $inserted[0]->getEndDate()->format('Y-m-d'));
        $this->assertSame(2.0, (float)$inserted[0]->getDays());
        $this->assertSame('2026-08-07', $inserted[1]->getStartDate()->format('Y-m-d'));
        $this->assertSame('2026-08-07', $inserted[1]->getEndDate()->format('Y-m-d'));
        $this->assertSame(1.0, (float)$inserted[1]->getDays());
    }

    public function testCompanyVacationSkipsEmployeeFullyCoveredByExistingAbsence(): void {
        // The whole Betriebsferien range is already the employee's own absence.
        $emp = $this->cvEmployee(1, 'Anna', 30);
        $this->employeeMapper->method('find')->willReturn($emp);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->absenceMapper->method('findOverlapping')->willReturn([
            $this->cvExistingAbsence('2026-08-03', '2026-08-07'),
        ]);
        $this->absenceMapper->expects($this->never())->method('insert');

        $result = $this->service->createCompanyVacation('2026-08-03', '2026-08-07', [1], null, 'admin');

        $this->assertCount(0, $result['booked']);
        $this->assertCount(1, $result['skipped']);
        $this->assertSame('absence_conflict', $result['skipped'][0]['reason']);
    }

    public function testCompanyVacationDoesNotSkipDaysCoveredByRejectedAbsence(): void {
        // A rejected request is not an actual absence — the employee worked
        // those days, so the central booking must still cover the full period.
        $emp = $this->cvEmployee(1, 'Anna', 30);
        $this->employeeMapper->method('find')->willReturn($emp);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $rejected = $this->cvExistingAbsence('2026-08-05', '2026-08-06');
        $rejected->setStatus(Absence::STATUS_REJECTED);
        $this->absenceMapper->method('findOverlapping')->willReturn([$rejected]);
        $inserted = &$this->collectInserts();

        $result = $this->service->createCompanyVacation('2026-08-03', '2026-08-07', [1], null, 'admin');

        $this->assertCount(1, $result['booked']);
        $this->assertSame(5.0, $result['booked'][0]['days']);
        $this->assertSame(0.0, $result['booked'][0]['skippedDays']);
        $this->assertCount(1, $inserted);
        $this->assertSame('2026-08-03', $inserted[0]->getStartDate()->format('Y-m-d'));
        $this->assertSame('2026-08-07', $inserted[0]->getEndDate()->format('Y-m-d'));
    }

    public function testCompanyVacationClosureDoesNotSpanExistingAbsence(): void {
        // 3 vacation days left, own absence on Wed. Bookable: Mon, Tue, Thu, Fri.
        // Mon/Tue/Thu = vacation (quota), Fri = closure. The Wed block forces a
        // segment boundary so no entry spans it.
        $emp = $this->cvEmployee(1, 'Anna', 3);
        $this->employeeMapper->method('find')->willReturn($emp);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->absenceMapper->method('findOverlapping')->willReturn([
            $this->cvExistingAbsence('2026-08-05', '2026-08-05'),
        ]);
        $inserted = &$this->collectInserts();

        $result = $this->service->createCompanyVacation(
            '2026-08-03', '2026-08-07', [1], null, 'admin', AbsenceService::OVERAGE_CLOSURE
        );

        $this->assertSame(3.0, $result['booked'][0]['vacationDays']);
        $this->assertSame(1.0, $result['booked'][0]['overageDays']);
        $this->assertSame(1.0, $result['booked'][0]['skippedDays']);

        // Mon–Tue vacation, Thu vacation, Fri closure — none covering Wed.
        $this->assertCount(3, $inserted);
        $this->assertSame(Absence::TYPE_VACATION, $inserted[0]->getType());
        $this->assertSame('2026-08-03', $inserted[0]->getStartDate()->format('Y-m-d'));
        $this->assertSame('2026-08-04', $inserted[0]->getEndDate()->format('Y-m-d'));
        $this->assertSame(Absence::TYPE_VACATION, $inserted[1]->getType());
        $this->assertSame('2026-08-06', $inserted[1]->getStartDate()->format('Y-m-d'));
        $this->assertSame('2026-08-06', $inserted[1]->getEndDate()->format('Y-m-d'));
        $this->assertSame(Absence::TYPE_COMPANY_CLOSURE, $inserted[2]->getType());
        $this->assertSame('2026-08-07', $inserted[2]->getStartDate()->format('Y-m-d'));
        $this->assertSame('2026-08-07', $inserted[2]->getEndDate()->format('Y-m-d'));
    }

    private function cvBlockEntry(int $id, int $employeeId, string $start, string $end, string $group = 'g1'): Absence {
        $a = new Absence();
        $a->setId($id);
        $a->setEmployeeId($employeeId);
        $a->setType(Absence::TYPE_VACATION);
        $a->setStartDate(new DateTime($start));
        $a->setEndDate(new DateTime($end));
        $a->setNote('Betriebsferien');
        $a->setIsCentral(1);
        $a->setCentralGroup($group);
        $a->setStatus(Absence::STATUS_APPROVED);
        return $a;
    }

    public function testRemoveEmployeeFromCompanyVacationDeletesOnlyThatEmployeesEntriesWithAudit(): void {
        $e1a = $this->cvBlockEntry(11, 1, '2026-08-03', '2026-08-05');
        $e1b = $this->cvBlockEntry(12, 1, '2026-08-06', '2026-08-07');
        $e2 = $this->cvBlockEntry(13, 2, '2026-08-03', '2026-08-07');
        $this->absenceMapper->method('findCentralByGroup')->with('g1')->willReturn([$e1a, $e1b, $e2]);

        $deleted = [];
        $this->absenceMapper->method('delete')->willReturnCallback(
            static function (Absence $a) use (&$deleted): Absence {
                $deleted[] = $a->getId();
                return $a;
            }
        );
        $this->auditLogService->expects($this->exactly(2))->method('logDelete')
            ->with('admin', 'absence', $this->logicalOr(11, 12), $this->anything());

        $count = $this->service->removeEmployeeFromCompanyVacation('g1', 1, 'admin');

        $this->assertSame(2, $count);
        $this->assertSame([11, 12], $deleted);
    }

    public function testRemoveEmployeeFromCompanyVacationThrowsWhenNotInBlock(): void {
        $this->absenceMapper->method('findCentralByGroup')->willReturn([$this->cvBlockEntry(13, 2, '2026-08-03', '2026-08-07')]);
        $this->absenceMapper->expects($this->never())->method('delete');

        $this->expectException(\OCA\WorkTime\Service\NotFoundException::class);
        $this->service->removeEmployeeFromCompanyVacation('g1', 1, 'admin');
    }

    public function testRemovedEmployeeGetsVacationAccountBack(): void {
        $emp = $this->cvEmployee(1, 'Anna', 30);
        $this->employeeMapper->method('find')->willReturn($emp);
        $entry = $this->cvBlockEntry(11, 1, '2026-08-03', '2026-08-07');
        $entry->setDays('5');
        $booked = [$entry];
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturnCallback(
            static function () use (&$booked): array {
                return $booked;
            }
        );
        $this->absenceMapper->method('findCentralByGroup')->willReturn([$entry]);
        $this->absenceMapper->method('delete')->willReturnCallback(
            static function (Absence $a) use (&$booked): Absence {
                $booked = [];
                return $a;
            }
        );

        $before = $this->remaining(2026);
        $this->service->removeEmployeeFromCompanyVacation('g1', 1, 'admin');

        $this->assertSame(5.0, $this->remaining(2026) - $before);
    }

    public function testAddEmployeesToCompanyVacationBooksIntoSameGroupAndPeriod(): void {
        $this->absenceMapper->method('findCentralByGroup')->with('g1')->willReturn([
            $this->cvBlockEntry(11, 1, '2026-08-03', '2026-08-07'),
        ]);
        $emp2 = $this->cvEmployee(2, 'Bea', 30);
        $this->employeeMapper->method('find')->willReturn($emp2);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $inserted = &$this->collectInserts();

        $result = $this->service->addEmployeesToCompanyVacation('g1', [2], '2026-08-03', '2026-08-07', 'admin');

        $this->assertSame('g1', $result['group']);
        $this->assertCount(1, $result['booked']);
        $this->assertCount(1, $inserted);
        $this->assertSame('g1', $inserted[0]->getCentralGroup());
        $this->assertSame(2, $inserted[0]->getEmployeeId());
        $this->assertSame('2026-08-03', $inserted[0]->getStartDate()->format('Y-m-d'));
        $this->assertSame('2026-08-07', $inserted[0]->getEndDate()->format('Y-m-d'));
        $this->assertSame('Betriebsferien', $inserted[0]->getNote());
    }

    public function testAddEmployeesToCompanyVacationBooksTheGivenRangeNotTheEntryRange(): void {
        $this->absenceMapper->method('findCentralByGroup')->willReturn([
            $this->cvBlockEntry(11, 1, '2026-08-05', '2026-08-07'),
            $this->cvBlockEntry(12, 3, '2026-08-04', '2026-08-06'),
        ]);
        $this->employeeMapper->method('find')->willReturn($this->cvEmployee(2, 'Bea', 30));
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $inserted = &$this->collectInserts();

        $this->service->addEmployeesToCompanyVacation('g1', [2], '2026-08-03', '2026-08-07', 'admin');

        $this->assertCount(1, $inserted);
        $this->assertSame('2026-08-03', $inserted[0]->getStartDate()->format('Y-m-d'));
        $this->assertSame('2026-08-07', $inserted[0]->getEndDate()->format('Y-m-d'));
    }

    /**
     * @dataProvider invalidRangeProvider
     */
    public function testAddEmployeesToCompanyVacationRejectsInvalidRange(string $start, string $end): void {
        $this->absenceMapper->method('findCentralByGroup')->willReturn([
            $this->cvBlockEntry(11, 1, '2026-08-03', '2026-08-07'),
        ]);
        $this->absenceMapper->expects($this->never())->method('insert');

        $this->expectException(ValidationException::class);
        $this->service->addEmployeesToCompanyVacation('g1', [2], $start, $end, 'admin');
    }

    public static function invalidRangeProvider(): array {
        return [
            'start not a date' => ['nope', '2026-08-07'],
            'end not a date' => ['2026-08-03', '2026-02-30'],
            'start after end' => ['2026-08-08', '2026-08-07'],
        ];
    }

    public function testAddEmployeesToCompanyVacationTakesNoteFromFirstNonEmptyEntry(): void {
        $first = $this->cvBlockEntry(11, 1, '2026-08-03', '2026-08-07');
        $first->setNote(null);
        $second = $this->cvBlockEntry(12, 3, '2026-08-03', '2026-08-07');
        $second->setNote('Sommerpause');
        $this->absenceMapper->method('findCentralByGroup')->willReturn([$first, $second]);
        $this->employeeMapper->method('find')->willReturn($this->cvEmployee(2, 'Bea', 30));
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $inserted = &$this->collectInserts();

        $this->service->addEmployeesToCompanyVacation('g1', [2], '2026-08-03', '2026-08-07', 'admin');

        $this->assertSame('Sommerpause', $inserted[0]->getNote());
    }

    public function testAddEmployeesToCompanyVacationWritesAuditEntry(): void {
        $this->absenceMapper->method('findCentralByGroup')->willReturn([
            $this->cvBlockEntry(11, 1, '2026-08-03', '2026-08-07'),
        ]);
        $this->employeeMapper->method('find')->willReturn($this->cvEmployee(2, 'Bea', 30));
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->collectInserts();
        $this->auditLogService->expects($this->once())->method('logCreate')
            ->with('admin', 'absence', $this->anything(), $this->anything());

        $this->service->addEmployeesToCompanyVacation('g1', [2], '2026-08-03', '2026-08-07', 'admin');
    }

    public function testAddEmployeesToCompanyVacationAppliesSkipRules(): void {
        $this->absenceMapper->method('findCentralByGroup')->willReturn([
            $this->cvBlockEntry(11, 1, '2026-08-03', '2026-08-07'),
        ]);
        $emp2 = $this->cvEmployee(2, 'Bea', 3);
        $this->employeeMapper->method('find')->willReturn($emp2);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->absenceMapper->expects($this->never())->method('insert');

        $result = $this->service->addEmployeesToCompanyVacation('g1', [2], '2026-08-03', '2026-08-07', 'admin');

        $this->assertCount(0, $result['booked']);
        $this->assertSame('insufficient_vacation', $result['skipped'][0]['reason']);
    }

    public function testAddEmployeesToCompanyVacationSkipsEmployeesAlreadyInBlock(): void {
        $this->absenceMapper->method('findCentralByGroup')->willReturn([
            $this->cvBlockEntry(11, 1, '2026-08-03', '2026-08-07'),
        ]);
        $this->employeeMapper->method('find')->willReturn($this->cvEmployee(1, 'Anna', 30));
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->mockWeekdayWorkingDays();
        $this->absenceMapper->expects($this->never())->method('insert');

        $result = $this->service->addEmployeesToCompanyVacation('g1', [1], '2026-08-03', '2026-08-07', 'admin');

        $this->assertCount(0, $result['booked']);
        $this->assertSame('already_in_block', $result['skipped'][0]['reason']);
    }

    public function testAddEmployeesToCompanyVacationNeverMeansAllWhenListEmpty(): void {
        $this->absenceMapper->method('findCentralByGroup')->willReturn([
            $this->cvBlockEntry(11, 1, '2026-08-03', '2026-08-07'),
        ]);
        $this->employeeMapper->expects($this->never())->method('findAllActive');

        $this->expectException(\OCA\WorkTime\Service\ValidationException::class);
        $this->service->addEmployeesToCompanyVacation('g1', [], '2026-08-03', '2026-08-07', 'admin');
    }

    public function testAddEmployeesToUnknownCompanyVacationThrowsNotFound(): void {
        $this->absenceMapper->method('findCentralByGroup')->willReturn([]);

        $this->expectException(\OCA\WorkTime\Service\NotFoundException::class);
        $this->service->addEmployeesToCompanyVacation('nope', [2], '2026-08-03', '2026-08-07', 'admin');
    }

    public function testRemovingFromCompanyVacationNeverTouchesPaidRelease(): void {
        $paid = $this->cvBlockEntry(21, 1, '2026-08-03', '2026-08-03', 'p1');
        $paid->setType(Absence::TYPE_PAID_RELEASE);
        $this->absenceMapper->method('findCentralByGroup')->willReturn([$paid]);
        $this->absenceMapper->expects($this->never())->method('delete');

        $this->expectException(\OCA\WorkTime\Service\NotFoundException::class);
        $this->service->removeEmployeeFromCompanyVacation('p1', 1, 'admin');
    }

    public function testAddingToAPaidReleaseGroupAsCompanyVacationThrowsNotFound(): void {
        $paid = $this->cvBlockEntry(21, 1, '2026-08-03', '2026-08-03', 'p1');
        $paid->setType(Absence::TYPE_PAID_RELEASE);
        $this->absenceMapper->method('findCentralByGroup')->willReturn([$paid]);
        $this->absenceMapper->expects($this->never())->method('insert');

        $this->expectException(\OCA\WorkTime\Service\NotFoundException::class);
        $this->service->addEmployeesToCompanyVacation('p1', [2], '2026-08-03', '2026-08-03', 'admin');
    }

    public function testCompanyVacationRejectsInvalidOverageOption(): void {
        $this->expectException(ValidationException::class);
        $this->service->createCompanyVacation('2026-08-03', '2026-08-07', [1], null, 'admin', 'whatever');
    }

    public function testCreateRejectsCompanyClosureType(): void {
        $this->expectActiveEmployee();
        // Betriebsschließung ist nicht beantragbar — nur der zentrale Weg darf sie setzen.
        $this->absenceMapper->expects($this->never())->method('insert');

        $this->expectException(ValidationException::class);
        $this->service->create(1, Absence::TYPE_COMPANY_CLOSURE, '2026-08-03', '2026-08-07');
    }

    // ---------------------------------------------------------------------
    // #443 A: a REJECTED vacation request must not consume the yearly quota
    // ---------------------------------------------------------------------

    private function vacation(string $status, string $start, string $end, string $days): Absence {
        $a = $this->makeAbsence(Absence::TYPE_VACATION, $status, new DateTime($start), new DateTime($end));
        $a->setDays($days);
        return $a;
    }

    private function remaining(int $year): float {
        $m = new \ReflectionMethod($this->service, 'remainingVacationDays');
        $m->setAccessible(true);
        return $m->invoke($this->service, 1, $year, 'BY', null);
    }

    public function testRejectedVacationDoesNotConsumeQuota(): void {
        $emp = new Employee();
        $emp->setId(1);
        $emp->setVacationDays(30);
        $this->employeeMapper->method('find')->willReturn($emp);
        // The only vacation of the year was REJECTED — the days must be released.
        $this->absenceMapper->method('findByEmployeeAndYear')
            ->willReturn([$this->vacation(Absence::STATUS_REJECTED, '2026-03-02', '2026-03-06', '5.00')]);

        $this->assertSame(30.0, $this->remaining(2026));
    }

    public function testApprovedVacationConsumesQuota(): void {
        // Control: an APPROVED vacation of the same length DOES reduce the quota.
        $emp = new Employee();
        $emp->setId(1);
        $emp->setVacationDays(30);
        $this->employeeMapper->method('find')->willReturn($emp);
        $this->absenceMapper->method('findByEmployeeAndYear')
            ->willReturn([$this->vacation(Absence::STATUS_APPROVED, '2026-03-02', '2026-03-06', '5.00')]);

        $this->assertSame(25.0, $this->remaining(2026));
    }

    // ---------------------------------------------------------------------
    // #500: the request-time quota must include the previous-year carryover,
    // exactly like the overview the employee sees. Without it a request the
    // overview shows as covered was wrongly rejected.
    // ---------------------------------------------------------------------

    public function testRemainingVacationIncludesCarryover(): void {
        // Reporter's case: 30 base + 16 carryover − 27 approved = 19 remaining.
        // The buggy code returned 30 − 27 = 3 and blocked the request.
        $emp = new Employee();
        $emp->setId(1);
        $emp->setVacationDays(30);
        $this->employeeMapper->method('find')->willReturn($emp);
        $this->carryoverService->method('getVacationCarryoverDays')->willReturn(16.0);
        $this->absenceMapper->method('findByEmployeeAndYear')
            ->willReturn([$this->vacation(Absence::STATUS_APPROVED, '2026-01-05', '2026-02-10', '27.00')]);

        $this->assertSame(19.0, $this->remaining(2026));
    }

    public function testRemainingVacationCountsHalfDayCarryoverExactly(): void {
        // #525: the carryover is entered and stored with half-day precision
        // (step 0.5, DECIMAL(4,1)). It must be counted exactly in the quota, not
        // rounded to a whole day — otherwise the charged and the displayed
        // carryover disagree and a half day appears or vanishes.
        $emp = new Employee();
        $emp->setId(1);
        $emp->setVacationDays(30);
        $this->employeeMapper->method('find')->willReturn($emp);
        $this->carryoverService->method('getVacationCarryoverDays')->willReturn(15.5);
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);

        // 30 + 15.5 = 45.5, nothing used — no rounding to 46.
        $this->assertSame(45.5, $this->remaining(2026));
    }

    public function testRemainingVacationUsesTheYearsOwnEntitlement(): void {
        // #501: the employee's cache field holds today's profile (30), but in
        // 2024 the profile granted only 20 days. The quota for a 2024 request
        // must use 20 — the same figure the overview shows for 2024 — not the
        // cached 30. The buggy code returned 30 and would wave through requests
        // the overview shows as over budget.
        $emp = new Employee();
        $emp->setId(1);
        $emp->setVacationDays(30); // cache = today's profile
        $this->employeeMapper->method('find')->willReturn($emp);
        // In 2024 the profile granted only 20 days, unlike today's cached 30.
        $this->scheduleEntitlementByYear = [2024 => 20];
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);

        $this->assertSame(20.0, $this->remaining(2024));
    }

    // ---------------------------------------------------------------------
    // #443 B: a REJECTED absence must not block a new/overlapping request
    // ---------------------------------------------------------------------

    private function validateOverlap(string $existingStatus): array {
        $existing = $this->makeAbsence(Absence::TYPE_VACATION, $existingStatus, new DateTime('2026-03-02'), new DateTime('2026-03-06'));
        $this->absenceMapper->method('findOverlapping')->willReturn([$existing]);

        $m = new \ReflectionMethod($this->service, 'validate');
        $m->setAccessible(true);
        return $m->invoke($this->service, 1, Absence::TYPE_VACATION, new DateTime('2026-03-02'), new DateTime('2026-03-06'), null, 1.0);
    }

    public function testRejectedAbsenceDoesNotBlockOverlappingRequest(): void {
        $errors = $this->validateOverlap(Absence::STATUS_REJECTED);
        $this->assertArrayNotHasKey('startDate', $errors);
    }

    public function testPendingAbsenceBlocksOverlappingRequest(): void {
        // Control: a still-standing (pending) absence DOES block.
        $errors = $this->validateOverlap(Absence::STATUS_PENDING);
        $this->assertArrayHasKey('startDate', $errors);
    }

    // ---------------------------------------------------------------------
    // #443 D: approving a full-day absence must re-check time-entry conflicts
    // ---------------------------------------------------------------------

    public function testApproveBlocksWhenTimeEntriesExistOnFullDayAbsence(): void {
        $absence = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_PENDING, new DateTime('2026-03-02'), new DateTime('2026-03-02'));
        $this->absenceMapper->method('find')->willReturn($absence);
        // A time entry was booked on the day while the absence was still pending.
        $entry = new TimeEntry();
        $entry->setDate(new DateTime('2026-03-02'));
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([$entry]);
        // The approval must be refused — no status flip.
        $this->absenceMapper->expects($this->never())->method('update');

        $this->expectException(ValidationException::class);
        $this->service->approve(99, 1, 'admin');
    }

    public function testApproveSucceedsWithoutTimeEntryConflict(): void {
        // Control: no entries on the day → approval goes through.
        $absence = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_PENDING, new DateTime('2026-03-02'), new DateTime('2026-03-02'));
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->absenceMapper->method('update')->willReturnArgument(0);

        $result = $this->service->approve(99, 1, 'admin');
        $this->assertSame(Absence::STATUS_APPROVED, $result->getStatus());
    }

    public function testSupervisorCannotApproveOnceTheCarryoverIsBooked(): void {
        $absence = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_PENDING, new DateTime('2026-12-28'), new DateTime('2027-01-04'));
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->carryoverService->expects($this->once())->method('bookedCarryoverYear')
            ->with($absence->getEmployeeId(), $absence->getStartDate(), $absence->getEndDate())->willReturn(2027);
        $this->absenceMapper->expects($this->never())->method('update');

        $this->expectException(ForbiddenException::class);
        $this->expectExceptionMessage('Der Übertrag ins Jahr 2027 ist schon durchgeführt. Genehmigen kann nur noch HR oder Admin.');
        $this->service->approve(99, 1, 'chef');
    }

    public function testHrMayApproveDespiteABookedCarryover(): void {
        $absence = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_PENDING, new DateTime('2026-12-28'), new DateTime('2026-12-28'));
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->carryoverService->method('bookedCarryoverYear')->willReturn(2027);
        $this->absenceMapper->method('update')->willReturnArgument(0);

        $this->assertSame(Absence::STATUS_APPROVED, $this->service->approve(99, 1, 'hr', true)->getStatus());
    }

    // ---------------------------------------------------------------------
    // #665: approving a full-day absence must also see a RUNNING punch, not
    // only committed entries — otherwise the punch is trapped afterwards.
    // ---------------------------------------------------------------------

    private function makeActivePunch(string $startedAt): ActivePunch {
        $punch = new ActivePunch();
        $punch->setEmployeeId(1);
        $punch->setStartedAt(new DateTime($startedAt));
        return $punch;
    }

    public function testApproveBlocksWhenPunchRunningOnAbsenceDay(): void {
        $absence = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_PENDING, new DateTime('2026-03-02'), new DateTime('2026-03-02'));
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->activePunchMapper->method('findByEmployeeOrNull')->willReturn($this->makeActivePunch('2026-03-02 09:00:00'));
        // No status flip: the approval is refused.
        $this->absenceMapper->expects($this->never())->method('update');

        $this->expectException(ValidationException::class);
        $this->service->approve(99, 1, 'admin');
    }

    public function testApproveAllowsWhenPunchOnDifferentDay(): void {
        $absence = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_PENDING, new DateTime('2026-03-02'), new DateTime('2026-03-02'));
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        // Punch is from another day — no conflict with this absence.
        $this->activePunchMapper->method('findByEmployeeOrNull')->willReturn($this->makeActivePunch('2026-03-01 09:00:00'));
        $this->absenceMapper->method('update')->willReturnArgument(0);

        $this->assertSame(Absence::STATUS_APPROVED, $this->service->approve(99, 1, 'admin')->getStatus());
    }

    public function testApproveAllowsHalfDayDespiteRunningPunch(): void {
        $absence = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_PENDING, new DateTime('2026-03-02'), new DateTime('2026-03-02'));
        $absence->setScope('0.50');
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->activePunchMapper->method('findByEmployeeOrNull')->willReturn($this->makeActivePunch('2026-03-02 09:00:00'));
        $this->absenceMapper->method('update')->willReturnArgument(0);

        // A half day coexists with work — no punch block.
        $this->assertSame(Absence::STATUS_APPROVED, $this->service->approve(99, 1, 'admin')->getStatus());
    }

    public function testApproveAllowsHourlySickDespiteRunningPunch(): void {
        $absence = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_PENDING, new DateTime('2026-03-02'), new DateTime('2026-03-02'));
        $absence->setAbsenceMinutes(300);
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->activePunchMapper->method('findByEmployeeOrNull')->willReturn($this->makeActivePunch('2026-03-02 09:00:00'));
        $this->absenceMapper->method('update')->willReturnArgument(0);

        // Hourly sick coexists with work — no punch block.
        $this->assertSame(Absence::STATUS_APPROVED, $this->service->approve(99, 1, 'admin')->getStatus());
    }

    public function testApproveAllowsVacationWithEmergencyWorkEnabledDespiteRunningPunch(): void {
        $absence = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_PENDING, new DateTime('2026-03-02'), new DateTime('2026-03-02'));
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->activePunchMapper->method('findByEmployeeOrNull')->willReturn($this->makeActivePunch('2026-03-02 09:00:00'));
        // Emergency work on: once approved the punch becomes emergency work (#664/#626)
        // and punchOut succeeds, so approval must NOT be blocked.
        $this->companySettingsService->method('isEmergencyWorkEnabled')->willReturn(true);
        $this->absenceMapper->method('update')->willReturnArgument(0);

        $this->assertSame(Absence::STATUS_APPROVED, $this->service->approve(99, 1, 'admin')->getStatus());
    }

    public function testCreateBlocksFullDaySickWhenPunchRunning(): void {
        // An informational absence (Krank) is approved on create, so a full day of
        // it must not slip past the running-punch guard the way approve() would.
        $this->primeSuccessfulCreate();
        $day = $this->currentMonthDate('11')->format('Y-m-d');
        $this->activePunchMapper->method('findByEmployeeOrNull')->willReturn($this->makeActivePunch($day . ' 09:00:00'));

        $this->expectException(ValidationException::class);
        $this->createSick($day, $day, null);
    }

    // ---------------------------------------------------------------------
    // #717: Neurechnung zukünftiger Urlaube bei Profiländerung
    // ---------------------------------------------------------------------

    private function futureVacation(string $start, string $end, string $storedDays, float $scope = 1.0): Absence {
        $vac = new Absence();
        $vac->setId(10);
        $vac->setEmployeeId(1);
        $vac->setType(Absence::TYPE_VACATION);
        $vac->setStatus(Absence::STATUS_APPROVED);
        $vac->setStartDate(new \DateTime($start));
        $vac->setEndDate(new \DateTime($end));
        $vac->setDays($storedDays);
        $vac->setScopeValue($scope);
        return $vac;
    }

    private function employeeForRecompute(): Employee {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setFederalState('BW');
        $employee->setVacationDays(30);
        return $employee;
    }

    public function testRecomputeUpdatesStaleFutureVacationAfterProfileChange(): void {
        // Vacation was booked under a 2-day-week profile (stored days = 2). The
        // profile later changes to 4 working days in that week → deduction must
        // be refreshed to 4.
        $this->employeeMapper->method('find')->willReturn($this->employeeForRecompute());
        $this->absenceMapper->method('findFutureVacationByEmployee')
            ->willReturn([$this->futureVacation('2099-06-01', '2099-06-07', '2.00')]);
        // #724: quota re-check after the rewrite — plenty left, no warning.
        $this->carryoverService->method('getVacationCarryoverDays')->willReturn(0.0);
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(4.0);

        $captured = null;
        $this->absenceMapper->expects($this->once())->method('update')
            ->willReturnCallback(function (Absence $a) use (&$captured) {
                $captured = $a;
                return $a;
            });

        $result = $this->service->recomputeFutureVacationDays(1);

        $this->assertSame(1, $result['updated']);
        $this->assertSame([], $result['quotaWarnings']);
        $this->assertSame('4.00', $captured->getDays());
    }

    private function employeeWithId(int $id): Employee {
        $employee = $this->employeeForRecompute();
        $employee->setId($id);
        return $employee;
    }

    public function testRecomputeForAllActiveEmployeesRefreshesEachOne(): void {
        $this->employeeMapper->method('findAllActive')->willReturn([$this->employeeWithId(1), $this->employeeWithId(2)]);
        $this->employeeMapper->method('find')->willReturnCallback(fn (int $id) => $this->employeeWithId($id));
        $this->absenceMapper->expects($this->exactly(2))->method('findFutureVacationByEmployee')
            ->willReturnCallback(fn () => [$this->futureVacation('2099-12-23', '2100-01-03', '5.00')]);
        $this->carryoverService->method('getVacationCarryoverDays')->willReturn(0.0);
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(4.0);
        $this->absenceMapper->expects($this->exactly(2))->method('update')->willReturnArgument(0);

        $this->assertSame(2, $this->service->recomputeFutureVacationDaysForAll());
    }

    public function testRecomputeForAllFailsAsAWholeSoTheCallerCanRollBack(): void {
        $this->employeeMapper->method('findAllActive')->willReturn([$this->employeeWithId(1), $this->employeeWithId(2)]);
        $this->employeeMapper->method('find')->willThrowException(new \RuntimeException('broken'));
        $this->absenceMapper->expects($this->never())->method('update');

        $this->expectExceptionMessage('broken');
        $this->service->recomputeFutureVacationDaysForAll();
    }

    public function testRecomputeAuditsEveryRewrittenVacation(): void {
        $this->employeeMapper->method('find')->willReturn($this->employeeForRecompute());
        $this->absenceMapper->method('findFutureVacationByEmployee')
            ->willReturn([$this->futureVacation('2099-06-01', '2099-06-07', '2.00'), $this->futureVacation('2099-07-06', '2099-07-12', '4.00')]);
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(4.0);
        $this->auditLogService->expects($this->once())->method('logUpdate')->with(
            'hr', 'absence', 10,
            $this->callback(static fn (array $old): bool => (float)$old['days'] === 2.0),
            $this->callback(static fn (array $new): bool => (float)$new['days'] === 4.0 && $new['reason'] === 'Arbeitstage neu berechnet'),
        );

        $this->assertSame(1, $this->service->recomputeFutureVacationDays(1, 'hr')['updated']);
    }

    private function stateHoliday(string $day, string $state): Holiday {
        $holiday = new Holiday();
        $holiday->setDate(new \DateTime($day));
        $holiday->setFederalState($state);
        $holiday->setScopeValue(1.0);
        return $holiday;
    }

    /**
     * Saxon employee with vacation over 18 Nov 2026; the schedule counts Monday to Friday minus holidays.
     *
     * @param list<Absence> $absences
     */
    private function expectBackfill(array $absences, string $employeeState = 'SN', ?Holiday $holiday = null, bool $active = true): void {
        $holiday ??= $this->stateHoliday('2026-11-18', 'SN');
        $employee = $this->employeeWithId(1);
        $employee->setFederalState($employeeState);
        $employee->setIsActive($active);
        $this->employeeMapper->method('findAll')->willReturn([$employee]);
        $this->employeeMapper->method('findAllActive')->willReturn($active ? [$employee] : []);
        $this->holidayService->method('backfillLegalHolidays')->willReturn(['added' => 1, 'holidays' => [$holiday]]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([$holiday]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn($absences);
        $this->workScheduleService->method('countWorkingDays')->willReturnCallback(
            function (int $id, \DateTime $start, \DateTime $end, array $holidays): float {
                $scopes = [];
                foreach ($holidays as $h) {
                    $scopes[$h->getDate()->format('Y-m-d')] = $h->getScopeValue();
                }
                $sum = 0.0;
                for ($d = clone $start; $d <= $end; $d->modify('+1 day')) {
                    $sum += (int)$d->format('N') <= 5 ? 1.0 - ($scopes[$d->format('Y-m-d')] ?? 0.0) : 0.0;
                }
                return $sum;
            }
        );
    }

    public function testBackfillRecountsPastApprovedVacationAndAuditsIt(): void {
        $vacation = $this->futureVacation('2026-11-16', '2026-11-20', '5.00');
        $this->expectBackfill([$vacation]);
        $this->absenceMapper->expects($this->once())->method('update')->willReturnArgument(0);
        $this->auditLogService->expects($this->once())->method('logUpdate')->with(
            'system', 'absence', 10,
            $this->callback(static fn (array $old): bool => (float)$old['days'] === 5.0),
            $this->callback(static fn (array $new): bool => (float)$new['days'] === 4.0 && str_contains($new['reason'], '18.11.2026')),
        );
        $this->db->expects($this->once())->method('commit');

        $this->assertSame(['added' => 1, 'recounted' => 1], $this->service->backfillLegalHolidays());
        $this->assertSame('4.00', $vacation->getDays());
    }

    public function testBackfillRecountsHalfDayVacation(): void {
        $vacation = $this->futureVacation('2026-11-18', '2026-11-18', '0.50', 0.5);
        $this->expectBackfill([$vacation]);

        $this->service->backfillLegalHolidays();

        $this->assertSame('0.00', $vacation->getDays());
    }

    public function testBackfillRecountsRestingEmployees(): void {
        $vacation = $this->futureVacation('2026-11-16', '2026-11-20', '5.00');
        $this->expectBackfill([$vacation], 'SN', null, false);

        $this->assertSame(1, $this->service->backfillLegalHolidays()['recounted']);
    }

    /** @return array<string, array{string, string, string}> type, status, employee state */
    public static function notRecountedProvider(): array {
        return [
            'rejected vacation' => [Absence::TYPE_VACATION, Absence::STATUS_REJECTED, 'SN'],
            'cancelled vacation' => [Absence::TYPE_VACATION, Absence::STATUS_CANCELLED, 'SN'],
            'sick leave' => [Absence::TYPE_SICK, Absence::STATUS_APPROVED, 'SN'],
            'other state' => [Absence::TYPE_VACATION, Absence::STATUS_APPROVED, 'BW'],
        ];
    }

    /** @dataProvider notRecountedProvider */
    public function testBackfillLeavesOtherAbsencesAlone(string $type, string $status, string $state): void {
        $absence = $this->futureVacation('2026-11-16', '2026-11-20', '5.00');
        $absence->setType($type);
        $absence->setStatus($status);
        $this->expectBackfill([$absence], $state);
        $this->absenceMapper->expects($this->never())->method('update');

        $this->assertSame(0, $this->service->backfillLegalHolidays()['recounted']);
    }

    public function testBackfillIgnoresAHolidayOnANonWorkingDay(): void {
        $vacation = $this->futureVacation('2026-03-02', '2026-03-13', '12.00');
        $this->expectBackfill([$vacation], 'BE', $this->stateHoliday('2026-03-08', 'BE'));
        $this->absenceMapper->expects($this->never())->method('update');

        $this->assertSame(0, $this->service->backfillLegalHolidays()['recounted']);
    }

    public function testBackfillNeverRaisesTheDeductedDays(): void {
        $vacation = $this->futureVacation('2026-11-16', '2026-11-20', '3.00');
        $this->expectBackfill([$vacation]);
        $this->absenceMapper->expects($this->never())->method('update');

        $this->assertSame(0, $this->service->backfillLegalHolidays()['recounted']);
        $this->assertSame('3.00', $vacation->getDays());
    }

    public function testBackfillRollsBackWhenTheRecountFails(): void {
        $this->expectBackfill([$this->futureVacation('2026-11-16', '2026-11-20', '5.00')]);
        $this->absenceMapper->method('update')->willThrowException(new \RuntimeException('db down'));
        $this->db->expects($this->once())->method('rollBack');
        $this->db->expects($this->never())->method('commit');

        $this->expectException(\RuntimeException::class);
        $this->service->backfillLegalHolidays();
    }

    public function testRecomputeLeavesPastVacationUntouched(): void {
        // A past vacation must not be rewritten, even if the schedule now differs.
        // The mapper filters to the future, but the service keeps a defensive
        // guard; feed it a past record to prove the guard still holds.
        $this->employeeMapper->method('find')->willReturn($this->employeeForRecompute());
        $this->absenceMapper->method('findFutureVacationByEmployee')
            ->willReturn([$this->futureVacation('2000-06-01', '2000-06-07', '2.00')]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(4.0);

        $this->absenceMapper->expects($this->never())->method('update');

        $result = $this->service->recomputeFutureVacationDays(1);
        $this->assertSame(0, $result['updated']);
        $this->assertSame([], $result['quotaWarnings']);
    }

    public function testRecomputeSkipsWhenDaysUnchanged(): void {
        // No change (still 2 working days) → no write.
        $this->employeeMapper->method('find')->willReturn($this->employeeForRecompute());
        $this->absenceMapper->method('findFutureVacationByEmployee')
            ->willReturn([$this->futureVacation('2099-06-01', '2099-06-07', '2.00')]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(2.0);

        $this->absenceMapper->expects($this->never())->method('update');

        $result = $this->service->recomputeFutureVacationDays(1);
        $this->assertSame(0, $result['updated']);
        $this->assertSame([], $result['quotaWarnings']);
    }

    public function testRecomputeWarnsWhenProfileChangePushesYearOverQuota(): void {
        // #724: a future vacation grows from 2 to 25 working days after the
        // profile change. With a 30-day quota but another 10 days already booked
        // that year, the recompute pushes the year 5 days over quota → warning.
        $this->employeeMapper->method('find')->willReturn($this->employeeForRecompute());
        $this->absenceMapper->method('findFutureVacationByEmployee')
            ->willReturn([$this->futureVacation('2099-06-01', '2099-07-05', '2.00')]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        // The recomputed absence now counts 25 days; countWorkingDays feeds both
        // the rewrite and the quota re-check via vacationDaysInYear.
        $this->workScheduleService->method('countWorkingDays')->willReturn(25.0);
        $this->carryoverService->method('getVacationCarryoverDays')->willReturn(0.0);
        // Quota re-check reads the year's absences: the just-rewritten one (25)
        // plus an unrelated approved vacation of 10 days → 35 used vs. 30 quota.
        $other = $this->futureVacation('2099-02-01', '2099-02-14', '10.00');
        $other->setId(20);
        $rewritten = $this->futureVacation('2099-06-01', '2099-07-05', '25.00');
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([$rewritten, $other]);
        $this->absenceMapper->method('update')->willReturnArgument(0);

        $result = $this->service->recomputeFutureVacationDays(1);

        $this->assertSame(1, $result['updated']);
        $this->assertCount(1, $result['quotaWarnings']);
        $this->assertSame(2099, $result['quotaWarnings'][0]['year']);
        $this->assertEqualsWithDelta(5.0, $result['quotaWarnings'][0]['over'], 0.0001);
    }

    /**
     * #716: the "Zur Kenntnisnahme" list must filter end_date against the local
     * calendar day. The service computes "today" (user timezone) and hands it to
     * the mapper as a Y-m-d string instead of the mapper forming a UTC "today".
     */
    public function testInformationalListPassesLocalTodayToMapper(): void {
        $captured = null;
        $this->absenceMapper->expects($this->once())
            ->method('findActiveInformationalForSupervisor')
            ->with(5, $this->callback(function ($today) use (&$captured): bool {
                $captured = $today;
                return is_string($today) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $today) === 1;
            }))
            ->willReturn([]);

        $this->service->findActiveInformationalForSupervisor(5);

        // Matches today's date in the configured timezone (Europe/Berlin in setUp).
        $expected = (new \DateTime('now', new \DateTimeZone('Europe/Berlin')))->format('Y-m-d');
        $this->assertSame($expected, $captured);
    }

    /** Vorschau rechnet wie create(): Arbeitstage laut Modell mal Umfang. */
    public function testPreviewDaysUsesScheduleAwareCountTimesScope(): void {
        $this->holidayService->expects($this->once())->method('ensureHolidaysForRange');
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->expects($this->once())
            ->method('countWorkingDays')
            ->with(7, $this->anything(), $this->anything(), [])
            ->willReturn(1.0);

        $days = $this->service->previewDays(7, '2026-12-22', '2026-12-22', 0.5, 'NW');

        $this->assertEqualsWithDelta(0.5, $days, 0.0001);
    }

    public function testPreviewDaysRejectsEndBeforeStart(): void {
        $this->workScheduleService->expects($this->never())->method('countWorkingDays');
        $this->expectException(ValidationException::class);

        $this->service->previewDays(7, '2026-12-31', '2026-12-22', 1.0, 'NW');
    }

    public function testPreviewDaysRejectsInvalidDate(): void {
        $this->expectException(ValidationException::class);

        $this->service->previewDays(7, '22.12.2026', '2026-12-31', 1.0, 'NW');
    }

    public function testPreviewDaysRejectsScopeOutOfRange(): void {
        $this->expectException(ValidationException::class);

        $this->service->previewDays(7, '2026-12-22', '2026-12-22', 1.5, 'NW');
    }

    /** Ein Lesezugriff darf keine Feiertage für beliebig viele Jahre erzeugen. */
    public function testPreviewDaysRejectsSpanBeyondLimitWithoutGeneratingHolidays(): void {
        $this->holidayService->expects($this->never())->method('ensureHolidaysForRange');
        $this->expectException(ValidationException::class);

        $this->service->previewDays(7, '2026-01-01', '2029-01-01', 1.0, 'NW');
    }

    // --- #926: a submitted month accepts no employee changes ---

    public function testDeleteBlockedForEmployeeInSubmittedMonth(): void {
        $this->expectActiveEmployee();
        $this->boolSettings[CompanySetting::KEY_APPROVAL_REQUIRED] = true;
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 0, 'submitted' => 2, 'approved' => 0, 'rejected' => 0]);
        $absence = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_PENDING, $this->currentMonthDate('01'), $this->currentMonthDate('01'));
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->absenceMapper->expects($this->never())->method('delete');

        try {
            $this->service->delete(99, 'user1', null, false);
            $this->fail('Expected ValidationException for a submitted month');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('period', $e->getErrors());
        }
    }

    public function testDeleteAllowedInSubmittedMonthWhenApprovalNotRequired(): void {
        $this->expectActiveEmployee();
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 0, 'submitted' => 2, 'approved' => 0, 'rejected' => 0]);
        $absence = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_PENDING, $this->currentMonthDate('01'), $this->currentMonthDate('01'));
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->absenceMapper->expects($this->once())->method('delete');

        $this->service->delete(99, 'user1', null, false);
    }
    private function primeSubmittedMonth(): void {
        $this->expectActiveEmployee();
        $this->boolSettings[CompanySetting::KEY_APPROVAL_REQUIRED] = true;
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 0, 'submitted' => 2, 'approved' => 0, 'rejected' => 0]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(1.0);
    }

    public function testCreateBlockedForEmployeeInSubmittedMonth(): void {
        $this->primeSubmittedMonth();
        $this->absenceMapper->expects($this->never())->method('insert');
        $day = $this->currentMonthDate('01')->format('Y-m-d');
        try {
            $this->service->create(1, Absence::TYPE_COMPENSATORY, $day, $day, null, 'BY', 'user1');
            $this->fail('Expected ValidationException for a submitted month');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('period', $e->getErrors());
        }
    }

    public function testUpdateBlockedForEmployeeInSubmittedMonth(): void {
        $this->primeSubmittedMonth();
        $absence = $this->makeAbsence(Absence::TYPE_COMPENSATORY, Absence::STATUS_PENDING, $this->currentMonthDate('01'), $this->currentMonthDate('01'));
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->absenceMapper->expects($this->never())->method('update');
        $day = $this->currentMonthDate('01')->format('Y-m-d');
        try {
            $this->service->update(99, Absence::TYPE_COMPENSATORY, $day, $day, 'neu', 'BY', 'user1');
            $this->fail('Expected ValidationException for a submitted month');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('period', $e->getErrors());
        }
    }
    public function testCreateBlockedForEmployeeInClosedMonth(): void {
        $this->expectActiveEmployee();
        $this->monthClosed = true;
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(1.0);
        $this->absenceMapper->expects($this->never())->method('insert');
        $day = $this->currentMonthDate('01')->format('Y-m-d');

        $this->expectException(ValidationException::class);
        $this->service->create(1, Absence::TYPE_COMPENSATORY, $day, $day, null, 'BY', 'user1');
    }

    private function absenceWithDays(string $type, string $status, string $start, string $end, string $days): Absence {
        $absence = $this->makeAbsence($type, $status, new DateTime($start), new DateTime($end));
        $absence->setDays($days);
        return $absence;
    }

    public function testVacationBalanceAtSplitsTakenAndPlannedAtCutoff(): void {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setFederalState('BW');
        $employee->setVacationDays(30);
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->carryoverService->method('getVacationCarryoverDays')->with(1, 2026)->willReturn(3.0);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        // Vacation 30.03.–03.04.: 2 working days in March, 3 in April.
        $this->workScheduleService->method('countWorkingDays')->willReturnCallback(
            static fn(int $empId, DateTime $start, DateTime $end, array $holidays): float
                => $end->format('Y-m-d') <= '2026-03-31' ? 2.0 : 3.0
        );
        $this->absenceMapper->method('findByEmployeeAndYear')->with(1, 2026)->willReturn([
            $this->absenceWithDays(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, '2026-03-02', '2026-03-06', '5.00'),
            $this->absenceWithDays(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, '2026-03-30', '2026-04-03', '5.00'),
            $this->absenceWithDays(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, '2026-08-03', '2026-08-14', '10.00'),
            $this->absenceWithDays(Absence::TYPE_VACATION, Absence::STATUS_PENDING, '2026-10-05', '2026-10-06', '2.00'),
            $this->absenceWithDays(Absence::TYPE_SPECIAL, Absence::STATUS_APPROVED, '2026-02-10', '2026-02-11', '2.00'),
            $this->absenceWithDays(Absence::TYPE_SPECIAL, Absence::STATUS_APPROVED, '2026-05-04', '2026-05-04', '1.00'),
            $this->absenceWithDays(Absence::TYPE_SICK, Absence::STATUS_APPROVED, '2026-01-12', '2026-01-14', '3.00'),
        ]);

        $balance = $this->service->vacationBalanceAt(1, new DateTime('2026-03-31'));

        $this->assertSame(2026, $balance['year']);
        $this->assertSame('2026-03-31', $balance['cutoff']);
        $this->assertSame(30.0, $balance['entitlement']);
        $this->assertSame(3.0, $balance['carryover']);
        $this->assertSame(7.0, $balance['taken']);
        $this->assertSame(13.0, $balance['planned']);
        $this->assertSame(13.0, $balance['remaining']);
        $this->assertSame(2.0, $balance['specialTaken']);
    }

    public function testVacationBalanceAtYearEndIgnoresNextYearPortion(): void {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setFederalState('BW');
        $employee->setVacationDays(30);
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->carryoverService->method('getVacationCarryoverDays')->willReturn(0.0);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturnCallback(
            static fn(int $empId, DateTime $start, DateTime $end, array $holidays): float
                => $start->format('Y') === '2026' ? 3.0 : 1.0
        );
        $this->absenceMapper->method('findByEmployeeAndYear')->with(1, 2026)->willReturn([
            $this->absenceWithDays(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, '2026-12-28', '2027-01-04', '4.00'),
        ]);

        $balance = $this->service->vacationBalanceAt(1, new DateTime('2026-12-31'));

        $this->assertSame(3.0, $balance['taken']);
        $this->assertSame(0.0, $balance['planned']);
        $this->assertSame(27.0, $balance['remaining']);
    }

    public function testVacationBalanceAtShowsDaysUsedBeforeEntryLikeTheOverview(): void {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setFederalState('BW');
        $employee->setVacationDays(30);
        $employee->setEntryDate(new DateTime('2026-03-01'));
        $employee->setVacationTransferred(true);
        $employee->setVacationDaysUsed('4.0');
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->carryoverService->method('getVacationCarryoverDays')->willReturn(2.0);
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);

        $balance = $this->service->vacationBalanceAt(1, new DateTime('2026-06-30'));

        $this->assertSame(30.0, $balance['entitlement']);
        $this->assertSame(4.0, $balance['usedBeforeEntry']);
        $this->assertSame(2.0, $balance['carryover']);
        $this->assertSame(28.0, $balance['remaining']);
    }

    public function testVacationBalanceAtRemainingMatchesTheOverviewWhenStoredDaysDiffer(): void {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setFederalState('BW');
        $employee->setVacationDays(30);
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->carryoverService->method('getVacationCarryoverDays')->willReturn(0.0);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        // Live recount gives 2 + 2 = 4, but the booking stored 5 (holidays changed since).
        $this->workScheduleService->method('countWorkingDays')->willReturn(2.0);
        $straddling = $this->absenceWithDays(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, '2026-03-30', '2026-04-03', '5.00');
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([$straddling]);

        $balance = $this->service->vacationBalanceAt(1, new DateTime('2026-03-31'));
        $overview = $this->service->getVacationStats(1, 2026, $this->service->effectiveVacationDays(1, 2026));

        $this->assertSame($overview['remaining'], $balance['remaining']);
        $this->assertSame($overview['used'], $balance['taken'] + $balance['planned']);
        $this->assertSame(2.0, $balance['taken']);
        $this->assertSame(3.0, $balance['planned']);
    }

    public function testVacationBalanceAtSplitsHalfDayVacationAtCutoff(): void {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setFederalState('BW');
        $employee->setVacationDays(30);
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->carryoverService->method('getVacationCarryoverDays')->willReturn(0.0);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturnCallback(
            static fn(int $empId, DateTime $start, DateTime $end, array $holidays): float
                => $end->format('Y-m-d') <= '2026-03-31' ? 2.0 : 3.0
        );
        $halfDays = $this->absenceWithDays(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, '2026-03-30', '2026-04-03', '2.50');
        $halfDays->setScope('0.5');
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([$halfDays]);

        $balance = $this->service->vacationBalanceAt(1, new DateTime('2026-03-31'));

        $this->assertSame(1.0, $balance['taken']);
        $this->assertSame(1.5, $balance['planned']);
        $this->assertSame(27.5, $balance['remaining']);
    }

    public function testVacationBalanceAtCountsOnlyThisYearsPartOfVacationFromLastYear(): void {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setFederalState('BW');
        $employee->setVacationDays(30);
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->carryoverService->method('getVacationCarryoverDays')->willReturn(0.0);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturnCallback(
            static fn(int $empId, DateTime $start, DateTime $end, array $holidays): float
                => $start->format('Y') === '2025' ? 3.0 : 2.0
        );
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([
            $this->absenceWithDays(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, '2025-12-29', '2026-01-05', '5.00'),
        ]);

        $balance = $this->service->vacationBalanceAt(1, new DateTime('2026-01-31'));

        $this->assertSame(2.0, $balance['taken']);
        $this->assertSame(0.0, $balance['planned']);
        $this->assertSame(28.0, $balance['remaining']);
    }

    public function testApprovedOverviewAsksOnlyForApprovalTypesSinceTheGivenYear(): void {
        $this->absenceMapper->expects($this->once())
            ->method('findApprovedByEmployeeIds')
            ->with(
                [3, 4],
                [Absence::TYPE_VACATION, Absence::TYPE_SPECIAL, Absence::TYPE_TRAINING, Absence::TYPE_UNPAID, Absence::TYPE_COMPENSATORY],
                '2025-01-01'
            )
            ->willReturn([]);

        $this->assertSame([], $this->service->findApprovedForOverview([3, 4], 2025));
    }

    public function testApprovedOverviewWithoutEmployeesSkipsTheQuery(): void {
        $this->absenceMapper->expects($this->never())->method('findApprovedByEmployeeIds');

        $this->assertSame([], $this->service->findApprovedForOverview([], 2025));
    }

    // ---------------------------------------------------------------------
    // Krank im genehmigten Urlaub: der Urlaub wird geteilt
    // ---------------------------------------------------------------------

    /** @var Absence[] */
    private array $inserted = [];
    /** @var Absence[] */
    private array $updated = [];
    private ?string $holidayDay = null;
    private ?int $failUpdateOf = null;

    private function monday(): DateTime {
        $year = (int)(new DateTime())->format('Y');
        return new DateTime("first monday of june $year");
    }

    private function day(int $offsetFromMonday): DateTime {
        return (clone $this->monday())->modify(sprintf('%+d days', $offsetFromMonday));
    }

    /** @var int[] */
    private array $markedSickIds = [];

    private function primeSickOverVacation(array $overlapping): void {
        $this->inserted = [];
        $this->updated = [];
        $this->markedSickIds = [];
        $this->holidayDay = null;
        $this->failUpdateOf = null;
        $employee = $this->expectActiveEmployee();
        $employee->setFederalState('BY');
        $this->absenceMapper->method('findOverlapping')->willReturn($overlapping);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturnCallback(
            function (int $empId, DateTime $start, DateTime $end): float {
                $count = 0.0;
                for ($d = clone $start; $d <= $end; $d->modify('+1 day')) {
                    if ((int)$d->format('N') < 6 && $d->format('Y-m-d') !== $this->holidayDay) {
                        $count++;
                    }
                }
                return $count;
            }
        );
        $this->absenceMapper->method('insert')->willReturnCallback(function (Absence $a): Absence {
            $a->setId(100 + count($this->inserted));
            $this->inserted[] = clone $a;
            return $a;
        });
        $this->absenceMapper->method('update')->willReturnCallback(function (Absence $a): Absence {
            if ($this->failUpdateOf !== null && $a->getId() === $this->failUpdateOf) {
                throw new \RuntimeException('db down');
            }
            if ($a->getType() === Absence::TYPE_SICK && $a->getHrOnly() === 1) {
                $this->markedSickIds[] = $a->getId();
                return $a;
            }
            $this->updated[] = clone $a;
            return $a;
        });
    }

    private function approvedVacation(DateTime $start, DateTime $end, string $days, string $type = Absence::TYPE_VACATION): Absence {
        $vacation = $this->makeAbsence($type, Absence::STATUS_APPROVED, $start, $end);
        $vacation->setId(50);
        $vacation->setDays($days);
        $vacation->setScopeValue(1.0);
        $vacation->setApprovedAt(new DateTime('2026-01-05'));
        $vacation->setNote('Sommer');
        return $vacation;
    }

    private function sickOver(DateTime $start, DateTime $end, ?string $reason = null, bool $override = false, ?int $minutes = null, float $scope = 1.0, string $type = Absence::TYPE_SICK): Absence {
        return $this->service->create(
            1, $type, $start->format('Y-m-d'), $end->format('Y-m-d'), null, 'BY', 'user1', $scope, $reason, $override, $minutes
        );
    }

    public function testSickInMiddleOfApprovedVacationSplitsItAndReturnsDays(): void {
        // Urlaub Mo-Fr, Mo-Fr (10 Tage); krank Mi-Fr der ersten Woche (3 Tage)
        $vacation = $this->approvedVacation($this->day(0), $this->day(11), '10.00');
        $this->primeSickOverVacation([$vacation]);

        $this->auditLogService->expects($this->exactly(2))->method('logCreate');
        $this->auditLogService->expects($this->once())->method('logUpdate')
            ->with('user1', 'absence', 50, $this->anything(), $this->callback(
                fn(array $new): bool => $new['endDate'] === $this->day(1)->format('Y-m-d') && (float)$new['days'] === 2.0
            ));

        $sick = $this->sickOver($this->day(2), $this->day(4));

        $this->assertSame(Absence::TYPE_SICK, $sick->getType());
        $this->assertCount(1, $this->updated);
        $first = $this->updated[0];
        $this->assertSame(Absence::STATUS_APPROVED, $first->getStatus());
        $this->assertSame($this->day(0)->format('Y-m-d'), $first->getStartDate()->format('Y-m-d'));
        $this->assertSame($this->day(1)->format('Y-m-d'), $first->getEndDate()->format('Y-m-d'));
        $this->assertSame(2.0, (float)$first->getDays());

        $this->assertCount(2, $this->inserted);
        $second = $this->inserted[1];
        $this->assertSame(Absence::TYPE_VACATION, $second->getType());
        $this->assertSame(Absence::STATUS_APPROVED, $second->getStatus());
        $this->assertSame($this->day(5)->format('Y-m-d'), $second->getStartDate()->format('Y-m-d'));
        $this->assertSame($this->day(11)->format('Y-m-d'), $second->getEndDate()->format('Y-m-d'));
        $this->assertSame(5.0, (float)$second->getDays());
        $this->assertSame('Sommer', $second->getNote());
        $this->assertNotNull($second->getApprovedAt());

        // 10 Arbeitstage vorher, jetzt 2 + 5 = 7 gespeichert: drei Tage zurueck auf dem Konto
        $stored = (float)$first->getDays() + (float)$second->getDays();
        $this->assertSame(10.0 - 3.0, $stored);
    }

    public function testSickAtStartOfApprovedVacationKeepsOnlyTheTail(): void {
        $vacation = $this->approvedVacation($this->day(0), $this->day(4), '5.00');
        $this->primeSickOverVacation([$vacation]);

        $this->sickOver($this->day(0), $this->day(1));

        $this->assertCount(1, $this->inserted, 'only the sick entry is inserted');
        $this->assertCount(1, $this->updated);
        $this->assertSame($this->day(2)->format('Y-m-d'), $this->updated[0]->getStartDate()->format('Y-m-d'));
        $this->assertSame($this->day(4)->format('Y-m-d'), $this->updated[0]->getEndDate()->format('Y-m-d'));
        $this->assertSame(3.0, (float)$this->updated[0]->getDays());
        $this->assertSame(Absence::STATUS_APPROVED, $this->updated[0]->getStatus());
    }

    public function testSickAtEndOfApprovedVacationKeepsOnlyTheHead(): void {
        $vacation = $this->approvedVacation($this->day(0), $this->day(4), '5.00');
        $this->primeSickOverVacation([$vacation]);

        $this->sickOver($this->day(3), $this->day(4));

        $this->assertCount(1, $this->inserted);
        $this->assertCount(1, $this->updated);
        $this->assertSame($this->day(0)->format('Y-m-d'), $this->updated[0]->getStartDate()->format('Y-m-d'));
        $this->assertSame($this->day(2)->format('Y-m-d'), $this->updated[0]->getEndDate()->format('Y-m-d'));
        $this->assertSame(3.0, (float)$this->updated[0]->getDays());
    }

    public function testSickCoveringWholeVacationCancelsItWithAuditEntry(): void {
        $vacation = $this->approvedVacation($this->day(0), $this->day(2), '3.00');
        $this->primeSickOverVacation([$vacation]);

        $this->auditLogService->expects($this->once())->method('log')
            ->with('user1', 'cancel', 'absence', 50, $this->anything(), $this->callback(
                fn(array $new): bool => $new['causedBySickAbsenceId'] === 100 && $new['reason'] === 'Krankmeldung'
            ));

        $this->sickOver($this->day(0), $this->day(2));

        $this->assertCount(1, $this->inserted);
        $this->assertCount(1, $this->updated);
        $this->assertSame(Absence::STATUS_CANCELLED, $this->updated[0]->getStatus());
    }

    public function testSickCoveringVacationWiderThanItCancelsIt(): void {
        $vacation = $this->approvedVacation($this->day(1), $this->day(2), '2.00');
        $this->primeSickOverVacation([$vacation]);

        $this->sickOver($this->day(0), $this->day(4));

        $this->assertSame(Absence::STATUS_CANCELLED, $this->updated[0]->getStatus());
    }

    public function testSickOverTrailingWeekendLeavesNoEmptyPart(): void {
        // Urlaub Mo bis Sonntag der zweiten Woche; krank Mo-So der zweiten Woche -> nur der Kopf bleibt
        $vacation = $this->approvedVacation($this->day(0), $this->day(13), '10.00');
        $this->primeSickOverVacation([$vacation]);

        $this->sickOver($this->day(7), $this->day(13));

        $this->assertCount(1, $this->inserted);
        $this->assertSame($this->day(0)->format('Y-m-d'), $this->updated[0]->getStartDate()->format('Y-m-d'));
        $this->assertSame($this->day(6)->format('Y-m-d'), $this->updated[0]->getEndDate()->format('Y-m-d'));
        $this->assertSame(5.0, (float)$this->updated[0]->getDays());
    }

    public function testSickReplacesHalfDayVacationAndReturnsHalfDay(): void {
        $vacation = $this->approvedVacation($this->day(1), $this->day(1), '0.50');
        $vacation->setScopeValue(0.5);
        $this->primeSickOverVacation([$vacation]);

        $this->sickOver($this->day(1), $this->day(1));

        $this->assertCount(1, $this->inserted);
        $this->assertSame(Absence::STATUS_CANCELLED, $this->updated[0]->getStatus());
    }

    public function testSickOverCompanyClosureSplitsAndKeepsCentralMarkers(): void {
        $closure = $this->approvedVacation($this->day(0), $this->day(4), '5.00', Absence::TYPE_COMPANY_CLOSURE);
        $closure->setIsCentral(1);
        $closure->setCentralGroup('grp-1');
        $this->primeSickOverVacation([$closure]);

        $this->sickOver($this->day(2), $this->day(2));

        $this->assertCount(2, $this->inserted);
        $tail = $this->inserted[1];
        $this->assertSame(Absence::TYPE_COMPANY_CLOSURE, $tail->getType());
        $this->assertSame('grp-1', $tail->getCentralGroup());
        $this->assertSame(1, $tail->getIsCentral());
        $this->assertSame(2.0, (float)$tail->getDays());
        $this->assertSame(2.0, (float)$this->updated[0]->getDays());
    }

    public function testSickOverPendingVacationIsRejectedWithHint(): void {
        $pending = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_PENDING, $this->day(0), $this->day(4));
        $this->primeSickOverVacation([$pending]);

        try {
            $this->sickOver($this->day(1), $this->day(1));
            $this->fail('pending vacation must still block');
        } catch (ValidationException $e) {
            $this->assertStringContainsString('zurückziehen', $e->getFieldErrors('startDate')[0]);
        }
        $this->assertSame([], $this->inserted);
        $this->assertSame([], $this->updated);
    }

    public function testHourlySickOverApprovedVacationIsRejected(): void {
        $vacation = $this->approvedVacation($this->day(0), $this->day(4), '5.00');
        $this->primeSickOverVacation([$vacation]);
        $this->companySettingsService->method('isHourlySickEnabled')->willReturn(true);
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn(480);

        $this->expectException(ValidationException::class);
        try {
            $this->sickOver($this->day(1), $this->day(1), null, false, 240);
        } finally {
            $this->assertSame([], $this->inserted);
            $this->assertSame([], $this->updated);
        }
    }

    public function testHalfDaySickOverFullVacationDayIsRejected(): void {
        $vacation = $this->approvedVacation($this->day(0), $this->day(4), '5.00');
        $this->primeSickOverVacation([$vacation]);

        $this->expectException(ValidationException::class);
        $this->sickOver($this->day(1), $this->day(1), null, false, null, 0.5);
    }

    public function testChildSickOverApprovedVacationStillRejected(): void {
        $vacation = $this->approvedVacation($this->day(0), $this->day(4), '5.00');
        $this->primeSickOverVacation([$vacation]);

        try {
            $this->sickOver($this->day(1), $this->day(1), null, false, null, 1.0, Absence::TYPE_CHILD_SICK);
            $this->fail('child_sick is not covered by the vacation split');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('startDate', $e->getErrors());
        }
    }

    public function testSickOverOtherApprovedAbsenceStillRejected(): void {
        $training = $this->makeAbsence(Absence::TYPE_TRAINING, Absence::STATUS_APPROVED, $this->day(0), $this->day(4));
        $this->primeSickOverVacation([$training]);

        $this->expectException(ValidationException::class);
        $this->sickOver($this->day(1), $this->day(1));
    }

    public function testVacationSplitInClosedMonthNeedsReason(): void {
        $vacation = $this->approvedVacation($this->day(0), $this->day(4), '5.00');
        $this->primeSickOverVacation([$vacation]);
        $this->monthClosed = true;

        try {
            $this->sickOver($this->day(1), $this->day(1), null, true);
            $this->fail('a locked month needs a reason');
        } catch (ValidationException $e) {
            $this->assertNotEmpty($e->getErrors());
        }
        $this->assertSame([], $this->inserted);
        $this->assertSame([], $this->updated);
    }

    public function testVacationSplitInClosedMonthWorksWithReasonAndWritesItToAudit(): void {
        $vacation = $this->approvedVacation($this->day(0), $this->day(4), '5.00');
        $this->primeSickOverVacation([$vacation]);
        $this->monthClosed = true;

        $this->auditLogService->expects($this->once())->method('logUpdate')
            ->with('hr', 'absence', 50, $this->anything(), $this->callback(
                fn(array $new): bool => ($new['reason'] ?? null) === 'Krankmeldung: Krankmeldung nachgereicht'
            ));

        $this->service->create(
            1, Absence::TYPE_SICK, $this->day(1)->format('Y-m-d'), $this->day(1)->format('Y-m-d'),
            null, 'BY', 'hr', 1.0, 'Krankmeldung nachgereicht', true
        );

        $this->assertCount(2, $this->inserted);
    }

    public function testEmployeeBlockedInClosedMonthDoesNotTouchVacation(): void {
        $vacation = $this->approvedVacation($this->day(0), $this->day(4), '5.00');
        $this->primeSickOverVacation([$vacation]);
        $this->monthClosed = true;

        try {
            $this->sickOver($this->day(1), $this->day(1));
            $this->fail('employee must be blocked');
        } catch (ValidationException) {
        }
        $this->assertSame([], $this->updated);
    }

    public function testUpdatingSickOverApprovedVacationSplitsIt(): void {
        $sick = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_APPROVED, $this->day(2), $this->day(2));
        $sick->setId(77);
        $sick->setDays('1.00');
        $vacation = $this->approvedVacation($this->day(0), $this->day(4), '5.00');
        $this->primeSickOverVacation([$vacation]);
        $this->absenceMapper->method('find')->with(77)->willReturn($sick);

        $this->service->update(77, Absence::TYPE_SICK, $this->day(2)->format('Y-m-d'), $this->day(3)->format('Y-m-d'), null, 'BY', 'user1');

        $this->assertCount(2, $this->updated, 'sick and the shortened vacation head are updated');
        $this->assertCount(1, $this->inserted, 'the vacation tail is inserted');
        $this->assertSame($this->day(4)->format('Y-m-d'), $this->inserted[0]->getStartDate()->format('Y-m-d'));
        $this->assertSame(1.0, (float)$this->inserted[0]->getDays());
    }

    public function testVacationStatsAvailableSubtractsApprovedAndPending(): void {
        $employee = new Employee();
        $employee->setFederalState('BY');
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $approved = $this->absenceWithDays(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, '2026-03-02', '2026-03-03', '2.00');
        $pending = $this->absenceWithDays(Absence::TYPE_VACATION, Absence::STATUS_PENDING, '2026-05-04', '2026-05-06', '3.00');
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([$approved, $pending]);

        $stats = $this->service->getVacationStats(1, 2026, 10);

        $this->assertSame(8.0, $stats['remaining'], 'remaining keeps the end balance (approved only)');
        $this->assertSame(5.0, $stats['available']);
        $this->assertSame(3.0, $stats['pending']);
    }

    public function testDisplayedAvailableEqualsServerQuotaCheck(): void {
        // Anzeige 5, 3 Tage beantragt, neuer Antrag ueber 4 Tage: verfuegbar 2
        $this->employeeMapper->method('find')->willReturn($this->employeeWithVacation(5));
        $pending = $this->absenceWithDays(Absence::TYPE_VACATION, Absence::STATUS_PENDING, $this->nextYear('05-04'), $this->nextYear('05-06'), '3.00');
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([$pending]);
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(4.0);

        $year = (int)date('Y') + 1;
        $stats = $this->service->getVacationStats(1, $year, $this->service->effectiveVacationDays(1, $year));
        $this->assertSame(2.0, $stats['available']);

        try {
            $this->service->create(1, Absence::TYPE_VACATION, $this->nextYear('06-01'), $this->nextYear('06-04'));
            $this->fail('server must reject the 4-day request');
        } catch (ValidationException $e) {
            $this->assertStringContainsString('Verfügbar: 2.0', $e->getFieldErrors('vacationQuota')[0]);
        }
    }

    private function employeeWithVacation(int $days): Employee {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setIsActive(true);
        $employee->setFederalState('BY');
        $employee->setVacationDays($days);
        return $employee;
    }

    public function testSickMovedAwayLeavesTheVacationAsSplit(): void {
        $sick = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_APPROVED, $this->day(2), $this->day(2));
        $sick->setId(77);
        $sick->setDays('1.00');
        $head = $this->approvedVacation($this->day(0), $this->day(1), '2.00');
        $this->primeSickOverVacation([]);
        $this->absenceMapper->method('find')->with(77)->willReturn($sick);

        $this->service->update(77, Absence::TYPE_SICK, $this->day(8)->format('Y-m-d'), $this->day(8)->format('Y-m-d'), null, 'BY', 'user1');

        $this->assertCount(1, $this->updated, 'only the sick entry changes, the vacation is not restored');
        $this->assertSame(Absence::TYPE_SICK, $this->updated[0]->getType());
        $this->assertSame('2.00', $head->getDays());
    }

    public function testSplitIsRolledBackWhenTheHeadUpdateFails(): void {
        $vacation = $this->approvedVacation($this->day(0), $this->day(4), '5.00');
        $this->primeSickOverVacation([$vacation]);
        $this->failUpdateOf = 50;
        $this->db->expects($this->once())->method('beginTransaction');
        $this->db->expects($this->never())->method('commit');
        $this->db->expects($this->once())->method('rollBack');
        $this->notificationService->expects($this->never())->method($this->anything());

        $this->expectException(\RuntimeException::class);
        $this->sickOver($this->day(2), $this->day(2));
    }

    public function testUpdateOfSickEntryIsRolledBackWhenTheVacationUpdateFails(): void {
        $sick = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_APPROVED, $this->day(8), $this->day(8));
        $sick->setId(77);
        $sick->setDays('1.00');
        $vacation = $this->approvedVacation($this->day(0), $this->day(4), '5.00');
        $this->primeSickOverVacation([$vacation]);
        $this->absenceMapper->method('find')->with(77)->willReturn($sick);
        $this->failUpdateOf = 50;
        $this->db->expects($this->once())->method('beginTransaction');
        $this->db->expects($this->never())->method('commit');
        $this->db->expects($this->once())->method('rollBack');
        $this->notificationService->expects($this->never())->method($this->anything());

        $this->expectException(\RuntimeException::class);
        $this->service->update(77, Absence::TYPE_SICK, $this->day(2)->format('Y-m-d'), $this->day(2)->format('Y-m-d'), null, 'BY', 'user1');
    }

    public function testFailingRollbackIsLoggedAndTheOriginalExceptionIsRethrown(): void {
        $vacation = $this->approvedVacation($this->day(0), $this->day(4), '5.00');
        $this->primeSickOverVacation([$vacation]);
        $this->failUpdateOf = 50;
        $this->db->method('rollBack')->willThrowException(new \LogicException('rollback broke'));
        $this->logger->expects($this->once())->method('error')
            ->with('Rollback failed', $this->callback(fn(array $c): bool => $c['exception']->getMessage() === 'rollback broke'));

        try {
            $this->sickOver($this->day(2), $this->day(2));
            $this->fail('expected the original exception');
        } catch (\RuntimeException $e) {
            $this->assertSame('db down', $e->getMessage());
        }
    }

    public function testSuccessfulSplitCommitsOnce(): void {
        $vacation = $this->approvedVacation($this->day(0), $this->day(4), '5.00');
        $this->primeSickOverVacation([$vacation]);
        $this->db->expects($this->once())->method('beginTransaction');
        $this->db->expects($this->once())->method('commit');
        $this->db->expects($this->never())->method('rollBack');

        $this->sickOver($this->day(2), $this->day(2));
    }

    public function testEverySplitAuditRowCarriesTheCausingSickEntry(): void {
        $closure = $this->approvedVacation($this->day(0), $this->day(4), '5.00', Absence::TYPE_COMPANY_CLOSURE);
        $closure->setIsCentral(1);
        $closure->setCentralGroup('grp-1');
        $this->primeSickOverVacation([$closure]);

        $marked = fn(array $v): bool => $v['causedBySickAbsenceId'] === 100 && $v['reason'] === 'Krankmeldung';
        $this->auditLogService->expects($this->exactly(2))->method('logCreate')->willReturnCallback(
            function (string $u, string $e, int $id, array $values): \OCA\WorkTime\Db\AuditLog {
                if ($id === 101) {
                    $this->assertSame(Absence::TYPE_COMPANY_CLOSURE, $values['type']);
                    $this->assertSame(100, $values['causedBySickAbsenceId']);
                    $this->assertSame('Krankmeldung', $values['reason']);
                }
                return new \OCA\WorkTime\Db\AuditLog();
            }
        );
        $this->auditLogService->expects($this->once())->method('logUpdate')
            ->with('user1', 'absence', 50, $this->anything(), $this->callback($marked));

        $this->sickOver($this->day(2), $this->day(2));
    }

    public function testPreservedHourlySickDoesNotSplitVacation(): void {
        $sick = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_APPROVED, $this->day(2), $this->day(2));
        $sick->setId(77);
        $sick->setDays('0.50');
        $sick->setAbsenceMinutes(240);
        $vacation = $this->approvedVacation($this->day(0), $this->day(4), '5.00');
        $this->primeSickOverVacation([$vacation]);
        $this->companySettingsService->method('isHourlySickEnabled')->willReturn(false);
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn(480);
        $this->absenceMapper->method('find')->with(77)->willReturn($sick);

        $this->service->update(77, Absence::TYPE_SICK, $this->day(2)->format('Y-m-d'), $this->day(2)->format('Y-m-d'), 'x', 'BY', 'user1');

        $this->assertCount(1, $this->updated, 'only the sick entry, the vacation stays untouched');
        $this->assertSame([], $this->inserted);
    }

    public function testOneSickEntrySplitsTwoVacations(): void {
        $first = $this->approvedVacation($this->day(0), $this->day(2), '3.00');
        $second = $this->approvedVacation($this->day(4), $this->day(8), '3.00');
        $second->setId(51);
        $this->primeSickOverVacation([$first, $second]);

        $this->sickOver($this->day(2), $this->day(4));

        $byId = [];
        foreach ($this->updated as $u) {
            $byId[$u->getId()] = $u;
        }
        $this->assertSame($this->day(1)->format('Y-m-d'), $byId[50]->getEndDate()->format('Y-m-d'));
        $this->assertSame(2.0, (float)$byId[50]->getDays());
        $this->assertSame($this->day(5)->format('Y-m-d'), $byId[51]->getStartDate()->format('Y-m-d'));
        $this->assertSame(2.0, (float)$byId[51]->getDays());
    }

    public function testOneSickEntrySplitsVacationAndCompanyClosure(): void {
        $vacation = $this->approvedVacation($this->day(0), $this->day(2), '3.00');
        $closure = $this->approvedVacation($this->day(3), $this->day(6), '2.00', Absence::TYPE_COMPANY_CLOSURE);
        $closure->setId(51);
        $this->primeSickOverVacation([$vacation, $closure]);

        $this->sickOver($this->day(2), $this->day(3));

        $types = array_map(fn(Absence $a) => $a->getType() . ':' . $a->getStatus(), $this->updated);
        $this->assertSame(['vacation:approved', 'company_closure:approved'], $types);
        $this->assertSame(2.0, (float)$this->updated[0]->getDays());
        $this->assertSame(1.0, (float)$this->updated[1]->getDays());
    }

    public function testVacationSpanningNewYearIsSplitAtTheBoundary(): void {
        $year = (int)(new DateTime())->format('Y');
        // Urlaub 29.12. bis 09.01. mit Krankheit 01.01.: beide Jahre behalten ihren Rest
        $vacation = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, new DateTime("$year-12-29"), new DateTime(($year + 1) . '-01-09'));
        $vacation->setId(50);
        $vacation->setDays('8.00');
        $vacation->setScopeValue(1.0);
        $this->primeSickOverVacation([$vacation]);

        $this->service->create(1, Absence::TYPE_SICK, ($year + 1) . '-01-01', ($year + 1) . '-01-01', null, 'BY', 'user1');

        $head = $this->updated[0];
        $tail = $this->inserted[1];
        $this->assertSame("$year-12-31", $head->getEndDate()->format('Y-m-d'));
        $this->assertSame(($year + 1) . '-01-02', $tail->getStartDate()->format('Y-m-d'));
        $this->assertSame(
            (float)$head->getDays(),
            $this->service->vacationDaysInYear($head, $year, 'BY')
        );
        $this->assertSame(0.0, $this->service->vacationDaysInYear($head, $year + 1, 'BY'));
        $this->assertSame(
            (float)$tail->getDays(),
            $this->service->vacationDaysInYear($tail, $year + 1, 'BY')
        );
        $this->assertSame(0.0, $this->service->vacationDaysInYear($tail, $year, 'BY'));
    }

    public function testHolidayInsideRemainingPartIsNotCounted(): void {
        $vacation = $this->approvedVacation($this->day(0), $this->day(4), '5.00');
        $this->primeSickOverVacation([$vacation]);
        $this->holidayDay = $this->day(4)->format('Y-m-d');

        $this->sickOver($this->day(0), $this->day(1));

        $this->assertSame(2.0, (float)$this->updated[0]->getDays(), 'Mi und Do; der Feiertag am Freitag zaehlt nicht');
    }

    public function testHalfDayReplacementReturnsTheHalfDayToTheAccount(): void {
        $year = (int)(new DateTime())->format('Y');
        $half = $this->approvedVacation($this->day(1), $this->day(1), '0.50');
        $half->setScopeValue(0.5);
        $this->primeSickOverVacation([$half]);

        $this->sickOver($this->day(1), $this->day(1), null, false, null, 0.5);

        $cancelled = $this->updated[0];
        $this->assertSame(Absence::STATUS_CANCELLED, $cancelled->getStatus());
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([$cancelled]);
        $stats = $this->service->getVacationStats(1, $year, 30);
        $this->assertSame(0.0, $stats['used']);
        $this->assertSame(30.0, $stats['remaining']);
    }


    private function createPaidRelease(string $start, string $end, ?int $minutes, float $scope = 1.0): Absence {
        return $this->service->create(
            1, Absence::TYPE_PAID_RELEASE, $start, $end, null, 'BY', 'hr', $scope, null, false, $minutes
        );
    }

    public function testPaidReleaseIsApprovedAtOnceAndCentralWithoutNotificationToApprover(): void {
        $this->primeSuccessfulCreate();
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->companySettingsService->method('isHourlySickEnabled')->willReturn(false);
        $this->notificationService->expects($this->never())->method('notifyAbsenceSubmitted');

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        $result = $this->createPaidRelease($day, $day, null);

        $this->assertSame(Absence::STATUS_APPROVED, $result->getStatus());
        $this->assertTrue($result->isCentral());
        $this->assertNull($result->getAbsenceMinutes());
    }

    public function testHourlyPaidReleaseWorksWithoutTheHourlySickSwitchAndKeepsMinutes(): void {
        $this->primeSuccessfulCreate();
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->companySettingsService->method('isHourlySickEnabled')->willReturn(false);
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn(420);

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        $result = $this->createPaidRelease($day, $day, 135);

        $this->assertSame(135, $result->getAbsenceMinutes());
        $this->assertEqualsWithDelta(135 / 420, (float)$result->getDays(), 0.0001);
    }

    public function testHourlyPaidReleaseIsCappedAtTheDayTarget(): void {
        $this->primeSuccessfulCreate();
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn(420);

        $day = $this->currentMonthDate('11')->format('Y-m-d');

        $this->assertSame(420, $this->createPaidRelease($day, $day, 600)->getAbsenceMinutes());
    }

    public function testHourlyPaidReleaseCoexistsWithTimeEntries(): void {
        $this->primeSuccessfulCreate();
        $entry = new TimeEntry();
        $entry->setEmployeeId(1);
        $entry->setDate($this->currentMonthDate('11'));
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([$entry]);
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn(420);

        $day = $this->currentMonthDate('11')->format('Y-m-d');

        $this->assertSame(135, $this->createPaidRelease($day, $day, 135)->getAbsenceMinutes());
    }

    public function testWholeDayPaidReleaseOverTimeEntriesIsRejected(): void {
        $this->primeSuccessfulCreate();
        $entry = new TimeEntry();
        $entry->setEmployeeId(1);
        $entry->setDate($this->currentMonthDate('11'));
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([$entry]);

        $day = $this->currentMonthDate('11')->format('Y-m-d');

        $this->expectException(ValidationException::class);
        $this->createPaidRelease($day, $day, null);
    }

    public function testPaidReleaseDoesNotDeductVacation(): void {
        $this->primeSuccessfulCreate();
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $day = $this->currentMonthDate('11')->format('Y-m-d');
        $release = $this->createPaidRelease($day, $day, null);
        $year = (int)(new DateTime())->format('Y');
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([$release]);

        $stats = $this->service->getVacationStats(1, $year, 30);

        $this->assertSame(0.0, $stats['used']);
        $this->assertSame(30.0, $stats['remaining']);
    }

    public function testApprovedPaidReleaseCanBeDeleted(): void {
        $this->expectActiveEmployee();
        $release = $this->makeAbsence(
            Absence::TYPE_PAID_RELEASE,
            Absence::STATUS_APPROVED,
            $this->currentMonthDate('11'),
            $this->currentMonthDate('11')
        );
        $this->absenceMapper->method('find')->willReturn($release);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->absenceMapper->expects($this->once())->method('delete');
        $this->auditLogService->expects($this->once())->method('logDelete')->with('hr', 'absence', 99);

        $this->service->delete(99, 'hr', null, true);
    }

    public function testUpdatingAPaidReleaseKeepsItApprovedAndCentral(): void {
        $this->expectActiveEmployee();
        $release = $this->makeAbsence(
            Absence::TYPE_PAID_RELEASE,
            Absence::STATUS_APPROVED,
            $this->currentMonthDate('11'),
            $this->currentMonthDate('11')
        );
        $release->setIsCentral(1);
        $this->absenceMapper->method('find')->willReturn($release);
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->absenceMapper->method('update')->willReturnArgument(0);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(1.0);
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn(420);
        $this->auditLogService->expects($this->once())->method('logUpdate')->with('hr', 'absence', 99);

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        $result = $this->service->update(99, Absence::TYPE_PAID_RELEASE, $day, $day, 'neu', 'BY', 'hr', 1.0, null, true, 90);

        $this->assertSame(Absence::STATUS_APPROVED, $result->getStatus());
        $this->assertTrue($result->isCentral());
        $this->assertSame(90, $result->getAbsenceMinutes());
    }

    public function testBetriebsferienListAndGroupRemovalIgnorePaidReleases(): void {
        $vacation = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, new DateTime('2026-08-03'), new DateTime('2026-08-07'));
        $release = $this->makeAbsence(Absence::TYPE_PAID_RELEASE, Absence::STATUS_APPROVED, new DateTime('2026-08-03'), new DateTime('2026-08-03'));
        $this->absenceMapper->method('findCentral')->willReturn([$vacation, $release]);

        $this->assertSame([$vacation], $this->service->findCentralAbsences());
        $this->assertSame([$release], $this->service->findPaidReleases());
    }

    public function testRemovingABetriebsferienGroupLeavesPaidReleasesAlone(): void {
        $vacation = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, new DateTime('2026-08-03'), new DateTime('2026-08-07'));
        $release = $this->makeAbsence(Absence::TYPE_PAID_RELEASE, Absence::STATUS_APPROVED, new DateTime('2026-08-03'), new DateTime('2026-08-03'));
        $this->absenceMapper->method('findCentralByGroup')->willReturn([$vacation, $release]);
        $this->absenceMapper->expects($this->once())->method('delete')->with($vacation);

        $this->assertSame(1, $this->service->deleteCompanyVacationByGroup('g', 'hr'));
    }


    /** @return Absence[] */
    private function &primeBulkPaidRelease(array $employees, int $dayTarget = 420): array {
        $this->employeeMapper->method('find')->willReturnCallback(
            static fn (int $id) => array_values(array_filter($employees, static fn ($e) => $e->getId() === $id))[0]
        );
        $this->employeeMapper->method('findAllActive')->willReturn(array_values(array_filter($employees, static fn ($e) => $e->getIsActive())));
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(1.0);
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn($dayTarget);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        return $this->collectInserts();
    }

    public function testBulkPaidReleaseBooksEveryActiveEmployeeOnceInOneGroup(): void {
        $inserted = &$this->primeBulkPaidRelease([$this->cvEmployee(1, 'Anna', 30), $this->cvEmployee(2, 'Bea', 30)]);
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->auditLogService->expects($this->exactly(2))->method('logCreate')->with('hr', 'absence');

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        $result = $this->service->createPaidRelease($day, $day, 135, null, 'Sommerfest', 'hr');

        $this->assertCount(2, $result['booked']);
        $this->assertSame([], $result['skipped']);
        $this->assertCount(2, $inserted);
        foreach ($inserted as $absence) {
            $this->assertSame(Absence::TYPE_PAID_RELEASE, $absence->getType());
            $this->assertSame(Absence::STATUS_APPROVED, $absence->getStatus());
            $this->assertTrue($absence->isCentral());
            $this->assertSame($result['group'], $absence->getCentralGroup());
            $this->assertSame(135, $absence->getAbsenceMinutes());
            $this->assertSame('Sommerfest', $absence->getNote());
        }
        $this->assertSame([1, 2], array_map(static fn (Absence $a) => $a->getEmployeeId(), $inserted));
    }

    public function testBulkPaidReleaseCapsTheMinutesAtEachEmployeesDayTarget(): void {
        $inserted = &$this->primeBulkPaidRelease([$this->cvEmployee(1, 'Anna', 30)], 300);
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        $this->service->createPaidRelease($day, $day, 480, [1], null, 'hr');

        $this->assertSame(300, $inserted[0]->getAbsenceMinutes());
    }

    public function testBulkPaidReleaseSkipsEmployeesWithAnAbsenceOnThatDay(): void {
        $inserted = &$this->primeBulkPaidRelease([$this->cvEmployee(1, 'Anna', 30), $this->cvEmployee(2, 'Bea', 30)]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $vacation = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, $this->currentMonthDate('11'), $this->currentMonthDate('11'));
        $this->absenceMapper->method('findOverlapping')->willReturnCallback(
            static fn (int $employeeId) => $employeeId === 1 ? [$vacation] : []
        );

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        $result = $this->service->createPaidRelease($day, $day, 120, null, null, 'hr');

        $this->assertSame([2], array_column($result['booked'], 'employeeId'));
        $this->assertSame([['employeeId' => 1, 'name' => 'Anna Test', 'reason' => 'absence_conflict']], $result['skipped']);
        $this->assertCount(1, $inserted);
    }

    public function testBulkWholeDayPaidReleaseSkipsEmployeesWithTimeEntries(): void {
        $inserted = &$this->primeBulkPaidRelease([$this->cvEmployee(1, 'Anna', 30)]);
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $entry = new TimeEntry();
        $entry->setEmployeeId(1);
        $entry->setDate($this->currentMonthDate('11'));
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([$entry]);

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        $result = $this->service->createPaidRelease($day, $day, null, null, null, 'hr');

        $this->assertSame('time_entry_conflict', $result['skipped'][0]['reason']);
        $this->assertSame([], $inserted);
    }

    public function testBulkPaidReleaseWithDurationDoesNotSkipEmployeesWithTimeEntries(): void {
        $inserted = &$this->primeBulkPaidRelease([$this->cvEmployee(1, 'Anna', 30)]);
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $entry = new TimeEntry();
        $entry->setEmployeeId(1);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([$entry]);

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        $result = $this->service->createPaidRelease($day, $day, 135, null, null, 'hr');

        $this->assertCount(1, $result['booked']);
        $this->assertCount(1, $inserted);
    }

    public function testBulkPaidReleaseReportsEmployeesWithoutATargetOnThatDay(): void {
        $this->employeeMapper->method('findAllActive')->willReturn([$this->cvEmployee(1, 'Anna', 30)]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(0.0);
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn(0);
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->absenceMapper->expects($this->never())->method('insert');

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        $result = $this->service->createPaidRelease($day, $day, 135, null, null, 'hr');

        $this->assertSame('no_working_day', $result['skipped'][0]['reason']);
    }

    public function testBulkPaidReleaseSkipsEmployeesInAClosedMonth(): void {
        $this->monthClosed = true;
        $inserted = &$this->primeBulkPaidRelease([$this->cvEmployee(1, 'Anna', 30)]);
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        $result = $this->service->createPaidRelease($day, $day, 135, null, null, 'hr');

        $this->assertSame('month_closed', $result['skipped'][0]['reason']);
        $this->assertSame([], $inserted);
    }

    public function testBulkPaidReleaseWithADurationNeedsASingleDay(): void {
        $this->expectException(ValidationException::class);
        $this->service->createPaidRelease('2026-08-03', '2026-08-04', 120, null, null, 'hr');
    }

    public function testBulkPaidReleaseRejectsNonPositiveDurations(): void {
        $this->expectException(ValidationException::class);
        $this->service->createPaidRelease('2026-08-03', '2026-08-03', 0, null, null, 'hr');
    }

    public function testRemovingAPaidReleaseGroupLogsEveryEntryAndLeavesOtherCentralEntries(): void {
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->employeeMapper->method('find')->willReturn($this->cvEmployee(1, 'Anna', 30));
        $release = $this->makeAbsence(Absence::TYPE_PAID_RELEASE, Absence::STATUS_APPROVED, new DateTime($this->nextYear('08-03')), new DateTime($this->nextYear('08-03')));
        $vacation = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, new DateTime($this->nextYear('08-03')), new DateTime($this->nextYear('08-03')));
        $this->absenceMapper->method('findCentralByGroup')->willReturn([$release, $vacation]);
        $this->absenceMapper->expects($this->once())->method('delete')->with($release);
        $this->auditLogService->expects($this->once())->method('logDelete')->with('hr', 'absence', 99);

        $this->assertSame(['removed' => 1, 'skipped' => []], $this->service->deletePaidReleaseGroup('g', 'hr'));
    }

    public function testRemovingAPaidReleaseGroupSkipsEntriesInAClosedMonth(): void {
        $this->monthClosed = true;
        $this->employeeMapper->method('find')->willReturn($this->cvEmployee(1, 'Anna', 30));
        $release = $this->makeAbsence(Absence::TYPE_PAID_RELEASE, Absence::STATUS_APPROVED, $this->currentMonthDate('11'), $this->currentMonthDate('11'));
        $this->absenceMapper->method('findCentralByGroup')->willReturn([$release]);
        $this->absenceMapper->expects($this->never())->method('delete');
        $this->auditLogService->expects($this->never())->method('logDelete');

        $result = $this->service->deletePaidReleaseGroup('g', 'hr');

        $this->assertSame(0, $result['removed']);
        $this->assertSame([['employeeId' => 1, 'name' => 'Anna Test', 'reason' => 'month_closed']], $result['skipped']);
    }

    public function testRangeBasedBetriebsferienRemovalLeavesPaidReleasesAlone(): void {
        $vacation = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, new DateTime('2026-08-03'), new DateTime('2026-08-07'));
        $release = $this->makeAbsence(Absence::TYPE_PAID_RELEASE, Absence::STATUS_APPROVED, new DateTime('2026-08-03'), new DateTime('2026-08-03'));
        $this->absenceMapper->method('findCentralByRange')->willReturn([$vacation, $release]);
        $this->absenceMapper->expects($this->once())->method('delete')->with($vacation);

        $this->assertSame(1, $this->service->deleteCompanyVacation('2026-08-01', '2026-08-31', 'hr'));
    }

    private function primeUpdate(): void {
        $this->expectActiveEmployee();
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndYear')->willReturn([]);
        $this->absenceMapper->method('update')->willReturnArgument(0);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(1.0);
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn(420);
    }

    public function testPendingVacationChangedToPaidReleaseBecomesCentralApprovedWithAGroup(): void {
        $this->primeUpdate();
        $vacation = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_PENDING, $this->currentMonthDate('11'), $this->currentMonthDate('11'));
        $vacation->setIsCentral(0);
        $this->absenceMapper->method('find')->willReturn($vacation);

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        $result = $this->service->update(99, Absence::TYPE_PAID_RELEASE, $day, $day, null, 'BY', 'hr');

        $this->assertTrue($result->isCentral());
        $this->assertSame(Absence::STATUS_APPROVED, $result->getStatus());
        $this->assertNotNull($result->getCentralGroup());
    }

    public function testBetriebsferienEntryChangedToPaidReleaseGetsAFreshGroup(): void {
        $this->primeUpdate();
        $entry = $this->makeAbsence(Absence::TYPE_VACATION, Absence::STATUS_APPROVED, $this->currentMonthDate('11'), $this->currentMonthDate('11'));
        $entry->setIsCentral(1);
        $entry->setCentralGroup('betriebsferien');
        $this->absenceMapper->method('find')->willReturn($entry);

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        $result = $this->service->update(99, Absence::TYPE_PAID_RELEASE, $day, $day, null, 'BY', 'hr', 1.0, null, true);

        $this->assertNotNull($result->getCentralGroup());
        $this->assertNotSame('betriebsferien', $result->getCentralGroup());
    }

    public function testCentralPaidReleaseChangedToVacationLosesCentralFlagAndGroup(): void {
        $this->primeUpdate();
        $release = $this->makeAbsence(Absence::TYPE_PAID_RELEASE, Absence::STATUS_APPROVED, $this->currentMonthDate('11'), $this->currentMonthDate('11'));
        $release->setIsCentral(1);
        $release->setCentralGroup('g');
        $this->absenceMapper->method('find')->willReturn($release);

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        $result = $this->service->update(99, Absence::TYPE_VACATION, $day, $day, null, 'BY', 'hr', 1.0, null, true);

        $this->assertFalse($result->isCentral());
        $this->assertNull($result->getCentralGroup());
        $this->assertSame(Absence::STATUS_PENDING, $result->getStatus());
    }

    public function testRegularPaidReleaseGetsAFreshCentralGroup(): void {
        $this->primeSuccessfulCreate();
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $day = $this->currentMonthDate('11')->format('Y-m-d');

        $result = $this->createPaidRelease($day, $day, null);

        $this->assertNotNull($result->getCentralGroup());
        $this->assertNotSame('', $result->getCentralGroup());
    }

    /** @return array<string,array{int}> */
    public static function nonPositiveMinutes(): array {
        return ['zero' => [0], 'negative' => [-30]];
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('nonPositiveMinutes')]
    public function testRegularCreateRejectsNonPositivePaidReleaseMinutes(int $minutes): void {
        $this->primeSuccessfulCreate();
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $day = $this->currentMonthDate('11')->format('Y-m-d');

        try {
            $this->createPaidRelease($day, $day, $minutes);
            $this->fail('expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertSame(['absenceMinutes' => ['Die Dauer muss zwischen einer Minute und 24 Stunden liegen.']], $e->getErrors());
        }
    }

    public function testRegularUpdateRejectsNonPositivePaidReleaseMinutes(): void {
        $this->primeUpdate();
        $release = $this->makeAbsence(Absence::TYPE_PAID_RELEASE, Absence::STATUS_APPROVED, $this->currentMonthDate('11'), $this->currentMonthDate('11'));
        $release->setIsCentral(1);
        $this->absenceMapper->method('find')->willReturn($release);
        $day = $this->currentMonthDate('11')->format('Y-m-d');

        $this->expectException(ValidationException::class);
        $this->service->update(99, Absence::TYPE_PAID_RELEASE, $day, $day, null, 'BY', 'hr', 1.0, null, false, 0);
    }

    public function testAbsenceOverviewHidesNotesAndApproverFromColleagues(): void {
        $colleague = $this->ovEmployee(1, 5, 'team');
        $colleague->setAbsenceDetail('detailed');
        $this->employeeMapper->method('findAllActive')->willReturn([$colleague]);
        $this->employeeMapper->method('find')->willReturn($this->ovEmployee(2, 5, 'team'));
        $release = $this->ovAbsence(1, Absence::STATUS_APPROVED);
        $release->setType(Absence::TYPE_PAID_RELEASE);
        $release->setNote('Betriebsratssitzung');
        $sick = $this->ovAbsence(1, Absence::STATUS_APPROVED);
        $sick->setType(Absence::TYPE_SICK);
        $sick->setNote('Arzt');
        $sick->setApprovedBy(7);
        $sick->setIsCentral(1);
        $sick->setCentralGroup('g1');
        $this->absenceMapper->method('findApprovedByEmployeeAndMonth')->willReturn([$release, $sick]);

        $result = $this->service->getAbsenceOverview(2026, 6, 'peer', false, 2, []);

        $this->assertSame(Absence::TYPE_PAID_RELEASE, $result[0]['absences'][0]['type']);
        $this->assertNull($result[0]['absences'][0]['note']);
        $this->assertSame(Absence::TYPE_SICK, $result[0]['absences'][1]['type']);
        $this->assertNull($result[0]['absences'][1]['note']);
        $this->assertNull($result[0]['absences'][1]['approvedBy']);
        $this->assertNull($result[0]['absences'][1]['centralGroup']);
        $this->assertFalse($result[0]['absences'][1]['isCentral']);
    }

    public function testAbsenceOverviewKeepsNotesForSupervisorTeam(): void {
        $member = $this->ovEmployee(1, 10, 'none');
        $this->employeeMapper->method('findAllActive')->willReturn([$member]);
        $sick = $this->ovAbsence(1, Absence::STATUS_APPROVED);
        $sick->setType(Absence::TYPE_SICK);
        $sick->setNote('Arzt');
        $sick->setApprovedBy(7);
        $this->absenceMapper->method('findByEmployeeAndMonth')->willReturn([$sick]);

        $result = $this->service->getAbsenceOverview(2026, 6, 'sv', false, 10, [1]);

        $this->assertSame('Arzt', $result[0]['absences'][0]['note']);
        $this->assertSame(7, $result[0]['absences'][0]['approvedBy']);
    }

    public function testAbsenceOverviewKeepsPaidReleaseNoteForHr(): void {
        $colleague = $this->ovEmployee(1, 5, 'team');
        $this->employeeMapper->method('findAllActive')->willReturn([$colleague]);
        $release = $this->ovAbsence(1, Absence::STATUS_APPROVED);
        $release->setType(Absence::TYPE_PAID_RELEASE);
        $release->setNote('Betriebsratssitzung');
        $this->absenceMapper->method('findByEmployeeAndMonth')->willReturn([$release]);

        $result = $this->service->getAbsenceOverview(2026, 6, 'hr', true, null, []);

        $this->assertSame('Betriebsratssitzung', $result[0]['absences'][0]['note']);
    }

    public function testBulkPaidReleaseRejectsRangesLongerThanAYear(): void {
        $this->absenceMapper->expects($this->never())->method('insert');

        try {
            $this->service->createPaidRelease('2026-01-01', '2027-01-02', null, null, null, 'hr');
            $this->fail('expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('endDate', $e->getErrors());
        }
    }

    /** @return array<string,array{mixed}> */
    public static function badEmployeeIds(): array {
        return [
            'array element' => [[[1]]],
            'text' => [['abc']],
            'float' => [[1.5]],
            'null element' => [[null]],
            'negative' => [['-3']],
        ];
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('badEmployeeIds')]
    public function testBulkPaidReleaseRejectsMalformedEmployeeIds(array $ids): void {
        $this->absenceMapper->expects($this->never())->method('insert');

        try {
            $this->service->createPaidRelease('2026-08-03', '2026-08-03', null, $ids, null, 'hr');
            $this->fail('expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('employeeIds', $e->getErrors());
        }
    }

    public function testBulkPaidReleaseAcceptsNumericStringEmployeeIds(): void {
        $inserted = &$this->primeBulkPaidRelease([$this->cvEmployee(1, 'Anna', 30)]);
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([]);

        $day = $this->currentMonthDate('11')->format('Y-m-d');
        $this->service->createPaidRelease($day, $day, 60, ['1'], null, 'hr');

        $this->assertCount(1, $inserted);
    }

    private function futureDate(string $monthDay): DateTime {
        return new DateTime(((int)(new DateTime())->format('Y') + 1) . "-$monthDay");
    }

    private function expectCancel(string $type, DateTime $start, DateTime $end, string $status = Absence::STATUS_APPROVED, int $submitted = 0): void {
        $this->timeEntryMapper->method('getMonthlyStatusSummary')->willReturn(['draft' => 0, 'submitted' => $submitted, 'approved' => 0, 'rejected' => 0]);
        $this->absenceMapper->method('find')->willReturn($this->makeAbsence($type, $status, $start, $end));
        $this->absenceMapper->method('update')->willReturnArgument(0);
    }

    public function testEmployeeCannotCancelInAClosedMonth(): void {
        $this->expectCancel(Absence::TYPE_VACATION, $this->pastYearDate('06-10'), $this->pastYearDate('06-12'));
        $this->absenceMapper->expects($this->never())->method('update');

        $this->expectException(ValidationException::class);
        $this->service->cancel(99, 'lea');
    }

    public function testEmployeeCannotCancelFutureVacationInAMonthClosedEarly(): void {
        $this->monthClosed = true;
        $this->expectCancel(Absence::TYPE_VACATION, $this->futureDate('06-10'), $this->futureDate('06-12'));
        $this->absenceMapper->expects($this->never())->method('update');

        $this->expectException(ValidationException::class);
        $this->service->cancel(99, 'lea');
    }

    public function testEmployeeCannotCancelInASubmittedMonth(): void {
        $this->boolSettings[CompanySetting::KEY_APPROVAL_REQUIRED] = true;
        $this->expectCancel(Absence::TYPE_VACATION, $this->futureDate('06-10'), $this->futureDate('06-12'), submitted: 3);
        $this->absenceMapper->expects($this->never())->method('update');

        $this->expectException(ValidationException::class);
        $this->service->cancel(99, 'lea');
    }

    public function testEmployeeCannotCancelApprovedVacationFromItsFirstDay(): void {
        $today = new DateTime('today', new \DateTimeZone('Europe/Berlin'));
        $this->expectCancel(Absence::TYPE_VACATION, new DateTime($today->format('Y-m-d')), $this->futureDate('01-05'));
        $this->absenceMapper->expects($this->never())->method('update');

        $this->expectException(ForbiddenException::class);
        $this->service->cancel(99, 'lea');
    }

    public function testEmployeeCanCancelFutureVacation(): void {
        $this->expectCancel(Absence::TYPE_VACATION, $this->futureDate('06-10'), $this->futureDate('06-12'));

        $this->assertSame(Absence::STATUS_CANCELLED, $this->service->cancel(99, 'lea')->getStatus());
    }

    public function testEmployeeCanCancelARequestThatWasNeverApproved(): void {
        $today = new DateTime('today', new \DateTimeZone('Europe/Berlin'));
        $this->expectCancel(Absence::TYPE_VACATION, new DateTime($today->format('Y-m-d')), $this->futureDate('01-05'), Absence::STATUS_PENDING);

        $this->assertSame(Absence::STATUS_CANCELLED, $this->service->cancel(99, 'lea')->getStatus());
    }

    public function testHrCanCancelInAClosedMonth(): void {
        $this->expectCancel(Absence::TYPE_VACATION, $this->pastYearDate('06-10'), $this->pastYearDate('06-12'));

        $this->assertSame(Absence::STATUS_CANCELLED, $this->service->cancel(99, 'hr', true)->getStatus());
    }

    private function runAction(string $action, Absence $absence, bool $isHr, ?string $start = null, ?string $end = null): void {
        $this->expectActiveEmployee();
        $this->timeEntryMapper->method('getMonthlyStatusSummary')->willReturn(['draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->absenceMapper->method('find')->willReturn($absence);
        $this->absenceMapper->method('findOverlapping')->willReturn([]);
        $this->absenceMapper->method('update')->willReturnArgument(0);
        $this->holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $this->workScheduleService->method('countWorkingDays')->willReturn(1.0);
        $start ??= $absence->getStartDate()->format('Y-m-d');
        $end ??= $absence->getEndDate()->format('Y-m-d');
        match ($action) {
            'update' => $this->service->update(99, $absence->getType(), $start, $end, 'neu', 'BY', 'user', 1.0, null, $isHr),
            'delete' => $this->service->delete(99, 'user', null, $isHr),
            'cancel' => $this->service->cancel(99, 'user', $isHr),
        };
    }

    /** @dataProvider actionMatrix */
    public function testWhoMayChangeWhichAbsence(string $kind, string $when, string $status, string $role, string $action, bool $allowed): void {
        $day = new DateTime((new DateTime($when, new \DateTimeZone('Europe/Berlin')))->format('Y-m-d'));
        $absence = $this->makeAbsence($kind === 'special' ? Absence::TYPE_SPECIAL : Absence::TYPE_SICK, $status, $day, clone $day);
        $absence->setHrOnly($kind === 'sickThatCutVacation' ? 1 : null);
        if ($kind === 'sickThatCutVacation') {
            $absence->setEndDate((clone $day)->modify('+1 day'));
        }
        if (!$allowed) {
            $this->absenceMapper->expects($this->never())->method('update');
            $this->absenceMapper->expects($this->never())->method('delete');
            $this->expectException(ForbiddenException::class);
        } else {
            $this->absenceMapper->expects($this->exactly($action === 'delete' ? 1 : 0))->method('delete');
        }

        $this->runAction($action, $absence, $role === 'hr', null, $day->format('Y-m-d'));
    }

    /** @return iterable<string, array{string, string, string, string, string, bool}> */
    public static function actionMatrix(): iterable {
        $table = [
            // kind, when, status, role => update, delete, cancel
            ['special', 'today', 'pending', 'employee', true, true, true],
            ['special', 'today', 'approved', 'employee', false, false, false],
            ['special', 'today', 'rejected', 'employee', true, true, true],
            ['special', 'today', 'cancelled', 'employee', false, true, true],
            ['special', '+400 days', 'pending', 'employee', true, true, true],
            ['special', '+400 days', 'approved', 'employee', true, false, true],
            ['special', '+400 days', 'rejected', 'employee', true, true, true],
            ['special', '+400 days', 'cancelled', 'employee', false, true, true],
            ['special', 'today', 'pending', 'hr', true, true, true],
            ['special', 'today', 'approved', 'hr', true, false, true],
            ['special', 'today', 'rejected', 'hr', true, true, true],
            ['special', 'today', 'cancelled', 'hr', false, true, true],
            ['special', '+400 days', 'pending', 'hr', true, true, true],
            ['special', '+400 days', 'approved', 'hr', true, false, true],
            ['special', '+400 days', 'rejected', 'hr', true, true, true],
            ['special', '+400 days', 'cancelled', 'hr', false, true, true],
            ['sick', 'today', 'approved', 'employee', true, true, true],
            ['sick', 'today', 'approved', 'hr', true, true, true],
            ['sickThatCutVacation', 'today', 'approved', 'employee', false, false, false],
            ['sickThatCutVacation', 'today', 'approved', 'hr', true, true, true],
        ];
        foreach ($table as [$kind, $when, $status, $role, $update, $delete, $cancel]) {
            foreach (['update' => $update, 'delete' => $delete, 'cancel' => $cancel] as $action => $allowed) {
                yield "$kind $when $status: $role $action" => [$kind, $when, $status, $role, $action, $allowed];
            }
        }
    }

    /** @dataProvider hrOnlyMatrix */
    public function testApprovedAbsencesHrOnlySetting(string $type, string $status, bool $isHr, string $action, bool $allowed): void {
        $this->companySettingsService->method('areApprovedAbsencesHrOnly')->willReturn(true);
        $day = $this->futureDate('06-10');
        if (!$allowed) {
            $this->absenceMapper->expects($this->never())->method('update');
            $this->expectException(ForbiddenException::class);
        }
        $absence = $this->makeAbsence($type, $status, $day, clone $day);

        $this->runAction($action, $absence, $isHr);

        $this->assertSame($action === 'cancel', $absence->getStatus() === Absence::STATUS_CANCELLED);
    }

    /** @return iterable<string, array{string, string, bool, string, bool}> */
    public static function hrOnlyMatrix(): iterable {
        foreach (['update', 'cancel'] as $action) {
            yield "employee, approved special leave, $action" => [Absence::TYPE_SPECIAL, Absence::STATUS_APPROVED, false, $action, false];
            yield "HR, approved special leave, $action" => [Absence::TYPE_SPECIAL, Absence::STATUS_APPROVED, true, $action, true];
            yield "employee, pending special leave, $action" => [Absence::TYPE_SPECIAL, Absence::STATUS_PENDING, false, $action, true];
            yield "employee, sick note, $action" => [Absence::TYPE_SICK, Absence::STATUS_APPROVED, false, $action, true];
        }
        yield 'employee, approved vacation, cancel' => [Absence::TYPE_VACATION, Absence::STATUS_APPROVED, false, 'cancel', false];
    }

    public function testCancellingAnApprovedVacationInformsTheSupervisor(): void {
        $this->expectCancel(Absence::TYPE_VACATION, $this->futureDate('06-10'), $this->futureDate('06-12'));
        $this->notificationService->expects($this->once())->method('notifyAbsenceCancelled')->with($this->isInstanceOf(Absence::class), 'lea');

        $this->service->cancel(99, 'lea');
    }

    /** @dataProvider neverApproved */
    public function testCancellingWhatWasNotApprovedInformsNobody(string $status): void {
        $this->expectCancel(Absence::TYPE_VACATION, $this->futureDate('06-10'), $this->futureDate('06-12'), $status);
        $this->notificationService->expects($this->never())->method('notifyAbsenceCancelled');

        $this->service->cancel(99, 'lea');
    }

    /** @return array<string, array{string}> */
    public static function neverApproved(): array {
        return [
            'pending' => [Absence::STATUS_PENDING],
            'rejected' => [Absence::STATUS_REJECTED],
            'cancelled' => [Absence::STATUS_CANCELLED],
        ];
    }

    /** @dataProvider resubmission */
    public function testChangingAnApprovedAbsenceAsksTheSupervisorAgain(string $type, string $status, bool $isHr, int $notices): void {
        $day = $this->futureDate('06-10');
        $this->notificationService->expects($this->exactly($notices))->method('notifyAbsenceResubmitted')->with($this->isInstanceOf(Absence::class), 'user');

        $this->runAction('update', $this->makeAbsence($type, $status, $day, clone $day), $isHr);
    }

    /** @return array<string, array{string, string, bool, int}> */
    public static function resubmission(): array {
        return [
            'employee, approved' => [Absence::TYPE_SPECIAL, Absence::STATUS_APPROVED, false, 1],
            'employee, still pending' => [Absence::TYPE_SPECIAL, Absence::STATUS_PENDING, false, 0],
            'HR, approved' => [Absence::TYPE_SPECIAL, Absence::STATUS_APPROVED, true, 1],
            'sick note' => [Absence::TYPE_SICK, Absence::STATUS_APPROVED, false, 0],
        ];
    }

    public function testEmployeeCanExtendASickNoteThatHrOnly(): void {
        $today = new DateTime('today', new \DateTimeZone('Europe/Berlin'));
        $day = new DateTime($today->format('Y-m-d'));
        $absence = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_APPROVED, $day, clone $day);
        $absence->setHrOnly(1);

        $this->runAction('update', $absence, false, null, (clone $day)->modify('+2 days')->format('Y-m-d'));

        $this->assertSame((clone $day)->modify('+2 days')->format('Y-m-d'), $absence->getEndDate()->format('Y-m-d'));
        $this->assertSame(1, $absence->getHrOnly());
    }

    public function testSickNoteThatCostsVacationDaysIsStoredAsHrOnly(): void {
        $this->primeSickOverVacation([$this->approvedVacation($this->day(0), $this->day(2), '3.00')]);

        $this->assertSame(1, $this->sickOver($this->day(1), $this->day(1))->getHrOnly());
        $this->assertSame([100], $this->markedSickIds);
    }

    public function testSickNoteMovedOntoVacationIsStoredAsHrOnlyAndReported(): void {
        $this->primeSickOverVacation([$this->approvedVacation($this->day(0), $this->day(2), '3.00')]);
        $sick = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_APPROVED, $this->day(7), $this->day(7));
        $this->absenceMapper->method('find')->willReturn($sick);
        $this->notificationService->expects($this->once())->method('notifyAbsenceInformational')->with($sick);
        $day = $this->day(1)->format('Y-m-d');

        $this->service->update(99, Absence::TYPE_SICK, $day, $day, null, 'BY', 'user');

        $this->assertSame([99], $this->markedSickIds);
    }

    public function testSickNoteReducedToHalfADayIsReported(): void {
        $this->primeSickOverVacation([]);
        $sick = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_APPROVED, $this->day(1), $this->day(1));
        $this->absenceMapper->method('find')->willReturn($sick);
        $this->notificationService->expects($this->once())->method('notifyAbsenceInformational');
        $day = $this->day(1)->format('Y-m-d');

        $this->service->update(99, Absence::TYPE_SICK, $day, $day, null, 'BY', 'user', 0.5);
    }

    public function testOutdatedStoredDaysDoNotHideTheLostVacationDay(): void {
        $this->primeSickOverVacation([$this->approvedVacation($this->day(0), $this->day(1), '1.00')]);

        $this->assertSame(1, $this->sickOver($this->day(1), $this->day(1))->getHrOnly());
    }

    public function testEmployeeCanEditTheNoteOfALockedChildSickEntry(): void {
        $this->primeSickOverVacation([]);
        $entry = $this->makeAbsence(Absence::TYPE_CHILD_SICK, Absence::STATUS_APPROVED, $this->day(0), $this->day(0));
        $entry->setHrOnly(1);
        $this->absenceMapper->method('find')->willReturn($entry);
        $day = $this->day(0)->format('Y-m-d');

        $this->assertSame('neu', $this->service->update(99, Absence::TYPE_CHILD_SICK, $day, $day, 'neu', 'BY', 'user')->getNote());
    }

    public function testSickNoteWithOnlyANewNoteIsNotReportedAgain(): void {
        $this->primeSickOverVacation([]);
        $sick = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_APPROVED, $this->day(1), $this->day(1));
        $this->absenceMapper->method('find')->willReturn($sick);
        $this->notificationService->expects($this->never())->method('notifyAbsenceInformational');
        $day = $this->day(1)->format('Y-m-d');

        $this->service->update(99, Absence::TYPE_SICK, $day, $day, 'neu', 'BY', 'user');
    }

    public function testSickNoteWithoutVacationIsNotMarked(): void {
        $this->primeSickOverVacation([]);

        $this->assertNull($this->sickOver($this->day(1), $this->day(1))->getHrOnly());
        $this->assertSame([], $this->markedSickIds);
    }

    public function testSickNoteThatCostsNoVacationDayStaysWithTheEmployee(): void {
        $this->primeSickOverVacation([$this->approvedVacation($this->day(0), $this->day(2), '2.00')]);
        $this->holidayDay = $this->day(1)->format('Y-m-d');

        $this->assertNull($this->sickOver($this->day(1), $this->day(1))->getHrOnly());
    }

    /** @dataProvider splitVacations */
    public function testEveryPartOfACutVacationRemembersTheOriginalStart(int $startOffset, int $sickOffset): void {
        $at = static fn (int $days): DateTime => new DateTime((new DateTime("$days days", new \DateTimeZone('Europe/Berlin')))->format('Y-m-d'));
        $this->primeSickOverVacation([$this->approvedVacation($at($startOffset), $at($startOffset + 40), '29.00')]);

        $this->sickOver($at($sickOffset), $at($sickOffset));

        $parts = array_merge(array_slice($this->inserted, 1), $this->updated);
        $this->assertCount($startOffset === $sickOffset ? 1 : 2, $parts);
        foreach ($parts as $part) {
            $this->assertSame($at($startOffset)->format('Y-m-d'), $part->getOriginalStart()?->format('Y-m-d'));
        }
    }

    /** @return array<string, array{int, int}> */
    public static function splitVacations(): array {
        return [
            'started, sick in the middle' => [-5, 10],
            'started, sick on the first day' => [0, 0],
            'split before it starts' => [370, 380],
        ];
    }

    public function testASecondCutKeepsTheFirstOriginalStart(): void {
        $part = $this->approvedVacation($this->day(7), $this->day(11), '5.00');
        $part->setOriginalStart($this->day(0));
        $this->primeSickOverVacation([$part]);

        $this->sickOver($this->day(9), $this->day(9));

        foreach (array_merge(array_slice($this->inserted, 1), $this->updated) as $rest) {
            $this->assertSame($this->day(0)->format('Y-m-d'), $rest->getOriginalStart()->format('Y-m-d'));
        }
    }

    /** @dataProvider laterParts */
    public function testALaterPartIsLockedOnceTheOriginalVacationHasStarted(string $action, string $originalStart, bool $allowed): void {
        $absence = $this->makeAbsence(Absence::TYPE_SPECIAL, Absence::STATUS_APPROVED, $this->futureDate('06-10'), $this->futureDate('06-10'));
        $absence->setOriginalStart(new DateTime((new DateTime($originalStart, new \DateTimeZone('Europe/Berlin')))->format('Y-m-d')));
        if (!$allowed) {
            $this->expectException(ForbiddenException::class);
        }

        $this->runAction($action, $absence, false);

        $this->assertSame($action === 'cancel' ? Absence::STATUS_CANCELLED : Absence::STATUS_PENDING, $absence->getStatus());
        if ($action === 'update') {
            $this->assertNull($absence->getOriginalStart());
        }
    }

    /** @return array<string, array{string, string, bool}> */
    public static function laterParts(): array {
        return [
            'update, started' => ['update', 'today', false],
            'delete, started' => ['delete', 'today', false],
            'cancel, started' => ['cancel', 'today', false],
            'update, not started' => ['update', '+1 day', true],
            'cancel, not started' => ['cancel', '+1 day', true],
        ];
    }

    /** @dataProvider disguisedReductions */
    public function testEmployeeCannotReduceASickNoteThatCutVacationInDisguise(string $type, int $startOffset, float $scope, ?int $minutes): void {
        $this->primeSickOverVacation([]);
        $this->companySettingsService->method('isHourlySickEnabled')->willReturn(true);
        $this->workScheduleService->method('getDailyMinutesForDate')->willReturn(480);
        $sick = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_APPROVED, $this->day(0), $this->day(0));
        $sick->setHrOnly(1);
        $this->absenceMapper->method('find')->willReturn($sick);
        $this->expectException(ForbiddenException::class);

        $this->service->update(99, $type, $this->day($startOffset)->format('Y-m-d'), $this->day($startOffset)->format('Y-m-d'), null, 'BY', 'user', $scope, null, false, $minutes);
    }

    /** @return array<string, array{string, int, float, ?int}> */
    public static function disguisedReductions(): array {
        return [
            'moved' => [Absence::TYPE_SICK, 1, 1.0, null],
            'child sick' => [Absence::TYPE_CHILD_SICK, 0, 1.0, null],
            'special leave' => [Absence::TYPE_SPECIAL, 0, 1.0, null],
            'half day' => [Absence::TYPE_SICK, 0, 0.5, null],
            'hourly' => [Absence::TYPE_SICK, 0, 1.0, 60],
        ];
    }

    /** @dataProvider hrTypeChanges */
    public function testHrTypeChangeKeepsTheMarkOnlyForSickness(string $type, ?int $expected): void {
        $this->primeSickOverVacation([]);
        $sick = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_APPROVED, $this->day(0), $this->day(0));
        $sick->setHrOnly(1);
        $this->absenceMapper->method('find')->willReturn($sick);
        $day = $this->day(0)->format('Y-m-d');

        $this->assertSame($expected, $this->service->update(99, $type, $day, $day, null, 'BY', 'hr', 1.0, null, true)->getHrOnly());
    }

    /** @return array<string, array{string, ?int}> */
    public static function hrTypeChanges(): array {
        return ['child sick' => [Absence::TYPE_CHILD_SICK, 1], 'special leave' => [Absence::TYPE_SPECIAL, null]];
    }

    public function testColleaguesCannotTellASickNoteFromTheMaskedEntry(): void {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setAbsenceVisibility('all');
        $this->employeeMapper->method('findAllActive')->willReturn([$employee]);
        $sick = $this->makeAbsence(Absence::TYPE_SICK, Absence::STATUS_APPROVED, $this->day(0), $this->day(0));
        $sick->setHrOnly(1);
        $sick->setAbsenceMinutes(120);
        $sick->setDays('0.25');
        $sick->setCreatedAt(new DateTime('2027-01-04 08:00'));
        $sick->setApprovedAt(new DateTime('2027-01-04 08:00'));
        $sick->setUpdatedAt(new DateTime('2027-01-04 09:00'));
        $sick->setOriginalStart($this->day(0));
        $this->absenceMapper->method('findApprovedByEmployeeAndMonth')->willReturn([$sick]);

        $data = $this->service->getAbsenceOverview(2027, 1, 'kollege', false, 2)[0]['absences'][0];

        $this->assertSame(Absence::TYPE_MASKED, $data['type']);
        $this->assertFalse($data['hrOnly']);
        $this->assertNull($data['absenceMinutes']);
        $this->assertNull($data['originalStart']);
        $this->assertSame(1.0, $data['days']);
        $this->assertNull($data['approvedAt']);
        $this->assertSame($data['createdAt'], $data['updatedAt']);
    }
}
