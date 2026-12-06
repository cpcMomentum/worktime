<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use DateTime;
use OCA\WorkTime\Controller\ReportController;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\AbsenceMapper;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\HolidayService;
use OCA\WorkTime\Service\OvertimeCalculationService;
use OCA\WorkTime\Service\OvertimePayoutService;
use OCA\WorkTime\Service\PdfService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\ProjectService;
use OCA\WorkTime\Service\TimeEntryService;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\WorkScheduleService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCP\IL10N;
use OCP\IRequest;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

/** Projekt-Export mit Abwesenheiten: nur mit Flag und Option. */
class ReportControllerAbsenceExportTest extends TestCase {

    private bool $licensed = true;
    private TimeEntryMapper&MockObject $timeEntryMapper;
    private EmployeeService&MockObject $employeeService;
    private AbsenceService&MockObject $absenceService;
    private OvertimeCalculationService&MockObject $overtimeCalc;
    private PdfService&MockObject $pdfService;

    protected function setUp(): void {
        $this->timeEntryMapper = $this->createMock(TimeEntryMapper::class);
        $this->employeeService = $this->createMock(EmployeeService::class);
        $this->absenceService = $this->createMock(AbsenceService::class);
        $this->overtimeCalc = $this->createMock(OvertimeCalculationService::class);
        $this->pdfService = $this->createMock(PdfService::class);

        $this->employeeService->method('findAll')->willReturn([
            $this->employee(5, 'Test', 'User'),
            $this->employee(6, 'Zora', 'Zweit'),
        ]);
        $this->timeEntryMapper->method('findByDateRange')->willReturn([$this->workEntry()]);
    }

    private function controller(): ReportController {
        $permissions = $this->createMock(PermissionService::class);
        $permissions->method('canManageEmployees')->willReturn(true);
        $entitlement = $this->createMock(EntitlementService::class);
        $entitlement->method('hasFeature')->willReturnCallback(
            fn (string $flag) => $flag === 'wt_export_absences' && $this->licensed
        );
        $dtz = $this->createMock(UserTimeZone::class);
        $dtz->method('getTimeZone')->willReturn(new \DateTimeZone('Europe/Berlin'));
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnCallback(static fn (string $text, $params = []) => vsprintf($text, (array)$params));
        $l->method('getLanguageCode')->willReturn('de');
        $l->method('getLocaleCode')->willReturn('de_DE');

        return new ReportController(
            $this->createMock(IRequest::class),
            'admin',
            $this->createMock(TimeEntryService::class),
            $this->timeEntryMapper,
            $this->createMock(AbsenceMapper::class),
            $this->absenceService,
            $this->employeeService,
            $this->createMock(HolidayService::class),
            $permissions,
            $this->pdfService,
            $this->createMock(WorkScheduleService::class),
            $this->createMock(YearlyCarryoverService::class),
            $this->createMock(OvertimePayoutService::class),
            $this->overtimeCalc,
            $this->createMock(ProjectService::class),
            $l,
            $dtz,
            $entitlement,
            $this->createMock(\OCA\WorkTime\Service\ExpenseAllowanceService::class),
        );
    }

    private function employee(int $id, string $first, string $last): Employee {
        $e = new Employee();
        $e->setId($id);
        $e->setFirstName($first);
        $e->setLastName($last);
        return $e;
    }

    private function workEntry(): TimeEntry {
        $te = new TimeEntry();
        $te->setId(10);
        $te->setDate(new DateTime('2026-06-10'));
        $te->setProjectId(0);
        $te->setEmployeeId(5);
        $te->setWorkMinutes(120);
        $te->setDescription('Arbeit');
        return $te;
    }

    private function absence(int $employeeId, string $date, float $scope, string $status = Absence::STATUS_APPROVED): Absence {
        $a = new Absence();
        $a->setEmployeeId($employeeId);
        $a->setType(Absence::TYPE_VACATION);
        $a->setStatus($status);
        $a->setStartDate(new DateTime($date));
        $a->setEndDate(new DateTime($date));
        $a->setScopeValue($scope);
        return $a;
    }

    /** @param array<int, Absence[]> $absencesByEmployee @param array<int, array<string, int>> $creditByEmployee */
    private function givenAbsences(array $absencesByEmployee, array $creditByEmployee): void {
        $this->absenceService->method('findByEmployeeAndDateRange')->willReturnCallback(
            static fn (int $employeeId) => $absencesByEmployee[$employeeId] ?? []
        );
        $this->overtimeCalc->method('getRangeStats')->willReturnCallback(
            static function (Employee $employee) use ($creditByEmployee): array {
                $credit = $creditByEmployee[$employee->getId()] ?? [];
                return [
                    'paidAbsenceByDay' => $credit,
                    'workingDayValues' => ['2026-06-15' => 1.0, '2026-06-16' => 1.0, '2026-06-20' => 0.0],
                ];
            }
        );
    }

    public function testWithoutFlagTheOptionChangesNothing(): void {
        $this->licensed = false;
        $this->givenAbsences([5 => [$this->absence(5, '2026-06-15', 1.0)]], [5 => ['2026-06-15' => 480]]);

        $plain = $this->controller()->projectsCsv(2026, 6, 'month', false, '', '', 'detail')->render();
        $withOption = $this->controller()->projectsCsv(2026, 6, 'month', false, '', '', 'detail', true)->render();
        $plainAgg = $this->controller()->projectsCsv(2026, 6, 'month', false, '', '', 'agg')->render();
        $aggWithOption = $this->controller()->projectsCsv(2026, 6, 'month', false, '', '', 'agg', true)->render();

        $this->assertSame($plain, $withOption);
        $this->assertSame($plainAgg, $aggWithOption);
        $this->assertStringNotContainsString('Urlaub', $withOption);
    }

