<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Db;

use OCP\AppFramework\Db\DoesNotExistException;
use OCP\AppFramework\Db\QBMapper;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;

/**
 * @template-extends QBMapper<DeletionRequest>
 */
class DeletionRequestMapper extends QBMapper {

    public function __construct(IDBConnection $db) {
        parent::__construct($db, 'wt_deletion_requests', DeletionRequest::class);
    }

    /**
     * @throws DoesNotExistException
     */
    public function find(int $id): DeletionRequest {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)));

        return $this->findEntity($qb);
    }

    /** @return DeletionRequest[] */
    public function findAll(): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')->from($this->getTableName())->orderBy('due_at', 'ASC')->addOrderBy('id', 'ASC');

        return $this->findEntities($qb);
    }

    public function existsForEmployee(int $employeeId): bool {
        $qb = $this->db->getQueryBuilder();
        $qb->select('id')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)));
        $result = $qb->executeQuery();
        $found = $result->fetchOne() !== false;
        $result->closeCursor();

        return $found;
    }

    /**
     * Confirming, withdrawing and the daily job all take the row away first, so only one of them wins.
     *
     * @return int 0 when the request was already decided
     */
    public function deleteById(int $id): int {
        $qb = $this->db->getQueryBuilder();
        $qb->delete($this->getTableName())
            ->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)));

        return $qb->executeStatement();
    }

    public function deleteByEmployeeId(int $employeeId): int {
        $qb = $this->db->getQueryBuilder();
        $qb->delete($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)));

        return $qb->executeStatement();
    }

    /** @return int 0 when another run already sent the reminder */
    public function markReminded(int $id, int $remindedAt, int $dueAt): int {
        $qb = $this->db->getQueryBuilder();
        $qb->update($this->getTableName())
            ->set('reminded_at', $qb->createNamedParameter($remindedAt, IQueryBuilder::PARAM_INT))
            ->set('due_at', $qb->createNamedParameter($dueAt, IQueryBuilder::PARAM_INT))
            ->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->isNull('reminded_at'));

        return $qb->executeStatement();
    }
}
