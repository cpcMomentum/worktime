<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\YearlyCarryover;
use OCA\WorkTime\Db\YearlyCarryoverMapper;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\DB\Exception as DbException;
use OCP\IL10N;

class YearlyCarryoverService {

    public function __construct(
        private YearlyCarryoverMapper $mapper,
        private AuditLogService $auditLogService,
        private IL10N $l,
        private EmployeeMapper $employeeMapper,
    ) {
    }

    /** Up to the year of the time balance start the opening balance replaces the carried over hours; vacation still counts. */
    public function isReplacedByOpeningBalance(int $employeeId, int $year): bool {
        try {
            $start = $this->employeeMapper->find($employeeId)->getTimeBalanceStartDate();
        } catch (DoesNotExistException) {
            return false;
        }
        return $start !== null && $year <= (int)$start->format('Y');
    }

    private function assertHoursUnchangedBeforeStart(int $employeeId, int $year, int $storedMinutes, int $minutes): void {
        if ($minutes !== $storedMinutes && $this->isReplacedByOpeningBalance($employeeId, $year)) {
            throw new \RuntimeException($this->l->t('Für dieses Jahr gilt der Anfangsbestand des Stundenkontos. Übertragene Überstunden lassen sich hier nicht ändern.'));
        }
    }

    /**
     * @return YearlyCarryover[]
     */
    public function findByEmployee(int $employeeId): array {
        return $this->mapper->findByEmployee($employeeId);
    }

    /**
     * @return YearlyCarryover[]
     */
    public function findByYear(int $year): array {
        return $this->mapper->findByYear($year);
    }

    /**
     * @return YearlyCarryover[]
     */
    public function findActiveByYear(int $year): array {
        return $this->mapper->findActiveByYear($year);
    }

    public function find(int $id): YearlyCarryover {
        try {
            return $this->mapper->find($id);
        } catch (DoesNotExistException) {
            throw new NotFoundException($this->l->t('Übertrag nicht gefunden.'));
        }
    }

    public function findByEmployeeAndYear(int $employeeId, int $year): ?YearlyCarryover {
        try {
            return $this->mapper->findByEmployeeAndYear($employeeId, $year);
        } catch (DoesNotExistException) {
            return null;
        }
    }

    public function findActiveByEmployeeAndYear(int $employeeId, int $year): ?YearlyCarryover {
        try {
            return $this->mapper->findActiveByEmployeeAndYear($employeeId, $year);
        } catch (DoesNotExistException) {
            return null;
        }
    }

    public function getOvertimeCarryoverMinutes(int $employeeId, int $year): int {
        $carryover = $this->findActiveByEmployeeAndYear($employeeId, $year);
        return $carryover ? $carryover->getOvertimeMinutes() : 0;
    }

    public function getVacationCarryoverDays(int $employeeId, int $year): float {
        $carryover = $this->findActiveByEmployeeAndYear($employeeId, $year);
        return $carryover ? $carryover->getVacationDaysFloat() : 0.0;
    }

    /** First year whose booked carryover contains days of the range, null when none does. */
    public function bookedCarryoverYear(int $employeeId, DateTime $start, DateTime $end): ?int {
        for ($year = (int)$start->format('Y') + 1; $year <= (int)$end->format('Y') + 1; $year++) {
            if ($this->findActiveByEmployeeAndYear($employeeId, $year)?->isLocked()) {
                return $year;
            }
        }
        return null;
    }

    /**
     * Create or update a carryover (auto-save). Locked records cannot be modified.
     */
    public function upsert(
        int $employeeId,
        int $year,
        int $overtimeMinutes,
        float $vacationDays,
        ?string $note,
        string $currentUserId,
    ): YearlyCarryover {
        $existing = $this->findActiveByEmployeeAndYear($employeeId, $year);
        $this->assertHoursUnchangedBeforeStart($employeeId, $year, $existing?->getOvertimeMinutes() ?? 0, $overtimeMinutes);

        if ($existing === null) {
            try {
                return $this->insertActive($employeeId, $year, $overtimeMinutes, $vacationDays, $note, $currentUserId);
            } catch (DbException $e) {
                // A parallel auto-save created the active row first (#889). The
                // unique index rejected ours, so update that row instead.
                if ($e->getReason() !== DbException::REASON_UNIQUE_CONSTRAINT_VIOLATION) {
                    throw $e;
                }
                $existing = $this->findActiveByEmployeeAndYear($employeeId, $year);
                if ($existing === null) {
                    throw $e;
                }
            }
        }

        if ($existing->isLocked()) {
            throw new \RuntimeException($this->l->t('Der Übertrag ist gesperrt und kann nicht geändert werden. Zum Ändern muss er storniert und durch einen neuen ersetzt werden.'));
        }

        $oldValues = $existing->jsonSerialize();
        $existing->setOvertimeMinutes($overtimeMinutes);
        $existing->setVacationDays(number_format($vacationDays, 1, '.', ''));
        $existing->setNote($note);
        $existing->setUpdatedAt(new DateTime());

        $result = $this->mapper->update($existing);

        $this->auditLogService->logUpdate(
            $currentUserId, 'yearly_carryover', $result->getId(),
            $oldValues, $result->jsonSerialize()
        );

        return $result;
    }

