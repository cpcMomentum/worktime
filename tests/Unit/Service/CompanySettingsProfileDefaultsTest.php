<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\CompanySettingMapper;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCP\AppFramework\Db\DoesNotExistException;
use PHPUnit\Framework\TestCase;

class CompanySettingsProfileDefaultsTest extends TestCase {

    /** @param array<string, ?string> $stored */
    private function defaults(array $stored): array {
        $mapper = $this->createMock(CompanySettingMapper::class);
        $value = static fn (string $key): ?string => $stored[$key] ?? CompanySetting::DEFAULTS[$key];
        $mapper->method('getValueAsInt')->willReturnCallback(static fn (string $key): int => (int)$value($key));
        $mapper->method('getValueAsFloat')->willReturnCallback(static fn (string $key): float => (float)$value($key));
        $mapper->method('findByKey')->willReturnCallback(static function (string $key) use ($stored): CompanySetting {
            if (!array_key_exists($key, $stored)) {
                throw new DoesNotExistException($key);
            }
            $setting = new CompanySetting();
            $setting->setSettingValue($stored[$key]);
            return $setting;
        });
        return (new CompanySettingsService($mapper, $this->createMock(AuditLogService::class)))->getProfileDefaults();
    }

    public function testBuiltInValuesAreNotReportedAsSet(): void {
        $this->assertSame(
            ['vacationDays' => 30, 'weeklyHours' => 40.0, 'workingDays' => 5, 'vacationDaysSet' => false, 'workingDaysSet' => false],
            $this->defaults([])
        );
    }

    public function testSavedValuesAreReportedAsSetEvenWhenTheyEqualTheBuiltInOnes(): void {
        $this->assertSame(
            ['vacationDays' => 22, 'weeklyHours' => 38.5, 'workingDays' => 5, 'vacationDaysSet' => true, 'workingDaysSet' => true],
            $this->defaults(['default_vacation_days' => '22', 'default_weekly_hours' => '38.5', 'default_working_days' => '5'])
        );
    }

    /** @return array<string, array{?string}> */
    public static function unusable(): array {
        return ['null' => [null], 'empty' => [''], 'fraction' => ['27.5'], 'text' => ['abc'], 'negative' => ['-1'], 'too large' => ['999']];
    }

    /** @dataProvider unusable */
    public function testUnusableStoredValuesFallBackToTheBuiltInOnes(?string $value): void {
        $defaults = $this->defaults(['default_vacation_days' => $value, 'default_working_days' => $value]);

        $this->assertSame([30, false, 5, false], [
            $defaults['vacationDays'], $defaults['vacationDaysSet'], $defaults['workingDays'], $defaults['workingDaysSet'],
        ]);
    }

    public function testZeroVacationDaysCanBeEnteredOnPurpose(): void {
        $defaults = $this->defaults(['default_vacation_days' => '0']);

        $this->assertSame([0, true], [$defaults['vacationDays'], $defaults['vacationDaysSet']]);
    }

    public function testAnEmptiedWeekFallsBackToFortyHours(): void {
        $this->assertSame(40.0, $this->defaults(['default_weekly_hours' => ''])['weeklyHours']);
    }
}
