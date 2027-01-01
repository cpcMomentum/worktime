<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\AuditLog;
use OCA\WorkTime\Db\OvertimePayout;
use OCA\WorkTime\Db\OvertimePayoutMapper;
use OCA\WorkTime\Notification\NotificationService;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;
use OCP\IL10N;

class OvertimePayoutService {

    public function __construct(
        private OvertimePayoutMapper $mapper,
        private AuditLogService $auditLogService,
        private OvertimeCalculationService $overtimeCalc,
        private NotificationService $notifications,
        private IDBConnection $db,
        private IL10N $l,
    ) {
    }

    /**
     * @return OvertimePayout[]
     */
    public function findByEmployeeAndYear(int $employeeId, int $year): array {
        return $this->mapper->findByEmployeeAndYear($employeeId, $year);
    }

    /**
     * @return OvertimePayout[]
     */
    public function findByYear(int $year): array {
        return $this->mapper->findByYear($year);
    }

    public function getPaidOutMinutes(int $employeeId, int $year): int {
        return $this->mapper->sumMinutesByEmployeeAndYear($employeeId, $year);
    }

    /**
     * Record an overtime payout. Reduces the overtime balance of the year the
     * payout is dated in.
     *
     * @throws \InvalidArgumentException on invalid input
     */
    public function create(
        int $employeeId,
        DateTime $payoutDate,
        int $minutes,
        string $note,
        string $currentUserId,
        string $kind = OvertimePayout::KIND_PAYOUT,
        bool $announce = true,
    ): OvertimePayout {
        if (!in_array($kind, OvertimePayout::KINDS, true)) {
            throw new \InvalidArgumentException('Unknown deduction kind.');
        }
        if ($minutes <= 0) {
            throw new \InvalidArgumentException('Die auszuzahlenden Stunden müssen größer als 0 sein.');
        }
        if (mb_strlen(trim($note)) < 10) {
            throw new \InvalidArgumentException('Bitte einen Grund mit mindestens 10 Zeichen angeben.');
        }

        $year = (int)$payoutDate->format('Y');

        $payout = new OvertimePayout();
        $payout->setEmployeeId($employeeId);
        $payout->setPayoutDate($payoutDate);
        $payout->setMinutes($minutes);
        $payout->setNote(trim($note));
        $payout->setKind($kind);
        $payout->setCreatedBy($currentUserId);
        $payout->setCreatedAt(new DateTime());
        $payout->setUpdatedAt(new DateTime());

        // A direct POST can bypass the frontend cap, so check the balance under the employee lock.
        $this->db->beginTransaction();
        try {
            $this->lockEmployeeRow($employeeId);

            $balanceStart = $this->overtimeCalc->getTimeBalanceStart($employeeId);
            if ($balanceStart !== null && $payoutDate < $balanceStart) {
                throw new \InvalidArgumentException($this->l->t('Das Datum liegt vor dem Beginn des Stundenkontos (%s). Eine Auszahlung davor würde nicht zählen.', [(new ReportFormatter($this->l))->date($balanceStart)]));
            }

            $available = $this->overtimeCalc->getNetOvertimeMinutes($employeeId, $year);
            if ($minutes > $available) {
                throw new \InvalidArgumentException(sprintf(
                    'Die Auszahlung (%d Min.) überschreitet den verfügbaren Überstundensaldo (%d Min.).',
                    $minutes,
                    $available
                ));
            }

            $result = $this->mapper->insert($payout);

            $this->auditLogService->logCreate(
                $currentUserId, AuditLog::ENTITY_OVERTIME_PAYOUT, $result->getId(),
                $result->jsonSerialize()
            );

            $this->db->commit();
        } catch (\Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }

        if ($announce) {
            $this->announce($result);
        }

        return $result;
    }

    // Separate for callers with an outer transaction: a message cannot be rolled back.
    public function announce(OvertimePayout $payout): void {
        if ($payout->getKind() === OvertimePayout::KIND_PAYOUT) {
            $this->notifications->notifyOvertimePayout($payout);
        }
    }

    protected function lockEmployeeRow(int $employeeId): void {
        // SQLite rejects FOR UPDATE; with one writer at a time a racing payout fails instead of overdrawing.
        if ($this->db->getDatabaseProvider() === IDBConnection::PLATFORM_SQLITE) {
            return;
        }
        $qb = $this->db->getQueryBuilder();
        $qb->select('id')
            ->from('wt_employees')
            ->where($qb->expr()->eq('id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)))
            ->forUpdate();
        $qb->executeQuery()->closeCursor();
    }

    public function delete(int $id, string $currentUserId): void {
        try {
            $payout = $this->mapper->find($id);
        } catch (DoesNotExistException) {
            throw new NotFoundException($this->l->t('Überstunden-Auszahlung nicht gefunden.'));
        }
        $oldValues = $payout->jsonSerialize();

        $this->mapper->delete($payout);

        $this->auditLogService->logDelete(
            $currentUserId, AuditLog::ENTITY_OVERTIME_PAYOUT, $id, $oldValues
        );
        $this->notifications->withdrawOvertimePayout($id);
    }

    public function deleteByEmployeeId(int $employeeId): void {
        $this->mapper->deleteByEmployeeId($employeeId);
    }
}
