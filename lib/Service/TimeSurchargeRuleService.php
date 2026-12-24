<?php

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\TimeSurchargeRule;
use OCA\WorkTime\Db\TimeSurchargeRuleMapper;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\License\FeatureMonths;
use OCP\IL10N;

// Eigene Klasse statt in TimeSurchargeService: die Sperrprüfung braucht TimeEntryService, und der hängt über die Rechnung an TimeSurchargeService.
class TimeSurchargeRuleService {

    private const MAX_BASIS_POINTS = 100000;
    private const EARLIEST_CHECKED_DAY = '1970-01-01';
    private const TIME_PATTERN = '/^([01]\d|2[0-3]):[0-5]\d$/';
    private const MAX_ROWS = 50;
    private const MAX_YEARS_AHEAD = 10;

    public function __construct(
        private readonly TimeSurchargeRuleMapper $mapper,
        private readonly EntitlementService $entitlements,
        private readonly TimeEntryService $timeEntryService,
        private readonly EmployeeMapper $employeeMapper,
        private readonly FeatureMonths $featureMonths,
        private readonly AuditLogService $auditLogService,
        private readonly IL10N $l,
        private readonly UserTimeZone $timeZone,
    ) {
    }

    /** @return array{licensed: bool, rules: list<array<string, mixed>>} */
    public function list(): array {
        return [
            'licensed' => $this->entitlements->hasFeature(TimeSurchargeService::FLAG),
            'rules' => array_map(static fn (TimeSurchargeRule $rule): array => $rule->jsonSerialize(), $this->mapper->findAll()),
        ];
    }

    /** @param list<array<string, mixed>> $rows one row per category, each with its own valid-from */
    public function save(string $userId, array $rows): void {
        if (!$this->entitlements->hasFeature(TimeSurchargeService::FLAG)) {
            throw new ForbiddenException($this->l->t('Zeitzuschläge sind Teil von WerkPlus'));
        }

        if (count($rows) > self::MAX_ROWS) {
            throw ValidationException::fromSingleError('rules', $this->l->t('Zu viele Zeilen auf einmal.'));
        }

        $existing = $this->mapper->findAll();
        $changes = [];
        $seen = [];
        foreach ($rows as $row) {
            $parsed = $this->parse(is_array($row) ? $row : []);
            $key = $parsed['category'] . '|' . $parsed['validFrom']->format('Y-m-d');
            if (isset($seen[$key])) {
                throw ValidationException::fromSingleError('validFrom', $this->l->t('Eine Kategorie kann je Datum nur einen Satz haben.'));
            }
            $seen[$key] = true;
            [$current, $sameDay, $next] = self::neighbours($existing, $parsed['category'], $parsed['validFrom']);
            if ($current === null ? $parsed['basisPoints'] === 0 : self::sameValues($current, $parsed)) {
                continue;
            }
            $end = $next !== null ? (clone $next->getValidFrom())->modify('-1 day') : max($this->today(), $parsed['validFrom']);
            $changes[] = [$parsed, $sameDay, $end];
        }

        foreach ($changes as [$parsed, , $end]) {
            $this->assertUnlocked($parsed['validFrom'], $end);
        }

        foreach ($changes as [$parsed, $sameDay]) {
            $rule = $sameDay ?? new TimeSurchargeRule();
            $old = $sameDay?->jsonSerialize();
            $rule->setCategory($parsed['category']);
            $rule->setValidFrom($parsed['validFrom']);
            $rule->setBasisPoints($parsed['basisPoints']);
            $rule->setWindowStart($parsed['windowStart']);
            $rule->setWindowEnd($parsed['windowEnd']);
            if ($sameDay === null) {
                $rule->setCreatedBy($userId);
                $rule->setCreatedAt(new DateTime());
                $rule = $this->mapper->insert($rule);
                $this->auditLogService->logCreate($userId, 'time_surcharge_rule', $rule->getId(), $rule->jsonSerialize());
            } else {
                $rule = $this->mapper->update($rule);
                $this->auditLogService->logUpdate($userId, 'time_surcharge_rule', $rule->getId(), $old ?? [], $rule->jsonSerialize());
            }
        }
    }

    protected function today(): DateTime {
        return LocalDate::today($this->timeZone->getDefaultTimeZone());
    }

