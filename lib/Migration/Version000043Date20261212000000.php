<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Migration;

use Closure;
use OCA\WorkTime\Service\HolidayService;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;
use OCP\Server;
use Psr\Log\LoggerInterface;

/** Remembers edited and deleted automatic holidays; adds the Berlin one-off holidays to generated years. */
class Version000043Date20261212000000 extends SimpleMigrationStep {

	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		$changed = false;

		if ($schema->hasTable('wt_holidays')) {
			$holidays = $schema->getTable('wt_holidays');
			if (!$holidays->hasColumn('auto_origin_date')) {
				$holidays->addColumn('auto_origin_date', Types::DATE, ['notnull' => false]);
				$changed = true;
			}
		}

		if (!$schema->hasTable('wt_holiday_skips')) {
			$table = $schema->createTable('wt_holiday_skips');
			$table->addColumn('id', Types::INTEGER, ['autoincrement' => true, 'notnull' => true]);
			$table->addColumn('date', Types::DATE, ['notnull' => true]);
			$table->addColumn('federal_state', Types::STRING, ['notnull' => true, 'length' => 2]);
			$table->addColumn('year', Types::INTEGER, ['notnull' => true]);
			$table->setPrimaryKey(['id']);
			$table->addUniqueIndex(['federal_state', 'date'], 'wt_hskip_state_date');
			$table->addIndex(['year', 'federal_state'], 'wt_hskip_year_state');
			$changed = true;
		}

		return $changed ? $schema : null;
	}

	public function postSchemaChange(IOutput $output, Closure $schemaClosure, array $options): void {
		try {
			$added = $this->holidayService()->addOneOffHolidaysToGeneratedYears();
		} catch (\Throwable $e) {
			$this->logger()->error('Adding one-off holidays failed', ['exception' => $e]);
			$output->warning('Adding one-off holidays failed: ' . $e->getMessage() . '. Regenerating the affected year restores the missing one-off holidays.');
			return;
		}
		if ($added > 0) {
			$output->info('Added ' . $added . ' one-off holidays');
		}
	}

	protected function holidayService(): HolidayService {
		return Server::get(HolidayService::class);
	}

	protected function logger(): LoggerInterface {
		return Server::get(LoggerInterface::class);
	}
}
