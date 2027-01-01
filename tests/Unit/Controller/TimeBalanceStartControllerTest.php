<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\TimeBalanceStartController;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\StalePreviewException;
use OCA\WorkTime\Service\TimeBalanceStartService;
use OCA\WorkTime\Service\ValidationException;
use OCP\IL10N;
use OCP\IRequest;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

class TimeBalanceStartControllerTest extends TestCase {

    private TimeBalanceStartService&MockObject $service;

    protected function setUp(): void {
        $this->service = $this->createMock(TimeBalanceStartService::class);
    }

    private function controller(bool $isHr = true, ?string $userId = 'hr', mixed $rawOpening = null): TimeBalanceStartController {
        $permissions = $this->createMock(PermissionService::class);
        $permissions->method('canManageEmployees')->willReturn($isHr);
        $request = $this->createMock(IRequest::class);
        $request->method('getParam')->willReturnMap([['openingMinutes', null, $rawOpening]]);
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnArgument(0);
        return new TimeBalanceStartController($request, $userId, $this->service, $permissions, $l);
    }

    public function testHrGetsThePreviewAndSaves(): void {
        $this->service->expects($this->once())->method('preview')->with(28, '2026-09-01', 60)->willReturn(['token' => 'abc']);
        $this->service->expects($this->once())->method('save')->with(28, '2026-09-01', 60, 'abc', 'hr')->willReturn(new Employee());

        $this->assertSame('abc', $this->controller()->preview(28, '2026-09-01', 60)->getData()['token']);
        $this->assertSame(200, $this->controller()->update(28, '2026-09-01', 60, 'abc')->getStatus());
    }

    public function testOthersGetNeitherPreviewNorUpdate(): void {
        $this->service->expects($this->never())->method('preview');
        $this->service->expects($this->never())->method('save');

        $this->assertSame(403, $this->controller(isHr: false)->preview(28, '2026-09-01', 0)->getStatus());
        $this->assertSame(403, $this->controller(isHr: false)->update(28, '2026-09-01', 0, 'abc')->getStatus());
        $this->assertSame(401, $this->controller(userId: null)->preview(28)->getStatus());
        $this->assertSame(401, $this->controller(userId: null)->update(28)->getStatus());
    }

    public function testAnOutdatedPreviewIsAConflict(): void {
        $this->service->method('save')->willThrowException(new StalePreviewException('neu laden'));

        $response = $this->controller()->update(28, '2026-09-01', 0, 'alt');

        $this->assertSame(409, $response->getStatus());
        $this->assertSame('neu laden', $response->getData()['error']);
    }

    /** @return array<string, array{0: mixed, 1: bool}> */
    public static function rawOpeningBalances(): array {
        return ['Zahl' => [-450, true], 'Zahl als Text' => ['60', true], 'Text' => ['abc', false], 'Kommazahl' => [12.9, false], 'Liste' => [[1], false]];
    }

    /** @dataProvider rawOpeningBalances */
    public function testAnOpeningBalanceThatIsNoWholeNumberIsRejected(mixed $raw, bool $isValid): void {
        $this->service->expects($isValid ? $this->once() : $this->never())->method('preview')->willReturn([]);

        $this->assertSame($isValid ? 200 : 400, $this->controller(rawOpening: $raw)->preview(28, '2026-09-01', 0)->getStatus());
    }

    public function testInvalidInputIsABadRequest(): void {
        $this->service->method('preview')->willThrowException(new ValidationException(['startDate' => ['zu früh']], 'zu früh'));

        $response = $this->controller()->preview(28, '1990-01-01', 0);

        $this->assertSame(400, $response->getStatus());
        $this->assertSame('zu früh', $response->getData()['error']);
    }
}
