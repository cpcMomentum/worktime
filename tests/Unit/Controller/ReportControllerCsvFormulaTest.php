<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use DateTime;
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

/**
 * Projekt-CSV: Freitext darf in Tabellenprogrammen nie als Formel laufen
 * (wie im Budget-Export, siehe ProjectBudgetControllerTest).
 */
class ReportControllerCsvFormulaTest extends TestCase {

    private TimeEntryMapper&MockObject $timeEntryMapper;
    private EmployeeService&MockObject $employeeService;

    protected function setUp(): void {
        $this->timeEntryMapper = $this->createMock(TimeEntryMapper::class);
        $this->employeeService = $this->createMock(EmployeeService::class);
        $this->employeeService->method('findAll')->willReturn([$this->employee()]);
    }

    private function controller(): ReportController {
        $permissions = $this->createMock(PermissionService::class);
        $permissions->method('canManageEmployees')->willReturn(true);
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
            $this->createMock(AbsenceService::class),
            $this->employeeService,
            $this->createMock(HolidayService::class),
            $permissions,
            $this->createMock(PdfService::class),
            $this->createMock(WorkScheduleService::class),
            $this->createMock(YearlyCarryoverService::class),
            $this->createMock(OvertimePayoutService::class),
            $this->createMock(OvertimeCalculationService::class),
            $this->createMock(ProjectService::class),
            $l,
            $dtz,
            $this->createMock(EntitlementService::class),
            $this->createMock(ExpenseAllowanceService::class),
        );
    }

    private function employee(): Employee {
        $e = new Employee();
        $e->setId(5);
        $e->setFirstName('Test');
        $e->setLastName('User');
        return $e;
    }

    private function givenDescription(string $description): void {
        $te = new TimeEntry();
        $te->setId(10);
        $te->setDate(new DateTime('2026-06-10'));
        $te->setProjectId(0);
        $te->setEmployeeId(5);
        $te->setWorkMinutes(120);
        $te->setDescription($description);
        $this->timeEntryMapper->method('findByDateRange')->willReturn([$te]);
    }

    private function detailCsv(): string {
        return $this->controller()->projectsCsv(2026, 6, 'month', false, '', '', 'detail')->render();
    }

    public function testFormulaInDescriptionIsNeutralised(): void {
        $this->givenDescription('=HYPERLINK("http://example.invalid","x")');

        $csv = $this->detailCsv();

        $this->assertStringContainsString('"\'=HYPERLINK(""http://example.invalid"",""x"")"', $csv);
        $this->assertStringNotContainsString(';"=HYPERLINK', $csv);
    }

    /** @dataProvider formulaStarts */
    public function testEveryFormulaTriggerIsNeutralised(string $description): void {
        $this->givenDescription($description);

        $this->assertStringContainsString('"\'' . $description . '"', $this->detailCsv());
    }

    /** @return array<string, array{string}> */
    public static function formulaStarts(): array {
        return [
            'equals' => ['=1+1'],
            'plus' => ['+1+1'],
            'minus' => ['-1+1'],
            'at' => ['@SUM(A1:A2)'],
        ];
    }

    public function testPlainTextAndNumbersStayUnchanged(): void {
        $this->givenDescription('Arbeit');
        $this->assertStringContainsString(';"Arbeit"', $this->detailCsv());
    }

    public function testNumericDescriptionStaysUnchanged(): void {
        $this->givenDescription('-5');
        $csv = $this->detailCsv();

        $this->assertStringContainsString(';"-5"', $csv);
        $this->assertStringNotContainsString('"\'-5"', $csv);
    }
}
