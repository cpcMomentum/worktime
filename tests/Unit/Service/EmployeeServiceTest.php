<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\AbsenceMapper;
use OCA\WorkTime\Db\AuditLog;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\WorkSchedule;
use OCA\WorkTime\Db\WorkScheduleMapper;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\EmployeeDeletionService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\RestingPeriodService;
use OCA\WorkTime\Service\ValidationException;
use OCA\WorkTime\Service\WorkScheduleService;
use OCA\WorkTime\Service\LocalDate;
use OCA\WorkTime\Service\UserTimeZone;
use OCP\DB\Exception as DbException;
use OCP\IDBConnection;
use OCP\IL10N;
use OCP\IUser;
use OCP\IUserManager;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

/**
 * Regression coverage for issue #202: the employee overview must reflect the
 * work schedule that is active today, never a stale cache or a future-dated
 * profile. The work schedule is the single source of truth.
 */
class EmployeeServiceTest extends TestCase {

    private EmployeeService $service;
    private EmployeeMapper $employeeMapper;
    private WorkScheduleMapper $workScheduleMapper;
    private WorkScheduleService $workScheduleService;
    private EmployeeDeletionService $deletionService;
    private AuditLogService $auditLogService;
    private IUserManager $userManager;
    private LoggerInterface $logger;
    private IDBConnection $db;
    private AbsenceMapper $absenceMapper;
    private RestingPeriodService $restingPeriodService;

    protected function setUp(): void {
        $this->employeeMapper = $this->createMock(EmployeeMapper::class);
        $this->workScheduleMapper = $this->createMock(WorkScheduleMapper::class);
        $this->workScheduleService = $this->createMock(WorkScheduleService::class);
        $this->auditLogService = $this->createMock(AuditLogService::class);
        $this->deletionService = $this->createMock(EmployeeDeletionService::class);
        $this->userManager = $this->createMock(IUserManager::class);
        $this->logger = $this->createMock(LoggerInterface::class);
        $this->db = $this->createMock(IDBConnection::class);
        $this->absenceMapper = $this->createMock(AbsenceMapper::class);
        $this->restingPeriodService = $this->createMock(RestingPeriodService::class);
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnCallback(fn (string $t, array $p = []): string => $p === [] ? $t : vsprintf($t, $p));

        $dateTimeZone = $this->createMock(UserTimeZone::class);
        $dateTimeZone->method('getTimeZone')->willReturn(new \DateTimeZone('Europe/Berlin'));

        $this->service = new EmployeeService(
            $this->employeeMapper,
            $this->workScheduleMapper,
            $this->workScheduleService,
            $this->auditLogService,
            $this->deletionService,
            $this->userManager,
            $this->logger,
            $l,
            $dateTimeZone,
            $this->db,
            $this->absenceMapper,
            $this->restingPeriodService,
        );
    }

    private function makeEmployee(int $id, string $weeklyHours, int $vacationDays): Employee {
        $employee = new Employee();
        $employee->setId($id);
        $employee->setUserId('user' . $id);
        $employee->setWeeklyHours($weeklyHours);
        $employee->setVacationDays($vacationDays);
        return $employee;
    }

    private function makeSchedule(float $dailyHours, int $vacationDays): WorkSchedule {
        $schedule = new WorkSchedule();
        $schedule->setMonHours(number_format($dailyHours, 2, '.', ''));
        $schedule->setTueHours(number_format($dailyHours, 2, '.', ''));
        $schedule->setWedHours(number_format($dailyHours, 2, '.', ''));
        $schedule->setThuHours(number_format($dailyHours, 2, '.', ''));
        $schedule->setFriHours(number_format($dailyHours, 2, '.', ''));
        $schedule->setSatHours('0.00');
        $schedule->setSunHours('0.00');
        $schedule->setVacationDays($vacationDays);
        return $schedule;
    }

    /**
     * Putting an employee to rest must clear every deputy reference pointing at
     * them (#486): a resting deputy cannot approve anything, and leaving the
     * link would make colleagues believe they still have a stand-in.
     */
    public function testSetRestingClearsDeputyReferences(): void {
        $resting = $this->makeEmployee(3, '40.00', 30);
        $colleague = $this->makeEmployee(4, '40.00', 30);
        $colleague->setDeputyId(3);

        $this->employeeMapper->method('find')->willReturn($resting);
        $this->workScheduleService->method('getDisplaySchedule')
            ->willReturn($this->makeSchedule(8.0, 30));
        $this->employeeMapper->method('findAllByDeputy')->with(3)->willReturn([$colleague]);

        $updated = [];
        $this->employeeMapper->method('update')->willReturnCallback(
            function (Employee $e) use (&$updated): Employee {
                $updated[] = $e;
                return $e;
            }
        );

        $result = $this->service->setResting(3, 'Elternzeit', 'admin');

        $this->assertNull($colleague->getDeputyId(), 'deputy reference must be cleared');
        $this->assertSame(0, $result->getIsActive());
        $this->assertSame('Elternzeit', $result->getLockedReason());
        $this->assertContains($colleague, $updated);
    }

    public function testSetRestingNormalisesBlankReasonToNull(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->workScheduleService->method('getDisplaySchedule')
            ->willReturn($this->makeSchedule(8.0, 30));
        $this->employeeMapper->method('findAllByDeputy')->willReturn([]);
        $this->employeeMapper->method('update')->willReturnArgument(0);

        $result = $this->service->setResting(3, '   ', 'admin');

        $this->assertNull($result->getLockedReason());
    }

