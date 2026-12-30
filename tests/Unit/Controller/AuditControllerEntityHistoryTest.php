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

class AuditControllerEntityHistoryTest extends TestCase {

    private AuditLogMapper $mapper;
    private PermissionService $permissionService;

    protected function setUp(): void {
        $this->mapper = $this->createMock(AuditLogMapper::class);
        $this->permissionService = $this->createMock(PermissionService::class);
    }

    private function controller(): AuditController {
        return new AuditController($this->createMock(IRequest::class), 'hr', $this->mapper, $this->permissionService);
    }

    public function testPassesTheRecordToTheMapper(): void {
        $this->permissionService->method('isHrManager')->willReturn(true);
        $this->mapper->expects($this->once())->method('findFiltered')
            ->with(null, 'absence', null, null, 500, 0, null, null, 42)
            ->willReturn([]);

        $response = $this->controller()->index(entityType: 'absence', limit: 500, entityId: 42);

        $this->assertSame(200, $response->getStatus());
    }

    public function testOthersStayForbidden(): void {
        $this->mapper->expects($this->never())->method('findFiltered');

        $response = $this->controller()->index(entityType: 'absence', entityId: 42);

        $this->assertSame(403, $response->getStatus());
    }
}
