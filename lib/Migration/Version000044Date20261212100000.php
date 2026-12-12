<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Migration;

use Closure;
use OCA\WorkTime\Service\LocalDate;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\VacationRulesProtectionService;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Bestandsschutz for the new vacation rules: flag for exits recorded before, start year of the rules. */
class Version000044Date20261212100000 extends SimpleMigrationStep {

	public function __construct(
		private VacationRulesProtectionService $protection,
		private UserTimeZone $timeZone,
	) {
	}

	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		if (!$schema->hasTable('wt_employees')) {
			return null;
		}
		$table = $schema->getTable('wt_employees');
		if ($table->hasColumn('vacation_exit_legacy')) {
			return null;
		}
		$table->addColumn('vacation_exit_legacy', Types::BOOLEAN, ['notnull' => false, 'default' => false]);
		return $schema;
	}

	public function postSchemaChange(IOutput $output, Closure $schemaClosure, array $options): void {
		$result = $this->protection->apply((int)LocalDate::today($this->timeZone->getDefaultTimeZone())->format('Y'));
		$output->info("Urlaubsregeln gelten ab {$result['fromYear']}, {$result['protectedExits']} bestehende Austritte geschuetzt.");
	}
}