    /**
     * A too-long reason must be rejected before any deputy reference is
     * cleared: otherwise a failed setResting() call would leave colleagues'
     * deputy links wiped while the employee itself stays active.
     */
    public function testSetRestingRejectsOverlongReasonBeforeClearingDeputies(): void {
        $resting = $this->makeEmployee(3, '40.00', 30);
        $colleague = $this->makeEmployee(4, '40.00', 30);
        $colleague->setDeputyId(3);

        $this->employeeMapper->method('find')->willReturn($resting);
        // find() enriches via withActiveSchedule(); without this stub the mocked
        // schedule returns null and the entity setter throws a TypeError before
        // the validation under test is ever reached.
        $this->workScheduleService->method('getDisplaySchedule')
            ->willReturn($this->makeSchedule(8.0, 30));
        $this->employeeMapper->method('findAllByDeputy')->with(3)->willReturn([$colleague]);
        $this->employeeMapper->expects($this->never())->method('update');

        $this->expectException(ValidationException::class);
        $this->service->setResting(3, str_repeat('x', 501), 'admin');
    }

    private function makeAbsence(int $id, string $type, string $status, string $from, string $until): Absence {
        $absence = new Absence();
        $absence->setId($id);
        $absence->setType($type);
        $absence->setStatus($status);
        $absence->setStartDate(new DateTime($from));
        $absence->setEndDate(new DateTime($until));
        return $absence;
    }

    public function testAbsencesInRestingListsPendingAndApprovedOfAnyType(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);
        $employee->setRestingFrom(new DateTime('2026-06-10'));
        $employee->setRestingUntil(new DateTime('2026-06-20'));

        $this->absenceMapper->expects($this->once())->method('findByEmployeeAndDateRange')
            ->with(
                3,
                $this->callback(fn (DateTime $d) => $d->format('Y-m-d') === '2026-06-10'),
                $this->callback(fn (DateTime $d) => $d->format('Y-m-d') === '2026-06-20'),
            )
            ->willReturn([
                $this->makeAbsence(1, Absence::TYPE_VACATION, Absence::STATUS_APPROVED, '2026-06-08', '2026-06-11'),
                $this->makeAbsence(2, Absence::TYPE_SICK, Absence::STATUS_PENDING, '2026-06-15', '2026-06-15'),
                $this->makeAbsence(3, Absence::TYPE_UNPAID, Absence::STATUS_REJECTED, '2026-06-16', '2026-06-16'),
                $this->makeAbsence(4, Absence::TYPE_VACATION, Absence::STATUS_CANCELLED, '2026-06-17', '2026-06-17'),
            ]);

        $list = $this->service->getAbsencesInResting($employee);

