<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\AbsenceMapper;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\CompanySettingMapper;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\Db\YearlyCarryover;
use OCA\WorkTime\Db\YearlyCarryoverMapper;
use OCA\WorkTime\Notification\NotificationService;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\ProjectService;
use OCA\WorkTime\Service\LocalDate;
use OCA\WorkTime\Service\TimeEntryService;
use OCA\WorkTime\Service\ValidationException;
use OCA\WorkTime\Service\ForbiddenException;
use OCA\WorkTime\Service\MonthCloseService;
use OCA\WorkTime\Service\ProjectBudgetService;
use OCA\WorkTime\Service\UserTimeZone;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class TimeEntryServiceTest extends TestCase {

    private TimeEntryService $service;
    private TimeEntryMapper $timeEntryMapper;
    private CompanySettingMapper $settingsMapper;
    private EmployeeMapper $employeeMapper;
    private AbsenceMapper $absenceMapper;
    /** @var array<string,bool> Per-test overrides for CompanySetting bool keys (#626). */
    private array $boolSettings = [];
    /** @var array<string,int> */
    private array $intSettings = [];
    /** @var array<string,float> */
    private array $floatSettings = [];
    /** @var array<string,string> */
    private array $stringSettings = [];
    private AuditLogService $auditLogService;
    private NotificationService $notificationService;
    private ProjectService $projectService;
    private LoggerInterface $logger;
    private IL10N $l;
    private UserTimeZone $dateTimeZone;
    private MonthCloseService $monthClose;
    private ProjectBudgetService&\PHPUnit\Framework\MockObject\MockObject $projectBudget;
    private \OCA\WorkTime\Service\ExpenseAllowanceService&\PHPUnit\Framework\MockObject\MockObject $expenseAllowance;
    private YearlyCarryoverMapper&\PHPUnit\Framework\MockObject\MockObject $carryovers;
    private ?YearlyCarryover $carryover = null;

    protected function setUp(): void {
        $this->timeEntryMapper = $this->createMock(TimeEntryMapper::class);
        $this->settingsMapper = $this->createMock(CompanySettingMapper::class);
        $this->employeeMapper = $this->createMock(EmployeeMapper::class);
        $this->absenceMapper = $this->createMock(AbsenceMapper::class);
        $this->auditLogService = $this->createMock(AuditLogService::class);
        $this->notificationService = $this->createMock(NotificationService::class);
        $this->projectService = $this->createMock(ProjectService::class);
        // By default, any project is allowed; the assignment guard (#58) is tested separately.
        $this->projectService->method('isProjectAllowedForEmployee')->willReturn(true);
        $this->logger = $this->createMock(LoggerInterface::class);
        $this->l = $this->createMock(IL10N::class);
        $this->l->method('t')->willReturnCallback(
            fn(string $text, array $parameters = []): string => $parameters === [] ? $text : vsprintf($text, $parameters)
        );
        // Europe/Berlin (UTC+1/2), NOT UTC: a UTC mock would hide the #713
        // timezone bug where "today" is computed against the UTC calendar day.
        $this->dateTimeZone = $this->createMock(UserTimeZone::class);
        $this->dateTimeZone->method('getTimeZone')->willReturn(new \DateTimeZone('Europe/Berlin'));
        $this->monthClose = $this->createMock(MonthCloseService::class);
        $this->projectBudget = $this->createMock(ProjectBudgetService::class);
        $this->expenseAllowance = $this->createMock(\OCA\WorkTime\Service\ExpenseAllowanceService::class);
        $this->carryovers = $this->createMock(YearlyCarryoverMapper::class);
        $this->carryovers->method('findActiveByEmployeeAndYear')->willReturnCallback(
            fn (int $id, int $year): YearlyCarryover => $id === 1 && $this->carryover?->getYear() === $year
                ? $this->carryover
                : throw new DoesNotExistException('')
        );

        // Default settings
        $this->settingsMapper->method('getValueAsInt')
            ->willReturnCallback(function (string $key) {
                return $this->intSettings[$key] ?? match ($key) {
                    CompanySetting::KEY_MIN_BREAK_MINUTES_6H => 30,
                    CompanySetting::KEY_MIN_BREAK_MINUTES_9H => 45,
                    default => 0,
                };
            });

        // Tests override single bool settings via $this->boolSettings[$key] (#626).
        $this->settingsMapper->method('getValueAsBool')
            ->willReturnCallback(fn(string $key): bool => $this->boolSettings[$key] ?? false);

        $this->settingsMapper->method('getValueAsFloat')
            ->willReturnCallback(function (string $key) {
                return $this->floatSettings[$key] ?? match ($key) {
                    CompanySetting::KEY_MAX_DAILY_HOURS => 12.0,
                    default => 0.0,
                };
            });

        $this->settingsMapper->method('getValue')
            ->willReturnCallback(fn(string $key, ?string $default = null): ?string => $this->stringSettings[$key] ?? $default);

        $this->service = new TimeEntryService(
            $this->timeEntryMapper,
            $this->settingsMapper,
            $this->employeeMapper,
            $this->absenceMapper,
            $this->auditLogService,
            $this->notificationService,
            $this->projectService,
            $this->logger,
            $this->l,
            $this->dateTimeZone,
            $this->monthClose,
            $this->projectBudget,
            $this->expenseAllowance,
            $this->carryovers,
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
        $employee->setLockedReason('Elternzeit');
        $this->employeeMapper->method('find')->willReturn($employee);

        return $employee;
    }

    /**
     * Resting employees must not gain new time entries (#486). Before this guard
     * existed, deactivating an employee only hid them from lists while the UI
     * already claimed time tracking was stopped.
     */
    public function testCreateBlockedForRestingEmployee(): void {
        $this->expectRestingEmployee();
        $this->timeEntryMapper->expects($this->never())->method('insert');

        $this->expectException(ForbiddenException::class);
        $this->service->create(1, '2020-01-06', '08:00', '16:00', 30);
    }

    /** Past years are locked and future days refused, so only the current day is always open. */
    private function currentDay(): string {
        return LocalDate::today(new \DateTimeZone('Europe/Berlin'))->format('Y-m-d');
    }

    private function expectLeavingEmployee(string $exitDate): void {
        $this->expectActiveEmployee()->setExitDate(new DateTime($exitDate));
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
    }

    private function draftEntry(string $date): TimeEntry {
        $entry = new TimeEntry();
        $entry->setId(7);
        $entry->setEmployeeId(1);
        $entry->setDate(new DateTime($date));
        $entry->setStatus(TimeEntry::STATUS_DRAFT);
        $this->timeEntryMapper->method('find')->willReturn($entry);

        return $entry;
    }

    public function testCreateBlockedAfterExitDate(): void {
        $this->expectLeavingEmployee('2020-01-06');
        $this->timeEntryMapper->expects($this->never())->method('insert');

        try {
            $this->service->create(1, '2020-01-07', '08:00', '16:00', 30);
            $this->fail('Expected ValidationException for a day after the exit date');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('date'));
        }
    }

    public function testCreateAllowedOnExitDate(): void {
        $today = $this->currentDay();
        $this->expectLeavingEmployee($today);
        $this->timeEntryMapper->expects($this->once())->method('insert')->willReturnArgument(0);

        $this->service->create(1, $today, '08:00', '16:00', 30);
    }

    public function testCreateAllowedAfterExitDateWithHrOverride(): void {
        $this->expectLeavingEmployee('2020-01-06');
        $this->timeEntryMapper->expects($this->once())->method('insert')->willReturnArgument(0);

        $this->service->create(1, '2020-01-07', '08:00', '16:00', 30, null, null, '', 'Nachtrag der letzten Schicht', true);
    }

    public function testUpdateCannotMoveEntryBehindExitDate(): void {
        $this->expectLeavingEmployee('2020-01-06');
        $this->draftEntry('2020-01-06');
        $this->timeEntryMapper->expects($this->never())->method('update');

        try {
            $this->service->update(7, '2020-01-07', '08:00', '16:00', 30);
            $this->fail('Expected ValidationException for a day after the exit date');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('date'));
        }
    }

    public function testUpdateAllowedAfterExitDateWithHrOverride(): void {
        $this->expectLeavingEmployee('2020-01-06');
        $this->draftEntry('2020-01-07');
        $this->timeEntryMapper->expects($this->once())->method('update')->willReturnArgument(0);

        $this->service->update(7, '2020-01-07', '08:00', '16:00', 30, null, null, '', 'Korrektur der letzten Schicht', true);
    }

    public function testDeleteAllowedAfterExitDate(): void {
        $this->expectLeavingEmployee('2020-01-06');
        $this->draftEntry($this->currentDay());
        $this->timeEntryMapper->expects($this->once())->method('delete');

        $this->service->delete(7);
    }

    public function testPunchInBlockedOnlyAfterExitDate(): void {
        $this->expectLeavingEmployee('2020-01-06');

        $this->assertNull($this->service->punchInBlockMessage(1, new DateTime('2020-01-06 22:30')));
        $this->assertNotNull($this->service->punchInBlockMessage(1, new DateTime('2020-01-07 00:10')));
    }

    public function testCreateRejectsEqualStartAndEnd(): void {
        $this->expectActiveEmployee();
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->expects($this->never())->method('insert');

        try {
            $this->service->create(1, '2020-01-06', '16:24', '16:24', 0);
            $this->fail('Expected ValidationException for equal start and end');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('endTime'));
        }
    }

    public function testCreateStoresBreakFilledEntryWithZeroWorkMinutes(): void {
        $this->expectActiveEmployee();
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->timeEntryMapper->expects($this->once())->method('insert')
            ->with($this->callback(function (TimeEntry $e): bool {
                $this->assertSame(0, $e->getWorkMinutes());
                $this->assertArrayHasKey('workMinutes', $e->getUpdatedFields());
                return true;
            }))
            ->willReturnArgument(0);

        $this->service->create(1, $this->currentDay(), '08:00', '08:30', 30);
    }

    public function testUpdateRejectsEqualStartAndEnd(): void {
        $this->expectActiveEmployee();
        $entry = new TimeEntry();
        $entry->setId(7);
        $entry->setEmployeeId(1);
        $entry->setDate(new DateTime('2020-01-06'));
        $entry->setStartTime(new DateTime('08:00'));
        $entry->setEndTime(new DateTime('16:00'));
        $entry->setStatus(TimeEntry::STATUS_DRAFT);
        $this->timeEntryMapper->method('find')->willReturn($entry);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->expects($this->never())->method('update');

        try {
            $this->service->update(7, '2020-01-06', '09:00', '09:00', 0);
            $this->fail('Expected ValidationException for equal start and end');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('endTime'));
        }
    }

    public function testUpdateBlockedForRestingEmployee(): void {
        $this->expectRestingEmployee();
        $entry = new TimeEntry();
        $entry->setId(7);
        $entry->setEmployeeId(1);
        $entry->setDate(new DateTime('2020-01-06'));
        $entry->setStatus(TimeEntry::STATUS_DRAFT);
        $this->timeEntryMapper->method('find')->willReturn($entry);
        $this->timeEntryMapper->expects($this->never())->method('update');

        $this->expectException(ForbiddenException::class);
        $this->service->update(7, '2020-01-06', '08:00', '16:00', 30);
    }

    public function testDeleteBlockedForRestingEmployee(): void {
        $this->expectRestingEmployee();
        $entry = new TimeEntry();
        $entry->setId(7);
        $entry->setEmployeeId(1);
        $entry->setDate(new DateTime('2020-01-06'));
        $entry->setStatus(TimeEntry::STATUS_DRAFT);
        $this->timeEntryMapper->method('find')->willReturn($entry);
        $this->timeEntryMapper->expects($this->never())->method('delete');

        $this->expectException(ForbiddenException::class);
        $this->service->delete(7);
    }

    /**
     * Approving stays open on purpose: an employee who goes resting mid-month
     * must still be closeable by their supervisor (#486).
     */
    public function testApproveStillAllowedForRestingEmployee(): void {
        $this->expectRestingEmployee();
        $entry = new TimeEntry();
        $entry->setId(7);
        $entry->setEmployeeId(1);
        $entry->setDate(new DateTime('2020-01-06'));
        $entry->setStatus(TimeEntry::STATUS_SUBMITTED);
        $this->timeEntryMapper->method('find')->willReturn($entry);
        $this->timeEntryMapper->method('update')->willReturnArgument(0);

        $result = $this->service->approve(7, 'supervisor');

        $this->assertSame(TimeEntry::STATUS_APPROVED, $result->getStatus());
    }

    /**
     * HR/Admin correction stays possible for resting employees (#486 review):
     * the resting state stops the EMPLOYEE from recording, it does not freeze a
     * demonstrably wrong record forever. allowLockedOverride is set by the
     * controller from canManageEmployees(), so admin and HR manager only.
     */
    public function testUpdateAllowedForRestingEmployeeWithHrOverride(): void {
        $this->expectRestingEmployee();
        $entry = new TimeEntry();
        $entry->setId(7);
        $entry->setEmployeeId(1);
        $entry->setDate(new DateTime('2020-01-06'));
        $entry->setStatus(TimeEntry::STATUS_DRAFT);
        $this->timeEntryMapper->method('find')->willReturn($entry);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->method('update')->willReturnArgument(0);

        $result = $this->service->update(
            7, '2020-01-06', '08:00', '16:00', 30, null, null, 'hr', 'Korrektur eines Zahlendrehers', true
        );

        $this->assertSame(450, $result->getWorkMinutes());
    }

    public function testDeleteAllowedForRestingEmployeeWithHrOverride(): void {
        $this->expectRestingEmployee();
        $entry = new TimeEntry();
        $entry->setId(7);
        $entry->setEmployeeId(1);
        $entry->setDate(new DateTime('2020-01-06'));
        $entry->setStatus(TimeEntry::STATUS_DRAFT);
        $this->timeEntryMapper->method('find')->willReturn($entry);
        $this->timeEntryMapper->expects($this->once())->method('delete');

        $this->service->delete(7, 'hr', 'Eintrag war doppelt erfasst', true);
    }

    /**
     * Test break suggestion according to §4 ArbZG (German Working Hours Act)
     *
     * @dataProvider breakSuggestionProvider
     */
    public function testSuggestBreak(string $startTime, string $endTime, int $expectedBreak): void {
        $result = $this->service->suggestBreak($startTime, $endTime);

        $this->assertEquals(
            $expectedBreak,
            $result,
            "Break suggestion for $startTime - $endTime should be $expectedBreak minutes"
        );
    }

    /**
     * §4 ArbZG knüpft an die ARBEITSZEIT (netto) an. Auf die Brutto-Anwesenheit
     * umgerechnet liegen die Schwellen bei 6h und (9h + break6h = 9,5h): (#403)
     * - ≤6h Anwesenheit: keine Pause (0 min)
     * - >6h bis 9,5h Anwesenheit: 30 min (Arbeitszeit ≤ 9h)
     * - >9,5h Anwesenheit: 45 min
     */
    public static function breakSuggestionProvider(): array {
        return [
            // No break required (≤6h)
            ['08:00', '14:00', 0],  // 6h exactly
            ['09:00', '13:00', 0],  // 4h
            ['08:00', '12:00', 0],  // 4h
            ['10:00', '15:00', 0],  // 5h
            ['07:00', '13:00', 0],  // 6h exactly

            // 30 min break (>6h gross, up to 9h + 30min = 9.5h gross)
            ['08:00', '14:01', 30], // 6h 1min -> 30min break
            ['08:00', '15:00', 30], // 7h
            ['07:00', '15:00', 30], // 8h
            ['08:00', '17:00', 30], // 9h exactly
            ['06:00', '14:30', 30], // 8.5h
            ['08:00', '17:01', 30], // 9h 1min -> 30 (Arbeitszeit mit 30min = 8h31 ≤ 9h) #403
            ['07:43', '16:44', 30], // Sören Schneider, gemeldeter Fall (9h01) -> 30 #403
            ['08:00', '17:30', 30], // 9h30 gross = obere Grenze -> 30 #403

            // 45 min break (>9.5h gross)
            ['08:00', '17:31', 45], // 9h31 gross -> 45 (mit 30min Pause wäre Arbeitszeit 9h01 > 9h) #403
            ['07:00', '17:30', 45], // 10.5h
            ['06:00', '17:00', 45], // 11h
            ['06:00', '18:00', 45], // 12h

            // Edge cases
            ['00:00', '06:00', 0],  // 6h at midnight
            ['23:00', '05:00', 0],  // 6h overnight - handled as -18h -> +24h = 6h
        ];
    }

    public function testInvalidTimeFormat(): void {
        // Test that invalid time formats return 0 for break suggestion
        $result = $this->service->suggestBreak('invalid', 'format');
        $this->assertEquals(0, $result);

        $result = $this->service->suggestBreak('25:00', '17:00');
        $this->assertEquals(0, $result);
    }

    public function testOvernightShift(): void {
        // Test overnight shift calculation (e.g., night shift)
        // 22:00 to 06:00 = 8 hours
        $result = $this->service->suggestBreak('22:00', '06:00');
        $this->assertEquals(30, $result); // 8h requires 30min break
    }

    /**
     * #696: the personal default break raises the suggestion, but the legal
     * minimum (§4 ArbZG) always wins — result = max(legal, personal).
     *
     * @dataProvider personalBreakProvider
     */
    public function testSuggestBreakWithPersonalDefault(string $startTime, string $endTime, int $personalDefault, int $expected): void {
        $result = $this->service->suggestBreak($startTime, $endTime, $personalDefault);

        $this->assertEquals(
            $expected,
            $result,
            "max(legal, personal=$personalDefault) for $startTime - $endTime should be $expected"
        );
    }

    public static function personalBreakProvider(): array {
        // settingsMapper mock: break6h = 30, break9h = 45.
        return [
            // Personal higher than legal -> personal wins
            ['08:00', '17:00', 50, 50],  // 9h, legal 30, personal 50 -> 50
            ['08:00', '15:00', 45, 45],  // 7h, legal 30, personal 45 -> 45
            // Personal below legal -> legal wins (never undercut)
            ['08:00', '15:00', 10, 30],  // 7h, legal 30, personal 10 -> 30
            ['08:00', '18:00', 20, 45],  // 10h, legal 45, personal 20 -> 45
            // Personal on a short day where no break is legally due
            ['08:00', '12:00', 20, 20],  // 4h, legal 0, personal 20 -> 20
            ['08:00', '12:00', 0, 0],    // 4h, legal 0, personal 0 -> 0
            // Equal
            ['08:00', '17:00', 30, 30],  // 9h, legal 30, personal 30 -> 30
            // Negative personal (defensive) is clamped to 0, legal wins
            ['08:00', '17:00', -5, 30],
        ];
    }

    public function testSuggestBreakInvalidInputIgnoresPersonalDefault(): void {
        // Garbage times must return 0 even with a personal default set — no bogus
        // suggestion from invalid input.
        $this->assertEquals(0, $this->service->suggestBreak('invalid', 'format', 50));
        $this->assertEquals(0, $this->service->suggestBreak('25:00', '17:00', 50));
    }

    // --- #148: closed-month locking + HR correction override ---

    public function testIsMonthLockedPastYearIsAlwaysLocked(): void {
        $pastYear = (int)(new DateTime())->format('Y') - 1;
        // A past calendar year is locked regardless of approval status.
        $this->assertTrue($this->service->isMonthLocked(1, $pastYear, 6));
    }

    public function testIsMonthLockedCurrentYearApprovedIsLocked(): void {
        $year = (int)(new DateTime())->format('Y');
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 0, 'submitted' => 0, 'approved' => 3, 'rejected' => 0]);
        $this->assertTrue($this->service->isMonthLocked(1, $year, 3));
    }

    public function testIsMonthLockedCurrentYearNotApprovedIsOpen(): void {
        $year = (int)(new DateTime())->format('Y');
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 1, 'approved' => 2, 'rejected' => 0]);
        $this->assertFalse($this->service->isMonthLocked(1, $year, 3));
    }

    private function serviceOn(string $today): TimeEntryService {
        $service = new class(
            $this->timeEntryMapper,
            $this->settingsMapper,
            $this->employeeMapper,
            $this->absenceMapper,
            $this->auditLogService,
            $this->notificationService,
            $this->projectService,
            $this->logger,
            $this->l,
            $this->dateTimeZone,
            $this->monthClose,
            $this->projectBudget,
            $this->expenseAllowance,
            $this->carryovers,
        ) extends TimeEntryService {
            public string $today = '';

            protected function today(): DateTime {
                return new DateTime($this->today);
            }
        };
        $service->today = $today;
        return $service;
    }

    private function monthStatus(int $draft, int $approved): void {
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => $draft, 'submitted' => 0, 'approved' => $approved, 'rejected' => 0]);
    }

    private function carryoverFor(int $year, bool $locked): void {
        $this->carryover = new YearlyCarryover();
        $this->carryover->setYear($year);
        if ($locked) {
            $this->carryover->setLockedAt(new DateTime('2027-01-08'));
        }
    }

    /** @return array<string, array{string, int, int, bool}> */
    public static function yearBoundaryProvider(): array {
        return [
            'last day of the year: December is a running month' => ['2026-12-31', 2026, 12, false],
            'New Year: December still open' => ['2027-01-01', 2026, 12, false],
            '31 January: December still open' => ['2027-01-31', 2026, 12, false],
            '1 February: December locked' => ['2027-02-01', 2026, 12, true],
            'December a year later' => ['2027-12-31', 2026, 12, true],
            'January: November locked' => ['2027-01-15', 2026, 11, true],
            'January: December two years back locked' => ['2027-01-15', 2025, 12, true],
            'January: the new month itself is open' => ['2027-01-01', 2027, 1, false],
        ];
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('yearBoundaryProvider')]
    public function testMonthLockAroundTheYearBoundary(string $today, int $year, int $month, bool $locked): void {
        $this->monthStatus(1, 0);
        $this->assertSame($locked, $this->serviceOn($today)->isMonthLocked(1, $year, $month));
    }

    public function testApprovedDecemberStaysLockedInJanuary(): void {
        $this->monthStatus(0, 3);
        $this->assertTrue($this->serviceOn('2027-01-10')->isMonthLocked(1, 2026, 12));
    }

    public function testClosedDecemberStaysLockedInJanuary(): void {
        $this->monthStatus(1, 0);
        $this->monthClose->method('isClosed')->with(1, 2026, 12)->willReturn(true);
        $this->assertTrue($this->serviceOn('2027-01-10')->isMonthLocked(1, 2026, 12));
    }

    /** The carryover is a booked figure: December hours added afterwards would be lost. */
    public function testLockedCarryoverLocksDecemberInJanuary(): void {
        $this->monthStatus(1, 0);
        $this->carryoverFor(2027, true);
        $this->assertTrue($this->serviceOn('2027-01-10')->isMonthLocked(1, 2026, 12));
    }

    public function testUnlockedCarryoverKeepsDecemberOpenInJanuary(): void {
        $this->monthStatus(1, 0);
        $this->carryoverFor(2027, false);
        $this->assertFalse($this->serviceOn('2027-01-10')->isMonthLocked(1, 2026, 12));
    }

    public function testCarryoverIntoTheOldYearDoesNotLockDecember(): void {
        $this->monthStatus(1, 0);
        $this->carryoverFor(2026, true);
        $this->assertFalse($this->serviceOn('2027-01-10')->isMonthLocked(1, 2026, 12));
    }

    public function testRequireReasonReturnsNullWhenNoLockedMonths(): void {
        $this->assertNull($this->service->requireReasonForLockedMonths([], true, null));
        $this->assertNull($this->service->requireReasonForLockedMonths([], false, 'whatever'));
    }

    public function testRequireReasonBlocksEmployeeOnLockedMonth(): void {
        $this->expectException(ValidationException::class);
        $this->service->requireReasonForLockedMonths([[2025, 5]], false, null);
    }

    public function testRequireReasonRejectsTooShortReasonForHrOverride(): void {
        $this->expectException(ValidationException::class);
        $this->service->requireReasonForLockedMonths([[2025, 5]], true, 'zu kurz'); // 7 chars
    }

    public function testRequireReasonReturnsTrimmedReasonForHrOverride(): void {
        $reason = $this->service->requireReasonForLockedMonths([[2025, 5]], true, '  Stempelfehler korrigiert  ');
        $this->assertSame('Stempelfehler korrigiert', $reason);
    }

    public function testLockedMonthsInRangeListsEachLockedMonth(): void {
        $pastYear = (int)(new DateTime())->format('Y') - 1;
        $start = new DateTime("$pastYear-01-15");
        $end = new DateTime("$pastYear-03-10");
        $this->assertSame(
            [[$pastYear, 1], [$pastYear, 2], [$pastYear, 3]],
            $this->service->lockedMonthsInRange(1, $start, $end)
        );
    }

    public function testReopenableLockedMonthsSkipAPastYearThatIsNeitherClosedNorApproved(): void {
        $pastYear = (int)(new DateTime())->format('Y') - 1;
        $this->timeEntryMapper->method('getMonthlyStatusSummary')->willReturnCallback(
            fn (int $id, int $y, int $m): array => ['draft' => 0, 'submitted' => 0, 'approved' => $m === 2 ? 3 : 0, 'rejected' => 0]
        );
        $this->monthClose->method('isClosed')->willReturnCallback(fn (int $id, int $y, int $m): bool => $m === 3);

        $this->assertSame(
            [[$pastYear, 2], [$pastYear, 3]],
            $this->service->reopenableLockedMonthsInRange(1, new DateTime("$pastYear-01-15"), new DateTime("$pastYear-04-10"))
        );
    }

    public function testAuditReasonPrefersEnforcedReason(): void {
        $this->assertSame('Pflichtgrund', $this->service->auditReason('Pflichtgrund', true, 'anderer'));
    }

    public function testAuditReasonRecordsHrReasonOnOpenMonth(): void {
        $this->assertSame('Stempelfehler korrigiert', $this->service->auditReason(null, true, '  Stempelfehler korrigiert  '));
    }

    public function testAuditReasonIgnoresReasonWithoutOverride(): void {
        $this->assertNull($this->service->auditReason(null, false, 'kein Override'));
    }

    public function testAuditReasonNullWhenNoReason(): void {
        $this->assertNull($this->service->auditReason(null, true, '  '));
        $this->assertNull($this->service->auditReason(null, true, null));
    }

    // --- #296: delete() respects the closed-month lock ---

    private function makePastYearEntry(): TimeEntry {
        $entry = new TimeEntry();
        $entry->setId(99);
        $entry->setEmployeeId(1);
        $entry->setDate(new DateTime(((int)(new DateTime())->format('Y') - 1) . '-06-15'));
        $entry->setStatus(TimeEntry::STATUS_DRAFT);
        return $entry;
    }

    public function testDeleteBlocksEmployeeInLockedMonth(): void {
        $this->expectActiveEmployee();
        // A DRAFT entry in a past (locked) year must not be deletable without HR override.
        $this->timeEntryMapper->method('find')->willReturn($this->makePastYearEntry());
        $this->expectException(ValidationException::class);
        $this->service->delete(99, 'user1', null, false);
    }

    public function testDeleteRequiresReasonForHrInLockedMonth(): void {
        $this->expectActiveEmployee();
        $this->timeEntryMapper->method('find')->willReturn($this->makePastYearEntry());
        $this->expectException(ValidationException::class);
        $this->service->delete(99, 'admin', null, true); // override but no reason
    }

    public function testDeleteApprovedStillBlockedForHrInOpenMonth(): void {
        // An APPROVED entry in the current (not fully approved → not locked) month
        // must stay undeletable even for HR — the override only bypasses the block
        // for closed months. HR should reopen/reject instead.
        $this->expectActiveEmployee();
        $year = (int)(new DateTime())->format('Y');
        $entry = new TimeEntry();
        $entry->setId(99);
        $entry->setEmployeeId(1);
        $entry->setDate(new DateTime("$year-" . (new DateTime())->format('m') . '-10'));
        $entry->setStatus(TimeEntry::STATUS_APPROVED);
        $this->timeEntryMapper->method('find')->willReturn($entry);
        // Month is NOT fully approved → not locked.
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 1, 'rejected' => 0]);
        $this->expectException(ForbiddenException::class);
        $this->service->delete(99, 'admin', 'genug lange Begründung', true);
    }

    /**
     * Project assignment guard (#58): an employee who is not assigned to a
     * restricted project must be rejected when booking on it. The guard runs
     * after the basic time validation, so we use a valid past entry that clears
     * all other checks (no future date, no overlap, no absence conflict).
     */
    public function testCreateRejectsBookingOnUnassignedProject(): void {
        $this->expectActiveEmployee();
        $projectService = $this->createMock(ProjectService::class);
        $projectService->method('isProjectAllowedForEmployee')->willReturn(false);
        $service = new TimeEntryService(
            $this->timeEntryMapper,
            $this->settingsMapper,
            $this->employeeMapper,
            $this->absenceMapper,
            $this->auditLogService,
            $this->notificationService,
            $projectService,
            $this->logger,
            $this->l,
            $this->dateTimeZone,
            $this->monthClose,
            $this->projectBudget,
            $this->expenseAllowance,
            $this->carryovers,
        );
        // No overlapping entries and no absence on that day.
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        // The booking must never be persisted when the guard rejects it.
        $this->timeEntryMapper->expects($this->never())->method('insert');

        try {
            $service->create(5, '2020-01-06', '08:00', '14:00', 0, 7);
            $this->fail('Expected ValidationException for unassigned project');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('projectId', $e->getErrors());
        }
    }

    /**
     * #713: the future-date guard compares against *today*, and "today" must be
     * the local calendar day. We pin today via the seam so the comparison is
     * deterministic: an entry for today is allowed, one for tomorrow is not.
     * (Before the fix "today" was the UTC calendar day, so between local
     * midnight and the UTC offset today's own bookings were rejected.)
     */
    public function testFutureDateGuardComparesAgainstLocalToday(): void {
        $service = new class(
            $this->timeEntryMapper,
            $this->settingsMapper,
            $this->employeeMapper,
            $this->absenceMapper,
            $this->auditLogService,
            $this->notificationService,
            $this->projectService,
            $this->logger,
            $this->l,
            $this->dateTimeZone,
            $this->monthClose,
            $this->projectBudget,
            $this->expenseAllowance,
            $this->carryovers,
        ) extends TimeEntryService {
            protected function today(): DateTime {
                return new DateTime('2026-09-18');
            }
        };

        $validate = new \ReflectionMethod($service, 'validate');

        $errorsToday = $validate->invoke(
            $service,
            new DateTime('2026-09-18'),
            new DateTime('2026-09-18 08:00'),
            new DateTime('2026-09-18 16:00'),
            0,
            null,
            false,
        );
        $this->assertArrayNotHasKey('date', $errorsToday, 'A same-day entry must not be rejected as future.');

        $errorsTomorrow = $validate->invoke(
            $service,
            new DateTime('2026-09-19'),
            new DateTime('2026-09-19 08:00'),
            new DateTime('2026-09-19 16:00'),
            0,
            null,
            false,
        );
        $this->assertArrayHasKey('date', $errorsTomorrow, 'A next-day entry must be rejected as future.');
    }

    // ---------------------------------------------------------------------
    // #625: Zeiteintrag darf an stundenweise-Krank-Tag koexistieren
    // ---------------------------------------------------------------------

    private function invokeAbsenceConflict(int $workMinutes): ?string {
        $ref = new \ReflectionMethod($this->service, 'checkAbsenceConflict');
        $ref->setAccessible(true);
        return $ref->invoke($this->service, 1, new DateTime('2026-04-15'), $workMinutes);
    }

    public function testHourlySickAbsenceDoesNotBlockTimeEntry(): void {
        $absence = new Absence();
        $absence->setStatus(Absence::STATUS_APPROVED);
        $absence->setType(Absence::TYPE_SICK);
        $absence->setScopeValue(1.0);
        $absence->setAbsenceMinutes(300);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([$absence]);

        $this->assertNull($this->invokeAbsenceConflict(210));
    }

    public function testFullDaySickStillBlocksTimeEntry(): void {
        $absence = new Absence();
        $absence->setStatus(Absence::STATUS_APPROVED);
        $absence->setType(Absence::TYPE_SICK);
        $absence->setScopeValue(1.0);
        // kein absenceMinutes -> ganztaegig, weiterhin gesperrt.
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([$absence]);

        $this->assertNotNull($this->invokeAbsenceConflict(210));
    }

    // ---------------------------------------------------------------------
    // #626: Notarbeit im genehmigten Urlaub
    // ---------------------------------------------------------------------

    private function fullApprovedVacation(): Absence {
        $absence = new Absence();
        $absence->setStatus(Absence::STATUS_APPROVED);
        $absence->setType(Absence::TYPE_VACATION);
        $absence->setScopeValue(1.0);
        return $absence;
    }

    /**
     * @return array{eligible: bool, approved: int}
     */
    private function invokeResolveEmergency(bool $isEmergency): array {
        $ref = new \ReflectionMethod($this->service, 'resolveEmergency');
        $ref->setAccessible(true);
        return $ref->invoke($this->service, 1, new DateTime('2026-09-02'), $isEmergency);
    }

    public function testEmergencyEligibleAndAutoApprovedWhenApprovalOff(): void {
        $this->boolSettings[CompanySetting::KEY_EMERGENCY_WORK_ENABLED] = true;
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([$this->fullApprovedVacation()]);

        $this->assertSame(['eligible' => true, 'approved' => 1], $this->invokeResolveEmergency(true));
    }

    public function testEmergencyPendingWhenApprovalRequired(): void {
        $this->boolSettings[CompanySetting::KEY_EMERGENCY_WORK_ENABLED] = true;
        $this->boolSettings[CompanySetting::KEY_EMERGENCY_WORK_REQUIRES_APPROVAL] = true;
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([$this->fullApprovedVacation()]);

        $this->assertSame(['eligible' => true, 'approved' => 0], $this->invokeResolveEmergency(true));
    }

    public function testEmergencyIneligibleWhenFeatureOff(): void {
        // Feature aus -> nie eligible, egal ob Urlaub vorliegt.
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([$this->fullApprovedVacation()]);

        $this->assertSame(['eligible' => false, 'approved' => 1], $this->invokeResolveEmergency(true));
    }

    public function testEmergencyIneligibleWithoutFullVacation(): void {
        $this->boolSettings[CompanySetting::KEY_EMERGENCY_WORK_ENABLED] = true;
        // Halber Urlaub zaehlt nicht als voller Urlaubstag.
        $half = $this->fullApprovedVacation();
        $half->setScopeValue(0.5);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([$half]);

        $this->assertSame(['eligible' => false, 'approved' => 1], $this->invokeResolveEmergency(true));
    }

    private function pendingEmergencyEntry(): TimeEntry {
        $entry = $this->entryOn(9, $this->d(6), '09:00', '10:00');
        $entry->setEmployeeId(1);
        $entry->setIsEmergency(1);
        $entry->setEmergencyApproved(0);
        return $entry;
    }

    public function testApproveEmergencySetsApproved(): void {
        $this->openMonthSetup();
        $this->timeEntryMapper->method('find')->willReturn($this->pendingEmergencyEntry());
        $this->timeEntryMapper->method('update')->willReturnArgument(0);

        $result = $this->service->approveEmergency(9, 'boss', $this->d(6), '09:00', '10:00', 0);
        $this->assertTrue($result->isEmergencyApproved());
    }

    /** @dataProvider staleEmergencyViews */
    public function testApproveEmergencyRejectsTimesTheApproverDidNotSee(?int $day, ?string $start, ?string $end, ?int $break): void {
        $this->openMonthSetup();
        $entry = $this->pendingEmergencyEntry();
        $this->timeEntryMapper->method('find')->willReturn($entry);
        $this->timeEntryMapper->expects($this->never())->method('update');

        try {
            $this->service->approveEmergency(9, 'boss', $day === null ? null : $this->d($day), $start, $end, $break);
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('stale'));
        }
        $this->assertFalse($entry->isEmergencyApproved());
    }

    /** @return array<string, array{?int, ?string, ?string, ?int}> */
    public static function staleEmergencyViews(): array {
        return [
            'other day' => [7, '09:00', '10:00', 0],
            'other start' => [6, '08:00', '10:00', 0],
            'other end' => [6, '09:00', '12:00', 0],
            'other break' => [6, '09:00', '10:00', 15],
            'no day sent' => [null, '09:00', '10:00', 0],
            'no break sent' => [6, '09:00', '10:00', null],
            'nothing sent' => [null, null, null, null],
        ];
    }

    public function testPendingEmergencyListShowsTheTimes(): void {
        $this->timeEntryMapper->method('findPendingEmergency')->willReturn([$this->pendingEmergencyEntry()]);

        $item = $this->service->findPendingEmergency([1])[0];

        $this->assertSame($this->d(6), $item['date']);
        $this->assertSame('09:00', $item['startTime']);
        $this->assertSame('10:00', $item['endTime']);
        $this->assertSame(0, $item['breakMinutes']);
    }

    /** @dataProvider approvedEmergencyEdits */
    public function testEditingApprovedEmergencyWorkNeedsANewApproval(array $edit, bool $isHr, bool $required, bool $staysApproved, bool $isEmergency = true, bool $wasApproved = true): void {
        $this->openMonthSetup();
        $this->boolSettings[CompanySetting::KEY_EMERGENCY_WORK_REQUIRES_APPROVAL] = $required;
        $this->expectActiveEmployee();
        $entry = new TimeEntry();
        $entry->setId(9);
        $entry->setEmployeeId(1);
        $entry->setDate(new DateTime($this->d(6)));
        $entry->setStartTime(new DateTime('09:00'));
        $entry->setEndTime(new DateTime('10:00'));
        $entry->setBreakMinutes(0);
        $entry->setDescription('Server aus');
        $entry->setStatus(TimeEntry::STATUS_DRAFT);
        $entry->setIsEmergency($isEmergency ? 1 : 0);
        $entry->setEmergencyApproved($wasApproved ? 1 : 0);
        $this->timeEntryMapper->method('find')->willReturn($entry);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->method('update')->willReturnArgument(0);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $edit += ['day' => 6, 'start' => '09:00', 'end' => '10:00', 'break' => 0, 'text' => 'Server aus'];
        $this->notificationService->expects($staysApproved === $wasApproved ? $this->never() : $this->once())
            ->method('notifyEmergencyWorkRecorded')
            ->with(1, (new DateTime($this->d($edit['day'])))->format('d.m.Y'), $edit['text']);

        $result = $this->service->update(9, $this->d($edit['day']), $edit['start'], $edit['end'], $edit['break'], null, $edit['text'], 'user', null, $isHr);

        $this->assertSame($staysApproved, $result->isEmergencyApproved());
    }

    /** @return array<string, array{0: array<string, int|string>, 1: bool, 2: bool, 3: bool, 4?: bool, 5?: bool}> */
    public static function approvedEmergencyEdits(): array {
        return [
            'later end' => [['end' => '12:00'], false, true, false],
            'earlier start' => [['start' => '07:00'], false, true, false],
            'other break' => [['break' => 10], false, true, false],
            'other day' => [['day' => 7], false, true, false],
            'text only' => [['text' => 'Server und Netz aus'], false, true, true],
            'edited by HR' => [['end' => '12:00'], true, true, true],
            'no approval required' => [['end' => '12:00'], false, false, true],
            'normal entry' => [['end' => '12:00'], false, true, true, false],
            'still waiting for approval' => [['end' => '12:00'], false, true, false, true, false],
        ];
    }

    /** @dataProvider impossibleTimes */
    public function testCreateRejectsImpossibleTimes(string $start, string $end, string $field): void {
        $this->prepareCreate();
        $this->timeEntryMapper->expects($this->never())->method('insert');

        try {
            $this->service->create(1, $this->d(6), $start, $end, 0);
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError($field));
        }
    }

    /** @dataProvider impossibleTimes */
    public function testUpdateRejectsImpossibleTimes(string $start, string $end, string $field): void {
        $this->openMonthSetup();
        $this->expectActiveEmployee();
        $this->timeEntryMapper->method('find')->willReturn($this->entryOn(9, $this->d(6), '09:00', '10:00'));
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->expects($this->never())->method('update');

        try {
            $this->service->update(9, $this->d(6), $start, $end, 0);
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError($field));
        }
    }

    /** @return array<string, array{string, string, string}> */
    public static function impossibleTimes(): array {
        return [
            'end one day later' => ['09:00', '34:00', 'endTime'],
            'end three days later' => ['09:00', '82:00', 'endTime'],
            'hour 24' => ['09:00', '24:00', 'endTime'],
            'minute 60' => ['09:00', '10:60', 'endTime'],
            'start one day later' => ['33:00', '10:00', 'startTime'],
        ];
    }

    public function testApproveEmergencyIsIdempotent(): void {
        $entry = new TimeEntry();
        $entry->setId(9);
        $entry->setIsEmergency(1);
        $entry->setEmergencyApproved(1);
        $this->timeEntryMapper->method('find')->willReturn($entry);
        $this->timeEntryMapper->expects($this->never())->method('update');

        $result = $this->service->approveEmergency(9, 'boss', null, null, null, null);
        $this->assertTrue($result->isEmergencyApproved());
    }

    public function testApproveEmergencyRejectsNonEmergency(): void {
        $entry = new TimeEntry();
        $entry->setId(9);
        $entry->setIsEmergency(0);
        $this->timeEntryMapper->method('find')->willReturn($entry);

        $this->expectException(ValidationException::class);
        $this->service->approveEmergency(9, 'boss', null, null, null, null);
    }

    public function testApproveEmergencyBlockedOnLockedMonth(): void {
        // Eintrag in einem vergangenen Jahr -> Monat gesperrt -> Freigabe wuerde
        // die Ueberstunden still aendern, also blockieren (#626 Review-Fix).
        $entry = new TimeEntry();
        $entry->setId(9);
        $entry->setEmployeeId(1);
        $entry->setIsEmergency(1);
        $entry->setEmergencyApproved(0);
        $entry->setDate(new DateTime('2020-01-15'));
        $entry->setStartTime(new DateTime('09:00'));
        $entry->setEndTime(new DateTime('10:00'));
        $entry->setBreakMinutes(0);
        $this->timeEntryMapper->method('find')->willReturn($entry);
        $this->timeEntryMapper->expects($this->never())->method('update');

        try {
            $this->service->approveEmergency(9, 'boss', '2020-01-15', '09:00', '10:00', 0);
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('month'));
        }
    }

    public function testEmergencyBypassesFullVacationBlock(): void {
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([$this->fullApprovedVacation()]);

        // isEmergency=true (bereits eligibility-geprueft) -> kein Konflikt.
        $ref = new \ReflectionMethod($this->service, 'checkAbsenceConflict');
        $ref->setAccessible(true);
        $this->assertNull($ref->invoke($this->service, 1, new DateTime('2026-09-02'), 120, true));
        // ohne Emergency -> voller Urlaub bleibt gesperrt.
        $this->assertNotNull($ref->invoke($this->service, 1, new DateTime('2026-09-02'), 120, false));
    }

    /**
     * Required-field rule (#329): with "Projekt erforderlich" on, a booking
     * without a project must be rejected and never persisted.
     */
    public function testCreateRejectsMissingProjectWhenRequired(): void {
        $this->expectActiveEmployee();
        $service = $this->serviceWithRequiredFields(true, false);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->expects($this->never())->method('insert');

        // Both null and 0 (an empty form value binds to 0) count as "no project".
        foreach ([null, 0] as $noProject) {
            try {
                $service->create(5, '2020-01-06', '08:00', '14:00', 0, $noProject, 'Doku');
                $this->fail('Expected ValidationException for missing project');
            } catch (ValidationException $e) {
                $this->assertTrue($e->hasError('projectId'));
                $this->assertFalse($e->hasError('description'));
            }
        }
    }

    /**
     * Required-field rule (#329): with "Beschreibung erforderlich" on, a blank
     * description must be rejected (whitespace does not satisfy the rule).
     */
    public function testCreateRejectsBlankDescriptionWhenRequired(): void {
        $this->expectActiveEmployee();
        $service = $this->serviceWithRequiredFields(false, true);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->expects($this->never())->method('insert');

        try {
            $service->create(5, '2020-01-06', '08:00', '14:00', 0, 7, '   ');
            $this->fail('Expected ValidationException for blank description');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('description'));
        }
    }

    /**
     * Required-field rule (#329): update() also rejects a missing project when
     * the rule is active, and must never persist the change.
     */
    public function testUpdateRejectsMissingProjectWhenRequired(): void {
        $this->expectActiveEmployee();
        $service = $this->serviceWithRequiredFields(true, false);
        $entry = new TimeEntry();
        $entry->setId(42);
        $entry->setEmployeeId(5);
        $entry->setDate(new DateTime('2020-01-06'));
        $entry->setStatus(TimeEntry::STATUS_DRAFT);
        $this->timeEntryMapper->method('find')->willReturn($entry);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->expects($this->never())->method('update');

        try {
            $service->update(42, '2020-01-06', '08:00', '14:00', 0, null, 'Doku');
            $this->fail('Expected ValidationException for missing project');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('projectId'));
            $this->assertFalse($e->hasError('description'));
        }
    }

    /**
     * Required-field rule (#329): update() also rejects a blank description when
     * the rule is active, and must never persist the change.
     */
    public function testUpdateRejectsBlankDescriptionWhenRequired(): void {
        $this->expectActiveEmployee();
        $service = $this->serviceWithRequiredFields(false, true);
        $entry = new TimeEntry();
        $entry->setId(42);
        $entry->setEmployeeId(5);
        $entry->setDate(new DateTime('2020-01-06'));
        $entry->setStatus(TimeEntry::STATUS_DRAFT);
        $this->timeEntryMapper->method('find')->willReturn($entry);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->expects($this->never())->method('update');

        try {
            $service->update(42, '2020-01-06', '08:00', '14:00', 0, 7, '   ');
            $this->fail('Expected ValidationException for blank description');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('description'));
        }
    }

    private function serviceWithRequiredFields(bool $requireProject, bool $requireDescription, bool $hasSelectableProject = true): TimeEntryService {
        $settings = $this->createMock(CompanySettingMapper::class);
        $settings->method('getValueAsBool')->willReturnCallback(fn(string $key): bool => match ($key) {
            CompanySetting::KEY_REQUIRE_PROJECT => $requireProject,
            CompanySetting::KEY_REQUIRE_DESCRIPTION => $requireDescription,
            default => false,
        });
        $settings->method('getValueAsInt')->willReturnCallback(fn(string $key): int => match ($key) {
            CompanySetting::KEY_MIN_BREAK_MINUTES_6H => 30,
            CompanySetting::KEY_MIN_BREAK_MINUTES_9H => 45,
            default => 0,
        });
        $settings->method('getValueAsFloat')->willReturnCallback(
            fn(string $key): float => $key === CompanySetting::KEY_MAX_DAILY_HOURS ? 12.0 : 0.0
        );
        // "Projekt erforderlich" only bites when the employee actually has a
        // selectable project (#329 follow-up).
        $projectService = $this->createMock(ProjectService::class);
        $projectService->method('isProjectAllowedForEmployee')->willReturn(true);
        $projectService->method('getProjectsForEmployee')
            ->willReturn($hasSelectableProject ? [new \OCA\WorkTime\Db\Project()] : []);
        return new TimeEntryService(
            $this->timeEntryMapper,
            $settings,
            $this->employeeMapper,
            $this->absenceMapper,
            $this->auditLogService,
            $this->notificationService,
            $projectService,
            $this->logger,
            $this->l,
            $this->dateTimeZone,
            $this->monthClose,
            $this->projectBudget,
            $this->expenseAllowance,
            $this->carryovers,
        );
    }

    /**
     * #329 follow-up: with "Projekt erforderlich" on but the employee having no
     * selectable project, a booking without a project must still succeed (no
     * projectId error) — otherwise they could not book at all.
     */
    public function testCreateAllowsMissingProjectWhenEmployeeHasNoProjects(): void {
        $this->expectActiveEmployee();
        $service = $this->serviceWithRequiredFields(true, false, false);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->timeEntryMapper->method('insert')->willReturnArgument(0);

        // Must not throw a ValidationException for the missing project.
        $entry = $service->create(5, $this->currentDay(), '08:00', '14:00', 0, null, null);
        $this->assertNull($entry->getProjectId());
    }

    // ---------------------------------------------------------------------
    // #338: day-level break & max-daily-hours warnings
    // ---------------------------------------------------------------------

    private function makeEntry(string $start, string $end, int $break): TimeEntry {
        $entry = new TimeEntry();
        $entry->setDate(new DateTime('2026-04-08'));
        $entry->setStartTime(DateTime::createFromFormat('H:i', $start));
        $entry->setEndTime(DateTime::createFromFormat('H:i', $end));
        $entry->setBreakMinutes($break);
        return $entry;
    }

    /**
     * #338: a day split into two short entries without any break (and without a
     * gap between them) still exceeds 6h of working time and must warn about the
     * missing §4 ArbZG break — even though no single entry would.
     */
    public function testDayWarningsSplitWithoutBreakWarns(): void {
        // 06:00–11:30 (5.5h) + 11:30–14:00 (2.5h) = 8h gross, no break, no gap.
        $warnings = $this->service->dayWarnings([
            $this->makeEntry('06:00', '11:30', 0),
            $this->makeEntry('11:30', '14:00', 0),
        ]);

        $this->assertCount(1, $warnings);
        $this->assertStringContainsString('Mindestpause', $warnings[0]);
    }

    /**
     * #338: the same 8h day, but split with a 30 min gap between the entries —
     * the gap counts as a break, so no warning is raised.
     */
    public function testDayWarningsSplitWithGapIsClean(): void {
        // 06:00–11:30 + 12:00–14:30 → 8h gross, 30 min gap = break taken.
        $warnings = $this->service->dayWarnings([
            $this->makeEntry('06:00', '11:30', 0),
            $this->makeEntry('12:00', '14:30', 0),
        ]);

        $this->assertSame([], $warnings);
    }

    /**
     * #338: a single 8.5h entry with the recorded 30 min break is compliant and
     * must not warn.
     */
    public function testDayWarningsRecordedBreakIsClean(): void {
        // 06:00–14:30 = 8.5h gross, 30 min recorded break.
        $warnings = $this->service->dayWarnings([
            $this->makeEntry('06:00', '14:30', 30),
        ]);

        $this->assertSame([], $warnings);
    }

    /**
     * #403: two SEAMLESS entries (no gap) totalling 9h01 gross with a 30 min
     * break are compliant — §4 ties the threshold to the working time, and
     * 8h31 net ≤ 9h only requires 30 min. Before #403 the day-level check used
     * the gross attendance and falsely demanded 45 min, raising a warning.
     */
    public function testDayWarningsSeamlessNineHourBandWith30MinIsClean(): void {
        // 08:00–12:00 + 12:00–17:01 = 9h01 gross, no gap, 30 min recorded break.
        $warnings = $this->service->dayWarnings([
            $this->makeEntry('08:00', '12:00', 30),
            $this->makeEntry('12:00', '17:01', 0),
        ]);

        $this->assertSame([], $warnings);
    }

    /**
     * #403: the same seamless split but totalling 9h31 gross with only 30 min
     * break must still warn — the net working time would exceed 9h, so 45 min
     * are required.
     */
    public function testDayWarningsSeamlessAboveNineAndAHalfStillWarns(): void {
        // 08:00–12:00 + 12:00–17:31 = 9h31 gross, no gap, 30 min recorded break.
        $warnings = $this->service->dayWarnings([
            $this->makeEntry('08:00', '12:00', 30),
            $this->makeEntry('12:00', '17:31', 0),
        ]);

        $this->assertCount(1, $warnings);
        $this->assertStringContainsString('Mindestpause', $warnings[0]);
    }

    /**
     * #338: a day whose total exceeds the configured maximum daily hours (12h in
     * the test settings) warns — break is satisfied here so only the max-hours
     * warning is expected.
     */
    public function testDayWarningsMaxDailyHoursWarns(): void {
        // 06:00–19:00 = 13h gross with the required 45 min break → only max-hours.
        $warnings = $this->service->dayWarnings([
            $this->makeEntry('06:00', '19:00', 45),
        ]);

        $this->assertCount(1, $warnings);
        $this->assertStringContainsString('Maximale tägliche Arbeitszeit', $warnings[0]);
    }

    /**
     * #338: a day at or below 6h of working time needs no break and stays clean.
     */
    public function testDayWarningsShortDayIsClean(): void {
        $warnings = $this->service->dayWarnings([
            $this->makeEntry('08:00', '14:00', 0), // 6h exactly
        ]);

        $this->assertSame([], $warnings);
    }

    /**
     * #338: an empty day yields no warnings.
     */
    public function testDayWarningsEmptyDay(): void {
        $this->assertSame([], $this->service->dayWarnings([]));
    }

    /**
     * #443: a day split by a GAP whose working time exceeds 9h must warn. The
     * break is taken as the 30-min gap, but §4 requires 45 min above 9h working
     * time. Before the fix the gross-calibrated cutoff (9h + break6h) treated the
     * gap-excluded span sum as if it still contained a break, so this genuinely
     * >9h-net day escaped the 45-min classification.
     */
    public function testDayWarningsSplitByGapAboveNineNetWarns(): void {
        // 08:00–13:00 (5h) + 13:30–18:00 (4.5h) = 9h30 working time, gap = 30 min.
        $warnings = $this->service->dayWarnings([
            $this->makeEntry('08:00', '13:00', 0),
            $this->makeEntry('13:30', '18:00', 0),
        ]);

        $this->assertCount(1, $warnings);
        $this->assertStringContainsString('Mindestpause', $warnings[0]);
    }

    // ---------------------------------------------------------------------
    // Day check: gaps are not subtracted twice, only gaps >= 15 min are break
    // ---------------------------------------------------------------------

    private function useGermanLimits(): void {
        $this->floatSettings[CompanySetting::KEY_MAX_DAILY_HOURS] = 10.0;
    }

    public function testDayWarningsGapIsNotSubtractedTwiceFromNetWork(): void {
        $this->useGermanLimits();
        // 06:00-12:00 + 13:00-17:30 = 10.5 h work, 60 min gap.
        $warnings = $this->service->dayWarnings([
            $this->makeEntry('06:00', '12:00', 0),
            $this->makeEntry('13:00', '17:30', 0),
        ]);

        $this->assertCount(1, $warnings);
        $this->assertStringContainsString('Maximale tägliche Arbeitszeit', $warnings[0]);
        $this->assertStringContainsString('10:30 h erfasst', $warnings[0]);
    }

    public function testDayWarningsGapsUnderFifteenMinutesDoNotCountAsBreak(): void {
        $this->useGermanLimits();
        // 7 h 40 min work, three gaps of 10 min.
        $warnings = $this->service->dayWarnings([
            $this->makeEntry('06:00', '08:00', 0),
            $this->makeEntry('08:10', '10:00', 0),
            $this->makeEntry('10:10', '12:00', 0),
            $this->makeEntry('12:10', '14:10', 0),
        ]);

        $this->assertCount(1, $warnings);
        $this->assertStringContainsString('Mindestpause', $warnings[0]);
        $this->assertStringContainsString('erfasst sind 0 Min', $warnings[0]);
    }

    public function testDayWarningsSingleEntryWithRecordedBreakStillWarnsMaxHours(): void {
        $this->useGermanLimits();
        $warnings = $this->service->dayWarnings([
            $this->makeEntry('06:00', '17:30', 60),
        ]);

        $this->assertCount(1, $warnings);
        $this->assertStringContainsString('Maximale tägliche Arbeitszeit', $warnings[0]);
    }

    public function testDayWarningsGapOfExactlyFifteenMinutesCounts(): void {
        $this->useGermanLimits();
        $this->settingsMapperBreakOverride(15, 15);
        // 7 h work with one 15 min gap, minimum break set to 15.
        $warnings = $this->service->dayWarnings([
            $this->makeEntry('06:00', '10:00', 0),
            $this->makeEntry('10:15', '13:15', 0),
        ]);

        $this->assertSame([], $warnings);
    }

    public function testDayWarningsGapOfFourteenMinutesDoesNotCount(): void {
        $this->useGermanLimits();
        $this->settingsMapperBreakOverride(15, 15);
        $warnings = $this->service->dayWarnings([
            $this->makeEntry('06:00', '10:00', 0),
            $this->makeEntry('10:14', '13:14', 0),
        ]);

        $this->assertCount(1, $warnings);
        $this->assertStringContainsString('Mindestpause', $warnings[0]);
    }

    public function testDayWarningsExactlySixHoursNeedsNoBreak(): void {
        $this->assertSame([], $this->service->dayWarnings([$this->makeEntry('06:00', '12:00', 0)]));
        $warnings = $this->service->dayWarnings([$this->makeEntry('06:00', '12:01', 0)]);
        $this->assertCount(1, $warnings);
    }

    public function testDayWarningsExactlyNineHoursNeedsOnlyThirtyMinutes(): void {
        $this->assertSame([], $this->service->dayWarnings([$this->makeEntry('06:00', '15:30', 30)]));
        $warnings = $this->service->dayWarnings([$this->makeEntry('06:00', '15:31', 30)]);
        $this->assertCount(1, $warnings);
        $this->assertStringContainsString('45 Min Pause erforderlich', $warnings[0]);
    }

    public function testDayWarningsExactlyTenHoursIsClean(): void {
        $this->useGermanLimits();
        $this->assertSame([], $this->service->dayWarnings([$this->makeEntry('06:00', '16:45', 45)]));
        $warnings = $this->service->dayWarnings([$this->makeEntry('06:00', '16:46', 45)]);
        $this->assertCount(1, $warnings);
        $this->assertStringContainsString('Maximale tägliche Arbeitszeit', $warnings[0]);
    }

    private function settingsMapperBreakOverride(int $break6h, int $break9h): void {
        $this->intSettings[CompanySetting::KEY_MIN_BREAK_MINUTES_6H] = $break6h;
        $this->intSettings[CompanySetting::KEY_MIN_BREAK_MINUTES_9H] = $break9h;
    }

    // ---------------------------------------------------------------------
    // Overlap check across midnight
    // ---------------------------------------------------------------------

    private function d(int $day): string {
        return date('Y') . '-06-0' . $day;
    }

    private function openMonthSetup(): void {
        $this->boolSettings[CompanySetting::KEY_ALLOW_FUTURE_ENTRIES] = true;
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
    }

    private function entryOn(int $id, string $date, string $start, string $end): TimeEntry {
        $entry = $this->makeEntry($start, $end, 0);
        $entry->setId($id);
        $entry->setDate(new DateTime($date));
        return $entry;
    }

    private function prepareCreate(array $existingInRange = [], array $sameDay = []): void {
        $this->expectActiveEmployee();
        $this->openMonthSetup();
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn($existingInRange);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn($sameDay);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->method('insert')->willReturnArgument(0);
    }

    public function testNightShiftOfPreviousDayBlocksEarlyMorningEntry(): void {
        $this->prepareCreate([$this->entryOn(1, $this->d(6), '22:00', '06:00')]);

        try {
            $this->service->create(1, $this->d(7), '05:00', '07:00', 0);
            $this->fail('Expected overlap');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('overlap', $e->getErrors());
        }
    }

    public function testNightShiftBlocksEntryOnPreviousDayEvening(): void {
        $this->prepareCreate([$this->entryOn(1, $this->d(7), '22:00', '06:00')]);

        try {
            $this->service->create(1, $this->d(7), '20:00', '23:00', 0);
            $this->fail('Expected overlap');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('overlap', $e->getErrors());
        }
    }

    public function testNewNightShiftBlocksExistingEntryOnNextDay(): void {
        $this->prepareCreate([$this->entryOn(1, $this->d(7), '05:00', '07:00')]);

        try {
            $this->service->create(1, $this->d(6), '22:00', '06:00', 0);
            $this->fail('Expected overlap');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('overlap', $e->getErrors());
        }
    }

    public function testNightShiftEndingAtSixDoesNotBlockEntryStartingAtSix(): void {
        $this->prepareCreate([$this->entryOn(1, $this->d(6), '22:00', '06:00')]);

        $entry = $this->service->create(1, $this->d(7), '06:00', '08:00', 0);
        $this->assertSame(120, $entry->getWorkMinutes());
    }

    public function testNightShiftTwoDaysBeforeDoesNotBlock(): void {
        $this->prepareCreate([$this->entryOn(1, $this->d(5), '22:00', '06:00')]);

        $entry = $this->service->create(1, $this->d(7), '05:00', '07:00', 0);
        $this->assertSame(120, $entry->getWorkMinutes());
    }

    public function testUpdateExcludesItselfFromCrossMidnightOverlap(): void {
        $this->expectActiveEmployee();
        $own = $this->entryOn(7, $this->d(7), '22:00', '06:00');
        $own->setEmployeeId(1);
        $own->setStatus(TimeEntry::STATUS_DRAFT);
        $this->openMonthSetup();
        $this->timeEntryMapper->method('find')->willReturn($own);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([$own]);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->method('update')->willReturnArgument(0);

        $result = $this->service->update(7, $this->d(7), '22:00', '05:00', 0);
        $this->assertSame(420, $result->getWorkMinutes());
    }

    // ---------------------------------------------------------------------
    // Check level: off, warning, block
    // ---------------------------------------------------------------------

    private function setLevel(?string $level): void {
        if ($level !== null) {
            $this->stringSettings[CompanySetting::KEY_WORKING_TIME_CHECK_LEVEL] = $level;
        }
        $this->useGermanLimits();
    }

    public function testLevelDefaultIsWarning(): void {
        $this->assertSame('warning', $this->service->checkLevel());
        $this->stringSettings[CompanySetting::KEY_WORKING_TIME_CHECK_LEVEL] = 'garbage';
        $this->assertSame('warning', $this->service->checkLevel());
    }

    public function testLevelOffGivesNoWarnings(): void {
        $this->setLevel('off');
        $this->assertSame([], $this->service->dayWarnings([$this->makeEntry('06:00', '20:00', 0)]));
    }

    public function testLevelWarningWarnsLikeBefore(): void {
        $this->setLevel('warning');
        $this->assertCount(2, $this->service->dayWarnings([$this->makeEntry('06:00', '20:00', 0)]));
    }

    public function testLevelBlockStillShowsWarningsOnTheDay(): void {
        $this->setLevel('block');
        $this->assertCount(2, $this->service->dayWarnings([$this->makeEntry('06:00', '20:00', 0)]));
    }

    public function testCreateUnderWarningSavesViolatingEntry(): void {
        $this->setLevel('warning');
        $this->prepareCreate();

        $entry = $this->service->create(1, $this->d(6), '06:00', '20:00', 0);
        $this->assertSame(840, $entry->getWorkMinutes());
    }

    public function testCreateUnderOffSavesViolatingEntry(): void {
        $this->setLevel('off');
        $this->prepareCreate();

        $entry = $this->service->create(1, $this->d(6), '06:00', '20:00', 0);
        $this->assertSame(840, $entry->getWorkMinutes());
    }

    public function testCreateUnderBlockRejectsMaxHoursViolation(): void {
        $this->setLevel('block');
        $this->prepareCreate();
        $this->timeEntryMapper->expects($this->never())->method('insert');

        try {
            $this->service->create(1, $this->d(6), '06:00', '18:00', 45);
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('workingTime', $e->getErrors());
            $this->assertStringContainsString('Maximale tägliche Arbeitszeit', $e->getErrors()['workingTime'][0]);
        }
    }

    public function testCreateUnderBlockRejectsMissingBreak(): void {
        $this->setLevel('block');
        $this->prepareCreate();

        try {
            $this->service->create(1, $this->d(6), '06:00', '13:00', 0);
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertStringContainsString('Mindestpause', $e->getErrors()['workingTime'][0]);
        }
    }

    public function testCreateUnderBlockAcceptsCompliantEntry(): void {
        $this->setLevel('block');
        $this->prepareCreate();

        $entry = $this->service->create(1, $this->d(6), '06:00', '13:30', 30);
        $this->assertSame(420, $entry->getWorkMinutes());
    }

    public function testCreateUnderBlockCountsOtherEntriesOfTheDay(): void {
        $this->setLevel('block');
        $this->prepareCreate([], [$this->entryOn(9, $this->d(6), '06:00', '12:00')]);

        try {
            $this->service->create(1, $this->d(6), '12:00', '14:00', 0);
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertStringContainsString('Mindestpause', $e->getErrors()['workingTime'][0]);
        }
    }

    public function testCreateUnderBlockExactlyAtMaxHoursIsAccepted(): void {
        $this->setLevel('block');
        $this->prepareCreate();

        $entry = $this->service->create(1, $this->d(6), '06:00', '16:45', 45);
        $this->assertSame(600, $entry->getWorkMinutes());
    }

    public function testCreateWithoutDayLimitsBypassesBlock(): void {
        $this->setLevel('block');
        $this->prepareCreate();

        $entry = $this->service->create(1, $this->d(6), '06:00', '20:00', 0, null, null, '', null, false, false, null, false);
        $this->assertSame(840, $entry->getWorkMinutes());
        $this->assertCount(2, $this->service->dayWarnings([$entry]));
    }

    private function prepareUpdate(TimeEntry $own): void {
        $this->expectActiveEmployee();
        $this->openMonthSetup();
        $this->timeEntryMapper->method('find')->willReturn($own);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([$own]);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([$own]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->method('update')->willReturnArgument(0);
    }

    private function ownEntry(string $start, string $end, int $break): TimeEntry {
        $own = $this->makeEntry($start, $end, $break);
        $own->setId(7);
        $own->setEmployeeId(1);
        $own->setDate(new DateTime($this->d(6)));
        $own->setStatus(TimeEntry::STATUS_DRAFT);
        return $own;
    }

    public function testUpdateUnderBlockRejectsTimeChangeThatViolates(): void {
        $this->setLevel('block');
        $this->prepareUpdate($this->ownEntry('06:00', '13:30', 30));

        try {
            $this->service->update(7, $this->d(6), '06:00', '20:00', 30);
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('workingTime', $e->getErrors());
        }
    }

    public function testUpdateUnderBlockRejectsBreakReductionThatViolates(): void {
        $this->setLevel('block');
        $this->prepareUpdate($this->ownEntry('06:00', '13:30', 30));

        $this->expectException(ValidationException::class);
        $this->service->update(7, $this->d(6), '06:00', '13:30', 0);
    }

    public function testUpdateUnderBlockAllowsDescriptionOnlyChangeOfViolatingEntry(): void {
        $this->setLevel('block');
        $this->prepareUpdate($this->ownEntry('06:00', '20:00', 0));

        $result = $this->service->update(7, $this->d(6), '06:00', '20:00', 0, null, 'Notiz');
        $this->assertSame('Notiz', $result->getDescription());
    }

    /**
     * @dataProvider nonBlockingLevelProvider
     */
    public function testUpdateUnderWarningAndOffSaveViolatingTimes(string $level): void {
        $this->setLevel($level);
        $this->prepareUpdate($this->ownEntry('06:00', '13:30', 30));

        $result = $this->service->update(7, $this->d(6), '06:00', '20:00', 0);
        $this->assertSame(840, $result->getWorkMinutes());
    }

    public static function nonBlockingLevelProvider(): array {
        return [['warning'], ['off']];
    }

    // A day that already violates the limits must never be locked

    private function prepareViolatingDay(string $start = '06:00', string $end = '17:00', int $break = 0): TimeEntry {
        $this->setLevel('block');
        $own = $this->ownEntry($start, $end, $break);
        $this->prepareUpdate($own);
        return $own;
    }

    public function testUpdateUnderBlockAllowsShorteningAViolatingDay(): void {
        $this->prepareViolatingDay();
        $result = $this->service->update(7, $this->d(6), '06:00', '16:30', 0);
        $this->assertSame(630, $result->getWorkMinutes());
    }

    public function testUpdateUnderBlockAllowsAddingBreakToAViolatingDay(): void {
        $this->prepareViolatingDay();
        $result = $this->service->update(7, $this->d(6), '06:00', '17:00', 30);
        $this->assertSame(630, $result->getWorkMinutes());
    }

    public function testUpdateUnderBlockRejectsExtendingAViolatingDay(): void {
        $this->prepareViolatingDay();
        $this->expectException(ValidationException::class);
        $this->service->update(7, $this->d(6), '06:00', '17:30', 0);
    }

    public function testUpdateUnderBlockRejectsLoweringTheBreakOnAViolatingDay(): void {
        $this->prepareViolatingDay('06:00', '17:00', 30);
        $this->expectException(ValidationException::class);
        $this->service->update(7, $this->d(6), '06:00', '17:00', 10);
    }

    /**
     * @param array<string, TimeEntry[]> $entriesByDate
     */
    private function prepareMove(TimeEntry $own, array $entriesByDate): void {
        $this->expectActiveEmployee();
        $this->openMonthSetup();
        $this->timeEntryMapper->method('find')->willReturn($own);
        $this->timeEntryMapper->method('findByEmployeeAndDateRange')->willReturn([$own]);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturnCallback(
            static fn(int $employeeId, DateTime $date): array => $entriesByDate[$date->format('Y-m-d')] ?? []
        );
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->method('update')->willReturnArgument(0);
    }

    public function testUpdateUnderBlockRejectsMovingOntoAViolatingDay(): void {
        $this->setLevel('block');
        $own = $this->ownEntry('18:00', '18:30', 0);
        $this->prepareMove($own, [
            $this->d(6) => [$own],
            $this->d(7) => [$this->entryOn(9, $this->d(7), '06:00', '17:00')],
        ]);

        try {
            $this->service->update(7, $this->d(7), '18:00', '18:30', 0);
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('workingTime', $e->getErrors());
        }
    }

    public function testUpdateUnderBlockAllowsMovingOntoACompliantDay(): void {
        $this->setLevel('block');
        $own = $this->ownEntry('18:00', '18:30', 0);
        $this->prepareMove($own, [
            $this->d(6) => [$own],
            $this->d(7) => [$this->entryOn(9, $this->d(7), '08:00', '12:00')],
        ]);

        $result = $this->service->update(7, $this->d(7), '18:00', '18:30', 0);
        $this->assertSame(30, $result->getWorkMinutes());
    }

    public function testUpdateUnderBlockAllowsShorteningAViolatingOvernightEntry(): void {
        $this->prepareViolatingDay('20:00', '08:00');
        $result = $this->service->update(7, $this->d(6), '20:00', '07:00', 0);
        $this->assertSame(660, $result->getWorkMinutes());
    }

    public function testUpdateUnderBlockRejectsExtendingAViolatingOvernightEntry(): void {
        $this->prepareViolatingDay('20:00', '08:00');
        $this->expectException(ValidationException::class);
        $this->service->update(7, $this->d(6), '20:00', '09:00', 0);
    }

    public function testLevelOffReadsOnlyTheLevelSetting(): void {
        $this->setLevel('off');
        $this->settingsMapper->expects($this->once())->method('getValue');
        $this->settingsMapper->expects($this->never())->method('getValueAsInt');
        $this->settingsMapper->expects($this->never())->method('getValueAsFloat');

        $this->assertSame([], $this->service->dayWarnings([$this->makeEntry('06:00', '20:00', 0)]));
    }

    public function testCreateUnderBlockRejectsNewEntryOnAViolatingDay(): void {
        $this->setLevel('block');
        $this->prepareCreate([], [$this->entryOn(9, $this->d(6), '06:00', '17:00')]);

        $this->expectException(ValidationException::class);
        $this->service->create(1, $this->d(6), '18:00', '18:30', 0);
    }

    public function testApproveAndRejectAreNeverBlocked(): void {
        $this->setLevel('block');
        $own = $this->ownEntry('06:00', '20:00', 0);
        $own->setStatus(TimeEntry::STATUS_SUBMITTED);
        $this->timeEntryMapper->method('find')->willReturn($own);
        $this->timeEntryMapper->method('update')->willReturnArgument(0);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 0, 'submitted' => 1, 'approved' => 0, 'rejected' => 0]);

        $this->assertSame(TimeEntry::STATUS_REJECTED, $this->service->reject(7)->getStatus());
        $own->setStatus(TimeEntry::STATUS_SUBMITTED);
        $this->assertSame(TimeEntry::STATUS_APPROVED, $this->service->approve(7)->getStatus());
    }

    // ---------------------------------------------------------------------
    // #344: cross-month approval inbox (submitted months)
    // ---------------------------------------------------------------------

    private function submittedEntry(int $employeeId, string $date, int $workMinutes, string $submittedAt): TimeEntry {
        $entry = new TimeEntry();
        $entry->setEmployeeId($employeeId);
        $entry->setDate(new DateTime($date));
        $entry->setWorkMinutes($workMinutes);
        $entry->setStatus(TimeEntry::STATUS_SUBMITTED);
        $entry->setSubmittedAt(new DateTime($submittedAt));
        return $entry;
    }

    private function makeEmployee(int $id, string $userId, string $first, string $last): Employee {
        $e = new Employee();
        $e->setId($id);
        $e->setUserId($userId);
        $e->setFirstName($first);
        $e->setLastName($last);
        return $e;
    }

    /**
     * #344: submitted entries are grouped per (employee, year, month) and the
     * resulting months are returned oldest-submission-first (FIFO).
     */
    public function testFindSubmittedMonthsGroupsByMonthAndSortsFifo(): void {
        $e1 = $this->makeEmployee(1, 'u1', 'Ben', 'Conradi');
        $e2 = $this->makeEmployee(2, 'u2', 'Carla', 'Adam');
        $this->employeeMapper->method('find')
            ->willReturnCallback(fn(int $id): Employee => $id === 1 ? $e1 : $e2);

        $entries = [
            $this->submittedEntry(1, '2026-04-10', 480, '2026-05-02T10:00:00+00:00'),
            $this->submittedEntry(1, '2026-03-05', 300, '2026-04-01T09:00:00+00:00'),
            $this->submittedEntry(1, '2026-03-06', 180, '2026-04-01T09:30:00+00:00'),
            $this->submittedEntry(2, '2026-04-15', 420, '2026-05-03T08:00:00+00:00'),
        ];
        $this->timeEntryMapper->method('findSubmittedByEmployeeIds')
            ->with([1, 2])->willReturn($entries);

        $result = $this->service->findSubmittedMonths([1, 2]);

        // Three submitted months: (1,März), (1,April), (2,April).
        $this->assertCount(3, $result);

        // FIFO: März (submitted 2026-04-01) first, aggregated 300+180 over 2 entries.
        $this->assertSame(1, $result[0]['employeeId']);
        $this->assertSame(2026, $result[0]['year']);
        $this->assertSame(3, $result[0]['month']);
        $this->assertSame(480, $result[0]['actualMinutes']);
        $this->assertSame(2, $result[0]['entryCount']);
        $this->assertSame('Ben Conradi', $result[0]['employeeName']);
        $this->assertSame('u1', $result[0]['employeeUserId']);

        // Last by submission time: Carla's April (2026-05-03).
        $this->assertSame(2, $result[2]['employeeId']);
        $this->assertSame(4, $result[2]['month']);
    }

    /**
     * #344: no visible employees → empty inbox, no query side effects.
     */
    public function testFindSubmittedMonthsEmptyWhenNoEmployees(): void {
        $this->timeEntryMapper->method('findSubmittedByEmployeeIds')
            ->with([])->willReturn([]);
        $this->assertSame([], $this->service->findSubmittedMonths([]));
    }

    /**
     * #437: The §3 ArbZG max-daily-hours warning must evaluate NET working time
     * (after breaks), not the gross presence span. 08:00–20:40 minus 45 min
     * break is 11:55 net — within the 12h cap — so no warning may fire, even
     * though the gross span (12:40) exceeds it.
     */
    public function testDayMaxHoursWarningUsesNetNotGross(): void {
        $warnings = $this->service->dayWarnings([
            $this->makeEntry('08:00', '20:40', 45),
        ]);

        $maxWarnings = array_filter(
            $warnings,
            static fn(string $w): bool => str_contains($w, 'Maximale tägliche Arbeitszeit')
        );
        $this->assertCount(
            0,
            $maxWarnings,
            'Net time (11:55) is within the 12h cap; the gross span must not trigger the warning'
        );
    }

    /**
     * #437: When the NET working time actually exceeds the cap, the warning must
     * still fire and report the net hours. 06:00–19:00 minus 45 min break =
     * 12:15 net (12.25 h), which exceeds the 12h cap.
     */
    public function testDayMaxHoursWarningFiresOnNetExceedance(): void {
        $warnings = $this->service->dayWarnings([
            $this->makeEntry('06:00', '19:00', 45),
        ]);

        $maxWarnings = array_values(array_filter(
            $warnings,
            static fn(string $w): bool => str_contains($w, 'Maximale tägliche Arbeitszeit')
        ));
        $this->assertCount(1, $maxWarnings, 'Net 12:15 exceeds the 12h cap → warning expected');
        $this->assertStringContainsString(
            '12:15 h erfasst',
            $maxWarnings[0],
            'The warning must report NET hours (12.25), not gross (13)'
        );
    }

    public function testRejectMonthPassesReasonToNotification(): void {
        $entry = new TimeEntry();
        $entry->setId(11);
        $entry->setEmployeeId(5);
        $entry->setStatus(TimeEntry::STATUS_SUBMITTED);
        $this->timeEntryMapper->method('findByEmployeeAndMonth')->willReturn([$entry]);
        $this->timeEntryMapper->method('update')->willReturnArgument(0);

        $this->notificationService->expects($this->once())
            ->method('notifyTimeEntriesRejected')
            ->with(5, 2026, 10, 'Bitte 14.10. prüfen');

        $this->service->rejectMonth(5, 2026, 10, '  Bitte 14.10. prüfen ');
    }

    // --- #926: a submitted month accepts no employee changes ---

    private function submittedMonthCreate(bool $approvalRequired, array $summary, bool $override = false): void {
        $this->expectActiveEmployee();
        $this->boolSettings[CompanySetting::KEY_APPROVAL_REQUIRED] = $approvalRequired;
        $this->timeEntryMapper->method('getMonthlyStatusSummary')->willReturn($summary);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->service->create(1, (new DateTime())->format('Y-m-01'), '08:00', '12:00', 0, null, null, 'user1', $override ? 'HR-Korrektur nach Rückfrage' : null, $override);
    }

    public function testCreateBlockedForEmployeeInSubmittedMonth(): void {
        $this->timeEntryMapper->expects($this->never())->method('insert');
        try {
            $this->submittedMonthCreate(true, ['draft' => 0, 'submitted' => 3, 'approved' => 0, 'rejected' => 0]);
            $this->fail('Expected ValidationException for a submitted month');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('period', $e->getErrors());
        }
    }

    public function testCreateBlockedInSubmittedMonthWithSomeApprovedEntries(): void {
        $this->timeEntryMapper->expects($this->never())->method('insert');
        $this->expectException(ValidationException::class);
        $this->submittedMonthCreate(true, ['draft' => 0, 'submitted' => 1, 'approved' => 2, 'rejected' => 0]);
    }

    public function testCreateAllowedInSubmittedMonthWhenApprovalNotRequired(): void {
        $this->timeEntryMapper->expects($this->once())->method('insert')->willReturnArgument(0);
        $this->submittedMonthCreate(false, ['draft' => 0, 'submitted' => 3, 'approved' => 0, 'rejected' => 0]);
    }

    public function testCreateAllowedWhenMonthHasDraftEntries(): void {
        $this->timeEntryMapper->expects($this->once())->method('insert')->willReturnArgument(0);
        $this->submittedMonthCreate(true, ['draft' => 1, 'submitted' => 2, 'approved' => 0, 'rejected' => 0]);
    }

    public function testCreateAllowedAfterMonthWasRejected(): void {
        $this->timeEntryMapper->expects($this->once())->method('insert')->willReturnArgument(0);
        $this->submittedMonthCreate(true, ['draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 3]);
    }

    public function testCreateAllowedForHrCorrectionInSubmittedMonth(): void {
        $this->timeEntryMapper->expects($this->once())->method('insert')->willReturnArgument(0);
        $this->submittedMonthCreate(true, ['draft' => 0, 'submitted' => 3, 'approved' => 0, 'rejected' => 0], true);
    }
    private function submittedMonthDraftEntry(): TimeEntry {
        $this->expectActiveEmployee();
        $this->boolSettings[CompanySetting::KEY_APPROVAL_REQUIRED] = true;
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 0, 'submitted' => 3, 'approved' => 0, 'rejected' => 0]);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $entry = new TimeEntry();
        $entry->setId(99);
        $entry->setEmployeeId(1);
        $entry->setDate(new DateTime((new DateTime())->format('Y-m-01')));
        $entry->setStatus(TimeEntry::STATUS_DRAFT);
        $this->timeEntryMapper->method('find')->willReturn($entry);
        return $entry;
    }

    public function testUpdateBlockedForEmployeeInSubmittedMonth(): void {
        $this->submittedMonthDraftEntry();
        $this->timeEntryMapper->expects($this->never())->method('update');
        try {
            $this->service->update(99, (new DateTime())->format('Y-m-01'), '08:00', '11:00', 0, null, null, 'user1');
            $this->fail('Expected ValidationException for a submitted month');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('period', $e->getErrors());
        }
    }

    public function testDeleteBlockedForEmployeeInSubmittedMonth(): void {
        $this->submittedMonthDraftEntry();
        $this->timeEntryMapper->expects($this->never())->method('delete');
        try {
            $this->service->delete(99, 'user1');
            $this->fail('Expected ValidationException for a submitted month');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('period', $e->getErrors());
        }
    }

    private function serviceWithMonthClose(MonthCloseService $monthClose): TimeEntryService {
        return new TimeEntryService(
            $this->timeEntryMapper,
            $this->settingsMapper,
            $this->employeeMapper,
            $this->absenceMapper,
            $this->auditLogService,
            $this->notificationService,
            $this->projectService,
            $this->logger,
            $this->l,
            $this->dateTimeZone,
            $monthClose,
            $this->projectBudget,
            $this->expenseAllowance,
            $this->carryovers,
        );
    }

    public function testClosedMonthIsLocked(): void {
        $year = (int)(new DateTime())->format('Y');
        $monthClose = $this->createMock(MonthCloseService::class);
        $monthClose->method('isClosed')->with(1, $year, 1)->willReturn(true);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 2, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);

        $this->assertTrue($this->serviceWithMonthClose($monthClose)->isMonthLocked(1, $year, 1));
    }

    public function testOpenMonthStaysOpenWithMonthCloseService(): void {
        $monthClose = $this->createMock(MonthCloseService::class);
        $monthClose->method('isClosed')->willReturn(false);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 2, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $year = (int)(new DateTime())->format('Y');
        $this->assertFalse($this->serviceWithMonthClose($monthClose)->isMonthLocked(1, $year, 1));
    }

    public function testReopenMonthRemovesCloseAndNotifies(): void {
        $monthClose = $this->createMock(MonthCloseService::class);
        $monthClose->expects($this->once())->method('removeClose')
            ->with(1, 2026, 11, 'hr', 'Urlaub nachtragen')->willReturn(true);
        $this->timeEntryMapper->method('findByEmployeeAndMonth')->willReturn([]);
        $this->notificationService->expects($this->once())->method('notifyTimeEntriesReopened')
            ->with(1, 2026, 11, 'Urlaub nachtragen');

        $result = $this->serviceWithMonthClose($monthClose)->reopenMonth(1, 2026, 11, 'Urlaub nachtragen', 'hr', true);

        $this->assertSame(1, $result['reopened']);
    }

    public function testSubmittedMonthRuleOffInSelfCloseMode(): void {
        $monthClose = $this->createMock(MonthCloseService::class);
        $monthClose->method('isActive')->willReturn(true);
        $this->boolSettings[CompanySetting::KEY_APPROVAL_REQUIRED] = true;
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 0, 'submitted' => 3, 'approved' => 0, 'rejected' => 0]);
        $day = new DateTime('2026-11-10');
        $this->assertSame([], $this->serviceWithMonthClose($monthClose)->submittedMonthsInRange(1, $day, $day));
    }
    public function testSupervisorReopenKeepsMonthClose(): void {
        $monthClose = $this->createMock(MonthCloseService::class);
        $monthClose->expects($this->never())->method('removeClose');
        $this->timeEntryMapper->method('findByEmployeeAndMonth')->willReturn([]);

        $result = $this->serviceWithMonthClose($monthClose)->reopenMonth(1, 2026, 11, 'Bitte korrigieren', 'chef');

        $this->assertSame(0, $result['reopened']);
    }

    private function closedCurrentMonth(): MonthCloseService {
        $this->expectActiveEmployee();
        $monthClose = $this->createMock(MonthCloseService::class);
        $monthClose->method('isClosed')->willReturn(true);
        $this->timeEntryMapper->method('getMonthlyStatusSummary')
            ->willReturn(['draft' => 1, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->method('findByEmployeeAndMonth')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        return $monthClose;
    }

    public function testEmployeeCannotCreateInClosedMonth(): void {
        $service = $this->serviceWithMonthClose($this->closedCurrentMonth());
        $this->timeEntryMapper->expects($this->never())->method('insert');
        try {
            $service->create(1, (new DateTime())->format('Y-m-01'), '08:00', '12:00', 0, null, null, 'lea');
            $this->fail('Expected ValidationException for a closed month');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('period', $e->getErrors());
        }
    }

    public function testHrCorrectionInClosedMonthReopensIt(): void {
        $monthClose = $this->closedCurrentMonth();
        $now = new DateTime();
        $monthClose->expects($this->once())->method('removeClose')
            ->with(1, (int)$now->format('Y'), (int)$now->format('n'), 'hr', 'Nachtrag nach Rückfrage')->willReturn(true);
        $this->timeEntryMapper->expects($this->once())->method('insert')->willReturnArgument(0);

        $this->serviceWithMonthClose($monthClose)->create(1, $now->format('Y-m-01'), '08:00', '12:00', 0, null, null, 'hr', 'Nachtrag nach Rückfrage', true);
    }

    // --- project budget thresholds are checked after every booking change ---

    private function draftEntryOnProject(?int $projectId): TimeEntry {
        $this->expectActiveEmployee();
        $this->timeEntryMapper->method('getMonthlyStatusSummary')->willReturn(['draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $entry = new TimeEntry();
        $entry->setId(99);
        $entry->setEmployeeId(1);
        $entry->setProjectId($projectId);
        $entry->setDate(new DateTime((new DateTime())->format('Y-m-01')));
        $entry->setStatus(TimeEntry::STATUS_DRAFT);
        $this->timeEntryMapper->method('find')->willReturn($entry);
        $this->timeEntryMapper->method('update')->willReturnArgument(0);
        return $entry;
    }

    public function testCreateChecksTheBudgetOfTheBookedProject(): void {
        $this->expectActiveEmployee();
        $this->timeEntryMapper->method('getMonthlyStatusSummary')->willReturn(['draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->method('insert')->willReturnArgument(0);
        $this->projectBudget->expects($this->once())->method('projectChanged')->with(5);

        $this->service->create(1, (new DateTime())->format('Y-m-01'), '08:00', '12:00', 0, 5, null, 'user1');
    }

    public function testUpdateChecksTheOldAndTheNewProject(): void {
        $this->draftEntryOnProject(4);
        $checked = [];
        $this->projectBudget->method('projectChanged')->willReturnCallback(function (?int $id) use (&$checked): void {
            $checked[] = $id;
        });

        $this->service->update(99, (new DateTime())->format('Y-m-01'), '08:00', '12:00', 0, 5, null, 'user1');

        $this->assertEqualsCanonicalizing([4, 5], $checked);
    }

    public function testCreateRejectsBookingAfterTheProjectTerm(): void {
        $this->expectActiveEmployee();
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->projectService->method('termBlockMessage')->willReturn('Laufzeit beendet');
        $this->timeEntryMapper->expects($this->never())->method('insert');

        try {
            $this->service->create(1, (new DateTime())->format('Y-m-01'), '08:00', '12:00', 0, 5, null, 'user1');
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('projectId'));
        }
    }

    public function testUpdateOfAnEntryOnAnExpiredProjectStaysPossibleWhenProjectAndDateAreUnchanged(): void {
        $entry = $this->draftEntryOnProject(5);
        $this->projectService->expects($this->never())->method('termBlockMessage');

        $this->service->update(99, $entry->getDate()->format('Y-m-d'), '08:00', '13:00', 0, 5, 'korrigiert', 'user1');
    }

    public function testUpdateRejectsMovingAnEntryOntoAnExpiredProject(): void {
        $this->draftEntryOnProject(4);
        $this->projectService->method('termBlockMessage')->willReturn('Laufzeit beendet');
        $this->timeEntryMapper->expects($this->never())->method('update');

        try {
            $this->service->update(99, (new DateTime())->format('Y-m-01'), '08:00', '12:00', 0, 5, null, 'user1');
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('projectId'));
        }
    }

    public function testUpdateChecksTheTermAgainWhenTheDateChanges(): void {
        $this->draftEntryOnProject(5);
        $this->projectService->expects($this->once())->method('termBlockMessage')->willReturn('Laufzeit beendet');
        $this->timeEntryMapper->expects($this->never())->method('update');

        $this->expectException(ValidationException::class);
        $this->service->update(99, (new DateTime('first day of last month'))->format('Y-m-d'), '08:00', '12:00', 0, 5, null, 'user1');
    }

    public function testDeleteChecksTheBudgetOfTheProject(): void {
        $this->draftEntryOnProject(4);
        $this->projectBudget->expects($this->once())->method('projectChanged')->with(4);

        $this->service->delete(99, 'user1');
    }

    public function testCreatePassesTheOffSiteMarkingOn(): void {
        $this->expectActiveEmployee();
        $this->timeEntryMapper->method('getMonthlyStatusSummary')->willReturn(['draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);
        $this->timeEntryMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->absenceMapper->method('findByEmployeeAndDate')->willReturn([]);
        $this->timeEntryMapper->expects($this->once())->method('insert')->willReturnCallback(function (TimeEntry $entry): TimeEntry {
            $this->assertSame(1, $entry->getIsOffSite());
            return $entry;
        });
        $this->expenseAllowance->expects($this->once())->method('apply')
            ->with($this->isInstanceOf(TimeEntry::class), true)
            ->willReturnCallback(fn (TimeEntry $entry) => $entry->setIsOffSite(1));

        $this->service->create(1, (new DateTime())->format('Y-m-01'), '08:00', '12:00', 0, null, null, 'user1', null, false, false, true);
    }

    public function testUpdatePassesTheOffSiteMarkingOn(): void {
        $this->draftEntryOnProject(4);
        $this->expenseAllowance->expects($this->once())->method('apply')->with($this->isInstanceOf(TimeEntry::class), false);

        $this->service->update(99, (new DateTime())->format('Y-m-01'), '08:00', '12:00', 0, 4, null, 'user1', null, false, false);
    }

    public function testUpdateWithoutMarkingKeepsIt(): void {
        $this->draftEntryOnProject(4);
        $this->expenseAllowance->expects($this->once())->method('apply')->with($this->isInstanceOf(TimeEntry::class), null);

        $this->service->update(99, (new DateTime())->format('Y-m-01'), '08:00', '12:00', 0, 4, null, 'user1');
    }

    public function testOffSiteChangeInSubmittedMonthIsRefused(): void {
        $entry = $this->draftEntryOnProject(4);
        $entry->setStatus(TimeEntry::STATUS_SUBMITTED);
        $this->timeEntryMapper->expects($this->never())->method('update');
        $this->expenseAllowance->expects($this->never())->method('apply');

        $this->expectException(ValidationException::class);
        $this->service->update(99, (new DateTime())->format('Y-m-01'), '08:00', '12:00', 0, 4, null, 'user1', null, false, true);
    }

    public function testAuditKeepsTheStoredAllowance(): void {
        $entry = $this->draftEntryOnProject(4);
        $entry->setIsOffSite(1);
        $entry->setOffSiteAllowanceCents(2800);
        $this->expenseAllowance->method('apply')->willReturnCallback(function (TimeEntry $e): void {
            $e->setIsOffSite(0);
            $e->setOffSiteAllowanceCents(null);
        });
        $this->auditLogService->expects($this->once())->method('logUpdate')
            ->with('user1', 'time_entry', 99, $this->callback(fn (array $old) => $old['offSiteAllowanceCents'] === 2800), $this->callback(fn (array $new) => $new['offSiteAllowanceCents'] === null));

        $this->service->update(99, (new DateTime())->format('Y-m-01'), '08:00', '12:00', 0, 4, null, 'user1', null, false, false);
    }

    /** @dataProvider handedInStates */
    public function testMonthIsHandedInOnceClosedApprovedOrSubmitted(bool $closed, bool $approvalRequired, array $summary, bool $expected): void {
        $this->monthClose->method('isClosed')->willReturn($closed);
        $this->boolSettings[CompanySetting::KEY_APPROVAL_REQUIRED] = $approvalRequired;
        $this->timeEntryMapper->method('getMonthlyStatusSummary')->willReturn($summary + ['draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 0]);

        $this->assertSame($expected, $this->service->isMonthHandedIn(1, 2026, 12));
    }

    /** @return array<string, array{bool, bool, array<string, int>, bool}> */
    public static function handedInStates(): array {
        return [
            'open' => [false, true, ['draft' => 1, 'submitted' => 2], false],
            'empty' => [false, true, [], false],
            'submitted' => [false, true, ['submitted' => 3], true],
            'approved' => [false, true, ['approved' => 3], true],
            'closed by the employee' => [true, false, ['draft' => 3], true],
        ];
    }
}
