<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\ExpenseAllowanceService;
use PHPUnit\Framework\TestCase;

class ExpenseAllowanceServiceTest extends TestCase {

    private bool $licensed = true;
    private ?string $setting = '28';

    private function service(): ExpenseAllowanceService {
        $entitlement = $this->createMock(EntitlementService::class);
        $entitlement->method('hasFeature')->willReturnCallback(fn (string $flag): bool => $flag === 'wt_project_budget' && $this->licensed);
        $settings = $this->createMock(CompanySettingsService::class);
        $settings->method('get')->willReturnCallback(fn (string $key) => $key === CompanySetting::KEY_EXPENSE_ALLOWANCE ? $this->setting : null);
        return new ExpenseAllowanceService($entitlement, $settings);
    }

    private function entry(string $date, int $offSite = 0, ?int $cents = null): TimeEntry {
        $entry = new TimeEntry();
        $entry->setDate(new DateTime($date));
        $entry->setIsOffSite($offSite);
        $entry->setOffSiteAllowanceCents($cents);
        return $entry;
    }

    public function testParsesEuroAmounts(): void {
        $this->assertSame(2800, ExpenseAllowanceService::parseEuro('28'));
        $this->assertSame(1450, ExpenseAllowanceService::parseEuro('14,5'));
        $this->assertSame(1405, ExpenseAllowanceService::parseEuro('14.05'));
        $this->assertNull(ExpenseAllowanceService::parseEuro(''));
        $this->assertNull(ExpenseAllowanceService::parseEuro(null));
    }

    public function testRejectsInvalidEuroAmounts(): void {
        foreach (['-1', 'abc', '1.234', '10000.01', '1e3'] as $value) {
            try {
                ExpenseAllowanceService::parseEuro($value);
                $this->fail("accepted $value");
            } catch (\InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }

    public function testMarkingStoresTheCurrentAllowance(): void {
        $entry = $this->entry('2026-12-01');
        $this->service()->apply($entry, true);

        $this->assertSame(1, $entry->getIsOffSite());
        $this->assertSame(2800, $entry->getOffSiteAllowanceCents());
    }

    public function testLaterChangeOfTheAllowanceKeepsTheStoredAmount(): void {
        $entry = $this->entry('2026-12-01', 1, 2000);
        $this->service()->apply($entry, true);

        $this->assertSame(2000, $entry->getOffSiteAllowanceCents());
    }

    public function testUnmarkingClearsTheAmount(): void {
        $entry = $this->entry('2026-12-01', 1, 2000);
        $this->service()->apply($entry, false);

        $this->assertSame(0, $entry->getIsOffSite());
        $this->assertNull($entry->getOffSiteAllowanceCents());
    }

    public function testNullLeavesTheEntryUntouched(): void {
        $entry = $this->entry('2026-12-01', 1, 2000);
        $this->service()->apply($entry, null);

        $this->assertSame(1, $entry->getIsOffSite());
        $this->assertSame(2000, $entry->getOffSiteAllowanceCents());
    }

    public function testWithoutLicenseStoredMarkingsStay(): void {
        $this->licensed = false;
        $marked = $this->entry('2026-12-01', 1, 2000);
        $this->service()->apply($marked, false);
        $plain = $this->entry('2026-12-02');
        $this->service()->apply($plain, true);

        $this->assertSame(1, $marked->getIsOffSite());
        $this->assertSame(0, $plain->getIsOffSite());
    }

    public function testMarkingWithoutConfiguredAllowanceCountsTheDayWithoutAmount(): void {
        $this->setting = '';
        $entry = $this->entry('2026-12-01');
        $this->service()->apply($entry, true);

        $this->assertSame(1, $entry->getIsOffSite());
        $this->assertNull($entry->getOffSiteAllowanceCents());
        $this->assertSame(['days' => 1, 'amount' => 0.0], $this->service()->summarize([$entry]));
    }

    public function testAtMostOneAllowancePerDay(): void {
        $summary = $this->service()->summarize([
            $this->entry('2026-12-01', 1, 2800),
            $this->entry('2026-12-01', 1, 1400),
            $this->entry('2026-12-01', 0),
            $this->entry('2026-12-02', 0),
            $this->entry('2026-12-03', 1, 1450),
        ]);

        $this->assertSame(['days' => 2, 'amount' => 42.5], $summary);
    }

    public function testWithoutLicenseNothingIsSummarized(): void {
        $this->licensed = false;
        $this->assertNull($this->service()->summarize([$this->entry('2026-12-01', 1, 2800)]));
    }
}
