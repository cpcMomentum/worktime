<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use OCA\WorkTime\Db\CompanySetting;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;

/** Keeps existing vacation numbers unchanged when the new entitlement rules are introduced. */
class VacationRulesProtectionService {

    public function __construct(
        private IDBConnection $db,
        private CompanySettingsService $settings,
    ) {
    }

    /**
     * Pins existing installations to the old numbers (start year plus exit flags); runs only once.
     *
     * @return array{fromYear: int, protectedExits: int}
     */
    public function apply(int $currentYear): array {
        if ($this->settings->get(CompanySetting::KEY_VACATION_RULES_FROM_YEAR) !== null) {
            return ['fromYear' => (int)$this->settings->get(CompanySetting::KEY_VACATION_RULES_FROM_YEAR), 'protectedExits' => 0];
        }

        $count = $this->db->getQueryBuilder();
        $count->select($count->func()->count('*'))->from('wt_employees');
        $result = $count->executeQuery();
        $employees = (int)$result->fetchOne();
        $result->closeCursor();
        if ($employees === 0) {
            return ['fromYear' => 0, 'protectedExits' => 0];
        }

        $qb = $this->db->getQueryBuilder();
        $qb->update('wt_employees')
            ->set('vacation_exit_legacy', $qb->createNamedParameter(true, IQueryBuilder::PARAM_BOOL))
            ->where($qb->expr()->isNotNull('exit_date'));
        $protected = $qb->executeStatement();

        $this->settings->set(CompanySetting::KEY_VACATION_RULES_FROM_YEAR, (string)$currentYear);

        return ['fromYear' => $currentYear, 'protectedExits' => $protected];
    }
}
