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

class SettingsControllerVacationTest extends TestCase {

    private CompanySettingsService&MockObject $settings;
    /** @var array<string, ?string> */
    private array $stored = [];
    private VacationRecountService&MockObject $absences;

    protected function setUp(): void {
        $this->stored = [
            CompanySetting::KEY_CHRISTMAS_EVE_HALF_DAY => 'half',
            CompanySetting::KEY_NEW_YEARS_EVE_HALF_DAY => 'half',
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

    private function l10n(): IL10N {
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnArgument(0);
        return $l;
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
            $this->l10n(),
            $this->createMock(MonthCloseService::class),
            $this->createMock(ProjectBudgetService::class),
            $this->createMock(ExpenseAllowanceService::class),
            $this->absences,
        );
    }

    /** @return array<string, array{string, string}> */
    public static function invalidValues(): array {
        return [
            'rounding unknown' => [CompanySetting::KEY_VACATION_ROUNDING, 'banana'],
            'rounding empty' => [CompanySetting::KEY_VACATION_ROUNDING, ''],
            'burlg two' => [CompanySetting::KEY_VACATION_BURLG, '2'],
            'burlg word' => [CompanySetting::KEY_VACATION_BURLG, 'yes'],
            'internal start year' => [CompanySetting::KEY_VACATION_RULES_FROM_YEAR, '2020'],
        ];
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('invalidValues')]
    public function testUpdateRejectsInvalidVacationSettings(string $key, string $value): void {
        $response = $this->controller()->update($key, $value);

        $this->assertSame(400, $response->getStatus());
        $this->assertArrayNotHasKey($key, $this->stored);
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('invalidValues')]
    public function testUpdateMultipleRejectsInvalidVacationSettings(string $key, string $value): void {
        $response = $this->controller()->updateMultiple([CompanySetting::KEY_MAX_DAILY_HOURS => '10', $key => $value]);

        $this->assertSame(400, $response->getStatus());
        $this->assertArrayNotHasKey(CompanySetting::KEY_MAX_DAILY_HOURS, $this->stored);
    }

    /** @return array<string, array{string, string}> */
    public static function validValues(): array {
        return [
            'up' => [CompanySetting::KEY_VACATION_ROUNDING, 'up'],
            'half' => [CompanySetting::KEY_VACATION_ROUNDING, 'half'],
            'none' => [CompanySetting::KEY_VACATION_ROUNDING, 'none'],
            'burlg on' => [CompanySetting::KEY_VACATION_BURLG, '1'],
            'burlg off' => [CompanySetting::KEY_VACATION_BURLG, '0'],
        ];
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('validValues')]
    public function testValidVacationSettingsAreStored(string $key, string $value): void {
        $this->assertSame(200, $this->controller()->update($key, $value)->getStatus());
        $this->assertSame($value, $this->stored[$key]);

        $this->stored = [];
        $this->assertSame(200, $this->controller()->updateMultiple([$key => $value])->getStatus());
        $this->assertSame($value, $this->stored[$key]);
    }
}
