<?php

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Company-wide time surcharge rates with valid-from and optional time window, and the per-profile switch to credit them (WerkPlus wt_time_surcharges). */
class Version000047Date20261224000000 extends SimpleMigrationStep {

	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		$changed = false;

		if (!$schema->hasTable('wt_surcharge_rules')) {
			$table = $schema->createTable('wt_surcharge_rules');
			$table->addColumn('id', Types::INTEGER, ['autoincrement' => true, 'notnull' => true]);
			$table->addColumn('category', Types::STRING, ['notnull' => true, 'length' => 16]);
			$table->addColumn('valid_from', Types::DATE, ['notnull' => true]);
			$table->addColumn('basis_points', Types::INTEGER, ['notnull' => true, 'default' => 0]);
			$table->addColumn('window_start', Types::STRING, ['notnull' => false, 'length' => 5]);
			$table->addColumn('window_end', Types::STRING, ['notnull' => false, 'length' => 5]);
			$table->addColumn('created_by', Types::STRING, ['notnull' => false, 'length' => 64]);
			$table->addColumn('created_at', Types::DATETIME, ['notnull' => false]);
			$table->setPrimaryKey(['id']);
			$table->addUniqueIndex(['category', 'valid_from'], 'wt_tsr_uniq');
			$changed = true;
		}

		if ($schema->hasTable('wt_work_schedules')) {
			$table = $schema->getTable('wt_work_schedules');
			if (!$table->hasColumn('surcharges_as_time')) {
				$table->addColumn('surcharges_as_time', Types::SMALLINT, ['notnull' => false]);
				$changed = true;
			}
		}

		return $changed ? $schema : null;
	}
}
