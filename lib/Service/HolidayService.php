<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\CompanySettingMapper;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Db\HolidayMapper;
use OCA\WorkTime\Db\HolidaySkipMapper;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\DB\Exception as DbException;
use OCP\IDBConnection;
use Psr\Log\LoggerInterface;
use OCP\IL10N;

class HolidayService {

    /**
     * German holidays by federal state
     * Format: 'name' => ['all' => true] for nationwide, or ['states' => ['BY', 'BW', ...]]
     */
    private const FIXED_HOLIDAYS = [
        'Neujahr' => ['month' => 1, 'day' => 1, 'all' => true],
        'Heilige Drei Könige' => ['month' => 1, 'day' => 6, 'states' => ['BY', 'BW', 'ST']],
        'Internationaler Frauentag' => ['month' => 3, 'day' => 8, 'states' => ['BE', 'MV']],
        'Tag der Arbeit' => ['month' => 5, 'day' => 1, 'all' => true],
        'Mariä Himmelfahrt' => ['month' => 8, 'day' => 15, 'states' => ['BY', 'SL'], 'switch' => ['BY' => CompanySetting::KEY_BAVARIA_ASSUMPTION_DAY]],
        'Weltkindertag' => ['month' => 9, 'day' => 20, 'states' => ['TH']],
        'Tag der Deutschen Einheit' => ['month' => 10, 'day' => 3, 'all' => true],
        'Reformationstag' => ['month' => 10, 'day' => 31, 'states' => ['BB', 'HB', 'HH', 'MV', 'NI', 'SN', 'ST', 'SH', 'TH']],
        'Allerheiligen' => ['month' => 11, 'day' => 1, 'states' => ['BY', 'BW', 'NW', 'RP', 'SL']],
        '1. Weihnachtstag' => ['month' => 12, 'day' => 25, 'all' => true],
        '2. Weihnachtstag' => ['month' => 12, 'day' => 26, 'all' => true],
    ];

    /** [month, day, name, setting key] */
    private const SPECIAL_DAYS = [
        [12, 24, 'Heiligabend', CompanySetting::KEY_CHRISTMAS_EVE_HALF_DAY],
        [12, 31, 'Silvester', CompanySetting::KEY_NEW_YEARS_EVE_HALF_DAY],
    ];

    private const UPRISING_DAY = 'Jahrestag des Aufstandes vom 17. Juni 1953';

    /** [state, year, month, day, name] */
    private const ONE_OFF_HOLIDAYS = [
        ['BE', 2020, 5, 8, 'Tag der Befreiung'],
        ['BE', 2025, 5, 8, 'Tag der Befreiung'],
        ['BE', 2028, 6, 17, self::UPRISING_DAY],
    ];

    private const ASSUMPTION_DAY = ['month' => 8, 'day' => 15, 'name' => 'Mariä Himmelfahrt', 'state' => 'BY'];

    /**
     * States with Fronleichnam
     */
    private const FRONLEICHNAM_STATES = ['BY', 'BW', 'HE', 'NW', 'RP', 'SL'];

    /**
     * States where Ostersonntag and Pfingstsonntag are public holidays
     */
    private const EASTER_WHIT_SUNDAY_STATES = ['BB'];

    private const REPENTANCE_DAY = 'Buß- und Bettag';
    private const REPENTANCE_DAY_STATES = ['SN'];

    /** Holidays missing from earlier versions, added to generated years from BACKFILL_FROM_YEAR on. */
    private const BACKFILL_NAMES = [
        'Internationaler Frauentag',
        'Weltkindertag',
        self::REPENTANCE_DAY,
        self::UPRISING_DAY,
    ];
    private const BACKFILL_FROM_YEAR = 2026;

    /** @var array<string, true> memo of (year, state) combos already ensured this request */
    private array $ensuredYearStates = [];

