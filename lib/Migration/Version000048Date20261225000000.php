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

/** Kind of an overtime deduction: payout, or forfeit of the excess over the carryover cap (WerkPlus wt_carryover_cap). Null is a payout. */
class Version000048Date20261225000000 extends SimpleMigrationStep {

	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();

		if (!$schema->hasTable('wt_overtime_payouts')) {
			return null;
		}
		$table = $schema->getTable('wt_overtime_payouts');
		if ($table->hasColumn('kind')) {
			return null;
		}
		$table->addColumn('kind', Types::STRING, ['notnull' => false, 'length' => 16]);

		return $schema;
	}
}
