<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\AbsenceController;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\NotFoundException;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\WorkScheduleService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCP\IL10N;
use OCP\IRequest;
use PHPUnit\Framework\TestCase;

class AbsenceControllerCompanyVacationMembersTest extends TestCase {

    private AbsenceService $absenceService;
    private PermissionService $permissionService;

    protected function setUp(): void {
        $this->absenceService = $this->createMock(AbsenceService::class);
        $this->permissionService = $this->createMock(PermissionService::class);
    }

    private function makeController(): AbsenceController {
        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(static fn (string $text): string => $text);
        return new AbsenceController(
            $this->createMock(IRequest::class),
            'someone',
            $this->absenceService,
            $this->createMock(EmployeeService::class),
            $this->permissionService,
            $this->createMock(WorkScheduleService::class),
            $this->createMock(YearlyCarryoverService::class),
            $this->createMock(UserTimeZone::class),
            $l10n,
        );
    }

    public function testNonHrCannotAddEmployees(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(false);
        $this->absenceService->expects($this->never())->method('addEmployeesToCompanyVacation');

        $response = $this->makeController()->addCompanyVacationEmployees('g1', [2], '2026-08-03', '2026-08-07');

        $this->assertSame(403, $response->getStatus());
    }

    public function testNonHrCannotRemoveEmployee(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(false);
        $this->absenceService->expects($this->never())->method('removeEmployeeFromCompanyVacation');

        $response = $this->makeController()->removeCompanyVacationEmployee('g1', 2);

        $this->assertSame(403, $response->getStatus());
    }

    public function testHrAddsEmployees(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(true);
        $payload = ['group' => 'g1', 'booked' => [], 'skipped' => []];
        $this->absenceService->expects($this->once())->method('addEmployeesToCompanyVacation')
            ->with('g1', [2, 3], '2026-08-03', '2026-08-07', 'someone', AbsenceService::OVERAGE_CLOSURE)
            ->willReturn($payload);

        $response = $this->makeController()->addCompanyVacationEmployees('g1', [2, 3], '2026-08-03', '2026-08-07', AbsenceService::OVERAGE_CLOSURE);

        $this->assertSame(201, $response->getStatus());
        $this->assertSame($payload, $response->getData());
    }

    public function testAddPassesDefaultOverageSkip(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(true);
        $this->absenceService->expects($this->once())->method('addEmployeesToCompanyVacation')
            ->with('g1', [2], '2026-08-03', '2026-08-07', 'someone', AbsenceService::OVERAGE_SKIP)
            ->willReturn(['group' => 'g1', 'booked' => [], 'skipped' => []]);

        $this->makeController()->addCompanyVacationEmployees('g1', [2], '2026-08-03', '2026-08-07');
    }

    public function testAddFiltersNonNumericIdsAndCastsToInt(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(true);
        $this->absenceService->expects($this->once())->method('addEmployeesToCompanyVacation')
            ->with('g1', [2, 3], '2026-08-03', '2026-08-07', 'someone', AbsenceService::OVERAGE_SKIP)
            ->willReturn(['group' => 'g1', 'booked' => [], 'skipped' => []]);

        $this->makeController()->addCompanyVacationEmployees('g1', ['2', 'abc', 3, null], '2026-08-03', '2026-08-07');
    }

    public function testAddWithoutNumericIdsGives400(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(true);
        $this->absenceService->expects($this->never())->method('addEmployeesToCompanyVacation');

        $response = $this->makeController()->addCompanyVacationEmployees('g1', ['abc'], '2026-08-03', '2026-08-07');

        $this->assertSame(400, $response->getStatus());
    }

    public function testHrRemovesEmployee(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(true);
        $this->absenceService->expects($this->once())->method('removeEmployeeFromCompanyVacation')
            ->with('g1', 2, 'someone')->willReturn(1);

        $response = $this->makeController()->removeCompanyVacationEmployee('g1', 2);

        $this->assertSame(200, $response->getStatus());
        $this->assertSame(['removed' => 1], $response->getData());
    }

    public function testUnknownBlockGives404(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(true);
        $this->absenceService->method('removeEmployeeFromCompanyVacation')
            ->willThrowException(new NotFoundException('x'));

        $response = $this->makeController()->removeCompanyVacationEmployee('g1', 2);

        $this->assertSame(404, $response->getStatus());
    }
}
