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

/** Project term end date (WerkPlus wt_project_term). */
class Version000041Date20261208000000 extends SimpleMigrationStep {

	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		if (!$schema->hasTable('wt_projects')) {
			return null;
		}
		$table = $schema->getTable('wt_projects');
		if ($table->hasColumn('term_end')) {
			return null;
		}
		$table->addColumn('term_end', Types::DATE, ['notnull' => false]);
		return $schema;
	}
}
