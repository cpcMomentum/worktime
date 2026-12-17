<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\SettingsController;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\Service\VacationRecountService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\ExpenseAllowanceService;
use OCA\WorkTime\Service\MonthCloseService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\ProjectBudgetService;
use OCA\WorkTime\Service\PunchOnlyService;
use OCP\IGroupManager;
use OCP\IL10N;
use OCP\IRequest;
use OCP\IUserManager;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

class SettingsControllerSpecialDaysTest extends TestCase {

    private CompanySettingsService&MockObject $settings;
    /** @var array<string, ?string> */
    private array $stored = [];
    private VacationRecountService&MockObject $absences;

    protected function setUp(): void {
        $this->stored = [
            CompanySetting::KEY_CHRISTMAS_EVE_HALF_DAY => 'half',
            CompanySetting::KEY_NEW_YEARS_EVE_HALF_DAY => 'half',
            CompanySetting::KEY_BAVARIA_ASSUMPTION_DAY => '1',
        ];
        $this->settings = $this->createMock(CompanySettingsService::class);
        $this->settings->method('get')->willReturnCallback(fn (string $key): ?string => $this->stored[$key] ?? null);
        $this->settings->method('set')->willReturnCallback(function (string $key, ?string $value): CompanySetting {
            $this->stored[$key] = $value;
            return new CompanySetting();
        });
        $this->settings->method('setMultiple')->willReturnCallback(function (array $values): void {
            $this->stored = $values + $this->stored;
        });
        $this->settings->method('reset')->willReturnCallback(function (string $key): CompanySetting {
            $this->stored[$key] = CompanySetting::DEFAULTS[$key] ?? null;
            return new CompanySetting();
        });
        $this->settings->method('resetAll')->willReturnCallback(function (): void {
            foreach ($this->stored as $key => $_) {
                $this->stored[$key] = CompanySetting::DEFAULTS[$key] ?? null;
            }
        });
        $this->settings->method('getAll')->willReturn([]);
        $this->absences = $this->createMock(VacationRecountService::class);
    }

    private function controller(): SettingsController {
        $permissions = $this->createMock(PermissionService::class);
        $permissions->method('canManageSettings')->willReturn(true);
        return new SettingsController(
            $this->createMock(IRequest::class),
            'admin',
            $this->settings,
            $permissions,
            $this->createMock(IUserManager::class),
            $this->createMock(IGroupManager::class),
            $this->createMock(PunchOnlyService::class),
            $this->createMock(EntitlementService::class),
            $this->createMock(IL10N::class),
            $this->createMock(MonthCloseService::class),
            $this->createMock(ProjectBudgetService::class),
            $this->createMock(ExpenseAllowanceService::class),
            $this->absences,
        );
    }

    private function expectRefresh(int $times): void {
        $this->absences->expects($this->exactly($times))->method('applySpecialDaySettings');
    }

    public function testChangingChristmasEveRefreshesExistingHolidaysAndVacation(): void {
        $this->expectRefresh(1);
        $this->controller()->update(CompanySetting::KEY_CHRISTMAS_EVE_HALF_DAY, 'full');
    }

    public function testSavingASpecialDayAgainRetriesTheRefresh(): void {
        $this->expectRefresh(1);
        $this->controller()->update(CompanySetting::KEY_CHRISTMAS_EVE_HALF_DAY, 'half');
    }

    public function testSavingBothSpecialDaysTogetherRefreshesOnce(): void {
        $this->expectRefresh(1);
        $this->controller()->updateMultiple([
            CompanySetting::KEY_CHRISTMAS_EVE_HALF_DAY => 'full',
            CompanySetting::KEY_NEW_YEARS_EVE_HALF_DAY => 'full',
        ]);
    }

    public function testSavingManyUnrelatedSettingsSkipsTheRefresh(): void {
        $this->expectRefresh(0);
        $this->controller()->updateMultiple([
            CompanySetting::KEY_MAX_DAILY_HOURS => '10',
            CompanySetting::KEY_REQUIRE_PROJECT => '1',
        ]);
    }

