<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\ReportController;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\AbsenceMapper;
use DateTime;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Db\Project;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\HolidayService;
use OCA\WorkTime\Service\PdfService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\ProjectService;
use OCA\WorkTime\Service\TimeEntryService;
use OCA\WorkTime\Service\WorkScheduleService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCA\WorkTime\Service\OvertimeCalculationService;
use OCA\WorkTime\Service\UserTimeZone;
use OCP\IL10N;
use OCP\IRequest;
use PHPUnit\Framework\TestCase;

/**
 * Covers the project evaluation endpoint (#57): aggregation, totals and the
 * billable-only filter.
 */
class ReportControllerTest extends TestCase {

    private TimeEntryMapper $timeEntryMapper;
    private EmployeeService $employeeService;
    private ProjectService $projectService;
    private PermissionService $permissionService;
    private AbsenceMapper $absenceMapper;
    private OvertimeCalculationService $overtimeCalc;
    private ReportController $controller;

    /** Configured UserTimeZone mock so ReportController::today() (#716) works. */
    private function dtzMock(): UserTimeZone {
        $dtz = $this->createMock(UserTimeZone::class);
        $dtz->method('getTimeZone')->willReturn(new \DateTimeZone('Europe/Berlin'));
        return $dtz;
    }

    protected function setUp(): void {
        $this->timeEntryMapper = $this->createMock(TimeEntryMapper::class);
        $this->employeeService = $this->createMock(EmployeeService::class);
        $this->projectService = $this->createMock(ProjectService::class);
        $this->permissionService = $this->createMock(PermissionService::class);
        $this->permissionService->method('canManageEmployees')->willReturn(true);
        $this->absenceMapper = $this->createMock(AbsenceMapper::class);
        $this->overtimeCalc = $this->createMock(OvertimeCalculationService::class);

        $this->controller = $this->controllerWith($this->l10n('de', 'de_DE'));
    }

    private function controllerWith(IL10N $l, ?AbsenceService $absenceService = null): ReportController {
        return new ReportController(
            $this->createMock(IRequest::class),
            'admin',
            $this->createMock(TimeEntryService::class),
            $this->timeEntryMapper,
            $this->absenceMapper,
            $absenceService ?? $this->createMock(AbsenceService::class),
            $this->employeeService,
            $this->createMock(HolidayService::class),
            $this->permissionService,
            $this->createMock(PdfService::class),
            $this->createMock(WorkScheduleService::class),
            $this->createMock(YearlyCarryoverService::class),
            $this->overtimeCalc,
            $this->projectService,
            $l,
            $this->dtzMock(),
            $this->createMock(EntitlementService::class),
            $this->createMock(\OCA\WorkTime\Service\ExpenseAllowanceService::class),
        );
    }

    /** IL10N double backed by the shipped catalog; German returns the source strings. */
    private function l10n(string $lang, string $locale): IL10N {
        $catalog = $lang === 'de'
            ? []
            : json_decode((string)file_get_contents(__DIR__ . "/../../../l10n/$lang.json"), true)['translations'];
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnCallback(
            static fn (string $text, $params = []) => vsprintf($catalog[$text] ?? $text, (array)$params)
        );
        $l->method('getLanguageCode')->willReturn($lang);
        $l->method('getLocaleCode')->willReturn($locale);
        return $l;
    }

    private function project(int $id, string $name, bool $billable): Project {
        $p = new Project();
        $p->setId($id);
        $p->setName($name);
        $p->setIsBillable($billable);
        return $p;
    }

    private function employee(int $id, string $first, string $last): Employee {
        $e = new Employee();
        $e->setId($id);
        $e->setFirstName($first);
        $e->setLastName($last);
        return $e;
    }

