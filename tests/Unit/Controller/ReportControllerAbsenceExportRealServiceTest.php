<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use DateTime;
use OCA\WorkTime\Controller\ReportController;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\AbsenceMapper;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\OvertimePayoutMapper;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\Db\WorkSchedule;
use OCA\WorkTime\Db\WorkScheduleMapper;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\HolidayService;
use OCA\WorkTime\Service\OvertimeCalculationService;
use OCA\WorkTime\Service\PdfService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\ProjectService;
use OCA\WorkTime\Service\TimeEntryService;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\WorkScheduleService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCP\IL10N;
use OCP\IRequest;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

/** Projekt-Export mit Abwesenheiten gegen die echte Soll/Ist-Rechnung statt gemockter Tageswerte. */
class ReportControllerAbsenceExportRealServiceTest extends TestCase {

    private function schedule(): WorkSchedule {
        $s = new WorkSchedule();
        $s->setEmployeeId(1);
        $s->setValidFrom(new DateTime('2020-01-01'));
        foreach (['setMonHours', 'setTueHours', 'setWedHours', 'setThuHours', 'setFriHours'] as $setter) {
            $s->$setter('8.00');
        }
        $s->setSatHours('0.00');
        $s->setSunHours('0.00');
        return $s;
    }

    private function timeZone(): UserTimeZone {
        return $this->createConfiguredMock(UserTimeZone::class, ['getTimeZone' => new \DateTimeZone('Europe/Berlin')]);
    }

    private function overtimeCalc(): OvertimeCalculationService {
        $schedule = $this->schedule();
        $mapper = $this->createMock(WorkScheduleMapper::class);
        $mapper->method('findForDate')->willReturn($schedule);
        $mapper->method('findByEmployeeAndDateRange')->willReturn([$schedule]);
        $mapper->method('findByEmployeeId')->willReturn([$schedule]);
        $timeZone = $this->timeZone();
        $scheduleService = new WorkScheduleService(
            $mapper,
            $this->createMock(EmployeeMapper::class),
            $this->createMock(TimeEntryMapper::class),
            $this->createMock(CompanySettingsService::class),
            $this->createMock(AuditLogService::class),
            $this->createMock(LoggerInterface::class),
            $this->createMock(IL10N::class),
            $timeZone,
        );
        return new OvertimeCalculationService(
            $scheduleService,
            $this->createMock(YearlyCarryoverService::class),
            $this->createMock(OvertimePayoutMapper::class),
            $this->createMock(EmployeeService::class),
            $this->createMock(TimeEntryService::class),
            $this->createMock(AbsenceService::class),
            $this->createMock(HolidayService::class),
            $timeZone,
            $this->createMock(\OCA\WorkTime\License\FeatureMonths::class),
            $this->createMock(\OCA\WorkTime\Service\TimeSurchargeService::class),
        );
    }

    private function employee(?string $entryDate = null): Employee {
        $e = new Employee();
        $e->setId(1);
        $e->setFirstName('Lea');
        $e->setLastName('Real');
        $e->setEntryDate($entryDate !== null ? new DateTime($entryDate) : null);
        return $e;
    }

    private function absence(string $from, string $until, float $scope = 1.0): Absence {
        $a = new Absence();
        $a->setEmployeeId(1);
        $a->setStatus(Absence::STATUS_APPROVED);
        $a->setType(Absence::TYPE_VACATION);
        $a->setStartDate(new DateTime($from));
        $a->setEndDate(new DateTime($until));
        $a->setScopeValue($scope);
        return $a;
    }

    private function exportCsv(Employee $employee, Absence $absence, string $period, int $month): string {
        $employeeService = $this->createMock(EmployeeService::class);
        $employeeService->method('findAll')->willReturn([$employee]);
        $absenceService = $this->createMock(AbsenceService::class);
        $absenceService->method('findByEmployeeAndDateRange')->willReturn([$absence]);
        $permissions = $this->createMock(PermissionService::class);
        $permissions->method('canManageEmployees')->willReturn(true);
        $entitlement = $this->createMock(EntitlementService::class);
        $entitlement->method('hasFeature')->willReturn(true);
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnCallback(static fn (string $text, $params = []) => vsprintf($text, (array)$params));
        $l->method('getLanguageCode')->willReturn('de');
        $l->method('getLocaleCode')->willReturn('de_DE');

        $controller = new ReportController(
            $this->createMock(IRequest::class),
            'admin',
            $this->createMock(TimeEntryService::class),
            $this->createMock(TimeEntryMapper::class),
            $this->createMock(AbsenceMapper::class),
            $absenceService,
            $employeeService,
            $this->createMock(HolidayService::class),
            $permissions,
            $this->createMock(PdfService::class),
            $this->createMock(WorkScheduleService::class),
            $this->createMock(YearlyCarryoverService::class),
            $this->overtimeCalc(),
            $this->createMock(ProjectService::class),
            $l,
            $this->timeZone(),
            $entitlement,
            $this->createMock(\OCA\WorkTime\Service\ExpenseAllowanceService::class),
        );

        return $controller->projectsCsv(2026, $month, $period, false, '', '', 'detail', true)->render();
    }

    /** @return string[] Zeilen "Datum;Stunden" der Abwesenheitszeilen */
    private function absenceLines(string $csv): array {
        $lines = [];
        foreach (explode("\r\n", $csv) as $line) {
            if (str_contains($line, '"Abwesenheit"')) {
                $cells = str_getcsv($line, ';', '"', '\\');
                $lines[] = $cells[0] . ' ' . $cells[6];
            }
        }
        return $lines;
    }

    public function testHalfDayVacationShowsHalfTheCreditOfTheApp(): void {
        $absence = $this->absence('2026-06-08', '2026-06-08', 0.5);
        $credits = $this->overtimeCalc()->getRangeStats(
            $this->employee(), new DateTime('2026-06-01'), new DateTime('2026-06-30'), [], [$absence], []
        )['paidAbsenceByDay'];

        $this->assertSame(['2026-06-08' => 240], $credits);
        $this->assertSame(['08.06.2026 4,00'], $this->absenceLines($this->exportCsv($this->employee(), $absence, 'month', 6)));
    }

    public function testAbsenceStartingBeforeTheEntryDateOnlyShowsEmploymentDays(): void {
        $absence = $this->absence('2026-06-08', '2026-06-12');

        $lines = $this->absenceLines($this->exportCsv($this->employee('2026-06-10'), $absence, 'month', 6));

        $this->assertSame(['10.06.2026 8,00', '11.06.2026 8,00', '12.06.2026 8,00'], $lines);
    }

    public function testAbsenceAcrossTheYearBoundaryIsClippedToTheExportedYear(): void {
        $absence = $this->absence('2025-12-29', '2026-01-02');

        $lines = $this->absenceLines($this->exportCsv($this->employee(), $absence, 'year', 1));

        $this->assertSame(['01.01.2026 8,00', '02.01.2026 8,00'], $lines);
    }
}
