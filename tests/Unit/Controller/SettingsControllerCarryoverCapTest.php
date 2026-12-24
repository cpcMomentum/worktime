<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\SettingsController;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\ExpenseAllowanceService;
use OCA\WorkTime\Service\MonthCloseService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\ProjectBudgetService;
use OCA\WorkTime\Service\PunchOnlyService;
use OCA\WorkTime\Service\VacationRecountService;
use OCP\IGroupManager;
use OCP\IL10N;
use OCP\IRequest;
use OCP\IUserManager;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

class SettingsControllerCarryoverCapTest extends TestCase {

	private const KEY = CompanySetting::KEY_CARRYOVER_CAP_HOURS;
	private bool $licensed = true;
	private CompanySettingsService&MockObject $settings;

	protected function setUp(): void {
		$this->settings = $this->createMock(CompanySettingsService::class);
		$this->settings->method('set')->willReturn(new CompanySetting());
		$this->settings->method('getAll')->willReturn([]);
	}

	private function controller(): SettingsController {
		$permissions = $this->createMock(PermissionService::class);
		$permissions->method('canManageSettings')->willReturn(true);
		$entitlements = $this->createMock(EntitlementService::class);
		$entitlements->method('hasFeature')->willReturnCallback(fn (string $flag): bool => $this->licensed && $flag === 'wt_carryover_cap');
		$l10n = $this->createMock(IL10N::class);
		$l10n->method('t')->willReturnArgument(0);
		return new SettingsController(
			$this->createMock(IRequest::class),
			'admin',
			$this->settings,
			$permissions,
			$this->createMock(IUserManager::class),
			$this->createMock(IGroupManager::class),
			$this->createMock(PunchOnlyService::class),
			$entitlements,
			$l10n,
			$this->createMock(MonthCloseService::class),
			$this->createMock(ProjectBudgetService::class),
			$this->createMock(ExpenseAllowanceService::class),
			$this->createMock(VacationRecountService::class),
		);
	}

	public function testTheCapIsUnlimitedByDefault(): void {
		$this->assertSame('', CompanySetting::DEFAULTS[self::KEY]);
	}

	public static function acceptedProvider(): array {
		return [['40'], ['40.5'], ['0'], ['10000'], ['']];
	}

	/** @dataProvider acceptedProvider */
	public function testSavesAValidCapWithTheFlag(string $value): void {
		$this->settings->expects($this->once())->method('set')->with(self::KEY, $value);
		$this->assertSame(200, $this->controller()->update(self::KEY, $value)->getStatus());
	}

	public static function rejectedProvider(): array {
		return [['-1'], ['10000.5'], ['viel'], ['40,5']];
	}

	/** @dataProvider rejectedProvider */
	public function testRefusesAnInvalidCap(string $value): void {
		$this->settings->expects($this->never())->method('set');
		$this->assertSame(400, $this->controller()->update(self::KEY, $value)->getStatus());
	}

	public function testWithoutTheFlagACapCannotBeSet(): void {
		$this->licensed = false;
		$this->settings->expects($this->never())->method('set');
		$this->settings->expects($this->never())->method('setMultiple');

		$this->assertSame(403, $this->controller()->update(self::KEY, '40')->getStatus());
		$this->assertSame(403, $this->controller()->updateMultiple([self::KEY => '40'])->getStatus());
	}

	public function testWithoutTheFlagACapOfZeroCannotBeSetEither(): void {
		$this->licensed = false;
		$this->settings->expects($this->never())->method('set');
		$this->assertSame(403, $this->controller()->update(self::KEY, '0')->getStatus());
	}

	public function testHrWithoutSettingsRightsCanReadTheCap(): void {
		$this->settings = $this->createMock(CompanySettingsService::class);
		$this->settings->method('getAll')->willReturn([self::KEY => '40', CompanySetting::KEY_COMPANY_NAME => 'Firma']);
		$permissions = $this->createMock(PermissionService::class);
		$permissions->method('canManageSettings')->willReturn(false);
		$controller = $this->controller();
		$property = new \ReflectionProperty(SettingsController::class, 'permissionService');
		$property->setValue($controller, $permissions);

		$this->assertSame([self::KEY => '40'], $controller->index()->getData());
	}

	public function testWithoutTheFlagTheCapCanStillBeCleared(): void {
		$this->licensed = false;
		$this->settings->expects($this->once())->method('set')->with(self::KEY, '');
		$this->assertSame(200, $this->controller()->update(self::KEY, '')->getStatus());
	}
}
