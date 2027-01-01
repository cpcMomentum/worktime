<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\EmployeeController;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\WorkScheduleService;
use OCP\IRequest;
use PHPUnit\Framework\TestCase;

/** Das Ruhend-Setzen und Reaktivieren meldet die Abwesenheiten im Ruhend-Zeitraum zurueck. */
class EmployeeControllerRestingTest extends TestCase {

    private EmployeeService $employeeService;
    private PermissionService $permissionService;

    protected function setUp(): void {
        $this->employeeService = $this->createMock(EmployeeService::class);
        $this->permissionService = $this->createMock(PermissionService::class);
        $this->permissionService->method('canManageEmployees')->willReturn(true);
    }

    private function controller(): EmployeeController {
        return new EmployeeController(
            $this->createMock(IRequest::class),
            'admin',
            $this->employeeService,
            $this->permissionService,
            $this->createMock(WorkScheduleService::class),
            $this->createMock(\OCA\WorkTime\Service\EmployeeDeletionRequestService::class),
        );
    }

    private function listed(): array {
        return [['id' => 5, 'type' => 'vacation', 'typeLabel' => 'Urlaub', 'status' => 'approved', 'startDate' => '2026-06-10', 'endDate' => '2026-06-12']];
    }

    public function testSetRestingReturnsEmployeeWithRestingAbsences(): void {
        $employee = new Employee();
        $employee->setId(3);
        $this->employeeService->method('setResting')->willReturn($employee);
        $this->employeeService->method('getAbsencesInResting')->with($employee)->willReturn($this->listed());

        $response = $this->controller()->setResting(3, true, null, '2026-06-10');

        $this->assertSame(200, $response->getStatus());
        $data = $response->getData();
        $this->assertSame(3, $data['id']);
        $this->assertSame($this->listed(), $data['restingAbsences']);
    }

    public function testReactivateReturnsEmployeeWithRestingAbsences(): void {
        $employee = new Employee();
        $employee->setId(3);
        $this->employeeService->method('reactivate')->willReturn($employee);
        $this->employeeService->method('getAbsencesInResting')->with($employee)->willReturn($this->listed());

        $data = $this->controller()->setResting(3, false, null, null, '2026-06-20')->getData();

        $this->assertSame($this->listed(), $data['restingAbsences']);
    }
}
