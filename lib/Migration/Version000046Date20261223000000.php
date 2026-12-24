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

/** Overtime covered by salary per work schedule, as minutes per month or basis points of the month target (WerkPlus wt_overtime_flat). */
class Version000046Date20261223000000 extends SimpleMigrationStep {

	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		if (!$schema->hasTable('wt_work_schedules')) {
			return null;
		}
		$table = $schema->getTable('wt_work_schedules');
		$changed = false;
		foreach (['included_overtime_minutes', 'included_overtime_basis_points'] as $column) {
			if (!$table->hasColumn($column)) {
				$table->addColumn($column, Types::INTEGER, ['notnull' => false]);
				$changed = true;
			}
		}
		return $changed ? $schema : null;
	}
}
