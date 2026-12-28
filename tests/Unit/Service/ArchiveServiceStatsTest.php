<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\ArchiveService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\ExpenseAllowanceService;
use OCA\WorkTime\Service\HolidayService;
use OCA\WorkTime\Service\OvertimeCalculationService;
use OCA\WorkTime\Service\PdfService;
use OCA\WorkTime\Service\TimeEntryService;
use OCP\IConfig;
use OCP\IL10N;
use OCP\L10N\IFactory;
use PHPUnit\Framework\TestCase;

// Ein Stub-Ergebnis fängt jede eigene Nachrechnung im Archiv ab.
class ArchiveServiceStatsTest extends TestCase {

    public function testArchivePassesStatsOfOvertimeCalculationUnchanged(): void {
        $employee = new Employee();
        $employee->setId(7);
        $employee->setFederalState('NW');
        $entries = [new TimeEntry()];
        $absences = [new Absence()];
        $holidays = [new Holiday()];
        $stats = ['sentinel' => true];

        $employeeService = $this->createMock(EmployeeService::class);
        $employeeService->method('find')->with(7)->willReturn($employee);
        $timeEntryService = $this->createMock(TimeEntryService::class);
        $timeEntryService->method('findByEmployeeAndMonth')->with(7, 2026, 8)->willReturn($entries);
        $absenceService = $this->createMock(AbsenceService::class);
        $absenceService->method('findByEmployeeAndMonth')->with(7, 2026, 8)->willReturn($absences);
        $balance = ['year' => 2026, 'cutoff' => '2026-08-31'];
        $absenceService->expects($this->once())->method('vacationBalanceAt')
            ->with(7, $this->callback(static fn (\DateTime $cutoff): bool => $cutoff->format('Y-m-d') === '2026-08-31'))
            ->willReturn($balance);
        $holidayService = $this->createMock(HolidayService::class);
        $holidayService->method('findByMonth')->with(2026, 8, 'NW')->willReturn($holidays);
        $settings = $this->createMock(CompanySettingsService::class);
        $settings->method('get')->willReturn('archive');

        $overtimeCalc = $this->createMock(OvertimeCalculationService::class);
        $overtimeCalc->expects($this->once())->method('getMonthlyStats')
            ->with($employee, 2026, 8, $entries, $absences, $holidays, true)
            ->willReturn($stats);

        $allowance = $this->createMock(ExpenseAllowanceService::class);
        $allowance->method('summarize')->with($entries)->willReturn(['days' => 2, 'amount' => 56.0]);

        $pdf = $this->createMock(PdfService::class);
        $pdf->expects($this->once())->method('generateMonthlyReport')
            ->with($employee, 2026, 8, $entries, $absences, $holidays, $stats + ['expenseAllowance' => ['days' => 2, 'amount' => 56.0], 'vacationBalance' => $balance])
            ->willReturn('%PDF');

        $l10nFactory = $this->createMock(IFactory::class);
        $l10nFactory->method('get')->willReturn($this->createMock(IL10N::class));

        $service = new ArchiveService(
            settingsService: $settings,
            employeeService: $employeeService,
            timeEntryService: $timeEntryService,
            absenceService: $absenceService,
            holidayService: $holidayService,
            overtimeCalc: $overtimeCalc,
            pdfService: $pdf,
            l10nFactory: $l10nFactory,
            config: $this->createMock(IConfig::class),
            expenseAllowanceService: $allowance,
        );

        $service->archiveMonth(7, 2026, 8);
    }
}