    public function testBulkSaveOfAnUnchangedSpecialDayRetriesTheRefresh(): void {
        $this->expectRefresh(1);
        $this->controller()->updateMultiple([CompanySetting::KEY_CHRISTMAS_EVE_HALF_DAY => 'half']);
    }

    public function testResettingAChangedNewYearsEveRefreshes(): void {
        $this->stored[CompanySetting::KEY_NEW_YEARS_EVE_HALF_DAY] = 'full';
        $this->expectRefresh(1);
        $this->controller()->reset(CompanySetting::KEY_NEW_YEARS_EVE_HALF_DAY);
    }

    public function testResetAllRefreshes(): void {
        $this->expectRefresh(1);
        $this->controller()->resetAll();
    }

    public function testOtherSettingsLeaveHolidaysAlone(): void {
        $this->expectRefresh(0);
        $this->controller()->update(CompanySetting::KEY_MAX_DAILY_HOURS, '10');
    }

    public function testFailedRefreshIsReportedInsteadOfSilentlyIgnored(): void {
        $this->absences->method('applySpecialDaySettings')->willThrowException(new \RuntimeException('db down'));
        $response = $this->controller()->update(CompanySetting::KEY_CHRISTMAS_EVE_HALF_DAY, 'full');
        $this->assertGreaterThanOrEqual(400, $response->getStatus());
    }

    private function expectRefreshWith(array $changedKeys): void {
        $this->absences->expects($this->once())->method('applySpecialDaySettings')->with($changedKeys, 'admin');
    }

    public function testChangedValueIsReportedAsChanged(): void {
        $this->expectRefreshWith([CompanySetting::KEY_CHRISTMAS_EVE_HALF_DAY]);
        $this->controller()->update(CompanySetting::KEY_CHRISTMAS_EVE_HALF_DAY, 'full');
    }

    public function testUnchangedValueIsReportedAsNotChanged(): void {
        $this->expectRefreshWith([]);
        $this->controller()->update(CompanySetting::KEY_CHRISTMAS_EVE_HALF_DAY, 'half');
    }

    public function testLegacyBooleanCountsAsTheSameHalfDay(): void {
        $this->stored[CompanySetting::KEY_CHRISTMAS_EVE_HALF_DAY] = '1';
        $this->expectRefreshWith([]);
        $this->controller()->update(CompanySetting::KEY_CHRISTMAS_EVE_HALF_DAY, 'half');
    }

    public function testBulkSaveReportsOnlyTheChangedOne(): void {
        $this->expectRefreshWith([CompanySetting::KEY_NEW_YEARS_EVE_HALF_DAY]);
        $this->controller()->updateMultiple([
            CompanySetting::KEY_CHRISTMAS_EVE_HALF_DAY => 'half',
            CompanySetting::KEY_NEW_YEARS_EVE_HALF_DAY => 'none',
        ]);
    }

    public function testTogglingTheBavarianAssumptionDayRefreshesAndReportsIt(): void {
        $this->expectRefreshWith([CompanySetting::KEY_BAVARIA_ASSUMPTION_DAY]);
        $this->controller()->update(CompanySetting::KEY_BAVARIA_ASSUMPTION_DAY, '0');
    }

    public function testSavingTheBavarianAssumptionDayAgainRefreshesWithoutOverride(): void {
        $this->expectRefreshWith([]);
        $this->controller()->update(CompanySetting::KEY_BAVARIA_ASSUMPTION_DAY, '1');
    }

    public function testResetReportsAChangedValue(): void {
        $this->stored[CompanySetting::KEY_BAVARIA_ASSUMPTION_DAY] = '0';
        $this->expectRefreshWith([CompanySetting::KEY_BAVARIA_ASSUMPTION_DAY]);
        $this->controller()->reset(CompanySetting::KEY_BAVARIA_ASSUMPTION_DAY);
    }

    public function testResetAllReportsOnlyWhatChanged(): void {
        $this->stored[CompanySetting::KEY_NEW_YEARS_EVE_HALF_DAY] = 'full';
        $this->expectRefreshWith([CompanySetting::KEY_NEW_YEARS_EVE_HALF_DAY]);
        $this->controller()->resetAll();
    }
}