    public function __construct(
        private HolidayMapper $holidayMapper,
        private CompanySettingMapper $settingsMapper,
        private AuditLogService $auditLogService,
        private LoggerInterface $logger,
        private IL10N $l,
        private HolidaySkipMapper $skipMapper,
        private IDBConnection $db,
    ) {
    }

    /**
     * #438: German public holidays are deterministic, but the database is only
     * populated when an admin manually generates a (year, state) combination. If
     * a vacation is booked over a holiday for a year/state that was never
     * generated, the holiday is missing from the range query and gets counted as
     * a vacation day. This ensures the relevant holidays exist on demand before
     * any working-day calculation reads them — safe because generation is purely
     * a function of year + state.
     *
     * Idempotent: only generates when nothing exists yet for the combo, and
     * memoises checked combos so a request does not re-query per calculation.
     */
    public function ensureHolidaysForYear(int $year, string $federalState, string $currentUserId = ''): void {
        $key = $year . '|' . $federalState;
        if (isset($this->ensuredYearStates[$key])) {
            return;
        }
        // Mark first so a generation failure does not retry on every call.
        $this->ensuredYearStates[$key] = true;
        // Guard on AUTO holidays, not "any row": a single manually-added holiday
        // must not suppress generation of the deterministic set (#438 review).
        if (!$this->holidayMapper->hasAutoForYearAndState($year, $federalState)) {
            $this->generateHolidays($year, $federalState, $currentUserId);
        }
    }

    /**
     * #438: ensure holidays exist for every calendar year the range touches.
     */
    public function ensureHolidaysForRange(DateTime $startDate, DateTime $endDate, string $federalState, string $currentUserId = ''): void {
        $firstYear = (int)$startDate->format('Y');
        $lastYear = (int)$endDate->format('Y');
        for ($year = $firstYear; $year <= $lastYear; $year++) {
            $this->ensureHolidaysForYear($year, $federalState, $currentUserId);
        }
    }

    /**
     * @return Holiday[]
     */
    public function findByYearAndState(int $year, string $federalState): array {
        return $this->holidayMapper->findByYearAndState($year, $federalState);
    }

    /**
     * @return Holiday[]
     */
    public function findByMonth(int $year, int $month, string $federalState): array {
        $this->ensureHolidaysForYear($year, $federalState);
        return $this->holidayMapper->findByMonth($year, $month, $federalState);
    }

    /**
     * @throws NotFoundException
     */
    public function find(int $id): Holiday {
        try {
            return $this->holidayMapper->find($id);
        } catch (DoesNotExistException $e) {
            throw new NotFoundException($this->l->t('Feiertag nicht gefunden.'));
        }
    }

    /**
     * Check if a specific date is a holiday
     */
    public function isHoliday(DateTime $date, string $federalState): bool {
        return $this->holidayMapper->isHoliday($date, $federalState);
    }

    /**
     * Own changes (edited and deleted automatic holidays) are kept unless $reset is set.
     *
     * @return Holiday[]
     */
    public function generateHolidays(int $year, string $federalState, string $currentUserId = '', bool $reset = false): array {
        if ($reset) {
            $this->holidayMapper->deleteEditedByYearAndState($year, $federalState);
            $this->skipMapper->forgetByYearAndState($year, $federalState);
            $kept = [];
        } else {
            $kept = array_flip(array_merge(
                $this->skipMapper->findDatesByYearAndState($year, $federalState),
                $this->holidayMapper->findOriginDatesByYearAndState($year, $federalState),
            ));
        }

        // Delete only auto-generated holidays for this year/state (keep manual ones)
        $this->holidayMapper->deleteAutoByYearAndState($year, $federalState);

        $holidays = [];
        $add = function (int $month, int $day, string $name, float $scope = 1.0) use (&$holidays, $kept, $year, $federalState): void {
            if (isset($kept[sprintf('%04d-%02d-%02d', $year, $month, $day)])) {
                return;
            }
            $holidays[] = $this->createHoliday($year, $month, $day, $name, $federalState, $scope);
        };

        foreach ($this->legalHolidays($year, $federalState) as [$month, $day, $name]) {
            $add($month, $day, $name);
        }

        foreach (self::SPECIAL_DAYS as [$month, $day, $name, $settingKey]) {
            $scope = $this->specialDayScope($settingKey);
            if ($scope > 0.0) {
                $add($month, $day, $name, $scope);
            }
        }

        // Audit log
        if ($currentUserId) {
            $this->auditLogService->logCreate($currentUserId, 'holiday', null, [
                'year' => $year,
                'federalState' => $federalState,
                'count' => count($holidays),
                'reset' => $reset,
            ]);
        }

        return $holidays;
    }