        $this->assertSame([
            ['id' => 1, 'type' => 'vacation', 'typeLabel' => 'Urlaub', 'status' => 'approved', 'startDate' => '2026-06-08', 'endDate' => '2026-06-11'],
            ['id' => 2, 'type' => 'sick', 'typeLabel' => 'Krankheit', 'status' => 'pending', 'startDate' => '2026-06-15', 'endDate' => '2026-06-15'],
        ], $list);
    }

    public function testAbsencesInRestingOfAnOpenSpellRunWithoutEnd(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);
        $employee->setRestingFrom(new DateTime('2026-06-10'));
        $employee->setRestingUntil(null);

        $this->absenceMapper->expects($this->once())->method('findByEmployeeAndDateRange')
            ->with(3, $this->anything(), $this->callback(fn (DateTime $d) => (int)$d->format('Y') >= (int)date('Y') + 49 && (int)$d->format('Y') <= (int)date('Y') + 51))
            ->willReturn([]);

        $this->assertSame([], $this->service->getAbsencesInResting($employee));
    }

    public function testAbsencesInRestingSwallowsLookupFailures(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);
        $employee->setRestingFrom(new DateTime('2026-06-10'));
        $this->absenceMapper->method('findByEmployeeAndDateRange')->willThrowException(new \RuntimeException('db down'));
        $this->logger->expects($this->once())->method('warning');

        $this->assertSame([], $this->service->getAbsencesInResting($employee));
    }

    public function testAbsencesInRestingIsEmptyWithoutRestingSpell(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);
        $this->absenceMapper->expects($this->never())->method('findByEmployeeAndDateRange');

        $this->assertSame([], $this->service->getAbsencesInResting($employee));
    }

    public function testAbsencesInRestingAfterSetRestingUsesTheNewSpell(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($this->makeSchedule(8.0, 30));
        $this->employeeMapper->method('findAllByDeputy')->willReturn([]);
        $this->employeeMapper->method('update')->willReturnArgument(0);

        $this->absenceMapper->expects($this->once())->method('findByEmployeeAndDateRange')
            ->with(3, $this->callback(fn (DateTime $d) => $d->format('Y-m-d') === '2026-05-01'), $this->anything())
            ->willReturn([$this->makeAbsence(7, Absence::TYPE_VACATION, Absence::STATUS_APPROVED, '2026-05-04', '2026-05-08')]);

        $resting = $this->service->setResting(3, null, 'admin', '2026-05-01');
        $list = $this->service->getAbsencesInResting($resting);

        $this->assertCount(1, $list);
        $this->assertSame(7, $list[0]['id']);
    }

    public function testAbsencesInRestingAfterReactivateCoverTheClosedSpell(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);
        $employee->setIsActive(false);
        $employee->setRestingFrom(new DateTime('2026-05-01'));
        $employee->setRestingUntil(null);
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($this->makeSchedule(8.0, 30));
        $this->employeeMapper->method('update')->willReturnArgument(0);

        $this->absenceMapper->expects($this->once())->method('findByEmployeeAndDateRange')
            ->with(
                3,
                $this->callback(fn (DateTime $d) => $d->format('Y-m-d') === '2026-05-01'),
                $this->callback(fn (DateTime $d) => $d->format('Y-m-d') === '2026-06-30'),
            )
            ->willReturn([$this->makeAbsence(8, Absence::TYPE_UNPAID, Absence::STATUS_PENDING, '2026-06-29', '2026-07-02')]);

        $reactivated = $this->service->reactivate(3, 'admin', '2026-06-30');
        $list = $this->service->getAbsencesInResting($reactivated);

        $this->assertSame([8], array_column($list, 'id'));
    }

    public function testSetRestingChecksTheDaysThatStartResting(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);
        $employee->setRestingFrom(new DateTime('2026-01-05'));
        $employee->setRestingUntil(new DateTime('2026-01-09'));
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->employeeMapper->method('findAllByDeputy')->willReturn([]);
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($this->makeSchedule(8.0, 30));
        $this->employeeMapper->method('update')->willReturnArgument(0);

        $this->restingPeriodService->expects($this->once())->method('assertChangedDaysUnlocked')
            ->with(
                3,
                $this->callback(fn (?DateTime $d) => $d?->format('Y-m-d') === '2026-01-05'),
                $this->callback(fn (?DateTime $d) => $d?->format('Y-m-d') === '2026-01-09'),
                $this->callback(fn (?DateTime $d) => $d?->format('Y-m-d') === '2026-11-03'),
                null,
            );

        $this->service->setResting(3, null, 'admin', '2026-11-03');
    }

    public function testSetRestingIntoALockedMonthChangesNothing(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($this->makeSchedule(8.0, 30));
        $this->restingPeriodService->method('assertChangedDaysUnlocked')
            ->willThrowException(ValidationException::fromSingleError('restingFrom', 'gesperrt'));

        $this->employeeMapper->expects($this->never())->method('findAllByDeputy');
        $this->employeeMapper->expects($this->never())->method('update');

        $this->expectException(ValidationException::class);
        $this->service->setResting(3, null, 'admin', '2026-11-03');
    }

    public function testReactivateChecksTheDaysThatStopResting(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);
        $employee->setIsActive(false);
        $employee->setRestingFrom(new DateTime('2026-11-03'));
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($this->makeSchedule(8.0, 30));
        $this->employeeMapper->method('update')->willReturnArgument(0);

        $this->restingPeriodService->expects($this->once())->method('assertChangedDaysUnlocked')
            ->with(
                3,
                $this->callback(fn (?DateTime $d) => $d?->format('Y-m-d') === '2026-11-03'),
                null,
                $this->callback(fn (?DateTime $d) => $d?->format('Y-m-d') === '2026-11-03'),
                $this->callback(fn (?DateTime $d) => $d?->format('Y-m-d') === '2026-11-06'),
            );

        $this->service->reactivate(3, 'admin', '2026-11-06');
    }

    public function testReactivateIntoALockedMonthChangesNothing(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);
        $employee->setIsActive(false);
        $employee->setRestingFrom(new DateTime('2026-11-03'));
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($this->makeSchedule(8.0, 30));
        $this->restingPeriodService->method('assertChangedDaysUnlocked')
            ->willThrowException(ValidationException::fromSingleError('restingFrom', 'gesperrt'));

        $this->employeeMapper->expects($this->never())->method('update');

        $this->expectException(ValidationException::class);
        $this->service->reactivate(3, 'admin', '2026-11-06');
    }

    public function testReactivateClearsLockedReason(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);
        $employee->setIsActive(false);
        $employee->setLockedReason('Elternzeit');

        $this->employeeMapper->method('find')->willReturn($employee);
        $this->workScheduleService->method('getDisplaySchedule')
            ->willReturn($this->makeSchedule(8.0, 30));
        $this->employeeMapper->method('update')->willReturnArgument(0);

        $result = $this->service->reactivate(3, 'admin');

        $this->assertSame(1, $result->getIsActive());
        $this->assertNull($result->getLockedReason());
    }

    // ---------------------------------------------------------------------
    // #497: resting_from / resting_until (Ruhend-Zeitraum)
    // ---------------------------------------------------------------------

    public function testSetRestingStoresProvidedRestingFromAndClearsUntil(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);
        $employee->setRestingUntil(new DateTime('2026-01-01')); // stale, from a prior spell

        $this->employeeMapper->method('find')->willReturn($employee);
        $this->workScheduleService->method('getDisplaySchedule')
            ->willReturn($this->makeSchedule(8.0, 30));
        $this->employeeMapper->method('findAllByDeputy')->willReturn([]);
        $this->employeeMapper->method('update')->willReturnArgument(0);

        $result = $this->service->setResting(3, null, 'admin', '2026-05-01');

        $this->assertSame('2026-05-01', $result->getRestingFrom()->format('Y-m-d'));
        $this->assertNull($result->getRestingUntil());
    }

    public function testSetRestingDefaultsRestingFromToTodayWhenNotProvided(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);

        $this->employeeMapper->method('find')->willReturn($employee);
        $this->workScheduleService->method('getDisplaySchedule')
            ->willReturn($this->makeSchedule(8.0, 30));
        $this->employeeMapper->method('findAllByDeputy')->willReturn([]);
        $this->employeeMapper->method('update')->willReturnArgument(0);

        $result = $this->service->setResting(3, null, 'admin');

        $this->assertSame(LocalDate::today(new \DateTimeZone('Europe/Berlin'))->format('Y-m-d'), $result->getRestingFrom()->format('Y-m-d'));
    }

    public function testSetRestingRejectsMalformedRestingFrom(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);

        $this->employeeMapper->method('find')->willReturn($employee);
        $this->workScheduleService->method('getDisplaySchedule')
            ->willReturn($this->makeSchedule(8.0, 30));
        $this->employeeMapper->expects($this->never())->method('update');

        $this->expectException(ValidationException::class);
        $this->service->setResting(3, null, 'admin', '01.05.2026');
    }

    public function testReactivateStoresProvidedRestingUntil(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);
        $employee->setIsActive(false);
        $employee->setRestingFrom(new DateTime('2026-05-01'));

        $this->employeeMapper->method('find')->willReturn($employee);
        $this->workScheduleService->method('getDisplaySchedule')
            ->willReturn($this->makeSchedule(8.0, 30));
        $this->employeeMapper->method('update')->willReturnArgument(0);

        $result = $this->service->reactivate(3, 'admin', '2026-08-01');

        $this->assertSame('2026-08-01', $result->getRestingUntil()->format('Y-m-d'));
    }

    public function testReactivateRejectsRestingUntilBeforeRestingFrom(): void {
        $employee = $this->makeEmployee(3, '40.00', 30);
        $employee->setIsActive(false);
        $employee->setRestingFrom(new DateTime('2026-05-01'));

        $this->employeeMapper->method('find')->willReturn($employee);
        $this->workScheduleService->method('getDisplaySchedule')
            ->willReturn($this->makeSchedule(8.0, 30));
        $this->employeeMapper->expects($this->never())->method('update');

        $this->expectException(ValidationException::class);
        $this->service->reactivate(3, 'admin', '2026-04-01');
    }

    public function testReactivateLeavesRestingUntilUntouchedWhenAlreadyClosed(): void {
        // Guards against a double reactivate() call overwriting an already-closed
        // spell's end date with a new one derived from "today".
        $employee = $this->makeEmployee(3, '40.00', 30);
        $employee->setIsActive(true);
        $employee->setRestingFrom(new DateTime('2026-05-01'));
        $employee->setRestingUntil(new DateTime('2026-06-01'));

        $this->employeeMapper->method('find')->willReturn($employee);
        $this->workScheduleService->method('getDisplaySchedule')
            ->willReturn($this->makeSchedule(8.0, 30));
        $this->employeeMapper->method('update')->willReturnArgument(0);

        $result = $this->service->reactivate(3, 'admin');

        $this->assertSame('2026-06-01', $result->getRestingUntil()->format('Y-m-d'));
    }

    public function testCreateRejectsZeroWeeklyHours(): void {
        // weeklyHours = 0 would create a zero-hour initial schedule (0/5 per day),
        // which collapses every working-day/absence-day calculation to 0. Must be
        // blocked before any persistence happens.
        $this->employeeMapper->expects($this->never())->method('insert');
        $this->workScheduleMapper->expects($this->never())->method('insert');

        $this->expectException(\OCA\WorkTime\Service\ValidationException::class);
        $this->service->create('user42', 'Erika', 'Musterfrau', null, null, 0.0, 30, null, 'BY', null, 'admin');
    }

    public function testFindSurfacesActiveScheduleValuesOverStaleCache(): void {
        // Cache holds 40h / 30 days, but the schedule active today is 31.5h / 28 days.
        $this->employeeMapper->method('find')
            ->willReturn($this->makeEmployee(6, '40.00', 30));
        $this->workScheduleService->method('getDisplaySchedule')
            ->willReturn($this->makeSchedule(6.3, 28)); // 6.3 * 5 = 31.5

        $employee = $this->service->find(6);

        $this->assertSame(31.5, (float)$employee->getWeeklyHours());
        $this->assertSame(28, $employee->getVacationDays());
    }

    public function testFindIgnoresFutureProfileForOverview(): void {
        // Active profile today = 31.5h; a future-dated 40h profile must not leak
        // into the overview. getDisplaySchedule returns the active one.
        $this->employeeMapper->method('find')
            ->willReturn($this->makeEmployee(6, '40.00', 30));
        $this->workScheduleService->method('getDisplaySchedule')
            ->with(6)
            ->willReturn($this->makeSchedule(6.3, 28));

        $employee = $this->service->find(6);

        $this->assertSame(31.5, (float)$employee->getWeeklyHours());
    }

    public function testFindAllAppliesActiveScheduleToEachEmployeeViaBatchQuery(): void {
        $this->employeeMapper->method('findAll')->willReturn([
            $this->makeEmployee(1, '40.00', 30),
            $this->makeEmployee(2, '40.00', 30),
        ]);
        // A single batch query resolves the active schedule for every employee.
        $this->workScheduleMapper->expects($this->once())
            ->method('findActiveForEmployees')
            ->with([1, 2], $this->isInstanceOf(DateTime::class))
            ->willReturn([
                1 => $this->makeSchedule(6.3, 28),   // 31.5h
                2 => $this->makeSchedule(8.0, 30),    // 40h
            ]);

        $employees = $this->service->findAll();

        $this->assertSame(31.5, (float)$employees[0]->getWeeklyHours());
        $this->assertSame(28, $employees[0]->getVacationDays());
        $this->assertSame(40.0, (float)$employees[1]->getWeeklyHours());
        $this->assertSame(30, $employees[1]->getVacationDays());
    }

    public function testApplyActiveSchedulesEnrichesExternallyFetchedEmployees(): void {
        // Employees obtained via PermissionService (team view) must also be
        // enriched with the active schedule values.
        $this->workScheduleMapper->expects($this->once())
            ->method('findActiveForEmployees')
            ->with([3], $this->isInstanceOf(DateTime::class))
            ->willReturn([3 => $this->makeSchedule(6.3, 28)]);

        $result = $this->service->applyActiveSchedules([
            $this->makeEmployee(3, '40.00', 30),
        ]);

        $this->assertSame(31.5, (float)$result[0]->getWeeklyHours());
        $this->assertSame(28, $result[0]->getVacationDays());
    }

    // ---------------------------------------------------------------------
    // #343: self-service — each user sets their own deputy
    // ---------------------------------------------------------------------

    public function testUpdateMyDeputyPersistsDeputyId(): void {
        $this->employeeMapper->method('findByUserId')->with('user2')->willReturn($this->makeEmployee(2, '40.00', 30));
        $this->employeeMapper->method('update')->willReturnArgument(0);
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($this->makeSchedule(8.0, 30));

        $result = $this->service->updateMyDeputy('user2', 7);

        $this->assertSame(7, $result->getDeputyId());
    }

    public function testUpdateMyDeputyCanBeCleared(): void {
        $this->employeeMapper->method('findByUserId')->with('user2')->willReturn($this->makeEmployee(2, '40.00', 30));
        $this->employeeMapper->method('update')->willReturnArgument(0);
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($this->makeSchedule(8.0, 30));

        $result = $this->service->updateMyDeputy('user2', null);

        $this->assertNull($result->getDeputyId());
    }

    public function testUpdateMyDeputyRejectsSelf(): void {
        $this->employeeMapper->method('findByUserId')->with('user2')->willReturn($this->makeEmployee(2, '40.00', 30));
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($this->makeSchedule(8.0, 30));

        $this->expectException(\OCA\WorkTime\Service\ValidationException::class);
        $this->service->updateMyDeputy('user2', 2);
    }

    // ---------------------------------------------------------------------
    // #696: personal default break (defaultBreakMinutes)
    // ---------------------------------------------------------------------

    public function testUpdateMyDefaultsPersistsBreakMinutes(): void {
        $this->employeeMapper->method('findByUserId')->with('user2')->willReturn($this->makeEmployee(2, '40.00', 30));
        $this->employeeMapper->method('update')->willReturnArgument(0);
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($this->makeSchedule(8.0, 30));

        $result = $this->service->updateMyDefaults('user2', null, null, null, null, 50);

        $this->assertSame(50, $result->getDefaultBreakMinutes());
    }

    public function testUpdateMyDefaultsClearsBreakWithNull(): void {
        $employee = $this->makeEmployee(2, '40.00', 30);
        $employee->setDefaultBreakMinutes(45);
        $this->employeeMapper->method('findByUserId')->with('user2')->willReturn($employee);
        $this->employeeMapper->method('update')->willReturnArgument(0);
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($this->makeSchedule(8.0, 30));

        $result = $this->service->updateMyDefaults('user2', null, null, null, null, null);

        $this->assertNull($result->getDefaultBreakMinutes());
    }

    public function testUpdateMyDefaultsLeavesBreakUntouchedWhenNotSent(): void {
        // A partial save (e.g. visibility only) must not wipe the personal break.
        $employee = $this->makeEmployee(2, '40.00', 30);
        $employee->setDefaultBreakMinutes(40);
        $this->employeeMapper->method('findByUserId')->with('user2')->willReturn($employee);
        $this->employeeMapper->method('update')->willReturnArgument(0);
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($this->makeSchedule(8.0, 30));

        // defaultBreakMinutes omitted -> falls back to the UNSET_BREAK sentinel.
        $result = $this->service->updateMyDefaults('user2', null, null, 'team', null);

        $this->assertSame(40, $result->getDefaultBreakMinutes());
        $this->assertSame('team', $result->getAbsenceVisibility());
    }

    public function testUpdateMyDefaultsRejectsBreakAboveMax(): void {
        $this->employeeMapper->method('findByUserId')->with('user2')->willReturn($this->makeEmployee(2, '40.00', 30));
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($this->makeSchedule(8.0, 30));

        $this->expectException(\OCA\WorkTime\Service\ValidationException::class);
        $this->service->updateMyDefaults('user2', null, null, null, null, 481);
    }

    public function testUpdateMyDefaultsRejectsNegativeBreak(): void {
        $this->employeeMapper->method('findByUserId')->with('user2')->willReturn($this->makeEmployee(2, '40.00', 30));
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($this->makeSchedule(8.0, 30));

        $this->expectException(\OCA\WorkTime\Service\ValidationException::class);
        $this->service->updateMyDefaults('user2', null, null, null, null, -10);
    }

    // ---------------------------------------------------------------------
    // Default working times: partial save must not wipe them
    // ---------------------------------------------------------------------

    private function employeeWithTimes(): \OCA\WorkTime\Db\Employee {
        $employee = $this->makeEmployee(2, '40.00', 30);
        $employee->setDefaultStartTime(new \DateTime('07:30'));
        $employee->setDefaultEndTime(new \DateTime('16:00'));
        $this->employeeMapper->method('findByUserId')->with('user2')->willReturn($employee);
        $this->employeeMapper->method('update')->willReturnArgument(0);
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($this->makeSchedule(8.0, 30));
        return $employee;
    }

    public function testUpdateMyDefaultsLeavesTimesUntouchedWhenNotSent(): void {
        $this->employeeWithTimes();

        $result = $this->service->updateMyDefaults('user2', null, null, 'team', null);

        $this->assertSame('07:30', $result->getDefaultStartTime()->format('H:i'));
        $this->assertSame('16:00', $result->getDefaultEndTime()->format('H:i'));
        $this->assertSame('team', $result->getAbsenceVisibility());
    }

    public function testUpdateMyDefaultsClearsTimesWithEmptyString(): void {
        $this->employeeWithTimes();

        $result = $this->service->updateMyDefaults('user2', '', '');

        $this->assertNull($result->getDefaultStartTime());
        $this->assertNull($result->getDefaultEndTime());
    }

    public function testUpdateMyDefaultsPersistsTimes(): void {
        $this->employeeWithTimes();

        $result = $this->service->updateMyDefaults('user2', '06:45', '15:15');

        $this->assertSame('06:45', $result->getDefaultStartTime()->format('H:i'));
        $this->assertSame('15:15', $result->getDefaultEndTime()->format('H:i'));
    }

    public function testUpdateMyDefaultsRejectsInvalidTimeFormat(): void {
        $this->employeeWithTimes();

        $this->expectException(\OCA\WorkTime\Service\ValidationException::class);
        $this->service->updateMyDefaults('user2', '25:99', null);
    }

    public function testUpdateMyDefaultsMixedSendKeepsUnsentEnd(): void {
        $this->employeeWithTimes();

        $result = $this->service->updateMyDefaults('user2', '08:00', null);

        $this->assertSame('08:00', $result->getDefaultStartTime()->format('H:i'));
        $this->assertSame('16:00', $result->getDefaultEndTime()->format('H:i'));
    }

    public function testUpdateMyDefaultsClearsOnlyStart(): void {
        $this->employeeWithTimes();

        $result = $this->service->updateMyDefaults('user2', '', null);

        $this->assertNull($result->getDefaultStartTime());
        $this->assertSame('16:00', $result->getDefaultEndTime()->format('H:i'));
    }

    public function testUpdateMyDefaultsRejectsInvalidEndTimeFormat(): void {
        $this->employeeWithTimes();

        $this->expectException(\OCA\WorkTime\Service\ValidationException::class);
        $this->service->updateMyDefaults('user2', null, '7pm');
    }

    public function testUpdateMyDefaultsInvalidTimeNeverUpdates(): void {
        $employee = $this->makeEmployee(2, '40.00', 30);
        $this->employeeMapper->method('findByUserId')->with('user2')->willReturn($employee);
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($this->makeSchedule(8.0, 30));
        $this->employeeMapper->expects($this->never())->method('update');

        $this->expectException(\OCA\WorkTime\Service\ValidationException::class);
        $this->service->updateMyDefaults('user2', '07:30', '25:99', 'team');
    }

    // ---------------------------------------------------------------------
    // #573: workingDaysPerWeek is owned by the profile day pattern
    // ---------------------------------------------------------------------

    /**
     * The initial work schedule must honour the requested working days per week
     * (#573): a 4-day week produces a Mon-Thu profile at weeklyHours / 4, not the
     * old hard-coded Mon-Fri at weeklyHours / 5.
     */
    public function testCreateInitialScheduleHonoursWorkingDaysPerWeek(): void {
        $this->employeeMapper->method('existsByUserId')->willReturn(false);
        $this->employeeMapper->method('insert')->willReturnCallback(
            function (Employee $e): Employee {
                $e->setId(9);
                return $e;
            }
        );

        $captured = null;
        $this->workScheduleMapper->method('insert')->willReturnCallback(
            function (WorkSchedule $s) use (&$captured): WorkSchedule {
                $captured = $s;
                return $s;
            }
        );

        // 30h across 4 days => 7.5h on Mon-Thu, nothing Fri-Sun.
        $this->service->create('user9', 'Nina', 'Vier', null, null, 30.0, 24, null, 'BY', null, 'admin', 4);

        $this->assertNotNull($captured, 'initial work schedule must be persisted');
        $this->assertSame(7.5, (float)$captured->getMonHours());
        $this->assertSame(7.5, (float)$captured->getTueHours());
        $this->assertSame(7.5, (float)$captured->getWedHours());
        $this->assertSame(7.5, (float)$captured->getThuHours());
        $this->assertSame(0.0, (float)$captured->getFriHours());
        $this->assertSame(0.0, (float)$captured->getSatHours());
        $this->assertSame(0.0, (float)$captured->getSunHours());
        $this->assertSame(4, $captured->getWorkingDaysPerWeek());
    }

    /**
     * #570: the department assignment is threaded through create() (append-last
     * parameter) and persisted on the employee, untouched by the schedule logic.
     */
    public function testCreatePersistsDepartmentId(): void {
        $this->employeeMapper->method('existsByUserId')->willReturn(false);
        $captured = null;
        $this->employeeMapper->method('insert')->willReturnCallback(
            function (Employee $e) use (&$captured): Employee {
                $captured = $e;
                $e->setId(11);
                return $e;
            }
        );

        // ... vacationDaysUsed, vacationTransferred, departmentId (last param).
        $this->service->create('user11', 'Dana', 'Abt', null, null, 40.0, 30, null, 'BY', null, 'admin', 5, null, false, 3);

        $this->assertNotNull($captured);
        $this->assertSame(3, $captured->getDepartmentId());
    }

    /**
     * A 5-day week keeps the previous Mon-Fri / weeklyHours-÷-5 behaviour
     * unchanged (regression guard for the default path).
     */
    public function testCreateInitialScheduleFiveDayWeekUnchanged(): void {
        $this->employeeMapper->method('existsByUserId')->willReturn(false);
        $this->employeeMapper->method('insert')->willReturnCallback(
            function (Employee $e): Employee {
                $e->setId(10);
                return $e;
            }
        );

        $captured = null;
        $this->workScheduleMapper->method('insert')->willReturnCallback(
            function (WorkSchedule $s) use (&$captured): WorkSchedule {
                $captured = $s;
                return $s;
            }
        );

        $this->service->create('user10', 'Erik', 'Fünf', null, null, 40.0, 30, null, 'BY', null, 'admin', 5);

        $this->assertNotNull($captured);
        $this->assertSame(8.0, (float)$captured->getMonHours());
        $this->assertSame(8.0, (float)$captured->getFriHours());
        $this->assertSame(0.0, (float)$captured->getSatHours());
        $this->assertSame(5, $captured->getWorkingDaysPerWeek());
    }

    /**
     * update() no longer accepts workingDaysPerWeek from the client (#573). The
     * value surfaced on the returned employee must come from the active profile's
     * day pattern (here 4 days), never a stale persisted entity value.
     */
    public function testUpdateDerivesWorkingDaysPerWeekFromProfile(): void {
        $employee = $this->makeEmployee(5, '30.00', 24);
        $employee->setWorkingDaysPerWeek(7); // stale value that must be ignored
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->employeeMapper->method('update')->willReturnArgument(0);

        $fourDay = new WorkSchedule();
        $fourDay->setMonHours('7.50');
        $fourDay->setTueHours('7.50');
        $fourDay->setWedHours('7.50');
        $fourDay->setThuHours('7.50');
        $fourDay->setFriHours('0.00');
        $fourDay->setSatHours('0.00');
        $fourDay->setSunHours('0.00');
        $fourDay->setVacationDays(24);
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($fourDay);

        $result = $this->service->update(5, 'Nina', 'Vier', null, null, null, 'BY', null, null, 'admin', null);

        $this->assertSame(4, $result->getWorkingDaysPerWeek());
    }

    private function updateWithExit(?string $oldExit, ?string $newExit, ?bool $legacy = true): Employee {
        $employee = $this->makeEmployee(5, '30.00', 30);
        if ($oldExit !== null) {
            $employee->setExitDate(new DateTime($oldExit));
        }
        $employee->setVacationExitLegacy($legacy);
        $this->employeeMapper->method('find')->willReturn($employee);
        $this->employeeMapper->method('update')->willReturnArgument(0);
        $schedule = new WorkSchedule();
        foreach (['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as $day) {
            $schedule->{'set' . $day . 'Hours'}('8.00');
        }
        $schedule->setSatHours('0.00');
        $schedule->setSunHours('0.00');
        $schedule->setVacationDays(30);
        $this->workScheduleService->method('getDisplaySchedule')->willReturn($schedule);

        return $this->service->update(5, 'Nina', 'Vier', null, null, null, 'BY', null, $newExit, 'admin', null);
    }

    public function testChangingTheExitDateClearsTheVacationExitProtection(): void {
        $result = $this->updateWithExit('2026-03-31', '2026-04-30');

        $this->assertFalse($result->getVacationExitLegacy());
    }

    public function testRemovingTheExitDateClearsTheVacationExitProtection(): void {
        $this->assertFalse($this->updateWithExit('2026-03-31', null)->getVacationExitLegacy());
    }

    public function testSavingTheSameExitDateKeepsTheVacationExitProtection(): void {
        $this->assertTrue($this->updateWithExit('2026-03-31', '2026-03-31')->getVacationExitLegacy());
    }

    // ---------------------------------------------------------------------
    // Available users: no guests, no disabled accounts
    // ---------------------------------------------------------------------

    private function makeUser(string $uid, bool $enabled = true, string $backend = 'Database'): IUser {
        $user = $this->createMock(IUser::class);
        $user->method('getUID')->willReturn($uid);
        $user->method('getDisplayName')->willReturn(ucfirst($uid));
        $user->method('getEMailAddress')->willReturn(null);
        $user->method('isEnabled')->willReturn($enabled);
        $user->method('getBackendClassName')->willReturn($backend);
        return $user;
    }

    public function testGetAvailableUsersSkipsGuestsDisabledAndExistingEmployees(): void {
        $this->employeeMapper->method('getAllUserIds')->willReturn(['employee']);
        $users = [
            $this->makeUser('regular'),
            $this->makeUser('ldapuser', true, 'LDAP'),
            $this->makeUser('guest', true, 'Guests'),
            $this->makeUser('disabled', false),
            $this->makeUser('employee'),
        ];
        $this->userManager->method('callForAllUsers')->willReturnCallback(function (\Closure $callback) use ($users) {
            foreach ($users as $user) {
                $callback($user);
            }
        });

        $result = $this->service->getAvailableUsers();

        $this->assertSame(['ldapuser', 'regular'], array_column($result, 'user'));
    }

    // ---------------------------------------------------------------------
    // #579: first profile from a Mon-Sun pattern, created atomically
    // ---------------------------------------------------------------------

    /** Arrange inserts that assign ids, capture the persisted schedule. */
    private function expectInsertsForDayHours(?WorkSchedule &$captured): void {
        $this->employeeMapper->method('existsByUserId')->willReturn(false);
        $this->employeeMapper->method('insert')->willReturnCallback(
            function (Employee $e): Employee {
                $e->setId(21);
                return $e;
            }
        );
        $this->workScheduleMapper->method('insert')->willReturnCallback(
            function (WorkSchedule $s) use (&$captured): WorkSchedule {
                $s->setId(31);
                $captured = $s;
                return $s;
            }
        );
        $this->workScheduleService->method('getEffectiveMaxDailyHours')->willReturn(10.0);
    }

    private function createWithDayHours(array $dayHours, int $vacationDays = 30, float $weeklyHours = 40.0, int $workingDays = 5): Employee {
        return $this->service->create(
            'user21', 'Mia', 'Drei', null, null, $weeklyHours, $vacationDays, null, 'BY', '2026-07-01', 'admin',
            $workingDays, null, false, null, $dayHours,
        );
    }

    /**
     * Mo/Mi/Fr with uneven hours: the profile keeps the pattern, weekly hours
     * and working days are derived from the ROUNDED stored values, and the
     * client's weeklyHours/workingDaysPerWeek are ignored.
     */
    public function testCreateWithDayHoursPersistsPatternAndDerivesTotals(): void {
        $captured = null;
        $this->expectInsertsForDayHours($captured);

        $employee = $this->createWithDayHours(
            ['mon' => 7.333, 'tue' => 0, 'wed' => '7.333', 'thu' => 0.004, 'fri' => 7.333, 'sat' => 0, 'sun' => 0],
        );

        $this->assertNotNull($captured);
        $this->assertSame('7.33', $captured->getMonHours());
        $this->assertSame('0.00', $captured->getTueHours());
        $this->assertSame('7.33', $captured->getWedHours());
        $this->assertSame('0.00', $captured->getThuHours(), '0.004 rounds to 0 and is no working day');
        $this->assertSame('7.33', $captured->getFriHours());
        $this->assertSame(21, $captured->getEmployeeId());
        $this->assertSame('2026-07-01', $captured->getValidFrom()->format('Y-m-d'));
        $this->assertSame(30, $captured->getVacationDays());

        $this->assertSame(21.99, (float)$employee->getWeeklyHours());
        $this->assertSame(3, $employee->getWorkingDaysPerWeek());
    }

    public function testCreateWithDayHoursCommitsAndAuditsEmployeeAndSchedule(): void {
        $captured = null;
        $this->expectInsertsForDayHours($captured);

        $this->db->expects($this->once())->method('beginTransaction');
        $this->db->expects($this->once())->method('commit');
        $this->db->expects($this->never())->method('rollBack');

        $logged = [];
        $this->auditLogService->method('logCreate')->willReturnCallback(
            function (string $user, string $type, int $id) use (&$logged): AuditLog {
                $logged[] = [$type, $id];
                return new AuditLog();
            }
        );

        $this->createWithDayHours(['mon' => 8, 'tue' => 8, 'wed' => 8, 'thu' => 8, 'fri' => 8, 'sat' => 0, 'sun' => 0]);

        $this->assertSame([['employee', 21], ['work_schedule', 31]], $logged);
    }

    /**
     * If the profile cannot be stored, the employee must not survive on the
     * synthetic 40h/30 default: roll back and let the error reach the caller.
     */
    public function testCreateWithDayHoursRollsBackWhenScheduleInsertFails(): void {
        $this->employeeMapper->method('existsByUserId')->willReturn(false);
        $this->employeeMapper->method('insert')->willReturnCallback(
            function (Employee $e): Employee {
                $e->setId(21);
                return $e;
            }
        );
        $this->workScheduleMapper->method('insert')->willThrowException(new \RuntimeException('db down'));
        $this->workScheduleService->method('getEffectiveMaxDailyHours')->willReturn(10.0);

        $this->db->expects($this->once())->method('beginTransaction');
        $this->db->expects($this->once())->method('rollBack');
        $this->db->expects($this->never())->method('commit');
        $this->auditLogService->expects($this->never())->method('logCreate');

        $this->expectException(\RuntimeException::class);
        $this->createWithDayHours(['mon' => 8, 'tue' => 8, 'wed' => 8, 'thu' => 8, 'fri' => 8, 'sat' => 0, 'sun' => 0]);
    }

    /**
     * A parallel create for the same user hits the unique index on user_id:
     * report it as a field error, not as a 500.
     */
    public function testCreateWithDayHoursTranslatesUniqueViolationToFieldError(): void {
        $this->employeeMapper->method('existsByUserId')->willReturn(false);
        $this->employeeMapper->method('insert')->willThrowException(
            new class ('duplicate') extends DbException {
                public function getReason(): ?int {
                    return DbException::REASON_UNIQUE_CONSTRAINT_VIOLATION;
                }
            }
        );
        $this->workScheduleService->method('getEffectiveMaxDailyHours')->willReturn(10.0);
        $this->db->expects($this->once())->method('rollBack');

        try {
            $this->createWithDayHours(['mon' => 8, 'tue' => 8, 'wed' => 8, 'thu' => 8, 'fri' => 8, 'sat' => 0, 'sun' => 0]);
            $this->fail('ValidationException expected');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('userId'));
        }
    }

    /** An invalid pattern is rejected before anything is written. */
    public function testCreateWithInvalidDayHoursWritesNothing(): void {
        $this->employeeMapper->method('existsByUserId')->willReturn(false);
        $this->workScheduleService->method('getEffectiveMaxDailyHours')->willReturn(10.0);
        $this->employeeMapper->expects($this->never())->method('insert');
        $this->db->expects($this->never())->method('beginTransaction');

        try {
            $this->createWithDayHours(['mon' => 12, 'tue' => 8, 'wed' => 8, 'thu' => 8, 'fri' => 8, 'sat' => 0, 'sun' => 0]);
            $this->fail('ValidationException expected');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('dayHours'));
        }
    }

    public function testCreateWithDayHoursRejectsVacationDaysAbove365(): void {
        $this->employeeMapper->method('existsByUserId')->willReturn(false);
        $this->workScheduleService->method('getEffectiveMaxDailyHours')->willReturn(10.0);
        $this->employeeMapper->expects($this->never())->method('insert');

        try {
            $this->createWithDayHours(['mon' => 8, 'tue' => 8, 'wed' => 8, 'thu' => 8, 'fri' => 8, 'sat' => 0, 'sun' => 0], 366);
            $this->fail('ValidationException expected');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('vacationDays'));
        }
    }

    /** Without dayHours the legacy path runs outside a transaction, as before. */
    public function testCreateWithoutDayHoursKeepsLegacyPathWithoutTransaction(): void {
        $captured = null;
        $this->expectInsertsForDayHours($captured);
        $this->db->expects($this->never())->method('beginTransaction');

        $this->service->create('user22', 'Ole', 'Alt', null, null, 40.0, 30, null, 'BY', null, 'admin', 5);

        $this->assertNotNull($captured);
        $this->assertSame('8.00', $captured->getMonHours());
    }
}
