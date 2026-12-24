<?php

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Db\TimeSurchargeRule;
use OCA\WorkTime\Db\TimeSurchargeRuleMapper;
use OCA\WorkTime\License\FeatureMonths;

class TimeSurchargeService {

    public const FLAG = 'wt_time_surcharges';

    /** @var TimeSurchargeRule[]|null */
    private ?array $rules = null;

    public function __construct(
        private TimeSurchargeRuleMapper $ruleMapper,
        private HolidayService $holidayService,
        private FeatureMonths $featureMonths,
    ) {
    }

    /**
     * @param TimeEntry[] $entries
     * @param Holiday[] $holidays
     * @return array<string, array{workedMinutes:int, surchargeMinutes:int, percent:?float}>
     */
    public function forMonth(Employee $employee, int $year, int $month, array $entries, array $holidays): array {
        if ($entries === [] || !$this->featureMonths->isMarked(self::FLAG, $year, $month)) {
            return [];
        }
        $rules = $this->rules ??= $this->ruleMapper->findAll();
        if ($rules === []) {
            return [];
        }

        // Ein Eintrag am Monatsletzten kann über Mitternacht in einen Feiertag des Folgemonats laufen.
        $next = (new DateTime(sprintf('%04d-%02d-01', $year, $month)))->modify('+1 month');
        $nextHolidays = $this->holidayService->findByMonth((int)$next->format('Y'), (int)$next->format('n'), $employee->getFederalState());

        return TimeSurchargeCalculator::calculate($entries, $rules, WorkScheduleService::holidayScopes([...$holidays, ...$nextHolidays]));
    }
}
