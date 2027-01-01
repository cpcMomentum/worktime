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

/** Start day and opening balance of the time balance per employee; both stay empty until HR sets them. */
class Version000051Date20261230000000 extends SimpleMigrationStep {

	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		$table = $schema->getTable('wt_employees');
		if ($table->hasColumn('time_balance_start_date')) {
			return null;
		}
		$table->addColumn('time_balance_start_date', Types::DATE, ['notnull' => false]);
		$table->addColumn('time_balance_opening_minutes', Types::INTEGER, ['notnull' => false]);

		return $schema;
	}
}
