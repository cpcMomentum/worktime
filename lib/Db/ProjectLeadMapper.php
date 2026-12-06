<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Db;

use OCP\AppFramework\Db\QBMapper;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;

/**
 * @template-extends QBMapper<ProjectLead>
 */
class ProjectLeadMapper extends QBMapper {

    public function __construct(IDBConnection $db) {
        parent::__construct($db, 'wt_project_leads', ProjectLead::class);
    }

    /**
     * @return int[]
     */
    public function findEmployeeIdsForProject(int $projectId): array {
        return $this->column('employee_id', 'project_id', $projectId);
    }

    /**
     * @return int[]
     */
    public function findProjectIdsForEmployee(int $employeeId): array {
        return $this->column('project_id', 'employee_id', $employeeId);
    }

    /**
     * @param int[] $employeeIds
     */
    public function setLeads(int $projectId, array $employeeIds): void {
        $unique = array_values(array_unique(array_map('intval', $employeeIds)));
        $this->db->beginTransaction();
        try {
            $this->deleteForProject($projectId);
            foreach ($unique as $employeeId) {
                $lead = new ProjectLead();
                $lead->setProjectId($projectId);
                $lead->setEmployeeId($employeeId);
                $this->insert($lead);
            }
            $this->db->commit();
        } catch (\Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function deleteForProject(int $projectId): int {
        $qb = $this->db->getQueryBuilder();
        $qb->delete($this->getTableName())
            ->where($qb->expr()->eq('project_id', $qb->createNamedParameter($projectId, IQueryBuilder::PARAM_INT)));
        return $qb->executeStatement();
    }

    public function deleteByEmployeeId(int $employeeId): int {
        $qb = $this->db->getQueryBuilder();
        $qb->delete($this->getTableName())
            ->where($qb->expr()->eq('employee_id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)));
        return $qb->executeStatement();
    }

    /**
     * @return int[]
     */
    private function column(string $select, string $where, int $value): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select($select)
            ->from($this->getTableName())
            ->where($qb->expr()->eq($where, $qb->createNamedParameter($value, IQueryBuilder::PARAM_INT)));
        $result = $qb->executeQuery();
        $ids = array_map('intval', $result->fetchAll(\PDO::FETCH_COLUMN));
        $result->closeCursor();
        return $ids;
    }
}
