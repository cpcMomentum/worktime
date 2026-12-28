<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\ReportController;
use OCA\WorkTime\Db\AbsenceMapper;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\ExpenseAllowanceService;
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
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

class ReportControllerExpenseAllowanceTest extends TestCase {

    private const SUMMARY = ['days' => 2, 'amount' => 56.0];

    private array $entries;
    private PdfService&MockObject $pdf;
    private OvertimeCalculationService&MockObject $overtime;
    private WorkScheduleService&MockObject $workSchedules;

    private bool $handedIn = false;

    private function controller(): ReportController {
        $this->entries = [new TimeEntry()];
        $employee = new Employee();
        $employee->setId(7);
        $employee->setFederalState('NW');
        $employee->setFirstName('Lea');
        $employee->setLastName('Lang');

        $employees = $this->createMock(EmployeeService::class);
        $employees->method('find')->willReturn($employee);
        $timeEntries = $this->createMock(TimeEntryService::class);
        $timeEntries->method('findByEmployeeAndMonth')->willReturn($this->entries);
        $timeEntries->method('findByEmployeeAndDateRange')->willReturn($this->entries);
        $timeEntries->method('isMonthHandedIn')->willReturnCallback(fn (): bool => $this->handedIn);
        $permissions = $this->createMock(PermissionService::class);
        $permissions->method('canViewEmployee')->willReturn(true);
        $this->overtime = $this->createMock(OvertimeCalculationService::class);
        $this->overtime->method('getMonthlyStats')->willReturn(['actualMinutes' => 60, 'absenceDaysById' => [1 => 1.0]]);
        $this->overtime->method('getRangeStats')->willReturn(['actualMinutes' => 60]);
        $this->pdf = $this->createMock(PdfService::class);
        $this->workSchedules = $this->createMock(WorkScheduleService::class);
        $allowance = $this->createMock(ExpenseAllowanceService::class);
        $allowance->method('summarize')->with($this->entries)->willReturn(self::SUMMARY);
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnArgument(0);
        $tz = $this->createMock(UserTimeZone::class);
        $tz->method('getTimeZone')->willReturn(new \DateTimeZone('Europe/Berlin'));

        return new ReportController(
            $this->createMock(IRequest::class),
            'lea',
            $timeEntries,
            $this->createMock(TimeEntryMapper::class),
            $this->createMock(AbsenceMapper::class),
            $this->createMock(AbsenceService::class),
            $employees,
            $this->createMock(HolidayService::class),
            $permissions,
            $this->pdf,
            $this->workSchedules,
            $this->createMock(YearlyCarryoverService::class),
            $this->overtime,
            $this->createMock(ProjectService::class),
            $l,
            $tz,
            $this->createMock(EntitlementService::class),
            $allowance,
        );
    }

    public function testMonthlyJsonDropsThePerAbsenceDaysButThePdfKeepsThem(): void {
        $controller = $this->controller();
        $this->assertArrayNotHasKey('absenceDaysById', $controller->monthly(7, 2026, 11)->getData()['statistics']);

        $this->pdf->expects($this->once())->method('generateMonthlyReport')
            ->with($this->anything(), 2026, 11, $this->anything(), $this->anything(), $this->anything(), $this->callback(fn (array $s) => $s['absenceDaysById'] === [1 => 1.0]))
            ->willReturn('%PDF');
        $controller->pdf(7, 2026, 11);
    }

    public function testMonthlyReportCarriesTheAllowance(): void {
        $response = $this->controller()->monthly(7, 2026, 11);

        $this->assertSame(self::SUMMARY, $response->getData()['statistics']['expenseAllowance']);
    }

    public function testMonthlyReportCarriesTheWeeklyHoursOfTheMonth(): void {
        $controller = $this->controller();
        $this->workSchedules->expects($this->once())->method('getWeeklyHoursForPeriod')
            ->with($this->isInstanceOf(Employee::class), new \DateTime('2026-02-01'), new \DateTime('2026-02-28'))
            ->willReturn([40.0, 32.0]);

        $this->assertSame([40.0, 32.0], $controller->monthly(7, 2026, 2)->getData()['statistics']['weeklyHours']);
    }

    public function testMonthPdfReceivesTheAllowance(): void {
        $controller = $this->controller();
        $this->pdf->expects($this->once())->method('generateMonthlyReport')
            ->with($this->anything(), 2026, 11, $this->entries, $this->anything(), $this->anything(), $this->callback(fn (array $s) => $s['expenseAllowance'] === self::SUMMARY))
            ->willReturn('%PDF');

        $controller->pdf(7, 2026, 11);
    }

    public function testRangePdfReceivesTheAllowance(): void {
        $controller = $this->controller();
        $this->pdf->expects($this->once())->method('generateRangeReport')
            ->with($this->anything(), $this->anything(), $this->anything(), $this->entries, $this->anything(), $this->anything(), $this->callback(fn (array $s) => $s['expenseAllowance'] === self::SUMMARY))
            ->willReturn('%PDF');

        $controller->pdfRange(7, '2026-11-20', '2026-12-05');
    }

    /** @dataProvider handedInStates */
    public function testMonthPdfCoversTheFullMonthOnceItIsHandedIn(bool $handedIn): void {
        $this->handedIn = $handedIn;
        $controller = $this->controller();
        $this->overtime->expects($this->once())->method('getMonthlyStats')
            ->with($this->anything(), 2026, 11, $this->anything(), $this->anything(), $this->anything(), $handedIn);

        $controller->pdf(7, 2026, 11);
    }

    /** @return array<string, array{bool}> */
    public static function handedInStates(): array {
        return ['open' => [false], 'handed in' => [true]];
    }
}