    public function testWithFlagButOptionOffTheCsvStaysUnchanged(): void {
        $this->givenAbsences([5 => [$this->absence(5, '2026-06-15', 1.0)]], [5 => ['2026-06-15' => 480]]);

        $this->licensed = false;
        $plain = $this->controller()->projectsCsv(2026, 6, 'month', false, '', '', 'detail')->render();
        $this->licensed = true;

        $this->assertSame($plain, $this->controller()->projectsCsv(2026, 6, 'month', false, '', '', 'detail')->render());
    }

    public function testFullVacationDayAppearsWithTheCreditedHours(): void {
        $this->givenAbsences([5 => [$this->absence(5, '2026-06-15', 1.0)]], [5 => ['2026-06-15' => 480]]);

        $csv = $this->controller()->projectsCsv(2026, 6, 'month', false, '', '', 'detail', true)->render();

        $this->assertStringContainsString('"15.06.2026";"";"Abwesenheit";"";"";"Test User";"8,00";"Urlaub"', $csv);
        $this->assertStringContainsString('"10.06.2026"', $csv);
    }

    public function testHalfVacationDayShowsTheHalfCreditFromTheService(): void {
        $this->givenAbsences([5 => [$this->absence(5, '2026-06-15', 0.5)]], [5 => ['2026-06-15' => 240]]);

        $csv = $this->controller()->projectsCsv(2026, 6, 'month', false, '', '', 'detail', true)->render();

        $this->assertStringContainsString('"15.06.2026";"";"Abwesenheit";"";"";"Test User";"4,00";"Urlaub"', $csv);
    }

    public function testAbsenceOnANonWorkingDayAndPendingAbsencesAreSkipped(): void {
        $this->givenAbsences([5 => [
            $this->absence(5, '2026-06-20', 1.0),
            $this->absence(5, '2026-06-16', 1.0, Absence::STATUS_PENDING),
        ]], [5 => []]);

        $csv = $this->controller()->projectsCsv(2026, 6, 'month', false, '', '', 'detail', true)->render();

        $this->assertStringNotContainsString('Abwesenheit', $csv);
    }

    public function testEmployeeFilterAppliesToAbsencesButProjectFilterDoesNot(): void {
        $this->givenAbsences([
            5 => [$this->absence(5, '2026-06-15', 1.0)],
            6 => [$this->absence(6, '2026-06-16', 1.0)],
        ], [5 => ['2026-06-15' => 480], 6 => ['2026-06-16' => 480]]);

        $onlySix = $this->controller()->projectsCsv(2026, 6, 'month', false, '', '6', 'detail', true)->render();
        $this->assertStringContainsString('Zora Zweit', $onlySix);
        $this->assertStringNotContainsString('"15.06.2026"', $onlySix);

        $projectFiltered = $this->controller()->projectsCsv(2026, 6, 'month', true, '99', '', 'detail', true)->render();
        $this->assertStringContainsString('"15.06.2026"', $projectFiltered);
        $this->assertStringContainsString('"16.06.2026"', $projectFiltered);
    }

    public function testAggregateModeGetsAnAbsenceColumn(): void {
        $this->givenAbsences([
            5 => [$this->absence(5, '2026-06-15', 1.0)],
            6 => [$this->absence(6, '2026-06-16', 0.5)],
        ], [5 => ['2026-06-15' => 480], 6 => ['2026-06-16' => 240]]);

        $csv = $this->controller()->projectsCsv(2026, 6, 'month', false, '', '', 'agg', true)->render();

        $this->assertStringContainsString('"Mitarbeiter";"Stunden";"Anteil";"Abwesenheit"', $csv);
        $this->assertStringContainsString('"Test User";"2,00";"100 %";"8,00"', $csv);
        $this->assertStringContainsString('"Zora Zweit";"0,00";"0 %";"4,00"', $csv);
    }

    public function testPdfReceivesTheAbsenceRowsOnlyWithFlagAndOption(): void {
        $this->givenAbsences([5 => [$this->absence(5, '2026-06-15', 1.0)]], [5 => ['2026-06-15' => 480]]);
        $calls = [];
        $this->pdfService->method('generateProjectEvaluation')->willReturnCallback(
            function (string $label, array $entries) use (&$calls): string {
                $calls[] = count($entries);
                return 'pdf';
            }
        );

        $this->controller()->projectsPdf(2026, 6, 'month', false, '', '', 'detail');
        $this->controller()->projectsPdf(2026, 6, 'month', false, '', '', 'detail', true);
        $this->licensed = false;
        $this->controller()->projectsPdf(2026, 6, 'month', false, '', '', 'detail', true);

        $this->assertSame([1, 2, 1], $calls);
    }

    public function testAggregatePdfGetsTheAbsenceColumnFlagOnlyWithFlagAndOption(): void {
        $this->givenAbsences([5 => [$this->absence(5, '2026-06-15', 1.0)]], [5 => ['2026-06-15' => 480]]);
        $calls = [];
        $this->pdfService->method('generateProjectAggregate')->willReturnCallback(
            function (string $label, array $rows, int $total, array $filter, $l, bool $withAbsence) use (&$calls): string {
                $calls[] = [$withAbsence, $rows[0]['absenceMinutes'] ?? null];
                return 'pdf';
            }
        );

        $this->controller()->projectsPdf(2026, 6, 'month', false, '', '', 'agg', true);
        $this->controller()->projectsPdf(2026, 6, 'month', false, '', '', 'agg');
        $this->licensed = false;
        $this->controller()->projectsPdf(2026, 6, 'month', false, '', '', 'agg', true);

        $this->assertSame([[true, 480], [false, null], [false, null]], $calls);
    }
}
