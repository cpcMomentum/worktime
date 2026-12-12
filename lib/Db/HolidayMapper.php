<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Db;

use DateTime;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\AppFramework\Db\MultipleObjectsReturnedException;
use OCP\AppFramework\Db\QBMapper;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;

/**
 * @template-extends QBMapper<Holiday>
 */
class HolidayMapper extends QBMapper {

    public function __construct(IDBConnection $db) {
        parent::__construct($db, 'wt_holidays', Holiday::class);
    }

    /**
     * @throws DoesNotExistException
     * @throws MultipleObjectsReturnedException
     */
    public function find(int $id): Holiday {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)));

        return $this->findEntity($qb);
    }

    /**
     * @return Holiday[]
     */
    public function findByYearAndState(int $year, string $federalState): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('year', $qb->createNamedParameter($year, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)))
            ->orderBy('date', 'ASC');

        return $this->findEntities($qb);
    }

    /**
     * @return Holiday[]
     */
    public function findByMonth(int $year, int $month, string $federalState): array {
        $startDate = new DateTime("$year-$month-01");
        $endDate = (clone $startDate)->modify('last day of this month');

        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)))
            ->andWhere($qb->expr()->gte('date', $qb->createNamedParameter($startDate, IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lte('date', $qb->createNamedParameter($endDate, IQueryBuilder::PARAM_DATE)))
            ->orderBy('date', 'ASC');

        return $this->findEntities($qb);
    }

    /**
     * @throws DoesNotExistException
     * @throws MultipleObjectsReturnedException
     */
    public function findByDateAndState(DateTime $date, string $federalState): Holiday {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('date', $qb->createNamedParameter($date, IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)));

        return $this->findEntity($qb);
    }

    public function existsForYearAndState(int $year, string $federalState): bool {
        $qb = $this->db->getQueryBuilder();
        $qb->select($qb->func()->count('id'))
            ->from($this->getTableName())
            ->where($qb->expr()->eq('year', $qb->createNamedParameter($year, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)));

        $result = $qb->executeQuery();
        $count = $result->fetchOne();
        $result->closeCursor();

        return (int)$count > 0;
    }

    /**
     * #438: whether AUTO-generated holidays (is_manual = 0) already exist for a
     * (year, state). The lazy-ensure guard must use this rather than
     * existsForYearAndState — a single pre-existing MANUAL holiday must not
     * suppress generation of the deterministic set (Neujahr, Ostermontag, …).
     */
    public function hasAutoForYearAndState(int $year, string $federalState): bool {
        $qb = $this->db->getQueryBuilder();
        $qb->select($qb->func()->count('id'))
            ->from($this->getTableName())
            ->where($qb->expr()->eq('year', $qb->createNamedParameter($year, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)))
            ->andWhere($qb->expr()->eq('is_manual', $qb->createNamedParameter(0, IQueryBuilder::PARAM_INT)));

        $result = $qb->executeQuery();
        $count = $result->fetchOne();
        $result->closeCursor();

        return (int)$count > 0;
    }

    public function deleteByYearAndState(int $year, string $federalState): int {
        $qb = $this->db->getQueryBuilder();
        $qb->delete($this->getTableName())
            ->where($qb->expr()->eq('year', $qb->createNamedParameter($year, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)));

        return $qb->executeStatement();
    }

    public function isHoliday(DateTime $date, string $federalState): bool {
        try {
            $this->findByDateAndState($date, $federalState);
            return true;
        } catch (DoesNotExistException) {
            return false;
        }
    }

    public function countHolidaysInRange(DateTime $startDate, DateTime $endDate, string $federalState): int {
        $qb = $this->db->getQueryBuilder();
        $qb->select($qb->func()->count('id'))
            ->from($this->getTableName())
            ->where($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)))
            ->andWhere($qb->expr()->gte('date', $qb->createNamedParameter($startDate, IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lte('date', $qb->createNamedParameter($endDate, IQueryBuilder::PARAM_DATE)));

        $result = $qb->executeQuery();
        $count = $result->fetchOne();
        $result->closeCursor();

        return (int)$count;
    }

    /**
     * @return Holiday[]
     */
    public function findHolidaysInRange(DateTime $startDate, DateTime $endDate, string $federalState): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)))
            ->andWhere($qb->expr()->gte('date', $qb->createNamedParameter($startDate, IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lte('date', $qb->createNamedParameter($endDate, IQueryBuilder::PARAM_DATE)))
            ->orderBy('date', 'ASC');

        return $this->findEntities($qb);
    }

    /**
     * Find all holidays for a year (across all federal states)
     *
     * @return Holiday[]
     */
    public function findByYear(int $year): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('year', $qb->createNamedParameter($year, IQueryBuilder::PARAM_INT)))
            ->orderBy('date', 'ASC')
            ->addOrderBy('federal_state', 'ASC');

        return $this->findEntities($qb);
    }

    /**
     * Delete only auto-generated (non-manual) holidays for a year and state
     */
    public function deleteAutoByYearAndState(int $year, string $federalState): int {
        $qb = $this->db->getQueryBuilder();
        $qb->delete($this->getTableName())
            ->where($qb->expr()->eq('year', $qb->createNamedParameter($year, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)))
            ->andWhere($qb->expr()->eq('is_manual', $qb->createNamedParameter(0, IQueryBuilder::PARAM_INT)));

        return $qb->executeStatement();
    }

    /**
     * @return list<array{year: int, federalState: string}>
     */
    public function findAutoYearStatesFrom(int $fromYear): array {
        $qb = $this->db->getQueryBuilder();
        $qb->selectDistinct(['year', 'federal_state'])
            ->from($this->getTableName())
            ->where($qb->expr()->gte('year', $qb->createNamedParameter($fromYear, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->eq('is_manual', $qb->createNamedParameter(0, IQueryBuilder::PARAM_INT)));

        $result = $qb->executeQuery();
        $pairs = [];
        while ($row = $result->fetch()) {
            $pairs[] = ['year' => (int)$row['year'], 'federalState' => (string)$row['federal_state']];
        }
        $result->closeCursor();

        return $pairs;
    }

    /**
     * Original dates of edited automatic holidays whose original date lies in $year.
     *
     * @return list<string> dates as Y-m-d
     */
    public function findOriginDatesByYearAndState(int $year, string $federalState): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('auto_origin_date')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)))
            ->andWhere($qb->expr()->gte('auto_origin_date', $qb->createNamedParameter(new DateTime("$year-01-01"), IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lte('auto_origin_date', $qb->createNamedParameter(new DateTime("$year-12-31"), IQueryBuilder::PARAM_DATE)));

        $result = $qb->executeQuery();
        $dates = [];
        while ($row = $result->fetch()) {
            $dates[] = substr((string)$row['auto_origin_date'], 0, 10);
        }
        $result->closeCursor();

        return $dates;
    }

    public function hasOriginOnDate(DateTime $date, string $federalState): bool {
        $qb = $this->db->getQueryBuilder();
        $qb->select($qb->func()->count('id'))
            ->from($this->getTableName())
            ->where($qb->expr()->eq('auto_origin_date', $qb->createNamedParameter($date, IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)));

        $result = $qb->executeQuery();
        $count = $result->fetchOne();
        $result->closeCursor();

        return (int)$count > 0;
    }

    /**
     * Delete the edited automatic holidays (own changes) whose original date lies in $year.
     */
    public function deleteEditedByYearAndState(int $year, string $federalState): int {
        $qb = $this->db->getQueryBuilder();
        $qb->delete($this->getTableName())
            ->where($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)))
            ->andWhere($qb->expr()->gte('auto_origin_date', $qb->createNamedParameter(new DateTime("$year-01-01"), IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lte('auto_origin_date', $qb->createNamedParameter(new DateTime("$year-12-31"), IQueryBuilder::PARAM_DATE)));

        return $qb->executeStatement();
    }

    /**
     * Swap the auto-generated holiday on a date for $replacement (null = none) in one transaction.
     * A manual holiday on that date wins and stays. With $overrideOwn, an automatic holiday the admin
     * edited (it remembers this date as its origin) is replaced as well.
     */
    public function replaceAutoOnDate(DateTime $date, string $federalState, ?Holiday $replacement, bool $overrideOwn = false): void {
        $this->db->beginTransaction();
        try {
            $qb = $this->db->getQueryBuilder();
            $qb->delete($this->getTableName())
                ->where($qb->expr()->eq('date', $qb->createNamedParameter($date, IQueryBuilder::PARAM_DATE)))
                ->andWhere($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)))
                ->andWhere($qb->expr()->eq('is_manual', $qb->createNamedParameter(0, IQueryBuilder::PARAM_INT)));
            $qb->executeStatement();

            if ($overrideOwn) {
                $qb = $this->db->getQueryBuilder();
                $qb->delete($this->getTableName())
                    ->where($qb->expr()->eq('auto_origin_date', $qb->createNamedParameter($date, IQueryBuilder::PARAM_DATE)))
                    ->andWhere($qb->expr()->eq('federal_state', $qb->createNamedParameter($federalState)));
                $qb->executeStatement();
            }

            if ($replacement !== null && !$this->isHoliday($date, $federalState)) {
                $this->insert($replacement);
            }
            $this->db->commit();
        } catch (\Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }
}
