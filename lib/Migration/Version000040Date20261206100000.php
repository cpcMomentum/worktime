<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Project budgets, hourly rates, project leads and the off-site expense allowance (WerkPlus wt_project_budget). */
class Version000040Date20261206100000 extends SimpleMigrationStep {

	private const PROJECT_COLUMNS = [
		'po_number' => [Types::STRING, ['notnull' => false, 'length' => 64]],
		'budget_minutes' => [Types::INTEGER, ['notnull' => false]],
		'budget_cents' => [Types::BIGINT, ['notnull' => false]],
		'budget_notified_level' => [Types::SMALLINT, ['notnull' => false]],
	];

	private const ENTRY_COLUMNS = [
		'is_off_site' => [Types::SMALLINT, ['notnull' => true, 'default' => 0]],
		'off_site_allowance_cents' => [Types::INTEGER, ['notnull' => false]],
	];

	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		$changed = false;

		foreach (['wt_projects' => self::PROJECT_COLUMNS, 'wt_time_entries' => self::ENTRY_COLUMNS] as $tableName => $columns) {
			if (!$schema->hasTable($tableName)) {
				continue;
			}
			$table = $schema->getTable($tableName);
			foreach ($columns as $name => [$type, $columnOptions]) {
				if (!$table->hasColumn($name)) {
					$table->addColumn($name, $type, $columnOptions);
					$changed = true;
				}
			}
		}

		if (!$schema->hasTable('wt_project_rates')) {
			$table = $schema->createTable('wt_project_rates');
			$table->addColumn('id', Types::INTEGER, ['autoincrement' => true, 'notnull' => true]);
			$table->addColumn('project_id', Types::INTEGER, ['notnull' => true]);
			$table->addColumn('employee_id', Types::INTEGER, ['notnull' => true]);
			$table->addColumn('hourly_rate_cents', Types::INTEGER, ['notnull' => true]);
			$table->addColumn('valid_from', Types::DATE, ['notnull' => true]);
			$table->setPrimaryKey(['id']);
			$table->addUniqueIndex(['project_id', 'employee_id', 'valid_from'], 'wt_prate_uniq');
			$changed = true;
		}

		if (!$schema->hasTable('wt_project_leads')) {
			$table = $schema->createTable('wt_project_leads');
			$table->addColumn('id', Types::INTEGER, ['autoincrement' => true, 'notnull' => true]);
			$table->addColumn('project_id', Types::INTEGER, ['notnull' => true]);
			$table->addColumn('employee_id', Types::INTEGER, ['notnull' => true]);
			$table->setPrimaryKey(['id']);
			$table->addUniqueIndex(['project_id', 'employee_id'], 'wt_plead_uniq');
			$table->addIndex(['employee_id'], 'wt_plead_emp_idx');
			$changed = true;
		}

		return $changed ? $schema : null;
	}
}
