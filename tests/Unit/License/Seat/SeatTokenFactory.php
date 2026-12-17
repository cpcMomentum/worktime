<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\License\Seat;

use OCA\WorkTime\License\Seat\SeatTokenVerifier;
use OCA\WorkTime\Tests\Unit\License\EntitlementTokenFactory;

trait SeatTokenFactory {
    use EntitlementTokenFactory;

    protected const BINDING = '3f2b8c1e-6d4a-4b7e-9a10-5c2d8e7f1a93';

    protected function seatVerifier(): SeatTokenVerifier {
        return new SeatTokenVerifier('worktime', 'wt_mobile', true, [self::TEST_KID => self::testKey()['public']]);
    }

    protected function projektwerkVerifier(): SeatTokenVerifier {
        return new SeatTokenVerifier('projektwerk', 'pw_mobile', false, [self::TEST_KID => self::testKey()['public']]);
    }

    /**
     * @param array<string, mixed> $overrides null removes the claim
     * @return array<string, mixed>
     */
    protected function seatClaims(array $overrides = []): array {
        $claims = [
            'iss' => 'https://api.werkwolke.de',
            'aud' => 'werkplus-seat',
            'sub' => self::UUID,
            'seat' => self::BINDING,
            'app' => 'worktime',
            'iat' => self::NOW,
            'nbf' => self::NOW,
            'exp' => self::NOW + 7 * 86400,
            'scope' => 'user',
            'state' => 'store',
            'features' => ['wt_mobile'],
            'periodEnd' => self::NOW + 30 * 86400,
            'seatGraceUntil' => self::NOW + 10 * 86400,
            'billingIssue' => false,
        ];
        foreach ($overrides as $name => $value) {
            if ($value === null) {
                unset($claims[$name]);
            } else {
                $claims[$name] = $value;
            }
        }
        return $claims;
    }

    /** @param array<string, mixed> $overrides */
    protected function seatJwt(array $overrides = []): string {
        return $this->token($this->seatClaims($overrides));
    }
}
