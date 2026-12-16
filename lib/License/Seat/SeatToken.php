<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License\Seat;

// Platz-Token aus store-entitlement-v1: gilt fuer eine Person, nicht fuer die Nextcloud.
final class SeatToken {

    public const STATE_VALID = 'valid';
    public const STATE_GRACE = 'grace';
    public const STATE_EXPIRED = 'expired';

    public const SCOPE_USER = 'user';
    public const SCOPE_USER_OR_SOLO = 'user_or_solo';
    public const SCOPE_INSTANCE = 'instance';

    public const KIND_STORE = 'store';
    public const KIND_TRIAL = 'trial';
    public const KIND_EXISTING = 'existing';

    /**
     * @param string[] $features
     * @param string[] $soloFeatures
     */
    public function __construct(
        public readonly string $binding,
        public readonly string $scope,
        public readonly string $state,
        public readonly array $features,
        public readonly array $soloFeatures,
        public readonly int $issuedAt,
        public readonly int $expiresAt,
        public readonly int $periodEnd,
        public readonly int $graceUntil,
        public readonly bool $billingIssue,
    ) {
    }

    public function stateAt(int $now): string {
        if ($now < $this->expiresAt) {
            return self::STATE_VALID;
        }
        if ($now < $this->graceUntil) {
            return self::STATE_GRACE;
        }
        return self::STATE_EXPIRED;
    }

    public function isUsableAt(int $now): bool {
        return $this->stateAt($now) !== self::STATE_EXPIRED;
    }

    // `soloFeatures` stehen nur bei diesen Reichweiten im Token.
    public function allowsSolo(): bool {
        return $this->scope === self::SCOPE_USER_OR_SOLO || $this->scope === self::SCOPE_INSTANCE;
    }
}
