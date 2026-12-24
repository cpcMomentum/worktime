<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\YearlyCarryoverController;
use OCA\WorkTime\Db\YearlyCarryover;
use OCA\WorkTime\Service\CarryoverCapService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\WorkScheduleService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCP\IRequest;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

class YearlyCarryoverControllerLockTest extends TestCase {

	private CarryoverCapService&MockObject $capService;

	protected function setUp(): void {
		$this->capService = $this->createMock(CarryoverCapService::class);
	}

	private function controller(bool $canManage): YearlyCarryoverController {
		$permissions = $this->createMock(PermissionService::class);
		$permissions->method('canManageEmployees')->willReturn($canManage);
		return new YearlyCarryoverController(
			$this->createMock(IRequest::class),
			'hr',
			$this->createMock(YearlyCarryoverService::class),
			$permissions,
			$this->createMock(WorkScheduleService::class),
			$this->capService,
		);
	}

	public function testLockPassesTheDecisionAndTheConfirmationToTheCapService(): void {
		$this->capService->expects($this->once())->method('lock')
			->with(77, CarryoverCapService::EXCESS_FORFEIT, true, 'hr')
			->willReturn(new YearlyCarryover());

		$this->assertSame(200, $this->controller(true)->lock(77, 'forfeit', true)->getStatus());
	}

	public function testLockWithoutDecisionLocksAsToday(): void {
		$this->capService->expects($this->once())->method('lock')
			->with(77, null, false, 'hr')
			->willReturn(new YearlyCarryover());

		$this->assertSame(200, $this->controller(true)->lock(77)->getStatus());
	}

	public function testOnlyHrMayLockOrForfeit(): void {
		$this->capService->expects($this->never())->method('lock');

		$this->assertSame(403, $this->controller(false)->lock(77, 'forfeit', true)->getStatus());
	}

	public function testAMissingDecisionIsABadRequest(): void {
		$this->capService->method('lock')->willThrowException(new \InvalidArgumentException('Bitte entscheide.'));

		$this->assertSame(400, $this->controller(true)->lock(77)->getStatus());
	}
}
