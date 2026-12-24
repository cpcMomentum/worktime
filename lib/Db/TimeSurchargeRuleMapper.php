<?php

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Db;

use OCP\AppFramework\Db\QBMapper;
use OCP\IDBConnection;

/**
 * @template-extends QBMapper<TimeSurchargeRule>
 */
class TimeSurchargeRuleMapper extends QBMapper {

    public function __construct(IDBConnection $db) {
        parent::__construct($db, 'wt_surcharge_rules', TimeSurchargeRule::class);
    }

    /** @return TimeSurchargeRule[] */
    public function findAll(): array {
        $qb = $this->db->getQueryBuilder();
        $qb->select('*')
            ->from($this->getTableName())
            ->orderBy('category')
            ->addOrderBy('valid_from');

        return $this->findEntities($qb);
    }
}
