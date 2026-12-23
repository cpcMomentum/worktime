<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\WorkSchedule;
use OCA\WorkTime\License\EntitlementService;
use OCP\IL10N;

// Eigene Klasse statt in WorkScheduleService: die Sperrprüfung braucht TimeEntryService, und der hängt über PDF und Rechnung am Profil-Service.
class IncludedOvertimeGuard {

    public const FLAG = 'wt_overtime_flat';
    private const MAX_MINUTES = 12000;
    private const EARLIEST_CHECKED_DAY = '1970-01-01';

    public function __construct(
        private readonly EntitlementService $entitlements,
        private readonly TimeEntryService $timeEntryService,
        private readonly WorkScheduleService $workScheduleService,
        private readonly IL10N $l,
        private readonly UserTimeZone $timeZone,
    ) {
    }

    public function isLicensed(): bool {
        return $this->entitlements->hasFeature(self::FLAG);
    }

    /** @return array{minutes: int, basisPoints: int} without WerkPlus or input the predecessor's values */
    public function forCreate(int $employeeId, DateTime $validFrom, mixed $minutes, mixed $percent): array {
        $schedules = $this->sorted($employeeId);
        $previous = null;
        foreach ($schedules as $schedule) {
            if ($schedule->getValidFrom() < $validFrom) {
                $previous = $schedule;
            }
        }
        $current = self::values($previous);
        if (($minutes === null && $percent === null) || !$this->isLicensed()) {
            return $current;
        }
        $new = $this->parse($minutes, $percent);
        if ($new !== $current) {
            $this->assertUnlocked($employeeId, $validFrom, $this->rangeEnd($schedules, $validFrom));
        }
        return $new;
    }

    /** @return array{minutes: int, basisPoints: int}|null null keeps the stored values */
    public function forUpdate(int $employeeId, WorkSchedule $schedule, mixed $minutes, mixed $percent): ?array {
        if (($minutes === null && $percent === null) || !$this->isLicensed()) {
            return null;
        }
        $new = $this->parse($minutes, $percent);
        if ($new !== self::values($schedule)) {
            $this->assertUnlocked($employeeId, $schedule->getValidFrom(), $this->rangeEnd($this->sorted($employeeId), $schedule->getValidFrom()));
        }
        return $new;
    }

    // Unabhängig von der Lizenz: vermerkte Monate behalten die Regel auch nach dem Lizenzende.
    public function forDelete(int $employeeId, WorkSchedule $schedule): void {
        $schedules = $this->sorted($employeeId);
        $previous = null;
        foreach ($schedules as $candidate) {
            if ($candidate->getValidFrom() < $schedule->getValidFrom()) {
                $previous = $candidate;
            }
        }
        if (self::values($previous) !== self::values($schedule)) {
            $this->assertUnlocked($employeeId, $schedule->getValidFrom(), $this->rangeEnd($schedules, $schedule->getValidFrom()));
        }
    }

    protected function today(): DateTime {
        return LocalDate::today($this->timeZone->getDefaultTimeZone());
    }

    /** @return array{minutes: int, basisPoints: int} */
    private static function values(?WorkSchedule $schedule): array {
        return [
            'minutes' => (int)($schedule?->getIncludedOvertimeMinutes() ?? 0),
            'basisPoints' => (int)($schedule?->getIncludedOvertimeBasisPoints() ?? 0),
        ];
    }

    /** @return array{minutes: int, basisPoints: int} */
    private function parse(mixed $minutes, mixed $percent): array {
        $minutesValue = $minutes === null || $minutes === '' ? 0 : filter_var($minutes, FILTER_VALIDATE_INT, ['options' => ['min_range' => 0, 'max_range' => self::MAX_MINUTES]]);
        if ($minutesValue === false || is_bool($minutes)) {
            throw ValidationException::fromSingleError('includedOvertime', $this->l->t('Die abgegoltenen Stunden müssen zwischen 0 und 200 je Monat liegen.'));
        }
        $basisPoints = 0;
        if ($percent !== null && $percent !== '') {
            $raw = is_numeric($percent) && !is_bool($percent) ? round((float)$percent * 100, 6) : -1.0;
            if ($raw < 0 || $raw > 10000 || $raw != floor($raw)) {
                throw ValidationException::fromSingleError('includedOvertime', $this->l->t('Der Prozentsatz muss zwischen 0 und 100 liegen, mit höchstens zwei Nachkommastellen.'));
            }
            $basisPoints = (int)$raw;
        }
        if ($minutesValue > 0 && $basisPoints > 0) {
            throw ValidationException::fromSingleError('includedOvertime', $this->l->t('Bitte entweder Stunden oder einen Prozentsatz angeben, nicht beides.'));
        }
        return ['minutes' => $minutesValue, 'basisPoints' => $basisPoints];
    }

    /** @return list<WorkSchedule> */
    private function sorted(int $employeeId): array {
        $schedules = $this->workScheduleService->findByEmployee($employeeId);
        usort($schedules, static fn (WorkSchedule $a, WorkSchedule $b): int => $a->getValidFrom() <=> $b->getValidFrom());
        return $schedules;
    }

    /** @param list<WorkSchedule> $schedules */
    private function rangeEnd(array $schedules, DateTime $validFrom): DateTime {
        foreach ($schedules as $schedule) {
            if ($schedule->getValidFrom() > $validFrom) {
                return (clone $schedule->getValidFrom())->modify('-1 day');
            }
        }
        return max($this->today(), $validFrom);
    }

    /** @throws ValidationException */
    private function assertUnlocked(int $employeeId, DateTime $start, DateTime $end): void {
        $start = max($start, new DateTime(self::EARLIEST_CHECKED_DAY));
        $locked = [];
        foreach ($this->timeEntryService->reopenableLockedMonthsInRange($employeeId, $start, $end) as [$year, $month]) {
            $locked[] = sprintf('%02d/%04d', $month, $year);
        }
        if ($locked !== []) {
            throw ValidationException::fromSingleError('includedOvertime', $this->l->t(
                'Die Änderung betrifft abgeschlossene oder genehmigte Monate (%s). Diese zuerst wieder öffnen oder ein neues Profil ab einem späteren Datum anlegen.',
                [implode(', ', $locked)],
            ));
        }
    }
}
