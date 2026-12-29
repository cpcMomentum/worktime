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

/** Marks sick notes that cost vacation days and remembers the start of cut vacation; existing sick notes are recognised by the audit log. */
class Version000050Date20261229000000 extends SimpleMigrationStep {

	public function __construct(
		private IDBConnection $db,
	) {
	}

	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		$table = $schema->getTable('wt_absences');
		if ($table->hasColumn('hr_only')) {
			return null;
		}
		$table->addColumn('hr_only', Types::INTEGER, ['notnull' => false]);
		$table->addColumn('original_start', Types::DATE, ['notnull' => false]);

		return $schema;
	}

	public function postSchemaChange(IOutput $output, Closure $schemaClosure, array $options): void {
		$query = $this->db->getQueryBuilder();
		$query->select('new_values')
			->from('wt_audit_logs')
			->where($query->expr()->eq('entity_type', $query->createNamedParameter('absence')))
			->andWhere($query->expr()->like('new_values', $query->createNamedParameter('%"causedBySickAbsenceId":%')));
		$result = $query->executeQuery();
		$sickIds = [];
		while (($values = $result->fetchOne()) !== false) {
			$sickId = json_decode((string)$values, true)['causedBySickAbsenceId'] ?? null;
			if (is_int($sickId)) {
				$sickIds[$sickId] = $sickId;
			}
		}
		$result->closeCursor();

		foreach ($sickIds as $sickId) {
			$update = $this->db->getQueryBuilder();
			$update->update('wt_absences')
				->set('hr_only', $update->createNamedParameter(1, IQueryBuilder::PARAM_INT))
				->where($update->expr()->eq('id', $update->createNamedParameter($sickId, IQueryBuilder::PARAM_INT)))
				->andWhere($update->expr()->in('type', $update->createNamedParameter(['sick', 'child_sick'], IQueryBuilder::PARAM_STR_ARRAY)))
				->executeStatement();
		}
	}
}
