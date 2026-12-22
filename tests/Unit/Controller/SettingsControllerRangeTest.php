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

class SettingsControllerRangeTest extends TestCase {

    private CompanySettingsService&MockObject $settings;

    protected function setUp(): void {
        $this->settings = $this->createMock(CompanySettingsService::class);
        $this->settings->method('set')->willReturn(new CompanySetting());
        $this->settings->method('getAll')->willReturn([]);
    }

    private function controller(?PermissionService $permissions = null): SettingsController {
        if ($permissions === null) {
            $permissions = $this->createMock(PermissionService::class);
            $permissions->method('canManageSettings')->willReturn(true);
        }
        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(fn (string $text, array $p = []): string => $p === [] ? $text : vsprintf($text, $p));
        return new SettingsController(
            $this->createMock(IRequest::class),
            'admin',
            $this->settings,
            $permissions,
            $this->createMock(IUserManager::class),
            $this->createMock(IGroupManager::class),
            $this->createMock(PunchOnlyService::class),
            $this->createMock(EntitlementService::class),
            $l10n,
            $this->createMock(MonthCloseService::class),
            $this->createMock(ProjectBudgetService::class),
            $this->createMock(ExpenseAllowanceService::class),
            $this->createMock(VacationRecountService::class),
        );
    }

    public static function acceptedProvider(): array {
        return [
            'break 6h lower bound' => [CompanySetting::KEY_MIN_BREAK_MINUTES_6H, '0'],
            'break 6h upper bound' => [CompanySetting::KEY_MIN_BREAK_MINUTES_6H, '120'],
            'break 6h below the law' => [CompanySetting::KEY_MIN_BREAK_MINUTES_6H, '15'],
            'break 9h lower bound' => [CompanySetting::KEY_MIN_BREAK_MINUTES_9H, '0'],
            'break 9h upper bound' => [CompanySetting::KEY_MIN_BREAK_MINUTES_9H, '120'],
            'max hours lower bound' => [CompanySetting::KEY_MAX_DAILY_HOURS, '1'],
            'max hours upper bound' => [CompanySetting::KEY_MAX_DAILY_HOURS, '24'],
            'max hours decimal' => [CompanySetting::KEY_MAX_DAILY_HOURS, '10.5'],
            'max hours above the law' => [CompanySetting::KEY_MAX_DAILY_HOURS, '12'],
            'vacation days lower bound' => [CompanySetting::KEY_DEFAULT_VACATION_DAYS, '0'],
            'vacation days upper bound' => [CompanySetting::KEY_DEFAULT_VACATION_DAYS, '365'],
            'working days lower bound' => [CompanySetting::KEY_DEFAULT_WORKING_DAYS, '1'],
            'working days upper bound' => [CompanySetting::KEY_DEFAULT_WORKING_DAYS, '7'],
            'weekly hours decimal' => [CompanySetting::KEY_DEFAULT_WEEKLY_HOURS, '38.5'],
            'level off' => [CompanySetting::KEY_WORKING_TIME_CHECK_LEVEL, 'off'],
            'level warning' => [CompanySetting::KEY_WORKING_TIME_CHECK_LEVEL, 'warning'],
            'level block' => [CompanySetting::KEY_WORKING_TIME_CHECK_LEVEL, 'block'],
        ];
    }