    /** @return list<array{int, int, string}> month, day, name */
    private function legalHolidays(int $year, string $federalState): array {
        $days = [];
        foreach (self::FIXED_HOLIDAYS as $name => $config) {
            if (!$this->isHolidayInState($config, $federalState)) {
                continue;
            }
            $switchKey = $config['switch'][$federalState] ?? null;
            if ($switchKey !== null && !$this->settingEnabled($switchKey)) {
                continue;
            }
            $days[] = [$config['month'], $config['day'], $name];
        }

        foreach (self::ONE_OFF_HOLIDAYS as [$state, $oneOffYear, $month, $day, $name]) {
            if ($state === $federalState && $oneOffYear === $year) {
                $days[] = [$month, $day, $name];
            }
        }

        $easterSunday = $this->calculateEasterSunday($year);
        $easterBased = static function (int $offset, string $name) use ($easterSunday): array {
            $date = (clone $easterSunday)->modify(sprintf('%+d days', $offset));
            return [(int)$date->format('m'), (int)$date->format('d'), $name];
        };
        $hasEasterWhitSunday = in_array($federalState, self::EASTER_WHIT_SUNDAY_STATES);

        $days[] = $easterBased(-2, 'Karfreitag');
        if ($hasEasterWhitSunday) {
            $days[] = $easterBased(0, 'Ostersonntag');
        }
        $days[] = $easterBased(1, 'Ostermontag');
        $days[] = $easterBased(39, 'Christi Himmelfahrt');
        if ($hasEasterWhitSunday) {
            $days[] = $easterBased(49, 'Pfingstsonntag');
        }
        $days[] = $easterBased(50, 'Pfingstmontag');
        if (in_array($federalState, self::FRONLEICHNAM_STATES)) {
            $days[] = $easterBased(60, 'Fronleichnam');
        }
        if (in_array($federalState, self::REPENTANCE_DAY_STATES, true)) {
            $date = (new DateTime("$year-11-23"))->modify('last wednesday');
            $days[] = [(int)$date->format('m'), (int)$date->format('d'), self::REPENTANCE_DAY];
        }

        return $days;
    }

    /**
     * Adds the legal holidays earlier versions did not know to years already generated.
     * Deleted or moved days stay as they are, a manual holiday on the date is kept.
     *
     * @return array{added: int, holidays: list<Holiday>} holidays: added and manual ones on these dates
     */
    public function backfillLegalHolidays(): array {
        $added = 0;
        $holidays = [];
        foreach ($this->holidayMapper->findAutoYearStatesFrom(self::BACKFILL_FROM_YEAR) as ['year' => $year, 'federalState' => $state]) {
            foreach ($this->legalHolidays($year, $state) as [$month, $day, $name]) {
                if (!in_array($name, self::BACKFILL_NAMES, true)) {
                    continue;
                }
                $date = new DateTime(sprintf('%04d-%02d-%02d', $year, $month, $day));
                if ($this->holidayMapper->isHoliday($date, $state)) {
                    $holidays[] = $this->holidayMapper->findByDateAndState($date, $state);
                    continue;
                }
                if ($this->skipMapper->exists($date, $state) || $this->holidayMapper->hasOriginOnDate($date, $state)) {
                    continue;
                }
                $holiday = $this->createHoliday($year, $month, $day, $name, $state);
                $this->auditLogService->logCreate('system', 'holiday', $holiday->getId(), $holiday->jsonSerialize());
                $holidays[] = $holiday;
                $added++;
            }
        }
        return ['added' => $added, 'holidays' => $holidays];
    }

