<?php

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Db\TimeSurchargeRule;

final class TimeSurchargeCalculator {

    private const DAY = 1440;

    /**
     * @param TimeEntry[] $entries
     * @param TimeSurchargeRule[] $rules
     * @param array<string, float> $holidayScopes
     * @return array<string, array{workedMinutes:int, surchargeMinutes:int, percent:?float}> percent is null when the rate changed within the entries
     */
    public static function calculate(array $entries, array $rules, array $holidayScopes): array {
        $byCategory = self::rulesByCategory($rules);
        if ($byCategory === []) {
            return [];
        }

        $result = [];
        $rates = [];
        foreach ($entries as $entry) {
            foreach (self::forEntry($entry, $byCategory, $holidayScopes) as $category => $sums) {
                $result[$category] ??= ['workedMinutes' => 0, 'surchargeMinutes' => 0];
                $result[$category]['workedMinutes'] += $sums['workedMinutes'];
                $result[$category]['surchargeMinutes'] += $sums['surchargeMinutes'];
                $rates[$category] = ($rates[$category] ?? []) + $sums['rates'];
            }
        }

        $ordered = [];
        foreach (TimeSurchargeRule::CATEGORIES as $category) {
            if (isset($result[$category]) && $result[$category]['surchargeMinutes'] > 0) {
                $ordered[$category] = $result[$category] + ['percent' => count($rates[$category]) === 1 ? (float)array_key_first($rates[$category]) / 100 : null];
            }
        }
        return $ordered;
    }

    /** @param array<string, array{workedMinutes:int, surchargeMinutes:int}> $result */
    public static function total(array $result): int {
        return array_sum(array_column($result, 'surchargeMinutes'));
    }

    /**
     * @param array<string, list<TimeSurchargeRule>> $byCategory
     * @param array<string, float> $holidayScopes
     * @return array<string, array{workedMinutes:int, surchargeMinutes:int, rates:array<int, true>}>
     */
    private static function forEntry(TimeEntry $entry, array $byCategory, array $holidayScopes): array {
        $date = $entry->getDate();
        $start = $entry->getStartTime();
        $end = $entry->getEndTime();
        if ($date === null || $start === null || $end === null) {
            return [];
        }
        $startMinute = self::clock($start->format('H:i'));
        $gross = self::clock($end->format('H:i')) - $startMinute;
        if ($gross < 0) {
            $gross += self::DAY;
        }
        $work = $entry->getWorkMinutes();
        if ($gross === 0 || $work <= 0) {
            return [];
        }

        $minutes = [];
        $basisPoints = [];
        $rates = [];
        $day = null;
        $applicable = [];
        for ($t = $startMinute; $t < $startMinute + $gross; $t++) {
            $offset = intdiv($t, self::DAY);
            if ($day !== $offset) {
                $day = $offset;
                $applicable = self::applicableRules($byCategory, (clone $date)->modify("+$offset day"), $holidayScopes);
            }
            $clock = $t % self::DAY;
            $best = null;
            foreach ($applicable as $category => [$rate, $from, $until]) {
                if (self::inWindow($clock, $from, $until) && ($best === null || $rate > $applicable[$best][0])) {
                    $best = $category;
                }
            }
            if ($best !== null) {
                $minutes[$best] = ($minutes[$best] ?? 0) + 1;
                $basisPoints[$best] = ($basisPoints[$best] ?? 0) + $applicable[$best][0];
                $rates[$best][$applicable[$best][0]] = true;
            }
        }

        $sums = [];
        foreach ($minutes as $category => $count) {
            $sums[$category] = [
                'workedMinutes' => self::roundedDivision($count * $work, $gross),
                'surchargeMinutes' => self::roundedDivision($basisPoints[$category] * $work, $gross * 10000),
                'rates' => $rates[$category],
            ];
        }
        return $sums;
    }

    /**
     * @param array<string, list<TimeSurchargeRule>> $byCategory
     * @param array<string, float> $holidayScopes
     * @return array<string, array{0:int, 1:?int, 2:?int}> rate in basis points and the window in minutes of the day
     */
    private static function applicableRules(array $byCategory, DateTime $date, array $holidayScopes): array {
        $key = $date->format('Y-m-d');
        $scope = $holidayScopes[$key] ?? 0.0;
        $weekday = (int)$date->format('N');
        $matches = [
            'holiday' => $scope >= 1.0,
            'sunday' => $weekday === 7,
            'special_day' => ($scope > 0.0 && $scope < 1.0) || in_array($date->format('m-d'), ['12-24', '12-31'], true),
            'saturday' => $weekday === 6,
            'night' => true,
        ];

        $applicable = [];
        foreach (TimeSurchargeRule::CATEGORIES as $category) {
            if (!$matches[$category] || !isset($byCategory[$category])) {
                continue;
            }
            $current = null;
            foreach ($byCategory[$category] as $rule) {
                if ($rule->getValidFrom()->format('Y-m-d') > $key) {
                    break;
                }
                $current = $rule;
            }
            if ($current !== null && $current->getBasisPoints() > 0) {
                $hasWindow = $current->getWindowStart() !== null && $current->getWindowEnd() !== null;
                $applicable[$category] = [
                    $current->getBasisPoints(),
                    $hasWindow ? self::clock($current->getWindowStart()) : null,
                    $hasWindow ? self::clock($current->getWindowEnd()) : null,
                ];
            }
        }
        return $applicable;
    }

    /**
     * @param TimeSurchargeRule[] $rules
     * @return array<string, list<TimeSurchargeRule>>
     */
    private static function rulesByCategory(array $rules): array {
        $byCategory = [];
        foreach ($rules as $rule) {
            $byCategory[$rule->getCategory()][] = $rule;
        }
        foreach ($byCategory as &$list) {
            usort($list, static fn (TimeSurchargeRule $a, TimeSurchargeRule $b): int => $a->getValidFrom() <=> $b->getValidFrom());
        }
        return $byCategory;
    }

    private static function inWindow(int $clock, ?int $from, ?int $until): bool {
        if ($from === null || $until === null || $from === $until) {
            return true;
        }
        return $from < $until ? $clock >= $from && $clock < $until : $clock >= $from || $clock < $until;
    }

    // Ganzzahlig, damit halbe Minuten immer aufrunden und jede Zahl von Hand nachrechenbar bleibt.
    private static function roundedDivision(int $numerator, int $denominator): int {
        return intdiv(2 * $numerator + $denominator, 2 * $denominator);
    }

    private static function clock(string $time): int {
        return (int)substr($time, 0, 2) * 60 + (int)substr($time, 3, 2);
    }
}
