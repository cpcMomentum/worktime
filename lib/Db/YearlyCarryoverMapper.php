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
 * @template-extends QBMapper<YearlyCarryover>
 */
class YearlyCarryoverMapper extends QBMapper {

    public function __construct(IDBConnection $db) {
        parent::__construct($db, 'wt_yearly_carryover', YearlyCarryover::class);
    }

    /**
     * @throws DoesNotExistException
     */
    public function find(int $id): YearlyCarryover {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)));

        return $this->findEntity($qb);
    }

    /**
     * @throws DoesNotExistException
     */
    public function findByEmployeeAndYear(int $employeeId, int $year): YearlyCarryover {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->eq('year', $qb->createNamedParameter($year, IQueryBuilder::PARAM_INT)));

        return $this->findEntity($qb);
    }

    /**
     * @return YearlyCarryover[]
     */
    public function findByEmployee(int $employeeId): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)))
            ->orderBy('year', 'DESC');

        return $this->findEntities($qb);
    }

    /**
     * @return YearlyCarryover[]
     */
    public function findByYear(int $year): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('year', $qb->createNamedParameter($year, IQueryBuilder::PARAM_INT)))
            ->orderBy('employee_id', 'ASC');

        return $this->findEntities($qb);
    }

    /**
     * @return YearlyCarryover[]
     */
    public function findActiveByYear(int $year): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('year', $qb->createNamedParameter($year, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->isNull('cancelled_at'))
            ->orderBy('employee_id', 'ASC');

        return $this->findEntities($qb);
    }

    /**
     * All active (not cancelled) rows of every year, used by the #889 repair.
     *
     * @return YearlyCarryover[]
     */
    public function findAllActive(): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->isNull('cancelled_at'))
            ->orderBy('employee_id', 'ASC')
            ->addOrderBy('year', 'ASC');

        return $this->findEntities($qb);
    }

    /**
     * @throws DoesNotExistException
     */
    public function findActiveByEmployeeAndYear(int $employeeId, int $year): YearlyCarryover {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->eq('year', $qb->createNamedParameter($year, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->isNull('cancelled_at'));

        return $this->findEntity($qb);
    }

    /**
     * @return int Number of rows actually removed (#424).
     */
    public function deleteByEmployeeId(int $employeeId): int {
        $qb = $this->db->getQueryBuilder();
        $qb->delete($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)));

        return $qb->executeStatement();
    }

    /** @return array<int, int> number of records per calendar year */
    public function countPerYear(int $employeeId): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('year')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)));

        $result = $qb->executeQuery();
        $years = [];
        while ($row = $result->fetch()) {
            $year = (int)substr((string)$row['year'], 0, 4);
            $years[$year] = ($years[$year] ?? 0) + 1;
        }
        $result->closeCursor();

        return $years;
    }

    public function countByEmployeeId(int $employeeId): int {
        $qb = $this->db->getQueryBuilder();
        $qb->select($qb->func()->count('id'))
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)));

        $result = $qb->executeQuery();
        $count = $result->fetchOne();
        $result->closeCursor();

        return (int)$count;
    }

    /**
     * Ids only: the audit purge in #424 needs to know which rows belonged to
     * this employee, and loading full entities for that would pull thousands
     * of records just to read one column.
     *
     * @return int[]
     */
    public function findIdsByEmployeeId(int $employeeId): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('id')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)));

        $result = $qb->executeQuery();
        $ids = [];
        // fetch() statt fetchFirstColumn(): letzteres gibt es in OCP erst ab
        // NC 33, die App unterstuetzt aber ab NC 32 (info.xml min-version).
        while ($row = $result->fetch()) {
            $ids[] = (int)$row['id'];
        }
        $result->closeCursor();

        return $ids;
    }
}
