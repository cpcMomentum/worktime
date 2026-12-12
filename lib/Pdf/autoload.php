<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

// Name = constant_prefix from composer.json (extra.strauss) + K_PATH_FONTS; must be set before the engine loads.
if (!defined('WORKTIME_VENDOR_K_PATH_FONTS')) {
    define('WORKTIME_VENDOR_K_PATH_FONTS', dirname(__DIR__) . '/Resources/fonts/');
}

require_once dirname(__DIR__, 2) . '/vendor/prefixed/autoload.php';
