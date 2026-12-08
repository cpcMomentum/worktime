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

/** Project surcharge in basis points (WerkPlus wt_project_surcharges). */
class Version000042Date20261208100000 extends SimpleMigrationStep {

	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		if (!$schema->hasTable('wt_projects')) {
			return null;
		}
		$table = $schema->getTable('wt_projects');
		if ($table->hasColumn('surcharge_basis_points')) {
			return null;
		}
		$table->addColumn('surcharge_basis_points', Types::INTEGER, ['notnull' => false]);
		return $schema;
	}
}
