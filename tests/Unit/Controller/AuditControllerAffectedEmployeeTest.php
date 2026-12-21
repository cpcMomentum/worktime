<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\AuditController;
use OCA\WorkTime\Db\AuditLogMapper;
use OCA\WorkTime\Service\PermissionService;
use OCP\IRequest;
use PHPUnit\Framework\TestCase;

class AuditControllerAffectedEmployeeTest extends TestCase {

    private AuditLogMapper $mapper;
    private PermissionService $permissionService;

    protected function setUp(): void {
        $this->mapper = $this->createMock(AuditLogMapper::class);
        $this->permissionService = $this->createMock(PermissionService::class);
    }

    private function controller(): AuditController {
        return new AuditController($this->createMock(IRequest::class), 'hr', $this->mapper, $this->permissionService);
    }

    public function testPassesTheAffectedEmployeeToTheMapper(): void {
        $this->permissionService->method('isHrManager')->willReturn(true);
        $this->mapper->expects($this->once())->method('findFiltered')
            ->with(null, null, null, null, 200, 0, null, 28)
            ->willReturn([]);

        $response = $this->controller()->index(employeeId: 28);

        $this->assertSame(200, $response->getStatus());
    }

    public function testNoAffectedEmployeeByDefault(): void {
        $this->permissionService->method('isAdmin')->willReturn(true);
        $this->mapper->expects($this->once())->method('findFiltered')
            ->with(null, null, null, null, 200, 0, 'tkittel', null)
            ->willReturn([]);

        $this->controller()->index(userId: 'tkittel');
    }

    public function testOthersStayForbidden(): void {
        $this->mapper->expects($this->never())->method('findFiltered');

        $response = $this->controller()->index(employeeId: 28);

        $this->assertSame(403, $response->getStatus());
    }
}
