<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\AppInfo;

use OCP\AppFramework\App;
use OCP\AppFramework\Bootstrap\IBootContext;
use OCP\AppFramework\Bootstrap\IBootstrap;
use OCA\WorkTime\Notification\Notifier;
use OCP\AppFramework\Bootstrap\IRegistrationContext;
use OCA\WorkTime\License\Seat\SeatService;
use OCA\WorkTime\License\WorkTimeSeat;

class Application extends App implements IBootstrap {
    public const APP_ID = 'worktime';

    public function __construct() {
        parent::__construct(self::APP_ID);
    }

    public function register(IRegistrationContext $context): void {
        // Scoped PDF engine and its fonts (must be in register(), not global scope)
        require_once dirname(__DIR__) . '/Pdf/autoload.php';

        $context->registerNotifierService(Notifier::class);
        $context->registerService(SeatService::class, WorkTimeSeat::create(...));
    }

    public function boot(IBootContext $context): void {
        // Boot logic
    }
}
