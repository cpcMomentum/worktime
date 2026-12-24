<?php

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use InvalidArgumentException;

/**
 * Single place where a month's raw balance becomes its overtime and where the year balance is summed.
 */
final class OvertimeRuleChain {

    /**
     * @return array{overtimeBeforeRulesMinutes:int, includedOvertimeMinutes:int, surchargeCreditedMinutes:int, overtimeMinutes:int}
     */
    public static function applyMonth(int $rawMinutes, int $includedCapMinutes = 0, int $surchargeCreditMinutes = 0): array {
        if ($includedCapMinutes < 0 || $surchargeCreditMinutes < 0) {
            throw new InvalidArgumentException('Overtime rule values must not be negative');
        }

        // Included overtime only absorbs plus hours; surcharges come after it so the cap never consumes them.
        $included = min($includedCapMinutes, max(0, $rawMinutes));

        return [
            'overtimeBeforeRulesMinutes' => $rawMinutes,
            'includedOvertimeMinutes' => $included,
            'surchargeCreditedMinutes' => $surchargeCreditMinutes,
            'overtimeMinutes' => $rawMinutes - $included + $surchargeCreditMinutes,
        ];
    }

    public static function yearBalance(int $monthsOvertimeMinutes, int $carryoverMinutes, int $paidOutMinutes, int $forfeitedMinutes = 0): int {
        return $monthsOvertimeMinutes + $carryoverMinutes - $paidOutMinutes - $forfeitedMinutes;
    }
}
