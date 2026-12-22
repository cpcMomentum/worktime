<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\RestingPeriodController;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\RestingPeriodService;
use OCA\WorkTime\Service\ValidationException;
use OCP\IRequest;
use PHPUnit\Framework\TestCase;

class RestingPeriodControllerTest extends TestCase {

    private RestingPeriodService $service;
    private PermissionService $permissionService;

    protected function setUp(): void {
        $this->service = $this->createMock(RestingPeriodService::class);
        $this->permissionService = $this->createMock(PermissionService::class);
    }

    private function controller(): RestingPeriodController {
        return new RestingPeriodController($this->createMock(IRequest::class), 'hr', $this->service, $this->permissionService);
    }

    public function testHrUpdatesTheSpell(): void {
        $this->permissionService->method('canManageEmployees')->with('hr')->willReturn(true);
        $employee = new Employee();
        $employee->setId(28);
        $this->service->expects($this->once())->method('update')->with(28, '2026-11-03', '2026-11-06', 'hr')->willReturn($employee);

        $response = $this->controller()->update(28, '2026-11-03', '2026-11-06');

        $this->assertSame(200, $response->getStatus());
        $this->assertSame(28, $response->getData()['id']);
    }

    public function testEmptyValuesRemoveTheSpell(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(true);
        $this->service->expects($this->once())->method('update')->with(28, null, null, 'hr')->willReturn(new Employee());

        $this->controller()->update(28);
    }

    public function testValidationErrorsBecome400(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(true);
        $this->service->method('update')->willThrowException(ValidationException::fromSingleError('restingFrom', 'gesperrt'));

        $this->assertSame(400, $this->controller()->update(28, null, null)->getStatus());
    }

    public function testOthersAreForbidden(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(false);
        $this->service->expects($this->never())->method('update');

        $this->assertSame(403, $this->controller()->update(28, '2026-11-03', '2026-11-06')->getStatus());
    }
}