    /**
     * @throws DbException on a unique-index violation (an active row already exists)
     */
    private function insertActive(
        int $employeeId,
        int $year,
        int $overtimeMinutes,
        float $vacationDays,
        ?string $note,
        string $currentUserId,
    ): YearlyCarryover {
        $carryover = new YearlyCarryover();
        $carryover->setEmployeeId($employeeId);
        $carryover->setYear($year);
        $carryover->setOvertimeMinutes($overtimeMinutes);
        $carryover->setVacationDays(number_format($vacationDays, 1, '.', ''));
        $carryover->setNote($note);
        $carryover->setCreatedBy($currentUserId);
        $carryover->setCreatedAt(new DateTime());
        $carryover->setUpdatedAt(new DateTime());

        $result = $this->mapper->insert($carryover);

        $this->auditLogService->logCreate(
            $currentUserId, 'yearly_carryover', $result->getId(),
            $result->jsonSerialize()
        );

        return $result;
    }

    /**
     * Lock a carryover ("Übertrag durchführen") — makes it immutable.
     */
    public function lock(int $id, string $currentUserId): YearlyCarryover {
        $carryover = $this->mapper->find($id);

        if ($carryover->isCancelled()) {
            throw new \RuntimeException($this->l->t('Ein stornierter Übertrag kann nicht gesperrt werden.'));
        }

        if ($carryover->isLocked()) {
            return $carryover;
        }

        $oldValues = $carryover->jsonSerialize();
        $carryover->setLockedAt(new DateTime());
        $carryover->setUpdatedAt(new DateTime());

        $result = $this->mapper->update($carryover);

        $this->auditLogService->logUpdate(
            $currentUserId, 'yearly_carryover', $result->getId(),
            $oldValues, $result->jsonSerialize()
        );

        return $result;
    }

    /**
     * Cancel a locked carryover and create a replacement with corrected values.
     */
    public function cancelAndReplace(
        int $id,
        int $overtimeMinutes,
        float $vacationDays,
        string $reason,
        string $currentUserId,
    ): YearlyCarryover {
        $existing = $this->mapper->find($id);

        if ($existing->isCancelled()) {
            throw new \RuntimeException($this->l->t('Der Übertrag ist bereits storniert.'));
        }

        if (!$existing->isLocked()) {
            throw new \RuntimeException($this->l->t('Nur gesperrte Übertragungen müssen storniert werden. Ungesperrte können direkt bearbeitet werden.'));
        }

        $this->assertHoursUnchangedBeforeStart($existing->getEmployeeId(), $existing->getYear(), $existing->getOvertimeMinutes(), $overtimeMinutes);

        $oldValues = $existing->jsonSerialize();
        $existing->setCancelledAt(new DateTime());
        $existing->setCancelledBy($currentUserId);
        // Free the active slot before the replacement takes it (#889).
        $existing->setActiveKey($existing->getId());
        $existing->setUpdatedAt(new DateTime());
        $this->mapper->update($existing);

        $this->auditLogService->logUpdate(
            $currentUserId, 'yearly_carryover', $existing->getId(),
            $oldValues, $existing->jsonSerialize()
        );

        $replacement = new YearlyCarryover();
        $replacement->setEmployeeId($existing->getEmployeeId());
        $replacement->setYear($existing->getYear());
        $replacement->setOvertimeMinutes($overtimeMinutes);
        $replacement->setVacationDays(number_format($vacationDays, 1, '.', ''));
        $replacement->setNote($reason);
        $replacement->setCreatedBy($currentUserId);
        $replacement->setCreatedAt(new DateTime());
        $replacement->setUpdatedAt(new DateTime());
        $replacement->setLockedAt(new DateTime());
        $replacement->setReplacesId($existing->getId());

        $result = $this->mapper->insert($replacement);

        $this->auditLogService->logCreate(
            $currentUserId, 'yearly_carryover', $result->getId(),
            $result->jsonSerialize()
        );

        return $result;
    }

    public function deleteByEmployeeId(int $employeeId): void {
        $this->mapper->deleteByEmployeeId($employeeId);
    }
}
