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

/** Months closed by the employee or HR (WerkPlus wt_month_close). */
class Version000039Date20261206000000 extends SimpleMigrationStep {

	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();

		if ($schema->hasTable('wt_month_closes')) {
			return null;
		}

		$table = $schema->createTable('wt_month_closes');
		$table->addColumn('id', Types::INTEGER, ['autoincrement' => true, 'notnull' => true]);
		$table->addColumn('employee_id', Types::INTEGER, ['notnull' => true]);
		$table->addColumn('year', Types::INTEGER, ['notnull' => true]);
		$table->addColumn('month', Types::SMALLINT, ['notnull' => true]);
		$table->addColumn('closed_by', Types::STRING, ['notnull' => true, 'length' => 64]);
		$table->addColumn('closed_at', Types::DATETIME, ['notnull' => true]);
		$table->setPrimaryKey(['id']);
		$table->addUniqueIndex(['employee_id', 'year', 'month'], 'wt_mc_emp_ym_uniq');
		$table->addIndex(['year', 'month'], 'wt_mc_ym_idx');

		return $schema;
	}
}
