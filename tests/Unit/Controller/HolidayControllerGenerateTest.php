<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\HolidayController;
use OCA\WorkTime\Service\HolidayService;
use OCA\WorkTime\Service\PermissionService;
use OCP\IRequest;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

class HolidayControllerGenerateTest extends TestCase {

    private HolidayService&MockObject $holidays;
    private PermissionService&MockObject $permissions;

    protected function setUp(): void {
        $this->holidays = $this->createMock(HolidayService::class);
        $this->holidays->method('getFederalStates')->willReturn(['BW' => 'Baden-Württemberg', 'BY' => 'Bayern']);
        $this->permissions = $this->createMock(PermissionService::class);
        $this->permissions->method('canManageHolidays')->willReturn(true);
    }

    private function controller(): HolidayController {
        return new HolidayController($this->createMock(IRequest::class), 'admin', $this->holidays, $this->permissions);
    }

    public function testGenerateAllKeepsOwnChangesByDefault(): void {
        $this->holidays->expects($this->exactly(2))->method('generateHolidays')
            ->with(2026, $this->anything(), 'admin', false)->willReturn([]);

        $this->controller()->generateAll(2026);
    }

    public function testGenerateAllResetsWhenAsked(): void {
        $this->holidays->expects($this->exactly(2))->method('generateHolidays')
            ->with(2026, $this->anything(), 'admin', true)->willReturn([]);

        $this->controller()->generateAll(2026, 'reset');
    }

    public function testUnknownModeKeepsOwnChanges(): void {
        $this->holidays->expects($this->exactly(2))->method('generateHolidays')
            ->with(2026, $this->anything(), 'admin', false)->willReturn([]);

        $this->controller()->generateAll(2026, 'bogus');
    }

    public function testGenerateForOneStateResetsWhenAsked(): void {
        $this->holidays->expects($this->once())->method('generateHolidays')
            ->with(2026, 'BY', 'admin', true)->willReturn([]);

        $this->controller()->generate(2026, 'BY', 'reset');
    }

    public function testGenerateForOneStateKeepsByDefault(): void {
        $this->holidays->expects($this->once())->method('generateHolidays')
            ->with(2026, 'BY', 'admin', false)->willReturn([]);

        $this->controller()->generate(2026, 'BY');
    }

    public function testWithoutPermissionNothingIsGenerated(): void {
        $permissions = $this->createMock(PermissionService::class);
        $permissions->method('canManageHolidays')->willReturn(false);
        $this->holidays->expects($this->never())->method('generateHolidays');

        $controller = new HolidayController($this->createMock(IRequest::class), 'admin', $this->holidays, $permissions);
        $controller->generateAll(2026, 'reset');
    }
}
