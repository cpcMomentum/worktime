<?php

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Db\TimeSurchargeRule;
use OCA\WorkTime\Service\TimeSurchargeCalculator;
use PHPUnit\Framework\TestCase;

// Juni 2026: Sa 13./20., So 14./21.; Dezember 2026: Do 24., Fr 25.
class TimeSurchargeCalculatorTest extends TestCase {

    public function testSaturdayWorkGetsTheSaturdayRate(): void {
        $r = $this->calc([$this->entry('2026-06-13', '08:00', '16:00')], [$this->rule('saturday', 5000)]);

        $this->assertSame(['workedMinutes' => 480, 'surchargeMinutes' => 240], $r['saturday']);
    }

    public function testAWeekdayGetsNothing(): void {
        $r = $this->calc([$this->entry('2026-06-15', '08:00', '16:00')], [$this->rule('saturday', 5000), $this->rule('sunday', 5000)]);

        $this->assertSame([], $r);
    }

    public function testOnAHolidayOnASundayOnlyTheHigherRateCounts(): void {
        $r = $this->calc(
            [$this->entry('2026-06-14', '08:00', '16:00')],
            [$this->rule('sunday', 5000), $this->rule('holiday', 10000)],
            ['2026-06-14' => 1.0],
        );

        $this->assertSame(['holiday' => ['workedMinutes' => 480, 'surchargeMinutes' => 480]], $r);
    }

    public function testEqualRatesGoToTheHolidayFirst(): void {
        $r = $this->calc(
            [$this->entry('2026-06-14', '08:00', '16:00')],
            [$this->rule('sunday', 5000), $this->rule('holiday', 5000)],
            ['2026-06-14' => 1.0],
        );

        $this->assertSame(['holiday'], array_keys($r));
    }

    // Fr 22:00 bis Sa 06:00: 23–24 Uhr ist Nacht, ab 0 Uhr gilt der höhere Samstagssatz.
    public function testAShiftOverMidnightIsSplitMinuteByMinute(): void {
        $r = $this->calc(
            [$this->entry('2026-06-12', '22:00', '06:00')],
            [$this->rule('night', 2500, '23:00', '06:00'), $this->rule('saturday', 5000)],
        );

        $this->assertSame(['workedMinutes' => 60, 'surchargeMinutes' => 15], $r['night']);
        $this->assertSame(['workedMinutes' => 360, 'surchargeMinutes' => 180], $r['saturday']);
    }

    public function testBreakMinutesAreSpreadOverTheEntry(): void {
        $r = $this->calc([$this->entry('2026-06-13', '08:00', '17:00', 60)], [$this->rule('saturday', 5000)]);

        $this->assertSame(['workedMinutes' => 480, 'surchargeMinutes' => 240], $r['saturday']);
    }

    // 300 von 480 Bruttominuten in der Nacht, 450 Arbeitsminuten: 281,25 und 70,31.
    public function testBreakMinutesInsideANightWindowAreSpreadProportionally(): void {
        $r = $this->calc([$this->entry('2026-06-15', '20:00', '04:00', 30)], [$this->rule('night', 2500, '23:00', '06:00')]);

        $this->assertSame(['workedMinutes' => 281, 'surchargeMinutes' => 70], $r['night']);
    }

    public function testAWindowLimitsTheCategoryToPartOfTheDay(): void {
        $r = $this->calc([$this->entry('2026-06-13', '08:00', '17:00')], [$this->rule('saturday', 5000, '13:00', '00:00')]);

        $this->assertSame(['workedMinutes' => 240, 'surchargeMinutes' => 120], $r['saturday']);
    }

    public function testARuleAppliesFromItsValidFromAndTheNewestRuleWins(): void {
        $rules = [$this->rule('saturday', 5000, null, null, '2026-06-14'), $this->rule('saturday', 10000, null, null, '2026-06-20')];

        $this->assertSame([], $this->calc([$this->entry('2026-06-13', '08:00', '16:00')], $rules));
        $this->assertSame(480, $this->calc([$this->entry('2026-06-20', '08:00', '16:00')], $rules)['saturday']['surchargeMinutes']);
        $this->assertSame(240, $this->calc([$this->entry('2026-06-27', '08:00', '16:00')], [$rules[0]])['saturday']['surchargeMinutes']);
    }

    public function testARateOfZeroSwitchesTheCategoryOff(): void {
        $rules = [$this->rule('saturday', 5000, null, null, '2026-01-01'), $this->rule('saturday', 0, null, null, '2026-06-01')];

        $this->assertSame([], $this->calc([$this->entry('2026-06-13', '08:00', '16:00')], $rules));
    }

    public function testChristmasEveAndHalfHolidaysAreSpecialDaysNotHolidays(): void {
        $rules = [$this->rule('special_day', 5000), $this->rule('holiday', 10000)];

        $eve = $this->calc([$this->entry('2026-12-24', '08:00', '12:00')], $rules, ['2026-12-24' => 0.5]);
        $halfHoliday = $this->calc([$this->entry('2026-06-16', '08:00', '12:00')], $rules, ['2026-06-16' => 0.5]);
        $newYearsEve = $this->calc([$this->entry('2026-12-31', '08:00', '12:00')], $rules);

        $this->assertSame(['special_day' => ['workedMinutes' => 240, 'surchargeMinutes' => 120]], $eve);
        $this->assertSame(['special_day' => ['workedMinutes' => 240, 'surchargeMinutes' => 120]], $halfHoliday);
        $this->assertSame(['special_day' => ['workedMinutes' => 240, 'surchargeMinutes' => 120]], $newYearsEve);
    }

