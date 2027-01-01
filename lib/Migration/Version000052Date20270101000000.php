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

/** Open requests to delete an employee, at most one per person. */
class Version000052Date20270101000000 extends SimpleMigrationStep {

	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		if ($schema->hasTable('wt_deletion_requests')) {
			return null;
		}
		$table = $schema->createTable('wt_deletion_requests');
		$table->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true]);
		$table->addColumn('employee_id', Types::BIGINT, ['notnull' => true]);
		$table->addColumn('reason', Types::STRING, ['notnull' => true, 'length' => 32]);
		$table->addColumn('requested_by', Types::STRING, ['notnull' => true, 'length' => 64]);
		$table->addColumn('requested_at', Types::BIGINT, ['notnull' => true]);
		$table->addColumn('due_at', Types::BIGINT, ['notnull' => true]);
		$table->addColumn('reminded_at', Types::BIGINT, ['notnull' => false]);
		$table->setPrimaryKey(['id']);
		$table->addUniqueIndex(['employee_id'], 'wt_delreq_emp_uniq');

		return $schema;
	}
}
