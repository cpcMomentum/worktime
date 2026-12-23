<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\License;

use DateTimeZone;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\License\FeatureMonths;
use OCA\WorkTime\Service\UserTimeZone;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\IAppConfig;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class FeatureMonthsTest extends TestCase {

    /** @var array<string, string> */
    private array $config = [];
    /** @var list<string> */
    private array $licensed = [];
    private int $now;
    private bool $writeFails = false;
    private ?string $brokenFlag = null;

    protected function setUp(): void {
        $this->config = [];
        $this->licensed = [];
        $this->writeFails = false;
        $this->brokenFlag = null;
        $this->now = (int)strtotime('2027-03-15T10:00:00Z');
    }

    private function months(): FeatureMonths {
        $appConfig = $this->createMock(IAppConfig::class);
        $appConfig->method('getValueString')->willReturnCallback(
            fn (string $app, string $key, string $default = '', bool $lazy = false): string => $this->config[$key] ?? $default,
        );
        $appConfig->method('getKeys')->willReturnCallback(fn (): array => array_keys($this->config));
        $appConfig->method('setValueString')->willReturnCallback(function (string $app, string $key, string $value, bool $lazy = false): bool {
            if ($this->writeFails) {
                throw new \RuntimeException('db down');
            }
            $this->assertTrue($lazy, 'month marks are only read by the calculation');
            $this->config[$key] = $value;
            return true;
        });
        $entitlements = $this->createMock(EntitlementService::class);
        $entitlements->method('hasFeature')->willReturnCallback(function (string $flag): bool {
            if ($flag === $this->brokenFlag) {
                throw new \RuntimeException('broken');
            }
            return in_array($flag, $this->licensed, true);
        });
        $time = $this->createMock(ITimeFactory::class);
        $time->method('getTime')->willReturnCallback(fn (): int => $this->now);
        $timeZone = $this->createMock(UserTimeZone::class);
        $timeZone->method('getDefaultTimeZone')->willReturn(new DateTimeZone('Europe/Berlin'));
        return new FeatureMonths($appConfig, $entitlements, $time, $timeZone, $this->createMock(LoggerInterface::class));
    }

    public function testWithoutLicenseNoMonthIsMarkedAndNothingIsStored(): void {
        $months = $this->months();

        $this->assertFalse($months->isMarked('wt_overtime_flat', 2027, 3));
        $months->recordCurrentMonth();

        $this->assertSame([], $this->config);
    }

    public function testLicensedCurrentMonthIsMarkedButNotTheMonthsBefore(): void {
        $this->licensed = ['wt_overtime_flat'];
        $months = $this->months();

        $this->assertTrue($months->isMarked('wt_overtime_flat', 2027, 3));
        $this->assertFalse($months->isMarked('wt_overtime_flat', 2027, 2));
        $this->assertFalse($months->isMarked('wt_overtime_flat', 2026, 3));
    }

    public function testMarkedMonthStaysAfterTheLicenseEnds(): void {
        $this->licensed = ['wt_overtime_flat'];
        $this->months()->recordCurrentMonth();

        $this->licensed = [];
        $this->now = (int)strtotime('2027-05-02T10:00:00Z');
        $months = $this->months();

        $this->assertTrue($months->isMarked('wt_overtime_flat', 2027, 3));
        $this->assertFalse($months->isMarked('wt_overtime_flat', 2027, 4));
        $this->assertFalse($months->isMarked('wt_overtime_flat', 2027, 5));
    }

    public function testRecordsOnlyTheFlagsThatAreLicensed(): void {
        $this->licensed = ['wt_time_surcharges', 'wt_month_close'];
        $months = $this->months();
        $months->recordCurrentMonth();

        $this->licensed = [];
        $months = $this->months();
        $this->assertTrue($months->isMarked('wt_time_surcharges', 2027, 3));
        $this->assertFalse($months->isMarked('wt_overtime_flat', 2027, 3));
    }

    public function testRecordingTheSameMonthTwiceKeepsOneEntry(): void {
        $this->licensed = ['wt_overtime_flat'];
        $months = $this->months();
        $months->recordCurrentMonth();
        $months->recordCurrentMonth();
        $months->isMarked('wt_overtime_flat', 2027, 3);

        $this->assertSame(['2027-03'], $months->markedMonths('wt_overtime_flat'));
    }

    public function testMonthFollowsTheCompanyTimeZoneNotUtc(): void {
        $this->licensed = ['wt_overtime_flat'];
        $this->now = (int)strtotime('2027-01-31T23:30:00Z');
        $this->months()->recordCurrentMonth();

        $this->licensed = [];
        $months = $this->months();
        $this->assertTrue($months->isMarked('wt_overtime_flat', 2027, 2));
        $this->assertFalse($months->isMarked('wt_overtime_flat', 2027, 1));
    }

    public function testMonthsAreStoredAsSeparateKeysSoConcurrentWritersCannotDropOne(): void {
        $this->licensed = ['wt_overtime_flat'];
        $this->now = (int)strtotime('2027-02-27T10:00:00Z');
        $this->months()->recordCurrentMonth();
        $this->now = (int)strtotime('2027-03-02T10:00:00Z');
        $this->months()->recordCurrentMonth();

        $this->assertSame(['feature_month_wt_overtime_flat_2027-02', 'feature_month_wt_overtime_flat_2027-03'], array_keys($this->config));
        $this->assertSame(['2027-02', '2027-03'], $this->months()->markedMonths('wt_overtime_flat'));
    }

    public function testOtherConfigKeysAreNotMistakenForMarks(): void {
        $this->config['feature_month_wt_overtime_flat_kaputt'] = '1';
        $this->config['feature_month_wt_time_surcharges_2027-01'] = '1';
        $this->config['werkplus_last_error'] = '{}';

        $this->assertSame([], $this->months()->markedMonths('wt_overtime_flat'));
    }

    public function testAFailedWriteFallsBackToTheStoredMarks(): void {
        $this->config['feature_month_wt_overtime_flat_2027-02'] = '1';
        $this->licensed = ['wt_overtime_flat'];
        $this->writeFails = true;
        $months = $this->months();

        $this->assertTrue($months->isMarked('wt_overtime_flat', 2027, 3));
        $this->assertTrue($months->isMarked('wt_overtime_flat', 2027, 2));
        $months->recordCurrentMonth();
    }

    public function testABrokenFlagDoesNotStopTheOtherFromBeingRecorded(): void {
        $this->licensed = ['wt_overtime_flat', 'wt_time_surcharges'];
        $this->brokenFlag = 'wt_overtime_flat';
        $this->months()->recordCurrentMonth();

        $this->assertSame(['feature_month_wt_time_surcharges_2027-03'], array_keys($this->config));
    }

    public function testSummerTimeMidnightBelongsToTheNewMonth(): void {
        $this->licensed = ['wt_time_surcharges'];
        $this->now = (int)strtotime('2027-06-30T22:30:00Z');
        $this->months()->recordCurrentMonth();

        $this->assertSame(['2027-07'], $this->months()->markedMonths('wt_time_surcharges'));
    }

    public function testTheEndNoticeDoesNotYetNameTheMarkedFeatures(): void {
        $this->assertSame([], array_intersect(['wt_overtime_flat', 'wt_time_surcharges', 'wt_carryover_cap'], EntitlementService::GATED_FLAGS));
        $this->assertSame([], array_diff(['wt_overtime_flat', 'wt_time_surcharges', 'wt_carryover_cap'], EntitlementService::FLAGS));
    }

    public function testRejectsAFlagThatIsNotMarkedPerMonth(): void {
        $this->expectException(\InvalidArgumentException::class);
        $this->months()->isMarked('wt_month_close', 2027, 3);
    }

    public function testEveryMarkedFlagIsAKnownFlag(): void {
        $this->assertSame([], array_diff(FeatureMonths::FLAGS, EntitlementService::FLAGS));
    }
}
