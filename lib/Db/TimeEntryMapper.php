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
 * @template-extends QBMapper<TimeEntry>
 */
class TimeEntryMapper extends QBMapper {

    public function __construct(IDBConnection $db) {
        parent::__construct($db, 'wt_time_entries', TimeEntry::class);
    }

    /**
     * @throws DoesNotExistException
     * @throws MultipleObjectsReturnedException
     */
    public function find(int $id): TimeEntry {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)));

        return $this->findEntity($qb);
    }

    /**
     * @return TimeEntry[]
     */
    public function findByEmployee(int $employeeId): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)))
            ->orderBy('date', 'DESC')
            ->addOrderBy('start_time', 'DESC');

        return $this->findEntities($qb);
    }

    /**
     * @return TimeEntry[]
     */
    public function findByEmployeeAndMonth(int $employeeId, int $year, int $month): array {
        $startDate = new DateTime("$year-$month-01");
        $endDate = (clone $startDate)->modify('last day of this month');

        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->gte('date', $qb->createNamedParameter($startDate, IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lte('date', $qb->createNamedParameter($endDate, IQueryBuilder::PARAM_DATE)))
            ->orderBy('date', 'ASC')
            ->addOrderBy('start_time', 'ASC');

        return $this->findEntities($qb);
    }

    /**
     * Batch-load time entries for multiple employees in a single month.
     *
     * @param int[] $employeeIds
     * @return array<int, TimeEntry[]> Indexed by employee_id
     */
    public function findByEmployeeIdsAndMonth(array $employeeIds, int $year, int $month): array {
        if (empty($employeeIds)) {
            return [];
        }

        $startDate = new DateTime("$year-$month-01");
        $endDate = (clone $startDate)->modify('last day of this month');

        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->in('employee_id', $qb->createNamedParameter($employeeIds, IQueryBuilder::PARAM_INT_ARRAY)))
            ->andWhere($qb->expr()->gte('date', $qb->createNamedParameter($startDate, IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lte('date', $qb->createNamedParameter($endDate, IQueryBuilder::PARAM_DATE)))
            ->orderBy('date', 'ASC')
            ->addOrderBy('start_time', 'ASC');

        $entries = $this->findEntities($qb);

        // Group by employee_id
        $grouped = array_fill_keys($employeeIds, []);
        foreach ($entries as $entry) {
            $grouped[$entry->getEmployeeId()][] = $entry;
        }

        return $grouped;
    }

    /**
     * Batch-load time entries for multiple employees for an entire year.
     *
     * @param int[] $employeeIds
     * @return array<int, TimeEntry[]> Indexed by employee_id
     */
    public function findByEmployeeIdsAndYear(array $employeeIds, int $year): array {
        if (empty($employeeIds)) {
            return [];
        }

        $startDate = new DateTime("$year-01-01");
        $endDate = new DateTime("$year-12-31");

        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->in('employee_id', $qb->createNamedParameter($employeeIds, IQueryBuilder::PARAM_INT_ARRAY)))
            ->andWhere($qb->expr()->gte('date', $qb->createNamedParameter($startDate, IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lte('date', $qb->createNamedParameter($endDate, IQueryBuilder::PARAM_DATE)))
            ->orderBy('date', 'ASC')
            ->addOrderBy('start_time', 'ASC');

        $entries = $this->findEntities($qb);

        $grouped = array_fill_keys($employeeIds, []);
        foreach ($entries as $entry) {
            $grouped[$entry->getEmployeeId()][] = $entry;
        }

        return $grouped;
    }

    /**
     * Batch-load monthly status summaries for multiple employees.
     *
     * @param int[] $employeeIds
     * @return array<int, array{draft: int, submitted: int, approved: int, rejected: int}> Indexed by employee_id
     */
    public function getMonthlyStatusSummaryBatch(array $employeeIds, int $year, int $month): array {
        $result = array_fill_keys($employeeIds, [
            TimeEntry::STATUS_DRAFT => 0,
            TimeEntry::STATUS_SUBMITTED => 0,
            TimeEntry::STATUS_APPROVED => 0,
            TimeEntry::STATUS_REJECTED => 0,
        ]);

        if (empty($employeeIds)) {
            return $result;
        }

        $startDate = new DateTime("$year-$month-01");
        $endDate = (clone $startDate)->modify('last day of this month');

        $qb = $this->db->getQueryBuilder();
        $qb->select('employee_id', 'status', $qb->func()->count('id', 'count'))
            ->from($this->getTableName())
            ->where($qb->expr()->in('employee_id', $qb->createNamedParameter($employeeIds, IQueryBuilder::PARAM_INT_ARRAY)))
            ->andWhere($qb->expr()->gte('date', $qb->createNamedParameter($startDate, IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lte('date', $qb->createNamedParameter($endDate, IQueryBuilder::PARAM_DATE)))
            ->groupBy('employee_id', 'status');

        $queryResult = $qb->executeQuery();
        $rows = $queryResult->fetchAll();
        $queryResult->closeCursor();

        foreach ($rows as $row) {
            $empId = (int)$row['employee_id'];
            $status = $row['status'];
            if (isset($result[$empId][$status])) {
                $result[$empId][$status] = (int)$row['count'];
            }
        }

        return $result;
    }

    /**
     * @return TimeEntry[]
     */
    public function findByEmployeeAndDateRange(int $employeeId, DateTime $startDate, DateTime $endDate): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->gte('date', $qb->createNamedParameter($startDate, IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lte('date', $qb->createNamedParameter($endDate, IQueryBuilder::PARAM_DATE)))
            ->orderBy('date', 'ASC')
            ->addOrderBy('start_time', 'ASC');

        return $this->findEntities($qb);
    }

    /**
     * @return TimeEntry[]
     */
    public function findByEmployeeAndDate(int $employeeId, DateTime $date): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->eq('date', $qb->createNamedParameter($date, IQueryBuilder::PARAM_DATE)))
            ->orderBy('start_time', 'ASC');

        return $this->findEntities($qb);
    }

    /**
     * @return TimeEntry[]
     */
    public function findByProject(int $projectId): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('project_id', $qb->createNamedParameter($projectId, IQueryBuilder::PARAM_INT)))
            ->orderBy('date', 'DESC');

        return $this->findEntities($qb);
    }

    /**
     * All time entries in a date range across all employees, ordered by date (#57).
     *
     * @return TimeEntry[]
     */
    public function findByDateRange(DateTime $startDate, DateTime $endDate): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->gte('date', $qb->createNamedParameter($startDate, IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lte('date', $qb->createNamedParameter($endDate, IQueryBuilder::PARAM_DATE)))
            ->orderBy('date', 'ASC')
            ->addOrderBy('id', 'ASC');

        return $this->findEntities($qb);
    }

    /**
     * Sum work minutes grouped by project and employee over a date range (#57).
     * Entries without a project are grouped under projectId 0.
     *
     * @return array<array{projectId: int, employeeId: int, minutes: int}>
     */
    public function sumWorkMinutesGroupedByProjectAndEmployee(DateTime $startDate, DateTime $endDate): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('project_id', 'employee_id')
            ->selectAlias($qb->func()->sum('work_minutes'), 'minutes')
            ->from($this->getTableName())
            ->where($qb->expr()->gte('date', $qb->createNamedParameter($startDate, IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lte('date', $qb->createNamedParameter($endDate, IQueryBuilder::PARAM_DATE)))
            ->groupBy('project_id', 'employee_id');

        $result = $qb->executeQuery();
        $rows = [];
        while ($row = $result->fetch()) {
            $rows[] = [
                'projectId' => (int)$row['project_id'],
                'employeeId' => (int)$row['employee_id'],
                'minutes' => (int)$row['minutes'],
            ];
        }
        $result->closeCursor();

        return $rows;
    }

    /**
     * @return list<array{employeeId: int, date: string, minutes: int}>
     */
    public function sumWorkMinutesByEmployeeAndDateForProject(int $projectId): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('employee_id', 'date')
            ->selectAlias($qb->func()->sum('work_minutes'), 'minutes')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('project_id', $qb->createNamedParameter($projectId, IQueryBuilder::PARAM_INT)))
            ->groupBy('employee_id', 'date')
            ->orderBy('date');

        $result = $qb->executeQuery();
        $rows = [];
        while ($row = $result->fetch()) {
            $rows[] = [
                'employeeId' => (int)$row['employee_id'],
                'date' => substr((string)$row['date'], 0, 10),
                'minutes' => (int)$row['minutes'],
            ];
        }
        $result->closeCursor();

        return $rows;
    }

    /**
     * @return array<int, string> employee id => first booking day (Y-m-d)
     */
    public function firstBookingDatesForProject(int $projectId): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('employee_id')
            ->selectAlias($qb->func()->min('date'), 'first_date')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('project_id', $qb->createNamedParameter($projectId, IQueryBuilder::PARAM_INT)))
            ->groupBy('employee_id');

        $result = $qb->executeQuery();
        $dates = [];
        while ($row = $result->fetch()) {
            $dates[(int)$row['employee_id']] = substr((string)$row['first_date'], 0, 10);
        }
        $result->closeCursor();

        return $dates;
    }

    /**
     * @return TimeEntry[]
     */
    public function findByStatus(string $status): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('status', $qb->createNamedParameter($status)))
            ->orderBy('date', 'DESC');

        return $this->findEntities($qb);
    }

    public function findFirstDate(int $employeeId): ?DateTime {
        $qb = $this->db->getQueryBuilder();
        $qb->select($qb->func()->min('date'))
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)));

        $result = $qb->executeQuery();
        $value = $result->fetchOne();
        $result->closeCursor();

        return $value === null || $value === false || $value === '' ? null : new DateTime((string)$value);
    }

    /**
     * #453: latest date of an APPROVED time entry for an employee, or null if
     * none. Used to protect already-approved periods when back-dating a work
     * schedule: a new schedule may not take effect on or before this date,
     * otherwise the Soll hours of an approved month would change retroactively.
     */
    public function findLatestApprovedDate(int $employeeId): ?DateTime {
        $qb = $this->db->getQueryBuilder();
        $qb->select($qb->func()->max('date'))
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->eq('status', $qb->createNamedParameter(TimeEntry::STATUS_APPROVED)));

        $result = $qb->executeQuery();
        $value = $result->fetchOne();
        $result->closeCursor();

        if ($value === null || $value === false || $value === '') {
            return null;
        }

        return new DateTime((string)$value);
    }

    /**
     * @return TimeEntry[]
     */
    public function findPendingForApproval(int $supervisorEmployeeId): array {
        $qb = $this->db->getQueryBuilder();

        // Subquery to get employee IDs supervised by the given supervisor
        $supervisorParam = $qb->createNamedParameter($supervisorEmployeeId, IQueryBuilder::PARAM_INT);
        $subQb = $this->db->getQueryBuilder();
        $subQb->select('id')
            ->from('wt_employees')
            ->where($subQb->expr()->eq('supervisor_id', $supervisorParam));

        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('status', $qb->createNamedParameter(TimeEntry::STATUS_SUBMITTED)))
            ->andWhere($qb->expr()->in('employee_id', $qb->createFunction('(' . $subQb->getSQL() . ')')))
            ->orderBy('date', 'ASC');

        return $this->findEntities($qb);
    }

    /**
     * All submitted (eingereichte) time entries for a set of employees, across all
     * months (#344). Used to build the cross-month approval inbox. Empty id list
     * returns an empty array (no query).
     *
     * @param int[] $employeeIds
     * @return TimeEntry[]
     */
    public function findSubmittedByEmployeeIds(array $employeeIds): array {
        if (empty($employeeIds)) {
            return [];
        }

        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('status', $qb->createNamedParameter(TimeEntry::STATUS_SUBMITTED)))
            ->andWhere($qb->expr()->in(
                'employee_id',
                $qb->createNamedParameter($employeeIds, IQueryBuilder::PARAM_INT_ARRAY)
            ))
            ->orderBy('date', 'ASC');

        return $this->findEntities($qb);
    }

    /**
     * #626: Notarbeit-Eintraege der genannten Mitarbeitenden, die noch auf
     * Freigabe warten (is_emergency=1 AND emergency_approved=0). Aelteste zuerst.
     *
     * @param int[] $employeeIds
     * @return TimeEntry[]
     */
    public function findPendingEmergency(array $employeeIds): array {
        if (empty($employeeIds)) {
            return [];
        }

        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('is_emergency', $qb->createNamedParameter(1, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->eq('emergency_approved', $qb->createNamedParameter(0, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->in(
                'employee_id',
                $qb->createNamedParameter($employeeIds, IQueryBuilder::PARAM_INT_ARRAY)
            ))
            ->orderBy('date', 'ASC');

        return $this->findEntities($qb);
    }

    /**
     * All approved time entries for the given employees, newest approval first.
     * Grouped into months by the service for the "approved months" view (#387).
     *
     * @param int[] $employeeIds
     * @return TimeEntry[]
     */
    public function findApprovedByEmployeeIds(array $employeeIds): array {
        if (empty($employeeIds)) {
            return [];
        }

        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('status', $qb->createNamedParameter(TimeEntry::STATUS_APPROVED)))
            ->andWhere($qb->expr()->in(
                'employee_id',
                $qb->createNamedParameter($employeeIds, IQueryBuilder::PARAM_INT_ARRAY)
            ))
            ->orderBy('approved_at', 'DESC');

        return $this->findEntities($qb);
    }

    /**
     * Get monthly status summary for an employee
     *
     * @return array{draft: int, submitted: int, approved: int, rejected: int}
     */
    public function getMonthlyStatusSummary(int $employeeId, int $year, int $month): array {
        $startDate = new DateTime("$year-$month-01");
        $endDate = (clone $startDate)->modify('last day of this month');

        $qb = $this->db->getQueryBuilder();
        $qb->select('status', $qb->func()->count('id', 'count'))
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->gte('date', $qb->createNamedParameter($startDate, IQueryBuilder::PARAM_DATE)))
            ->andWhere($qb->expr()->lte('date', $qb->createNamedParameter($endDate, IQueryBuilder::PARAM_DATE)))
            ->groupBy('status');

        $result = $qb->executeQuery();
        $rows = $result->fetchAll();
        $result->closeCursor();

        $summary = [
            TimeEntry::STATUS_DRAFT => 0,
            TimeEntry::STATUS_SUBMITTED => 0,
            TimeEntry::STATUS_APPROVED => 0,
            TimeEntry::STATUS_REJECTED => 0,
        ];

        foreach ($rows as $row) {
            $status = $row['status'];
            if (isset($summary[$status])) {
                $summary[$status] = (int)$row['count'];
            }
        }

        return $summary;
    }

    /**
     * Remove every time entry of an employee (#424, employee deletion).
     *
     * @return int Number of rows actually removed.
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
        $qb->select('date')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)));

        $result = $qb->executeQuery();
        $years = [];
        while ($row = $result->fetch()) {
            $year = (int)substr((string)$row['date'], 0, 4);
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

    /** @return int[] */
    public function findProjectIdsByEmployeeId(int $employeeId): array {
        $qb = $this->db->getQueryBuilder();
        $qb->selectDistinct('project_id')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)))
            ->andWhere($qb->expr()->isNotNull('project_id'));

        $result = $qb->executeQuery();
        $ids = [];
        while ($row = $result->fetch()) {
            $ids[] = (int)$row['project_id'];
        }
        $result->closeCursor();

        return $ids;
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
