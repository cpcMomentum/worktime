<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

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

/** Bezahlte Freistellung tragen nur HR und Admin ein, ändern und löschen. */
class AbsenceControllerPaidReleaseTest extends TestCase {

    private AbsenceService $absenceService;
    private EmployeeService $employeeService;
    private PermissionService $permissionService;

    protected function setUp(): void {
        $this->absenceService = $this->createMock(AbsenceService::class);
        $this->employeeService = $this->createMock(EmployeeService::class);
        $this->permissionService = $this->createMock(PermissionService::class);
        $this->permissionService->method('canEditTimeEntry')->willReturn(true);
        $employee = new Employee();
        $employee->setFederalState('NW');
        $this->employeeService->method('find')->willReturn($employee);
    }

    private function makeController(): AbsenceController {
        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(static fn (string $text): string => $text);
        return new AbsenceController(
            $this->createMock(IRequest::class),
            'user',
            $this->absenceService,
            $this->employeeService,
            $this->permissionService,
            $this->createMock(WorkScheduleService::class),
            $this->createMock(YearlyCarryoverService::class),
            $this->createMock(UserTimeZone::class),
            $l10n,
        );
    }

    private function hr(bool $isHr): void {
        $this->permissionService->method('canManageEmployees')->willReturn($isHr);
    }

    public function testEmployeeCannotCreateAPaidReleaseThroughTheNormalEndpoint(): void {
        $this->hr(false);
        $this->absenceService->expects($this->never())->method('create');

        $response = $this->makeController()->create(3, Absence::TYPE_PAID_RELEASE, '2026-12-22', '2026-12-22');

        $this->assertSame(403, $response->getStatus());
    }

    public function testHrCanCreateAPaidReleaseThroughTheNormalEndpoint(): void {
        $this->hr(true);
        $this->absenceService->expects($this->once())->method('create')->willReturn(new Absence());

        $response = $this->makeController()->create(3, Absence::TYPE_PAID_RELEASE, '2026-12-22', '2026-12-22', null, 1.0, null, 135);

        $this->assertSame(201, $response->getStatus());
    }

    public function testEmployeeCannotTurnTheirOwnAbsenceIntoAPaidRelease(): void {
        $this->hr(false);
        $own = new Absence();
        $own->setId(5);
        $own->setEmployeeId(3);
        $own->setType(Absence::TYPE_VACATION);
        $this->absenceService->method('find')->willReturn($own);
        $this->absenceService->expects($this->never())->method('update');

        $response = $this->makeController()->update(5, Absence::TYPE_PAID_RELEASE, '2026-12-22', '2026-12-22');

        $this->assertSame(403, $response->getStatus());
    }

    public function testEmployeeCannotChangeOrRemoveAStoredPaidRelease(): void {
        $this->hr(false);
        $release = new Absence();
        $release->setId(5);
        $release->setEmployeeId(3);
        $release->setType(Absence::TYPE_PAID_RELEASE);
        $release->setIsCentral(1);
        $this->absenceService->method('find')->willReturn($release);
        $this->absenceService->expects($this->never())->method('update');
        $this->absenceService->expects($this->never())->method('delete');
        $this->absenceService->expects($this->never())->method('cancel');
        $controller = $this->makeController();

        $this->assertSame(403, $controller->update(5, Absence::TYPE_PAID_RELEASE, '2026-12-22', '2026-12-22')->getStatus());
        $this->assertSame(403, $controller->destroy(5)->getStatus());
        $this->assertSame(403, $controller->cancel(5)->getStatus());
    }

    public function testEmployeeCannotChangeOrRemoveAStoredPaidReleaseThatIsNotFlaggedCentral(): void {
        $this->hr(false);
        $release = new Absence();
        $release->setId(5);
        $release->setEmployeeId(3);
        $release->setType(Absence::TYPE_PAID_RELEASE);
        $release->setIsCentral(0);
        $this->absenceService->method('find')->willReturn($release);
        $this->absenceService->expects($this->never())->method('update');
        $this->absenceService->expects($this->never())->method('delete');
        $this->absenceService->expects($this->never())->method('cancel');
        $controller = $this->makeController();

        $this->assertSame(403, $controller->update(5, Absence::TYPE_VACATION, '2026-12-22', '2026-12-22')->getStatus());
        $this->assertSame(403, $controller->destroy(5)->getStatus());
        $this->assertSame(403, $controller->cancel(5)->getStatus());
    }

    public function testBulkEndpointsAreClosedForEmployees(): void {
        $this->hr(false);
        $this->absenceService->expects($this->never())->method('createPaidRelease');
        $this->absenceService->expects($this->never())->method('findPaidReleases');
        $this->absenceService->expects($this->never())->method('deletePaidReleaseGroup');
        $controller = $this->makeController();

        $this->assertSame(403, $controller->paidRelease('2026-12-22', '2026-12-22')->getStatus());
        $this->assertSame(403, $controller->paidReleases()->getStatus());
        $this->assertSame(403, $controller->deletePaidRelease('abc')->getStatus());
    }

    public function testBulkEndpointPassesDurationAndSelectionToTheService(): void {
        $this->hr(true);
        $this->absenceService->expects($this->once())->method('createPaidRelease')
            ->with('2026-12-22', '2026-12-22', 135, [1, 2], 'Fest', 'user')
            ->willReturn(['group' => 'g', 'booked' => [], 'skipped' => []]);

        $response = $this->makeController()->paidRelease('2026-12-22', '2026-12-22', 135, [1, 2], 'Fest');

        $this->assertSame(201, $response->getStatus());
    }

    public function testPaidReleaseListAndGroupRemovalWorkForHr(): void {
        $this->hr(true);
        $this->absenceService->method('findPaidReleases')->willReturn([]);
        $this->absenceService->expects($this->once())->method('deletePaidReleaseGroup')->with('abc', 'user')->willReturn(['removed' => 2, 'skipped' => []]);
        $controller = $this->makeController();

        $this->assertSame(200, $controller->paidReleases()->getStatus());
        $this->assertSame(['removed' => 2, 'skipped' => []], $controller->deletePaidRelease('abc')->getData());
    }
}