    /** Adds one-off holidays to years generated before they existed. */
    public function addOneOffHolidaysToGeneratedYears(): int {
        $added = 0;
        foreach (self::ONE_OFF_HOLIDAYS as [$state, $year, $month, $day, $name]) {
            if (!$this->holidayMapper->hasAutoForYearAndState($year, $state)) {
                continue;
            }
            $date = new DateTime(sprintf('%04d-%02d-%02d', $year, $month, $day));
            if ($this->skipMapper->exists($date, $state) || $this->holidayMapper->isHoliday($date, $state)) {
                continue;
            }
            $this->createHoliday($year, $month, $day, $name, $state);
            $added++;
        }
        return $added;
    }

    /**
     * A key in $changedKeys also overrides an edited holiday on its day; others only re-apply auto rows.
     *
     * @param list<string> $changedKeys
     */
    public function refreshSpecialDays(DateTime $from, array $changedKeys = []): void {
        $from = (clone $from)->setTime(0, 0);
        foreach ($this->holidayMapper->findAutoYearStatesFrom((int)$from->format('Y')) as $pair) {
            foreach ($this->refreshableDays($pair['federalState']) as [$month, $day, $name, $settingKey, $scope]) {
                $date = new DateTime(sprintf('%d-%02d-%02d', $pair['year'], $month, $day));
                if ($date < $from) {
                    continue;
                }
                $override = in_array($settingKey, $changedKeys, true);
                if ($override) {
                    $this->skipMapper->forget($date, $pair['federalState']);
                } elseif ($this->skipMapper->exists($date, $pair['federalState'])
                    || $this->holidayMapper->hasOriginOnDate($date, $pair['federalState'])) {
                    continue;
                }
                $replacement = $scope > 0.0
                    ? $this->buildHoliday($pair['year'], $month, $day, $name, $pair['federalState'], $scope)
                    : null;
                $this->holidayMapper->replaceAutoOnDate($date, $pair['federalState'], $replacement, $override);
            }
        }
    }

    /** @return list<array{int, int, string, string, float}> month, day, name, setting key, scope */
    private function refreshableDays(string $federalState): array {
        $days = [];
        foreach (self::SPECIAL_DAYS as [$month, $day, $name, $settingKey]) {
            $days[] = [$month, $day, $name, $settingKey, $this->specialDayScope($settingKey)];
        }
        if ($federalState === self::ASSUMPTION_DAY['state']) {
            $days[] = [
                self::ASSUMPTION_DAY['month'],
                self::ASSUMPTION_DAY['day'],
                self::ASSUMPTION_DAY['name'],
                CompanySetting::KEY_BAVARIA_ASSUMPTION_DAY,
                $this->settingEnabled(CompanySetting::KEY_BAVARIA_ASSUMPTION_DAY) ? 1.0 : 0.0,
            ];
        }
        return $days;
    }

    private function settingEnabled(string $key): bool {
        return !in_array((string)$this->settingsMapper->getValue($key, '1'), ['0', 'false'], true);
    }

    /**
     * Scope for a special-day setting (#569): 'none' → 0.0 (regular working day),
     * 'half' → 0.5, 'full' → 1.0. Legacy boolean values are still honoured so
     * existing instances keep working without a data migration: '1' → 0.5 (the
     * previous half-day behaviour), '0'/'' → 0.0.
     */
    private function specialDayScope(string $key): float {
        $value = (string)$this->settingsMapper->getValue($key, 'half');
        return match ($value) {
            'full' => 1.0,
            'half', '1' => 0.5,
            default => 0.0,
        };
    }