    public function testEntriesAddUpAndRunningOrEmptyEntriesAreSkipped(): void {
        $running = $this->entry('2026-06-20', '08:00', '16:00');
        $running->setEndTime(null);
        $r = $this->calc(
            [$this->entry('2026-06-13', '08:00', '16:00'), $this->entry('2026-06-20', '08:00', '10:00'), $this->entry('2026-06-20', '12:00', '12:00'), $running],
            [$this->rule('saturday', 5000)],
        );

        $this->assertSame(['workedMinutes' => 600, 'surchargeMinutes' => 300], $r['saturday']);
    }

    // 31.12. 22:00 bis 01.01. 06:00: ab Mitternacht gilt der Feiertag des Folgetags.
    public function testTheHolidayOfTheNextDayCountsAfterMidnight(): void {
        $r = $this->calc(
            [$this->entry('2026-12-31', '22:00', '06:00')],
            [$this->rule('night', 2500, '22:00', '06:00'), $this->rule('holiday', 10000)],
            ['2027-01-01' => 1.0],
        );

        $this->assertSame(['workedMinutes' => 360, 'surchargeMinutes' => 360], $r['holiday']);
        $this->assertSame(['workedMinutes' => 120, 'surchargeMinutes' => 30], $r['night']);
    }

    public function testARateChangeAtMidnightSplitsTheEntry(): void {
        $rules = [$this->rule('night', 2500, '22:00', '06:00'), $this->rule('night', 5000, '22:00', '06:00', '2026-06-16')];

        $r = $this->calc([$this->entry('2026-06-15', '22:00', '02:00')], $rules);

        $this->assertSame(['workedMinutes' => 240, 'surchargeMinutes' => 90], $r['night']);
    }

    public function testAWindowOverMidnightAlsoCountsOnTheMorningSide(): void {
        $r = $this->calc([$this->entry('2026-06-15', '05:00', '09:00')], [$this->rule('night', 2500, '22:00', '06:00')]);

        $this->assertSame(['workedMinutes' => 60, 'surchargeMinutes' => 15], $r['night']);
    }

    public function testAWindowWithEqualStartAndEndCoversTheWholeDay(): void {
        $r = $this->calc([$this->entry('2026-06-13', '08:00', '16:00')], [$this->rule('saturday', 5000, '00:00', '00:00')]);

        $this->assertSame(240, $r['saturday']['surchargeMinutes']);
    }

    // 24.12.2028 ist ein Sonntag.
    public function testChristmasEveOnASundayTakesTheHigherRate(): void {
        $r = $this->calc([$this->entry('2028-12-24', '08:00', '12:00')], [$this->rule('sunday', 5000), $this->rule('special_day', 10000, null, null, '2028-01-01')]);

        $this->assertSame(['special_day'], array_keys($r));
    }

    public function testHalfMinutesRoundUpPerEntry(): void {
        $entries = [$this->entry('2026-06-13', '08:00', '08:03'), $this->entry('2026-06-13', '09:00', '09:03')];

        $r = $this->calc($entries, [$this->rule('saturday', 5000)]);

        $this->assertSame(['workedMinutes' => 6, 'surchargeMinutes' => 4], $r['saturday']);
    }

    public function testThePercentIsShownWhenOneRateAppliedInTheMonth(): void {
        $rules = [$this->rule('saturday', 5000), $this->rule('saturday', 10000, null, null, '2026-06-20')];

        $single = TimeSurchargeCalculator::calculate([$this->entry('2026-06-13', '08:00', '16:00')], $rules, []);
        $mixed = TimeSurchargeCalculator::calculate([$this->entry('2026-06-13', '08:00', '16:00'), $this->entry('2026-06-20', '08:00', '16:00')], $rules, []);

        $this->assertSame(50.0, $single['saturday']['percent']);
        $this->assertNull($mixed['saturday']['percent']);
    }

    public function testTotalSumsAllCategories(): void {
        $r = ['saturday' => ['workedMinutes' => 480, 'surchargeMinutes' => 240], 'night' => ['workedMinutes' => 60, 'surchargeMinutes' => 15]];

        $this->assertSame(255, TimeSurchargeCalculator::total($r));
        $this->assertSame(0, TimeSurchargeCalculator::total([]));
    }

    private function calc(array $entries, array $rules, array $holidayScopes = []): array {
        return array_map(
            static fn (array $sums): array => array_diff_key($sums, ['percent' => true]),
            TimeSurchargeCalculator::calculate($entries, $rules, $holidayScopes),
        );
    }

    private function entry(string $date, string $start, string $end, int $break = 0): TimeEntry {
        $entry = new TimeEntry();
        $entry->setDate(new DateTime($date));
        $entry->setStartTime(new DateTime('1970-01-01 ' . $start));
        $entry->setEndTime(new DateTime('1970-01-01 ' . $end));
        $entry->setBreakMinutes($break);
        $gross = ((int)substr($end, 0, 2) * 60 + (int)substr($end, 3)) - ((int)substr($start, 0, 2) * 60 + (int)substr($start, 3));
        $entry->setWorkMinutes(max(0, ($gross < 0 ? $gross + 1440 : $gross) - $break));
        return $entry;
    }

    private function rule(string $category, int $basisPoints, ?string $windowStart = null, ?string $windowEnd = null, string $validFrom = '2026-01-01'): TimeSurchargeRule {
        $rule = new TimeSurchargeRule();
        $rule->setCategory($category);
        $rule->setBasisPoints($basisPoints);
        $rule->setValidFrom(new DateTime($validFrom));
        $rule->setWindowStart($windowStart);
        $rule->setWindowEnd($windowEnd);
        return $rule;
    }
}
