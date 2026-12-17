<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Command;

use OCA\WorkTime\License\Seat\SeatService;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;

/**
 * `occ worktime:seat:reset <user>` — removes the stored mobile seat of one person (reference,
 * binding, token, last answer). Needed only when a stored value has an unknown format and the
 * app therefore leaves it untouched. An existing subscription is not lost: the person asks
 * for a new binding and restores their purchase.
 */
class SeatReset extends Command {

	public function __construct(
		private SeatService $seatService,
	) {
		parent::__construct();
	}

	protected function configure(): void {
		$this->setName('worktime:seat:reset')
			->setDescription('Remove the stored mobile-subscription seat of one user.')
			->addArgument('user', InputArgument::REQUIRED, 'User id');
	}

	protected function execute(InputInterface $input, OutputInterface $output): int {
		$user = (string)$input->getArgument('user');
		if ($user === '') {
			$output->writeln('<error>Bitte eine Benutzer-ID angeben.</error>');
			return 1;
		}
		$this->seatService->reset($user);
		$output->writeln('<info>Platz zurueckgesetzt: ' . $user . '</info>');
		return 0;
	}
}
