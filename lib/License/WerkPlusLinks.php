<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License;

// Vertrag app-links-v1: nur der Parameter `app`, nichts weiter.
final class WerkPlusLinks {

    public const BUY = 'https://werkwolke.de/preis?app=worktime';
    public const FEATURES = 'https://werkwolke.de/funktionen#worktime';
    public const TRIAL = 'https://werkwolke.de/testen?app=worktime';

    /** @return array{buy: string, features: string, trial: string} */
    public static function all(): array {
        return ['buy' => self::BUY, 'features' => self::FEATURES, 'trial' => self::TRIAL];
    }
}
