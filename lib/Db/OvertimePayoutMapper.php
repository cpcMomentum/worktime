<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Db;

use DateTime;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\AppFramework\Db\QBMapper;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;

/**
 * @template-extends QBMapper<OvertimePayout>
 */
class OvertimePayoutMapper extends QBMapper {

    public function __construct(IDBConnection $db) {
        parent::__construct($db, 'wt_overtime_payouts', OvertimePayout::class);
    }

    /**
     * @throws DoesNotExistException
     */
    public function find(int $id): OvertimePayout {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)));

        return $this->findEntity($qb);
    }

    /**
     * All payouts of an employee in a given year, newest first.
     *
     * @return OvertimePayout[]
     */
    public function findByEmployeeAndYear(int $employeeId, int $year): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->gte('payout_date', $qb->createNamedParameter(new DateTime("$year-01-01"), IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lt('payout_date', $qb->createNamedParameter(new DateTime(($year + 1) . '-01-01'), IQueryBuilder::PARAM_DATE)))
            ->orderBy('payout_date', 'DESC')
            ->addOrderBy('id', 'DESC');

        return $this->findEntities($qb);
    }

    /**
     * All payouts in a given year (across employees), newest first.
     *
     * @return OvertimePayout[]
     */
    public function findByYear(int $year): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->gte('payout_date', $qb->createNamedParameter(new DateTime("$year-01-01"), IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lt('payout_date', $qb->createNamedParameter(new DateTime(($year + 1) . '-01-01'), IQueryBuilder::PARAM_DATE)))
            ->orderBy('payout_date', 'DESC')
            ->addOrderBy('id', 'DESC');

        return $this->findEntities($qb);
    }

    /**
     * Sum of all deducted minutes (payouts and forfeits) for an employee in a given year, optionally only from a day on.
     */
    public function sumMinutesByEmployeeAndYear(int $employeeId, int $year, ?DateTime $since = null): int {
        $qb = $this->db->getQueryBuilder();
        $qb->select($qb->func()->sum('minutes'))
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->gte('payout_date', $qb->createNamedParameter(self::firstDay($year, $since), IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lt('payout_date', $qb->createNamedParameter(new DateTime(($year + 1) . '-01-01'), IQueryBuilder::PARAM_DATE)));

        $result = $qb->executeQuery();
        $sum = $result->fetchOne();
        $result->closeCursor();

        return (int)($sum ?? 0);
    }

    public function sumForfeitedMinutesByEmployeeAndYear(int $employeeId, int $year, ?DateTime $since = null): int {
        $qb = $this->db->getQueryBuilder();
        $qb->select($qb->func()->sum('minutes'))
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->eq('kind', $qb->createNamedParameter(OvertimePayout::KIND_FORFEIT)))
            ->andWhere($qb->expr()->gte('payout_date', $qb->createNamedParameter(self::firstDay($year, $since), IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lt('payout_date', $qb->createNamedParameter(new DateTime(($year + 1) . '-01-01'), IQueryBuilder::PARAM_DATE)));

        $result = $qb->executeQuery();
        $sum = $result->fetchOne();
        $result->closeCursor();

        return (int)($sum ?? 0);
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

    public function findFirstDate(int $employeeId): ?DateTime {
        $qb = $this->db->getQueryBuilder();
        $qb->select($qb->func()->min('payout_date'))
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)));

        $result = $qb->executeQuery();
        $value = $result->fetchOne();
        $result->closeCursor();

        return $value === null || $value === false || $value === '' ? null : new DateTime((string)$value);
    }

    /** @return array<int, int> number of records per calendar year */
    public function countPerYear(int $employeeId): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('payout_date')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)));

        $result = $qb->executeQuery();
        $years = [];
        while ($row = $result->fetch()) {
            $year = (int)substr((string)$row['payout_date'], 0, 4);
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

    private static function firstDay(int $year, ?DateTime $since): DateTime {
        $yearStart = new DateTime("$year-01-01");
        return $since === null ? $yearStart : max($yearStart, $since);
    }
}
