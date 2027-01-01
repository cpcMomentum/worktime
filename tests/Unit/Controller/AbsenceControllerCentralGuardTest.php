<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use DateTime;
use OCA\WorkTime\Controller\AbsenceController;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\WorkScheduleService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCP\IL10N;
use OCP\IRequest;
use PHPUnit\Framework\TestCase;

/**
 * Zentral eingetragene Betriebsferien dürfen nur HR/Admin ändern, löschen oder stornieren.
 */
class AbsenceControllerCentralGuardTest extends TestCase {

    private const MESSAGE = 'Zentral eingetragene Betriebsferien kann nur HR oder Admin ändern.';

    private AbsenceService $absenceService;
    private EmployeeService $employeeService;
    private PermissionService $permissionService;

    protected function setUp(): void {
        $this->absenceService = $this->createMock(AbsenceService::class);
        $this->employeeService = $this->createMock(EmployeeService::class);
        $this->permissionService = $this->createMock(PermissionService::class);

        $central = new Absence();
        $central->setId(5);
        $central->setEmployeeId(3);
        $central->setIsCentral(1);
        $this->absenceService->method('find')->with(5)->willReturn($central);
        $this->permissionService->method('canEditTimeEntry')->willReturn(true);
    }

    private function makeController(): AbsenceController {
        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(static fn (string $text): string => $text);
        return new AbsenceController(
            $this->createMock(IRequest::class),
            'employee',
            $this->absenceService,
            $this->employeeService,
            $this->permissionService,
            $this->createMock(WorkScheduleService::class),
            $this->createMock(YearlyCarryoverService::class),
            $this->createMock(UserTimeZone::class),
            $l10n,
        );
    }

    /** @return array<string, array{string}> */
    public static function actions(): array {
        return ['update' => ['update'], 'destroy' => ['destroy'], 'cancel' => ['cancel']];
    }

    private function call(AbsenceController $controller, string $action) {
        return match ($action) {
            'update' => $controller->update(5, 'vacation', '2026-12-24', '2026-12-31'),
            'destroy' => $controller->destroy(5),
            'cancel' => $controller->cancel(5),
        };
    }

    /** @dataProvider actions */
    public function testEmployeeGetsForbiddenWithTranslatedMessage(string $action): void {
        $this->permissionService->method('canManageEmployees')->willReturn(false);
        $this->absenceService->expects($this->never())->method('update');
        $this->absenceService->expects($this->never())->method('delete');
        $this->absenceService->expects($this->never())->method('cancel');

        $response = $this->call($this->makeController(), $action);

        $this->assertSame(403, $response->getStatus());
        $this->assertSame(['error' => self::MESSAGE], $response->getData());
    }

    /** @dataProvider actions */
    public function testHrPassesTheGuard(string $action): void {
        $this->permissionService->method('canManageEmployees')->willReturn(true);
        $employee = new Employee();
        $employee->setFederalState('NW');
        $this->employeeService->method('find')->willReturn($employee);
        $result = new Absence();
        $result->setId(5);
        $this->absenceService->method('update')->willReturn($result);
        $this->absenceService->method('cancel')->willReturn($result);

        $response = $this->call($this->makeController(), $action);

        $this->assertNotSame(403, $response->getStatus());
    }

    /** @dataProvider roles */
    public function testApproveTellsTheServiceWhoMayOverrideLocks(bool $isHr): void {
        $this->permissionService->method('canManageEmployees')->willReturn($isHr);
        $this->permissionService->method('canApprove')->willReturn(true);
        $absence = new Absence();
        $absence->setEmployeeId(1);
        $service = $this->createMock(AbsenceService::class);
        $service->method('find')->willReturn($absence);
        $service->expects($this->once())->method('approve')->with(5, null, 'employee', $isHr)->willReturn($absence);
        $this->absenceService = $service;

        $this->assertSame(200, $this->makeController()->approve(5)->getStatus());
    }

    /** @dataProvider roles */
    public function testCancelTellsTheServiceWhoMayOverrideLocks(bool $isHr): void {
        $this->permissionService->method('canManageEmployees')->willReturn($isHr);
        $absence = new Absence();
        $absence->setEmployeeId(1);
        $service = $this->createMock(AbsenceService::class);
        $service->method('find')->willReturn($absence);
        $service->expects($this->once())->method('cancel')->with(5, $this->anything(), $isHr)->willReturn($absence);
        $this->absenceService = $service;

        $this->assertSame(200, $this->makeController()->cancel(5)->getStatus());
    }

    /** @return array<string, array{bool}> */
    public static function roles(): array {
        return ['employee' => [false], 'hr' => [true]];
    }
}