    private function timeEntry(int $id, string $date, int $projectId, int $employeeId, int $minutes, string $desc = '', ?string $start = null, ?string $end = null): TimeEntry {
        $te = new TimeEntry();
        $te->setId($id);
        $te->setDate(new DateTime($date));
        $te->setProjectId($projectId);
        $te->setEmployeeId($employeeId);
        $te->setWorkMinutes($minutes);
        $te->setDescription($desc);
        if ($start !== null) {
            $te->setStartTime(new DateTime($start));
        }
        if ($end !== null) {
            $te->setEndTime(new DateTime($end));
        }
        return $te;
    }

    public function testTeamReportDoesNotExposeTheInternalAbsenceDayMap(): void {
        $employee = $this->employee(5, 'Test', 'FZA');
        $this->permissionService->method('getTeamMembers')->willReturn([$employee]);
        $this->timeEntryMapper->method('findByEmployeeIdsAndMonth')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeIdsAndMonth')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummaryBatch')->willReturn([]);
        $this->overtimeCalc->method('getMonthlyStats')->willReturn([
            'actualMinutes' => 0,
            'absenceDays' => 2.0,
            'absenceDaysById' => [1 => 2.0],
        ]);

        $data = $this->controller->team(2026, 6)->getData();

        $this->assertCount(1, $data);
        $this->assertSame(2.0, $data[0]['statistics']['absenceDays']);
        $this->assertArrayNotHasKey('absenceDaysById', $data[0]['statistics']);
    }

    public function testProjectsAggregatesRowsAndTotals(): void {
        $this->projectService->method('findAll')->willReturn([
            $this->project(1, 'Intern', false),
            $this->project(2, 'Acme', true),
        ]);
        $this->employeeService->method('findAll')->willReturn([
            $this->employee(5, 'Test', 'FZA'),
            $this->employee(6, 'User', 'One'),
        ]);
        $this->timeEntryMapper->method('sumWorkMinutesGroupedByProjectAndEmployee')->willReturn([
            ['projectId' => 2, 'employeeId' => 5, 'minutes' => 120],
            ['projectId' => 2, 'employeeId' => 6, 'minutes' => 60],
            ['projectId' => 1, 'employeeId' => 5, 'minutes' => 30],
        ]);

        $data = $this->controller->projects(2026, 6, 'month')->getData();

        $this->assertCount(3, $data['rows']);
        $this->assertSame(210, $data['totals']['totalMinutes']);
        $this->assertSame(180, $data['totals']['billableMinutes']); // only the Acme rows
        $this->assertSame(2, $data['totals']['projectCount']);
        $this->assertSame(2, $data['totals']['employeeCount']);
        // Project metadata is joined onto the rows.
        $acme = array_values(array_filter($data['rows'], static fn ($r) => $r['projectId'] === 2))[0];
        $this->assertSame('Acme', $acme['projectName']);
        $this->assertTrue($acme['isBillable']);
    }

    public function testProjectsBillableOnlyExcludesInternalProject(): void {
        $this->projectService->method('findAll')->willReturn([
            $this->project(1, 'Intern', false),
            $this->project(2, 'Acme', true),
        ]);
        $this->employeeService->method('findAll')->willReturn([$this->employee(5, 'Test', 'FZA')]);
        $this->timeEntryMapper->method('sumWorkMinutesGroupedByProjectAndEmployee')->willReturn([
            ['projectId' => 2, 'employeeId' => 5, 'minutes' => 120],
            ['projectId' => 1, 'employeeId' => 5, 'minutes' => 30],
        ]);

        $data = $this->controller->projects(2026, 6, 'month', true)->getData();

        $this->assertCount(1, $data['rows']);
        $this->assertSame(2, $data['rows'][0]['projectId']);
        $this->assertSame(120, $data['totals']['totalMinutes']);
        $this->assertSame(1, $data['totals']['projectCount']);
    }

    public function testProjectsForbiddenWithoutManagePermission(): void {
        $perm = $this->createMock(PermissionService::class);
        $perm->method('canManageEmployees')->willReturn(false);
        $controller = new ReportController(
            $this->createMock(IRequest::class), 'emp',
            $this->createMock(TimeEntryService::class), $this->timeEntryMapper,
            $this->createMock(AbsenceMapper::class), $this->createMock(AbsenceService::class),
            $this->employeeService, $this->createMock(HolidayService::class), $perm,
            $this->createMock(PdfService::class), $this->createMock(WorkScheduleService::class),
            $this->createMock(YearlyCarryoverService::class),
            $this->createMock(OvertimeCalculationService::class), $this->projectService,
            $this->createMock(IL10N::class),
            $this->dtzMock(),
            $this->createMock(EntitlementService::class),
            $this->createMock(\OCA\WorkTime\Service\ExpenseAllowanceService::class),
        );

        $this->assertSame(403, $controller->projects(2026, 6, 'month')->getStatus());
    }

    public function testProjectEntriesReturnsEnrichedBookings(): void {
        $this->projectService->method('findAll')->willReturn([$this->project(2, 'Acme', true)]);
        $this->employeeService->method('findAll')->willReturn([$this->employee(5, 'Test', 'User')]);
        $this->timeEntryMapper->method('findByDateRange')->willReturn([
            $this->timeEntry(10, '2026-06-15', 2, 5, 120, 'Arbeit'),
        ]);

        $data = $this->controller->projectEntries(2026, 6, 'month')->getData();

        $this->assertCount(1, $data['entries']);
        $this->assertSame(120, $data['totals']['totalMinutes']);
        $entry = $data['entries'][0];
        $this->assertSame('Acme', $entry['projectName']);
        $this->assertSame('Test User', $entry['employeeName']);
        $this->assertTrue($entry['isBillable']);
    }

    public function testProjectEntriesIncludeStartAndEndTime(): void {
        $this->projectService->method('findAll')->willReturn([$this->project(2, 'Acme', true)]);
        $this->employeeService->method('findAll')->willReturn([$this->employee(5, 'Test', 'User')]);
        $this->timeEntryMapper->method('findByDateRange')->willReturn([
            $this->timeEntry(10, '2026-06-15', 2, 5, 120, 'Arbeit', '08:00', '10:00'),
            $this->timeEntry(11, '2026-06-16', 2, 5, 60, 'Nachtrag'), // ohne Uhrzeit
        ]);

        $entries = $this->controller->projectEntries(2026, 6, 'month')->getData()['entries'];

        // Mit Uhrzeit → als H:i durchgereicht.
        $this->assertSame('08:00', $entries[0]['startTime']);
        $this->assertSame('10:00', $entries[0]['endTime']);
        // Ohne Uhrzeit → null (nullable, defensiver Pfad für Dauer-Nachträge).
        $this->assertNull($entries[1]['startTime']);
        $this->assertNull($entries[1]['endTime']);
    }

    public function testProjectsCsvDetailRendersTimeRange(): void {
        $this->projectService->method('findAll')->willReturn([$this->project(2, 'Acme', true)]);
        $this->employeeService->method('findAll')->willReturn([$this->employee(5, 'Test', 'User')]);
        $this->timeEntryMapper->method('findByDateRange')->willReturn([
            $this->timeEntry(10, '2026-06-15', 2, 5, 120, 'Arbeit', '08:00', '10:00'),
            $this->timeEntry(11, '2026-06-16', 2, 5, 60, 'Nachtrag'), // ohne Uhrzeit
        ]);

        $csv = $this->controller->projectsCsv(2026, 6, 'month', false, '', '', 'detail')->render();

        $this->assertStringContainsString('Zeit', $csv);            // Spaltenüberschrift
        $this->assertStringContainsString('08:00–10:00', $csv);     // Bereich gerendert
        // Ohne Uhrzeit: leere Zeit-Zelle zwischen Datum und Projekt.
        $this->assertStringContainsString('"16.06.2026";"";"Acme"', $csv);
    }

    public function testProjectsCsvDetailContainsBookingRow(): void {
        $this->projectService->method('findAll')->willReturn([$this->project(2, 'Acme', true)]);
        $this->employeeService->method('findAll')->willReturn([$this->employee(5, 'Test', 'User')]);
        $this->timeEntryMapper->method('findByDateRange')->willReturn([
            $this->timeEntry(10, '2026-06-15', 2, 5, 120, 'Arbeit'),
        ]);

        $csv = $this->controller->projectsCsv(2026, 6, 'month', false, '', '', 'detail')->render();

        $this->assertStringContainsString('Datum', $csv);   // header present
        $this->assertStringContainsString('Acme', $csv);
        $this->assertStringContainsString('15.06.2026', $csv);
        $this->assertStringContainsString('2,00', $csv);     // 120 min as decimal hours
    }

    public function testProjectsCsvUsesTheUserLanguage(): void {
        $this->projectService->method('findAll')->willReturn([$this->project(2, 'Acme', true)]);
        $this->employeeService->method('findAll')->willReturn([$this->employee(5, 'Test', 'User')]);
        $this->timeEntryMapper->method('findByDateRange')->willReturn([
            $this->timeEntry(10, '2026-06-15', 0, 5, 90, 'Work'),
        ]);

        $response = $this->controllerWith($this->l10n('en', 'en_US'))->projectsCsv(2026, 6, 'month', false, '', '', 'detail');
        $csv = $response->render();

        $this->assertStringContainsString('"Date";"Time";"Project";"Project Code";"Customer";"Employee";"Hours";"Activity"', $csv);
        $this->assertStringContainsString('"Jun 15, 2026";"";"No Project"', $csv);
        $this->assertStringContainsString('"1.50"', $csv);
        // getHeaders() needs a running server; the disposition header is set in the constructor.
        $headers = (new \ReflectionProperty(\OCP\AppFramework\Http\Response::class, 'headers'))->getValue($response);
        $this->assertStringContainsString('Project_report_June-2026.csv', $headers['Content-Disposition']);
    }

    public function testProjectsCsvAggModeSumsMinutesPerEmployee(): void {
        $this->projectService->method('findAll')->willReturn([$this->project(2, 'Acme', true)]);
        $this->employeeService->method('findAll')->willReturn([$this->employee(5, 'Test', 'User')]);
        $this->timeEntryMapper->method('findByDateRange')->willReturn([
            $this->timeEntry(10, '2026-06-15', 2, 5, 120),
            $this->timeEntry(11, '2026-06-16', 2, 5, 60),
        ]);

        $csv = $this->controller->projectsCsv(2026, 6, 'month', false, '', '', 'agg')->render();

        $this->assertStringContainsString('Mitarbeiter', $csv); // aggregate header
        $this->assertStringContainsString('Test User', $csv);
        $this->assertStringContainsString('3,00', $csv);        // 120 + 60 = 180 min
        $this->assertStringContainsString('100 %', $csv);       // sole employee = 100 %
    }

    /**
     * Regression guard for #311: the PDF export must load the project and
     * employee lists exactly once. The previous code loaded them again in
     * selectionLabels() whenever a filter was set (4 queries instead of 2).
     */
    public function testProjectsPdfLoadsProjectsAndEmployeesOnce(): void {
        $this->projectService->expects($this->once())->method('findAll')
            ->willReturn([$this->project(2, 'Acme', true)]);
        $this->employeeService->expects($this->once())->method('findAll')
            ->willReturn([$this->employee(5, 'Test', 'User')]);
        $this->timeEntryMapper->method('findByDateRange')->willReturn([
            $this->timeEntry(10, '2026-06-15', 2, 5, 120),
        ]);

        // Filters set, so the old code would have re-queried in selectionLabels().
        $response = $this->controller->projectsPdf(2026, 6, 'month', false, '2', '5', 'detail');

        $this->assertSame(200, $response->getStatus());
    }

    // ---------------------------------------------------------------------
    // #443 E: per-month vacation days must exclude holidays and apply scope
    // ---------------------------------------------------------------------

    private function buildController(WorkScheduleService $ws, HolidayService $hs): ReportController {
        return new ReportController(
            $this->createMock(IRequest::class),
            'admin',
            $this->createMock(TimeEntryService::class),
            $this->createMock(TimeEntryMapper::class),
            $this->createMock(AbsenceMapper::class),
            $this->createMock(AbsenceService::class),
            $this->createMock(EmployeeService::class),
            $hs,
            $this->createMock(PermissionService::class),
            $this->createMock(PdfService::class),
            $ws,
            $this->createMock(YearlyCarryoverService::class),
            $this->createMock(OvertimeCalculationService::class),
            $this->createMock(ProjectService::class),
            $this->createMock(IL10N::class),
            $this->dtzMock(),
            $this->createMock(EntitlementService::class),
            $this->createMock(\OCA\WorkTime\Service\ExpenseAllowanceService::class),
        );
    }

    private function vacationAbsence(string $start, string $end, float $scope): Absence {
        $a = new Absence();
        $a->setEmployeeId(1);
        $a->setStartDate(new DateTime($start));
        $a->setEndDate(new DateTime($end));
        $a->setScopeValue($scope);
        return $a;
    }

    private function countInMonth(ReportController $c, Absence $a, int $year, int $month): float {
        $m = new \ReflectionMethod($c, 'countWorkingDaysInMonth');
        $m->setAccessible(true);
        return $m->invoke($c, $a, $year, $month, 'BY');
    }

    public function testPerMonthVacationAppliesHalfDayScope(): void {
        $ws = $this->createMock(WorkScheduleService::class);
        $ws->method('countWorkingDays')->willReturn(1.0); // one working day in range
        $hs = $this->createMock(HolidayService::class);
        $hs->method('findHolidaysInRange')->willReturn([]);
        $controller = $this->buildController($ws, $hs);

        // Half-day vacation on a single working day → 0.5, not 1.0.
        $a = $this->vacationAbsence('2026-03-02', '2026-03-02', 0.5);
        $this->assertSame(0.5, $this->countInMonth($controller, $a, 2026, 3));
    }

    public function testPerMonthVacationExcludesHolidays(): void {
        // The real holidays of the range must reach countWorkingDays (previously
        // an empty array was passed, so holidays counted as vacation days).
        $ws = $this->createMock(WorkScheduleService::class);
        $ws->method('countWorkingDays')->willReturnCallback(
            static fn (int $e, DateTime $s, DateTime $en, array $holidays): float => (float)(5 - count($holidays))
        );
        $hs = $this->createMock(HolidayService::class);
        $hs->method('findHolidaysInRange')->willReturn([
            $this->createMock(Holiday::class),
            $this->createMock(Holiday::class),
        ]);
        $controller = $this->buildController($ws, $hs);

        // 5 scheduled working days − 2 holidays = 3 (before fix: empty array → 5).
        $a = $this->vacationAbsence('2026-12-21', '2026-12-25', 1.0);
        $this->assertSame(3.0, $this->countInMonth($controller, $a, 2026, 12));
    }

    // ---------------------------------------------------------------------
    // #443 H: FZA daily-minutes hint must honour a non-5-day work week
    // ---------------------------------------------------------------------

    public function testOvertimeDailyMinutesHonoursWorkingDaysPerWeek(): void {
        // 32h over a 4-day week → 480 min/day, not the flat weeklyHours/5 = 384.
        $employee = new Employee();
        $employee->setId(1);
        $employee->setWeeklyHours('32');
        $employee->setWorkingDaysPerWeek(4);

        $employeeService = $this->createMock(EmployeeService::class);
        $employeeService->method('find')->willReturn($employee);

        $permissionService = $this->createMock(PermissionService::class);
        $permissionService->method('canViewEmployee')->willReturn(true);

        $calc = $this->yearBalanceCalc(employeeId: 1, year: 2099, months: 0, carryover: 0, paidOut: 0);

        $controller = new ReportController(
            $this->createMock(IRequest::class),
            'admin',
            $this->createMock(TimeEntryService::class),
            $this->createMock(TimeEntryMapper::class),
            $this->createMock(AbsenceMapper::class),
            $this->createMock(AbsenceService::class),
            $employeeService,
            $this->createMock(HolidayService::class),
            $permissionService,
            $this->createMock(PdfService::class),
            $this->createMock(WorkScheduleService::class),
            $this->createMock(YearlyCarryoverService::class),
            $calc,
            $this->createMock(ProjectService::class),
            $this->createMock(IL10N::class),
            $this->dtzMock(),
            $this->createMock(EntitlementService::class),
            $this->createMock(\OCA\WorkTime\Service\ExpenseAllowanceService::class),
        );

        // Future year → the month loop breaks immediately, only dailyMinutes is computed.
        $response = $controller->overtime(1, 2099);
        $data = $response->getData();

        $this->assertSame(480, $data['dailyMinutes']);
    }

    public function testOvertimeTotalSubtractsPayoutsAndAddsCarryover(): void {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setWeeklyHours('40');
        $employee->setWorkingDaysPerWeek(5);

        $employeeService = $this->createMock(EmployeeService::class);
        $employeeService->method('find')->willReturn($employee);
        $permissionService = $this->createMock(PermissionService::class);
        $permissionService->method('canViewEmployee')->willReturn(true);
        $calc = $this->yearBalanceCalc(employeeId: 1, year: 2025, months: 720, carryover: 120, paidOut: 300, forfeited: 60);
        $calc->method('getMonthlyStats')->willReturn([
            'targetMinutes' => 9600, 'actualMinutes' => 9660, 'overtimeBeforeRulesMinutes' => 60, 'includedOvertimeMinutes' => 0, 'surchargeMinutes' => 0, 'surchargeCreditedMinutes' => 0, 'overtimeMinutes' => 60, 'beforeTimeBalance' => false, 'startsWithinPeriod' => false, 'minutesBeforeTimeBalance' => 0,
        ]);

        $controller = new ReportController(
            $this->createMock(IRequest::class),
            'admin',
            $this->createMock(TimeEntryService::class),
            $this->createMock(TimeEntryMapper::class),
            $this->createMock(AbsenceMapper::class),
            $this->createMock(AbsenceService::class),
            $employeeService,
            $this->createMock(HolidayService::class),
            $permissionService,
            $this->createMock(PdfService::class),
            $this->createMock(WorkScheduleService::class),
            $this->createMock(YearlyCarryoverService::class),
            $calc,
            $this->createMock(ProjectService::class),
            $this->createMock(IL10N::class),
            $this->dtzMock(),
            $this->createMock(EntitlementService::class),
            $this->createMock(\OCA\WorkTime\Service\ExpenseAllowanceService::class),
        );

        $deductions = [['date' => '2025-06-30', 'minutes' => 300, 'kind' => 'payout']];
        $calc->method('listDeductions')->with($employee, 2025)->willReturn($deductions);

        $data = $controller->overtime(1, 2025)->getData();

        $this->assertSame($deductions, $data['deductions']);

        $this->assertCount(12, $data['monthly']);
        $this->assertSame(120, $data['carryoverMinutes']);
        $this->assertSame(300, $data['paidOutMinutes']);
        $this->assertSame(60, $data['forfeitedMinutes']);
        $this->assertSame(720, $data['monthsOvertimeMinutes']);
        // 12 x 60 + 120 - 300
        $this->assertSame(480, $data['totalOvertimeMinutes']);
    }

    public function testTeamYearTotalUsesTheCentralYearBalance(): void {
        $employee = $this->employee(5, 'Test', 'Jahr');
        $employee->setWeeklyHours('40');
        $this->permissionService->method('getVisibleTeamMembers')->willReturn([$employee]);
        $this->permissionService->method('getTeamMembers')->willReturn([$employee]);
        $this->timeEntryMapper->method('findByEmployeeIdsAndYear')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummaryBatch')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeIdsAndYear')->willReturn([]);
        $calc = $this->yearBalanceCalc(employeeId: 5, year: 2025, months: -180, carryover: 90, paidOut: 30, forfeited: 15);
        $calc->method('getMonthlyStats')->willReturn(['overtimeBeforeRulesMinutes' => -15, 'includedOvertimeMinutes' => 0, 'surchargeMinutes' => 0, 'surchargeCreditedMinutes' => 0, 'overtimeMinutes' => -15, 'beforeTimeBalance' => false, 'startsWithinPeriod' => false, 'minutesBeforeTimeBalance' => 0]);
        $this->overtimeCalc = $calc;

        $row = $this->controllerWith($this->l10n('de', 'de_DE'))->teamYear(2025)->getData()[0];

        $this->assertSame(-180, $row['monthsOvertimeMinutes']);
        $this->assertSame(90, $row['carryoverMinutes']);
        $this->assertSame(30, $row['paidOutMinutes']);
        $this->assertSame(15, $row['forfeitedMinutes']);
        // 12 x -15 + 90 - 30
        $this->assertSame(-135, $row['totalOvertimeMinutes']);
    }

    public function testTeamYearSendsTheBaseVacationEntitlement(): void {
        $employee = $this->employee(5, 'Neu', 'Eintritt');
        $employee->setWeeklyHours('40');
        $this->permissionService->method('getVisibleTeamMembers')->willReturn([$employee]);
        $this->permissionService->method('getTeamMembers')->willReturn([$employee]);
        $this->timeEntryMapper->method('findByEmployeeIdsAndYear')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummaryBatch')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeIdsAndYear')->willReturn([]);
        $calc = $this->yearBalanceCalc(employeeId: 5, year: 2025, months: 0, carryover: 0, paidOut: 0);
        $calc->method('getMonthlyStats')->willReturn(['overtimeBeforeRulesMinutes' => 0, 'includedOvertimeMinutes' => 0, 'surchargeMinutes' => 0, 'surchargeCreditedMinutes' => 0, 'overtimeMinutes' => 0, 'beforeTimeBalance' => false, 'startsWithinPeriod' => false, 'minutesBeforeTimeBalance' => 0]);
        $this->overtimeCalc = $calc;
        $absence = $this->createMock(AbsenceService::class);
        $absence->method('getVacationStats')->willReturn(['total' => 10.0, 'used' => 0.0, 'remaining' => 10.0]);
        $absence->method('vacationDaysUsedInYear')->willReturn(5.0);
        $absence->expects($this->once())->method('baseVacationEntitlement')->with(5, 2025)->willReturn(10.0);

        $row = $this->controllerWith($this->l10n('de', 'de_DE'), $absence)->teamYear(2025)->getData()[0];

        // Teilurlaub 10 is below the cap of 30 - 5, so nothing was deducted although 5 days were used elsewhere.
        $this->assertSame(10.0, $row['vacationStats']['baseEntitlement']);
        $this->assertSame(5.0, $row['vacationStats']['usedBeforeEntry']);
    }

    /** Pins the arguments the controller passes and answers with the real chain arithmetic. */
    private function yearBalanceCalc(int $employeeId, int $year, int $months, int $carryover, int $paidOut, int $forfeited = 0): OvertimeCalculationService&\PHPUnit\Framework\MockObject\MockObject {
        $calc = $this->createMock(OvertimeCalculationService::class);
        $calc->expects($this->once())->method('getYearOvertimeBalance')->with($this->callback(static fn (Employee $e): bool => $e->getId() === $employeeId), $year, $months)->willReturn([
            'monthsOvertimeMinutes' => $months,
            'carryoverMinutes' => $carryover,
            'carryoverIsOpeningBalance' => false,
            'paidOutMinutes' => $paidOut,
            'forfeitedMinutes' => $forfeited,
            'totalOvertimeMinutes' => \OCA\WorkTime\Service\OvertimeRuleChain::yearBalance($months, $carryover, $paidOut, $forfeited),
        ]);
        return $calc;
    }
}
