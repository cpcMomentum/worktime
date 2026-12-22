<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\WorkScheduleController;
use OCA\WorkTime\Db\WorkSchedule;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\VacationRecountService;
use OCA\WorkTime\Service\WorkScheduleService;
use OCP\IRequest;
use PHPUnit\Framework\TestCase;

/**
 * #526: Lesen des Arbeitszeitprofils war an canManageEmployees() gebunden — der
 * gleichen Huerde wie Anlegen, Aendern und Loeschen. Ein Mitarbeiter kam damit
 * nicht an sein eigenes Profil. Diese Tests nageln die Rollentrennung fest:
 * lesen darf, wer den Mitarbeiter sehen darf; schreiben nur die Verwaltung.
 */
class WorkScheduleControllerTest extends TestCase {

    private WorkScheduleService $workScheduleService;
    private PermissionService $permissionService;
    private VacationRecountService $vacationRecount;

    protected function setUp(): void {
        $this->workScheduleService = $this->createMock(WorkScheduleService::class);
        $this->permissionService = $this->createMock(PermissionService::class);
        $this->vacationRecount = $this->createMock(VacationRecountService::class);
    }

    private function makeController(string $userId = 'employee'): WorkScheduleController {
        return new WorkScheduleController(
            $this->createMock(IRequest::class),
            $userId,
            $this->workScheduleService,
            $this->permissionService,
            $this->vacationRecount,
        );
    }

    /**
     * Der gemeldete Fall: eigene Mitarbeiter-ID, kein Verwaltungsrecht.
     */
    public function testEmployeeMayReadOwnSchedule(): void {
        $this->permissionService->method('canViewEmployee')->with('employee', 3)->willReturn(true);
        $this->permissionService->method('canManageEmployees')->willReturn(false);
        $this->workScheduleService->method('findByEmployee')->with(3)->willReturn([]);

        $this->assertSame(200, $this->makeController()->index(3)->getStatus());
    }

    /**
     * Gegenprobe: fremder Mitarbeiter bleibt gesperrt. Die Lockerung darf nicht
     * zum Freibrief auf alle Profile werden.
     */
    public function testEmployeeMayNotReadForeignSchedule(): void {
        $this->permissionService->method('canViewEmployee')->with('employee', 99)->willReturn(false);
        $this->permissionService->method('canManageEmployees')->willReturn(false);
        $this->workScheduleService->expects($this->never())->method('findByEmployee');

        $this->assertSame(403, $this->makeController()->index(99)->getStatus());
    }

    /**
     * Vorgesetzte und Verwaltung kommen ueber dieselbe Pruefung herein.
     */
    public function testSupervisorMayReadSubordinateSchedule(): void {
        $this->permissionService->method('canViewEmployee')->with('supervisor', 3)->willReturn(true);
        $this->permissionService->method('canManageEmployees')->willReturn(false);
        $this->workScheduleService->method('findByEmployee')->with(3)->willReturn([]);

        $this->assertSame(200, $this->makeController('supervisor')->index(3)->getStatus());
    }

    /**
     * Schreiben bleibt der Verwaltung vorbehalten — auch fuer das eigene Profil.
     */
    public function testEmployeeMayNotCreateOwnSchedule(): void {
        $this->permissionService->method('canViewEmployee')->willReturn(true);
        $this->permissionService->method('canManageEmployees')->willReturn(false);
        $this->workScheduleService->expects($this->never())->method('create');

        $this->assertSame(403, $this->makeController()->create(3, '2026-01-01')->getStatus());
    }

    public function testEmployeeMayNotUpdateOwnSchedule(): void {
        $this->permissionService->method('canViewEmployee')->willReturn(true);
        $this->permissionService->method('canManageEmployees')->willReturn(false);
        $this->workScheduleService->expects($this->never())->method('update');

        $this->assertSame(403, $this->makeController()->update(3, 5)->getStatus());
    }

