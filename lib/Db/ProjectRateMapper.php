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
 * @template-extends QBMapper<ProjectRate>
 */
class ProjectRateMapper extends QBMapper {

    public function __construct(IDBConnection $db) {
        parent::__construct($db, 'wt_project_rates', ProjectRate::class);
    }

    /**
     * @return ProjectRate[] ordered by employee and valid_from
     */
    public function findForProject(int $projectId): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->where($qb->expr()->eq('project_id', $qb->createNamedParameter($projectId, IQueryBuilder::PARAM_INT)))
            ->orderBy('employee_id')
            ->addOrderBy('valid_from');

        return $this->findEntities($qb);
    }

    /**
     * @param ProjectRate[] $rates
     */
    public function replaceForProject(int $projectId, array $rates): void {
        $this->db->beginTransaction();
        try {
            $this->deleteForProject($projectId);
            foreach ($rates as $rate) {
                $rate->setProjectId($projectId);
                $this->insert($rate);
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
}