    public static function rejectedProvider(): array {
        return [
            'break 6h negative' => [CompanySetting::KEY_MIN_BREAK_MINUTES_6H, '-1'],
            'break 6h too long' => [CompanySetting::KEY_MIN_BREAK_MINUTES_6H, '121'],
            'break 6h text' => [CompanySetting::KEY_MIN_BREAK_MINUTES_6H, 'abc'],
            'break 6h empty' => [CompanySetting::KEY_MIN_BREAK_MINUTES_6H, ''],
            'break 6h decimal' => [CompanySetting::KEY_MIN_BREAK_MINUTES_6H, '30.5'],
            'break 9h too long' => [CompanySetting::KEY_MIN_BREAK_MINUTES_9H, '121'],
            'break 9h negative' => [CompanySetting::KEY_MIN_BREAK_MINUTES_9H, '-5'],
            'max hours zero' => [CompanySetting::KEY_MAX_DAILY_HOURS, '0'],
            'max hours below one' => [CompanySetting::KEY_MAX_DAILY_HOURS, '0.9'],
            'max hours above 24' => [CompanySetting::KEY_MAX_DAILY_HOURS, '24.1'],
            'max hours text' => [CompanySetting::KEY_MAX_DAILY_HOURS, 'x'],
            'max hours null' => [CompanySetting::KEY_MAX_DAILY_HOURS, null],
            'vacation days too many' => [CompanySetting::KEY_DEFAULT_VACATION_DAYS, '366'],
            'vacation days fraction' => [CompanySetting::KEY_DEFAULT_VACATION_DAYS, '27.5'],
            'vacation days empty' => [CompanySetting::KEY_DEFAULT_VACATION_DAYS, ''],
            'working days zero' => [CompanySetting::KEY_DEFAULT_WORKING_DAYS, '0'],
            'working days eight' => [CompanySetting::KEY_DEFAULT_WORKING_DAYS, '8'],
            'working days fraction' => [CompanySetting::KEY_DEFAULT_WORKING_DAYS, '4.5'],
            'weekly hours zero' => [CompanySetting::KEY_DEFAULT_WEEKLY_HOURS, '0'],
            'weekly hours empty' => [CompanySetting::KEY_DEFAULT_WEEKLY_HOURS, ''],
            'level unknown' => [CompanySetting::KEY_WORKING_TIME_CHECK_LEVEL, 'strict'],
            'level empty' => [CompanySetting::KEY_WORKING_TIME_CHECK_LEVEL, ''],
        ];
    }

    /** @dataProvider acceptedProvider */
    public function testUpdateAcceptsValueInRange(string $key, string $value): void {
        $this->settings->expects($this->once())->method('set')->with($key, $value);
        $this->assertSame(200, $this->controller()->update($key, $value)->getStatus());
    }

    /** @dataProvider rejectedProvider */
    public function testUpdateRejectsValueOutOfRange(string $key, ?string $value): void {
        $this->settings->expects($this->never())->method('set');
        $response = $this->controller()->update($key, $value);
        $this->assertSame(400, $response->getStatus());
        $this->assertNotEmpty($response->getData()['error']);
    }

    /** @dataProvider acceptedProvider */
    public function testUpdateMultipleAcceptsValueInRange(string $key, string $value): void {
        $this->settings->expects($this->once())->method('setMultiple');
        $this->assertSame(200, $this->controller()->updateMultiple([$key => $value])->getStatus());
    }

    /** @dataProvider rejectedProvider */
    public function testUpdateMultipleRejectsValueOutOfRange(string $key, ?string $value): void {
        $this->settings->expects($this->never())->method('setMultiple');
        $response = $this->controller()->updateMultiple([CompanySetting::KEY_COMPANY_NAME => 'X', $key => $value]);
        $this->assertSame(400, $response->getStatus());
    }

    public function testUpdateMultipleRejectsNonScalarValue(): void {
        $this->settings->expects($this->never())->method('setMultiple');
        $response = $this->controller()->updateMultiple([CompanySetting::KEY_MAX_DAILY_HOURS => ['10']]);
        $this->assertSame(400, $response->getStatus());
    }

    private function controllerFor(bool $canManageEmployees): SettingsController {
        $permissions = $this->createMock(PermissionService::class);
        $permissions->method('canManageSettings')->willReturn(false);
        $permissions->method('canManageEmployees')->willReturn($canManageEmployees);
        return $this->controller($permissions);
    }

    public function testHrManagerReadsTheProfileDefaultsWithoutAccessToTheSettings(): void {
        $defaults = ['vacationDays' => 22, 'weeklyHours' => 38.5, 'workingDays' => 5, 'vacationDaysSet' => true, 'workingDaysSet' => false];
        $this->settings->method('getProfileDefaults')->willReturn($defaults);

        $response = $this->controllerFor(true)->profileDefaults();

        $this->assertSame(200, $response->getStatus());
        $this->assertSame($defaults, $response->getData());
    }

    public function testOthersMayNotReadTheProfileDefaults(): void {
        $this->settings->expects($this->never())->method('getProfileDefaults');

        $this->assertSame(403, $this->controllerFor(false)->profileDefaults()->getStatus());
    }
}