    /**
     * Calculate Easter Sunday using the Gauss algorithm
     *
     * The algorithm calculates the date of Easter Sunday for any year
     * in the Gregorian calendar.
     *
     * Known dates for verification:
     * - 2025: April 20
     * - 2026: April 5
     * - 2027: March 28
     * - 2028: April 16
     */
    public function calculateEasterSunday(int $year): DateTime {
        // Gauss algorithm for Easter calculation
        $a = $year % 19;
        $b = intdiv($year, 100);
        $c = $year % 100;
        $d = intdiv($b, 4);
        $e = $b % 4;
        $f = intdiv($b + 8, 25);
        $g = intdiv($b - $f + 1, 3);
        $h = (19 * $a + $b - $d - $g + 15) % 30;
        $i = intdiv($c, 4);
        $k = $c % 4;
        $l = (32 + 2 * $e + 2 * $i - $h - $k) % 7;
        $m = intdiv($a + 11 * $h + 22 * $l, 451);
        $month = intdiv($h + $l - 7 * $m + 114, 31);
        $day = (($h + $l - 7 * $m + 114) % 31) + 1;

        return new DateTime("$year-$month-$day");
    }

    /**
     * Create and save a holiday
     *
     * @param float $scope 1.0 = full day, 0.5 = half day
     */
    private function buildHoliday(int $year, int $month, int $day, string $name, string $federalState, float $scope = 1.0): Holiday {
        $holiday = new Holiday();
        $holiday->setDate(new DateTime("$year-$month-$day"));
        $holiday->setName($name);
        $holiday->setFederalState($federalState);
        $holiday->setScopeValue($scope);
        $holiday->setYear($year);
        $holiday->setCreatedAt(new DateTime());
        return $holiday;
    }

    private function createHoliday(int $year, int $month, int $day, string $name, string $federalState, float $scope = 1.0): Holiday {
        $holiday = $this->buildHoliday($year, $month, $day, $name, $federalState, $scope);

        // PostgreSQL refuses every further query after a failed insert unless it is undone first.
        $this->db->beginTransaction();
        try {
            $created = $this->holidayMapper->insert($holiday);
            $this->db->commit();
            return $created;
        } catch (\Throwable $e) {
            $this->db->rollBack();
            // #438 review: the (date, federal_state) unique index can already be
            // taken by a manual holiday on the same date, or by a concurrent
            // first-time generation. Treat as already present instead of failing.
            if ($e instanceof DbException && $e->getReason() === DbException::REASON_UNIQUE_CONSTRAINT_VIOLATION) {
                try {
                    return $this->holidayMapper->findByDateAndState($holiday->getDate(), $federalState);
                } catch (DoesNotExistException) {
                    // Conflicting row not yet visible to this transaction (e.g. an
                    // uncommitted concurrent insert). Surface the original error
                    // rather than an unrelated "not found".
                    throw $e;
                }
            }
            throw $e;
        }
    }

    /**
     * Check if a holiday applies to a specific federal state
     */
    private function isHolidayInState(array $config, string $federalState): bool {
        if (isset($config['all']) && $config['all']) {
            return true;
        }

        if (isset($config['states']) && in_array($federalState, $config['states'])) {
            return true;
        }

        return false;
    }

    /**
     * Count holidays in a date range for a federal state
     */
    public function countHolidaysInRange(DateTime $startDate, DateTime $endDate, string $federalState): int {
        return $this->holidayMapper->countHolidaysInRange($startDate, $endDate, $federalState);
    }

    /**
     * Get holidays in a date range for a federal state
     *
     * @return Holiday[]
     */
    public function findHolidaysInRange(DateTime $startDate, DateTime $endDate, string $federalState): array {
        $this->ensureHolidaysForRange($startDate, $endDate, $federalState);
        return $this->holidayMapper->findHolidaysInRange($startDate, $endDate, $federalState);
    }

