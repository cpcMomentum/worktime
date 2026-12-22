<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\IL10N;

// Only days whose resting state changes are checked against locked months, so an open spell stays editable.
class RestingPeriodService {

    public function __construct(
        private EmployeeMapper $employeeMapper,
        private TimeEntryService $timeEntryService,
        private AuditLogService $auditLogService,
        private IL10N $l,
        private UserTimeZone $timeZone,
    ) {
    }

    /**
     * @throws NotFoundException
     * @throws ValidationException
     */
    public function update(int $employeeId, ?string $restingFrom, ?string $restingUntil, string $currentUserId): Employee {
        try {
            $employee = $this->employeeMapper->find($employeeId);
        } catch (DoesNotExistException) {
            throw new NotFoundException($this->l->t('Mitarbeitende Person nicht gefunden.'));
        }
        $oldValues = $employee->jsonSerialize();
        $isResting = $employee->getIsActive() === 0;

        $from = $this->parse($restingFrom, 'restingFrom');
        $until = $this->parse($restingUntil, 'restingUntil');

        if ($from === null) {
            if ($isResting) {
                throw ValidationException::fromSingleError('restingFrom', $this->l->t('Der Mitarbeiter ist noch ruhend. Zum Entfernen des Zeitraums zuerst reaktivieren.'));
            }
            $until = null;
        } elseif ($isResting && $until !== null) {
            throw ValidationException::fromSingleError('restingUntil', $this->l->t('Solange der Mitarbeiter ruhend ist, bleibt das Ende offen. Das Ende entsteht beim Reaktivieren.'));
        } elseif (!$isResting && $until === null) {
            throw ValidationException::fromSingleError('restingUntil', $this->l->t('Bitte ein Ende des Ruhezeitraums angeben.'));
        } elseif ($until !== null && $until < $from) {
            throw ValidationException::fromSingleError('restingUntil', $this->l->t('Das Ende darf nicht vor dem Beginn liegen.'));
        }

        $this->assertChangedDaysUnlocked($employeeId, $employee->getRestingFrom(), $employee->getRestingUntil(), $from, $until);

        $employee->setRestingFrom($from);
        $employee->setRestingUntil($until);
        $employee->setUpdatedAt(new DateTime());
        $employee = $this->employeeMapper->update($employee);

        $this->auditLogService->logUpdate($currentUserId, 'employee', $employeeId, $oldValues, $employee->jsonSerialize());

        return $employee;
    }

    private function parse(?string $date, string $field): ?DateTime {
        if ($date === null || $date === '') {
            return null;
        }
        $parsed = DateTime::createFromFormat('!Y-m-d', $date);
        $errors = DateTime::getLastErrors();
        if ($parsed === false || ($errors !== false && ($errors['warning_count'] > 0 || $errors['error_count'] > 0))) {
            throw ValidationException::fromSingleError($field, $this->l->t('Ungültiges Datum. Erwartet wird JJJJ-MM-TT.'));
        }
        return $parsed;
    }

    public function assertChangedDaysUnlocked(int $employeeId, ?DateTime $oldFrom, ?DateTime $oldUntil, ?DateTime $newFrom, ?DateTime $newUntil): void {
        $locked = [];
        foreach ($this->changedRanges($oldFrom, $oldUntil, $newFrom, $newUntil) as [$start, $end]) {
            foreach ($this->timeEntryService->reopenableLockedMonthsInRange($employeeId, $start, $end) as [$year, $month]) {
                $locked[sprintf('%04d-%02d', $year, $month)] = sprintf('%02d/%04d', $month, $year);
            }
        }
        if ($locked !== []) {
            ksort($locked);
            throw ValidationException::fromSingleError('restingFrom', $this->l->t(
                'Die Änderung betrifft abgeschlossene oder genehmigte Monate (%s). Diese zuerst wieder öffnen.',
                [implode(', ', $locked)]
            ));
        }
    }

    /** @return list<array{0: DateTime, 1: DateTime}> days switching resting state; an open end counts up to today */
    private function changedRanges(?DateTime $oldFrom, ?DateTime $oldUntil, ?DateTime $newFrom, ?DateTime $newUntil): array {
        $today = LocalDate::today($this->timeZone->getTimeZone());
        $old = $oldFrom !== null ? [$oldFrom, $oldUntil ?? $today] : null;
        $new = $newFrom !== null ? [$newFrom, $newUntil ?? $today] : null;

        if ($old === null || $new === null) {
            return $this->nonEmpty([$old ?? $new]);
        }
        if ($old[1] < $new[0] || $new[1] < $old[0]) {
            return $this->nonEmpty([$old, $new]);
        }

        $ranges = [];
        if ($old[0] != $new[0]) {
            $ranges[] = [min($old[0], $new[0]), (clone max($old[0], $new[0]))->modify('-1 day')];
        }
        if ($old[1] != $new[1]) {
            $ranges[] = [(clone min($old[1], $new[1]))->modify('+1 day'), max($old[1], $new[1])];
        }
        return $this->nonEmpty($ranges);
    }

    /** @return list<array{0: DateTime, 1: DateTime}> the month lookup checks the start month even for an inverted range */
    private function nonEmpty(array $ranges): array {
        return array_values(array_filter($ranges, static fn (?array $r): bool => $r !== null && $r[0] <= $r[1]));
    }
}