    public function testEmployeeMayNotDeleteOwnSchedule(): void {
        $this->permissionService->method('canViewEmployee')->willReturn(true);
        $this->permissionService->method('canManageEmployees')->willReturn(false);
        $this->workScheduleService->expects($this->never())->method('delete');

        $this->assertSame(403, $this->makeController()->destroy(3, 5)->getStatus());
    }

    /**
     * #717: eine Profiländerung muss die Neuzählung der Urlaube für
     * genau den betroffenen Mitarbeiter anstoßen.
     */
    public function testCreateScheduleRecountsVacation(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(true);
        $schedule = $this->createMock(WorkSchedule::class);
        $schedule->method('jsonSerialize')->willReturn(['id' => 5]);
        $this->workScheduleService->method('create')->willReturn($schedule);
        $this->vacationRecount->expects($this->once())
            ->method('aroundScheduleChange')->with(3, 'admin')
            ->willReturnCallback(static fn (int $id, string $user, callable $change): array => [$change(), []]);

        $this->assertSame(201, $this->makeController('admin')->create(3, '2026-01-01')->getStatus());
    }

    public function testUpdateScheduleRecountsVacation(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(true);
        $schedule = $this->createMock(WorkSchedule::class);
        $schedule->method('jsonSerialize')->willReturn(['id' => 5]);
        $this->workScheduleService->method('update')->willReturn($schedule);
        $this->vacationRecount->expects($this->once())
            ->method('aroundScheduleChange')->with(3, 'admin')
            ->willReturnCallback(static fn (int $id, string $user, callable $change): array => [$change(), []]);

        $this->assertSame(200, $this->makeController('admin')->update(3, 5)->getStatus());
    }

    public function testDeleteScheduleRecountsVacation(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(true);
        $this->vacationRecount->expects($this->once())
            ->method('aroundScheduleChange')->with(3, 'admin')
            ->willReturnCallback(static fn (int $id, string $user, callable $change): array => [$change(), []]);

        $this->assertSame(200, $this->makeController('admin')->destroy(3, 5)->getStatus());
    }

    /**
     * #724: quota warnings from the recompute reach the API response so the
     * frontend can surface them (create path stands in for update/delete).
     */
    public function testCreateSchedulePropagatesQuotaWarnings(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(true);
        $schedule = $this->createMock(WorkSchedule::class);
        $schedule->method('jsonSerialize')->willReturn(['id' => 5]);
        $this->workScheduleService->method('create')->willReturn($schedule);
        $this->vacationRecount->method('aroundScheduleChange')->with(3, 'admin')
            ->willReturnCallback(static fn (int $id, string $user, callable $change): array => [$change(), [['year' => 2099, 'over' => 5.0]]]);

        $response = $this->makeController('admin')->create(3, '2026-01-01');
        $data = $response->getData();

        $this->assertSame(5, $data['id']);
        $this->assertSame([['year' => 2099, 'over' => 5.0]], $data['quotaWarnings']);
    }

    public function testUpdateWithoutVacationDaysPassesNoDefaultOn(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(true);
        $this->vacationRecount->method('aroundScheduleChange')
            ->willReturnCallback(static fn (int $id, string $user, callable $change): array => [$change(), []]);
        $this->workScheduleService->expects($this->once())->method('update')
            ->with(5, 3, ['mon' => 4], null, 'hr')
            ->willReturn(new WorkSchedule());

        $this->assertSame(200, $this->makeController('hr')->update(3, 5, ['mon' => 4])->getStatus());
    }

    /** Nextcloud casts parameters declared as int, "abc" would arrive in the service as 0. */
    public function testVacationDaysAreNotCastBeforeTheyAreValidated(): void {
        $parameter = new \ReflectionParameter([WorkScheduleController::class, 'update'], 'vacationDays');

        $this->assertSame('mixed', (string)$parameter->getType());
    }
}
