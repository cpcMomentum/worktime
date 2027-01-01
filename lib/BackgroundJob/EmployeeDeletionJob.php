<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\BackgroundJob;

use OCA\WorkTime\Service\EmployeeDeletionRequestService;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\BackgroundJob\TimedJob;

/** Reminds of open deletion requests and carries out those that nobody withdrew in time. */
class EmployeeDeletionJob extends TimedJob {

	public function __construct(
		ITimeFactory $time,
		private EmployeeDeletionRequestService $requests,
	) {
		parent::__construct($time);
		$this->setInterval(86400);
		$this->setAllowParallelRuns(false);
	}

	protected function run($argument): void {
		$this->requests->processDue();
	}
}