    /**
     * @param array<string, mixed> $row
     * @return array{category: string, validFrom: DateTime, basisPoints: int, windowStart: ?string, windowEnd: ?string}
     */
    private function parse(array $row): array {
        $category = $row['category'] ?? null;
        if (!is_string($category) || !in_array($category, TimeSurchargeRule::CATEGORIES, true)) {
            throw ValidationException::fromSingleError('category', $this->l->t('Unbekannte Art des Zeitzuschlags.'));
        }

        $percent = $row['percent'] ?? null;
        $raw = is_numeric($percent) && !is_bool($percent) ? round((float)$percent * 100, 6) : -1.0;
        if ($raw < 0 || $raw > self::MAX_BASIS_POINTS || $raw != floor($raw)) {
            throw ValidationException::fromSingleError('percent', $this->l->t('Der Zuschlag muss zwischen 0 und %s %% liegen, mit höchstens zwei Nachkommastellen.', [(string)(self::MAX_BASIS_POINTS / 100)]));
        }

        $start = self::time($row['windowStart'] ?? null);
        $end = self::time($row['windowEnd'] ?? null);
        if ($start === false || $end === false || ($start === null) !== ($end === null)) {
            throw ValidationException::fromSingleError('window', $this->l->t('Das Zeitfenster braucht Beginn und Ende im Format HH:MM, oder keines von beiden.'));
        }
        if ($category === 'night' && ($start === null || $start === $end)) {
            throw ValidationException::fromSingleError('window', $this->l->t('Für den Nachtzuschlag ist ein Zeitfenster mit unterschiedlichem Beginn und Ende nötig.'));
        }

        $validFromRaw = $row['validFrom'] ?? null;
        $validFrom = is_string($validFromRaw) ? DateTime::createFromFormat('!Y-m-d', $validFromRaw) : false;
        $latest = (clone $this->today())->modify('+' . self::MAX_YEARS_AHEAD . ' years');
        if ($validFrom === false || $validFrom->format('Y-m-d') !== $validFromRaw || $validFrom < new DateTime(self::EARLIEST_CHECKED_DAY) || $validFrom > $latest) {
            throw ValidationException::fromSingleError('validFrom', $this->l->t('Ungültiges Datum. Erwartet wird JJJJ-MM-TT.'));
        }

        return ['category' => $category, 'validFrom' => $validFrom, 'basisPoints' => (int)$raw, 'windowStart' => $start, 'windowEnd' => $end];
    }

    private static function time(mixed $value): string|false|null {
        if ($value === null || $value === '') {
            return null;
        }
        return is_string($value) && preg_match(self::TIME_PATTERN, $value) === 1 ? $value : false;
    }

    /**
     * @param TimeSurchargeRule[] $rules
     * @return array{0: ?TimeSurchargeRule, 1: ?TimeSurchargeRule, 2: ?TimeSurchargeRule} in force on the day, starting that day, next one
     */
    private static function neighbours(array $rules, string $category, DateTime $validFrom): array {
        $current = null;
        $sameDay = null;
        $next = null;
        $day = $validFrom->format('Y-m-d');
        foreach ($rules as $rule) {
            if ($rule->getCategory() !== $category) {
                continue;
            }
            $from = $rule->getValidFrom()->format('Y-m-d');
            if ($from <= $day && ($current === null || $from > $current->getValidFrom()->format('Y-m-d'))) {
                $current = $rule;
            }
            if ($from === $day) {
                $sameDay = $rule;
            }
            if ($from > $day && ($next === null || $from < $next->getValidFrom()->format('Y-m-d'))) {
                $next = $rule;
            }
        }
        return [$current, $sameDay, $next];
    }

    /** @param array{basisPoints: int, windowStart: ?string, windowEnd: ?string} $parsed */
    private static function sameValues(TimeSurchargeRule $rule, array $parsed): bool {
        return $rule->getBasisPoints() === $parsed['basisPoints']
            && $rule->getWindowStart() === $parsed['windowStart']
            && $rule->getWindowEnd() === $parsed['windowEnd'];
    }

    /** @throws ValidationException */
    private function assertUnlocked(DateTime $start, DateTime $end): void {
        $today = $this->today();
        $firstMonth = $this->featureMonths->markedMonths(TimeSurchargeService::FLAG)[0] ?? $today->format('Y-m');
        $start = max($start, new DateTime($firstMonth . '-01'));
        $end = min($end, $today);
        if ($start > $end) {
            return;
        }
        $locked = [];
        foreach ($this->employeeMapper->findAll() as $employee) {
            foreach ($this->timeEntryService->reopenableLockedMonthsInRange($employee->getId(), $start, $end) as [$year, $month]) {
                $locked[sprintf('%04d-%02d', $year, $month)] = sprintf('%02d/%04d', $month, $year);
            }
        }
        if ($locked !== []) {
            ksort($locked);
            throw ValidationException::fromSingleError('validFrom', $this->l->t(
                'Die Änderung betrifft abgeschlossene oder genehmigte Monate (%s). Diese zuerst wieder öffnen oder den Satz ab einem späteren Datum festlegen.',
                [implode(', ', $locked)],
            ));
        }
    }
}
