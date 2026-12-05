<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\DB\Types;
use OCP\IDBConnection;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Idempotent repair for wt_employees columns and indexes whose migration was registered but never executed. */
class Version000038Date20261205000000 extends SimpleMigrationStep {

	private const COLUMNS = [
		'default_start_time' => [Types::TIME, ['notnull' => false, 'default' => null]],
		'default_end_time' => [Types::TIME, ['notnull' => false, 'default' => null]],
		'working_days_per_week' => [Types::INTEGER, ['notnull' => true, 'default' => 5]],
		'absence_visibility' => [Types::STRING, ['notnull' => true, 'length' => 16, 'default' => 'none']],
		'absence_detail' => [Types::STRING, ['notnull' => true, 'length' => 16, 'default' => 'hidden']],
		'deputy_id' => [Types::INTEGER, ['notnull' => false]],
		'locked_reason' => [Types::STRING, ['notnull' => false, 'length' => 500]],
		'vacation_days_used' => [Types::DECIMAL, ['notnull' => false, 'precision' => 4, 'scale' => 1]],
		'vacation_transferred' => [Types::BOOLEAN, ['notnull' => false, 'default' => false]],
		'resting_from' => [Types::DATE, ['notnull' => false]],
		'resting_until' => [Types::DATE, ['notnull' => false]],
		'default_break_minutes' => [Types::INTEGER, ['notnull' => false]],
		'department_id' => [Types::INTEGER, ['notnull' => false]],
	];

	private const INDEXES = [
		'wt_emp_deputy_idx' => 'deputy_id',
		'wt_emp_dept_idx' => 'department_id',
	];

	private bool $vacationTransferredAdded = false;

	public function __construct(
		private IDBConnection $db,
	) {
	}

	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();

		if (!$schema->hasTable('wt_employees')) {
			return null;
		}
		$table = $schema->getTable('wt_employees');

		$changed = false;
		foreach (self::COLUMNS as $name => [$type, $definition]) {
			if (!$table->hasColumn($name)) {
				$table->addColumn($name, $type, $definition);
				$changed = true;
				if ($name === 'vacation_transferred') {
					$this->vacationTransferredAdded = true;
				}
			}
		}
		foreach (self::INDEXES as $indexName => $column) {
			if (!$table->hasIndex($indexName)) {
				$table->addIndex([$column], $indexName);
				$changed = true;
			}
		}

		return $changed ? $schema : null;
	}

	public function postSchemaChange(IOutput $output, Closure $schemaClosure, array $options): void {
		if (!$this->vacationTransferredAdded) {
			return;
		}

		$qb = $this->db->getQueryBuilder();
		$qb->update('wt_employees')
			->set('vacation_transferred', $qb->createNamedParameter(true, IQueryBuilder::PARAM_BOOL))
			->where($qb->expr()->isNotNull('entry_date'));
		$affected = $qb->executeStatement();

		$output->info("vacation_transferred=true fuer $affected bestehende Mitarbeiter mit Eintrittsdatum gesetzt (Bestandsschutz).");
	}
}
