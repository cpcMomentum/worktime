<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Migration;

use Closure;
use OCA\WorkTime\Service\AbsenceService;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;
use OCP\Server;
use Psr\Log\LoggerInterface;

/** Adds missing legal holidays to years generated from 2026 on and recounts the vacation over them. */
class Version000045Date20261217000000 extends SimpleMigrationStep {

	public function postSchemaChange(IOutput $output, Closure $schemaClosure, array $options): void {
		try {
			$result = $this->absenceService()->backfillLegalHolidays();
		} catch (\Throwable $e) {
			$this->logger()->error('Adding missing legal holidays failed', ['exception' => $e]);
			$output->warning('Adding missing legal holidays failed: ' . $e->getMessage() . '. Regenerating the holidays adds them; vacation over these days must then be checked by hand.');
			return;
		}
		if ($result['added'] > 0 || $result['recounted'] > 0) {
			$output->info('Added ' . $result['added'] . ' legal holidays, recounted ' . $result['recounted'] . ' vacation entries');
		}
	}

	protected function absenceService(): AbsenceService {
		return Server::get(AbsenceService::class);
	}

	protected function logger(): LoggerInterface {
		return Server::get(LoggerInterface::class);
	}
}
