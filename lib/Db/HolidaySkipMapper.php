<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Db;

use DateTime;
use OCP\AppFramework\Db\QBMapper;
use OCP\DB\Exception as DbException;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;

/**
 * @template-extends QBMapper<HolidaySkip>
 */
class HolidaySkipMapper extends QBMapper {

    public function __construct(IDBConnection $db) {
        parent::__construct($db, 'wt_holiday_skips', HolidaySkip::class);
    }

    public function exists(DateTime $date, string $federalState): bool {
        $qb = $this->db->getQueryBuilder();
        $qb->select($qb->func()->count('id'))
            ->from($this->getTableName())
            ->where($qb->expr()->eq('date', $qb->createNamedParameter($date, IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)));

        $result = $qb->executeQuery();
        $count = $result->fetchOne();
        $result->closeCursor();

        return (int)$count > 0;
    }

    /**
     * @return list<string> dates as Y-m-d
     */
    public function findDatesByYearAndState(int $year, string $federalState): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('date')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('year', $qb->createNamedParameter($year, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)));

        $result = $qb->executeQuery();
        $dates = [];
        while ($row = $result->fetch()) {
            $dates[] = substr((string)$row['date'], 0, 10);
        }
        $result->closeCursor();

        return $dates;
    }

    public function remember(DateTime $date, string $federalState): void {
        if ($this->exists($date, $federalState)) {
            return;
        }
        $skip = new HolidaySkip();
        $skip->setDate($date);
        $skip->setFederalState($federalState);
        $skip->setYear((int)$date->format('Y'));
        try {
            $this->insert($skip);
        } catch (DbException $e) {
            if ($e->getReason() !== DbException::REASON_UNIQUE_CONSTRAINT_VIOLATION) {
                throw $e;
            }
        }
    }

    public function forget(DateTime $date, string $federalState): void {
        $qb = $this->db->getQueryBuilder();
        $qb->delete($this->getTableName())
            ->where($qb->expr()->eq('date', $qb->createNamedParameter($date, IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)));
        $qb->executeStatement();
    }

    public function forgetByYearAndState(int $year, string $federalState): void {
        $qb = $this->db->getQueryBuilder();
        $qb->delete($this->getTableName())
            ->where($qb->expr()->eq('year', $qb->createNamedParameter($year, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)));
        $qb->executeStatement();
    }
}
