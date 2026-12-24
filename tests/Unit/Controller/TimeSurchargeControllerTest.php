<?php

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\TimeSurchargeController;
use OCA\WorkTime\Service\ForbiddenException;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\TimeSurchargeRuleService;
use OCA\WorkTime\Service\ValidationException;
use OCP\IRequest;
use PHPUnit\Framework\TestCase;

class TimeSurchargeControllerTest extends TestCase {

    private TimeSurchargeRuleService $service;
    private PermissionService $permissionService;

    protected function setUp(): void {
        $this->service = $this->createMock(TimeSurchargeRuleService::class);
        $this->permissionService = $this->createMock(PermissionService::class);
    }

    private function controller(): TimeSurchargeController {
        return new TimeSurchargeController($this->createMock(IRequest::class), 'hr', $this->service, $this->permissionService);
    }

    public function testSettingsManagersSeeTheRules(): void {
        $this->permissionService->method('canManageSettings')->with('hr')->willReturn(true);
        $this->service->method('list')->willReturn(['licensed' => true, 'rules' => []]);

        $response = $this->controller()->index();

        $this->assertSame(200, $response->getStatus());
        $this->assertSame(['licensed' => true, 'rules' => []], $response->getData());
    }

    public function testSavingReturnsTheNewList(): void {
        $rows = [['category' => 'saturday', 'percent' => 50, 'validFrom' => '2026-06-01']];
        $this->permissionService->method('canManageSettings')->willReturn(true);
        $this->service->expects($this->once())->method('save')->with('hr', $rows);
        $this->service->method('list')->willReturn(['licensed' => true, 'rules' => [['category' => 'saturday']]]);

        $response = $this->controller()->update($rows);

        $this->assertSame(200, $response->getStatus());
        $this->assertSame('saturday', $response->getData()['rules'][0]['category']);
    }

    public function testValidationErrorsBecome400AndMissingLicence403(): void {
        $this->permissionService->method('canManageSettings')->willReturn(true);
        $this->service->method('save')->willThrowException(ValidationException::fromSingleError('percent', 'zu hoch'), );

        $this->assertSame(400, $this->controller()->update([])->getStatus());

        $this->service = $this->createMock(TimeSurchargeRuleService::class);
        $this->service->method('save')->willThrowException(new ForbiddenException('WerkPlus'));
        $this->assertSame(403, $this->controller()->update([])->getStatus());
    }

    public function testOthersAreForbidden(): void {
        $this->permissionService->method('canManageSettings')->willReturn(false);
        $this->service->expects($this->never())->method('save');
        $this->service->expects($this->never())->method('list');

        $this->assertSame(403, $this->controller()->index()->getStatus());
        $this->assertSame(403, $this->controller()->update([])->getStatus());
    }
}
