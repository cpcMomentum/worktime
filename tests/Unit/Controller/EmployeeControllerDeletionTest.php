<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\EmployeeController;
use OCA\WorkTime\Db\DeletionRequest;
use OCA\WorkTime\Service\EmployeeDeletionRequestService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\WorkScheduleService;
use OCP\IRequest;
use PHPUnit\Framework\TestCase;

class EmployeeControllerDeletionTest extends TestCase {

    private EmployeeDeletionRequestService $requests;

    private function controller(bool $mayManage): EmployeeController {
        $this->requests = $this->createMock(EmployeeDeletionRequestService::class);
        $permissions = $this->createMock(PermissionService::class);
        $permissions->method('canManageEmployees')->with('someone')->willReturn($mayManage);
        return new EmployeeController(
            $this->createMock(IRequest::class), 'someone', $this->createMock(EmployeeService::class),
            $permissions, $this->createMock(WorkScheduleService::class), $this->requests,
        );
    }

    public function testEverythingNeedsTheRightToManageEmployees(): void {
        $controller = $this->controller(false);
        $this->requests->expects($this->never())->method($this->anything());
        $this->assertSame(403, $controller->destroy(7, 'retention_over')->getStatus());
        $this->assertSame(403, $controller->deletionRequests()->getStatus());
        $this->assertSame(403, $controller->confirmDeletion(3)->getStatus());
        $this->assertSame(403, $controller->withdrawDeletion(3)->getStatus());
    }

    public function testTheInterfaceOnlyRequestsWhenThereIsData(): void {
        $controller = $this->controller(true);
        $request = new DeletionRequest();
        $this->requests->method('deleteOrRequest')->with(7, 'retention_over', 'someone')->willReturn($request);
        $this->requests->method('describe')->with($request, 'someone')->willReturn(['id' => 3]);
        $response = $controller->destroy(7, 'retention_over');
        $this->assertSame(202, $response->getStatus());
        $this->assertSame(['status' => 'requested', 'request' => ['id' => 3]], $response->getData());
    }

    public function testAnEmptyPersonIsReportedAsDeleted(): void {
        $controller = $this->controller(true);
        $this->requests->method('deleteOrRequest')->willReturn(null);
        $this->assertSame(['status' => 'deleted'], $controller->destroy(7)->getData());
    }
}