    /**
     * Check if holidays exist for a year and state
     */
    public function existsForYearAndState(int $year, string $federalState): bool {
        return $this->holidayMapper->existsForYearAndState($year, $federalState);
    }

    /**
     * Get all federal states
     */
    public function getFederalStates(): array {
        return Employee::FEDERAL_STATES;
    }

    /**
     * Create a manual holiday for multiple federal states
     *
     * @param float $scope 1.0 = full day, 0.5 = half day
     * @return Holiday[]
     * @throws \Exception if holiday already exists for any state
     */
    public function createManual(string $date, string $name, array $federalStates, float $scope, string $currentUserId): array {
        $dateObj = new DateTime($date);
        $year = (int)$dateObj->format('Y');
        $holidays = [];

        // Check for existing holidays first
        $existingStates = [];
        foreach ($federalStates as $federalState) {
            if ($this->holidayMapper->isHoliday($dateObj, $federalState)) {
                $existingStates[] = $federalState;
            }
        }

        if (!empty($existingStates)) {
            $stateNames = array_map(fn($s) => Employee::FEDERAL_STATES[$s] ?? $s, $existingStates);
            throw new \Exception(
                sprintf(
                    'Für das Datum %s existiert bereits ein Feiertag in: %s',
                    $dateObj->format('d.m.Y'),
                    implode(', ', $stateNames)
                )
            );
        }

        foreach ($federalStates as $federalState) {
            $holiday = new Holiday();
            $holiday->setDate($dateObj);
            $holiday->setName($name);
            $holiday->setFederalState($federalState);
            $holiday->setScopeValue($scope);
            $holiday->setYear($year);
            $holiday->setIsManual(true);
            $holiday->setCreatedAt(new DateTime());

            $holidays[] = $this->holidayMapper->insert($holiday);
        }

        $this->auditLogService->logCreate($currentUserId, 'holiday', null, [
            'date' => $date,
            'name' => $name,
            'federalStates' => $federalStates,
            'scope' => $scope,
            'isManual' => true,
        ]);

        return $holidays;
    }

    /**
     * Update an existing holiday
     *
     * @param float $scope 1.0 = full day, 0.5 = half day
     */
    public function update(int $id, string $date, string $name, float $scope, string $currentUserId): Holiday {
        $holiday = $this->holidayMapper->find($id);
        $oldData = $holiday->jsonSerialize();

        if (!$holiday->getIsManual()) {
            $holiday->setAutoOriginDate(clone $holiday->getDate());
            $holiday->setIsManual(true);
        }

        $dateObj = new DateTime($date);
        $holiday->setDate($dateObj);
        $holiday->setName($name);
        $holiday->setScopeValue($scope);
        $holiday->setYear((int)$dateObj->format('Y'));

        $updated = $this->holidayMapper->update($holiday);

        $this->auditLogService->logUpdate($currentUserId, 'holiday', $id, $oldData, $updated->jsonSerialize());

        return $updated;
    }

    /**
     * Delete a holiday
     */
    public function delete(int $id, string $currentUserId): void {
        $holiday = $this->holidayMapper->find($id);
        $oldData = $holiday->jsonSerialize();

        $autoDate = $holiday->getIsManual() ? $holiday->getAutoOriginDate() : $holiday->getDate();
        $this->db->beginTransaction();
        try {
            if ($autoDate !== null) {
                $this->skipMapper->remember($autoDate, $holiday->getFederalState());
            }
            $this->holidayMapper->delete($holiday);
            $this->db->commit();
        } catch (\Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }

        $this->auditLogService->logDelete($currentUserId, 'holiday', $id, $oldData);
    }

    /**
     * Find all holidays for a year (across all federal states)
     *
     * @return Holiday[]
     */
    public function findByYear(int $year): array {
        return $this->holidayMapper->findByYear($year);
    }
}
