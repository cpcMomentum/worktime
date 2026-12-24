<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License\Seat;

// Was die Nextcloud ueber den Platz einer Person gespeichert hat: Grundlage fuer Zustand und `refreshDue`.
final class SeatContext {

    public const ENDED_CODES = ['SEAT_EMPTY', 'SEAT_ENDED'];

    public function __construct(
        public readonly ?SeatToken $token,
        public readonly bool $hasBinding,
        public readonly ?string $lastCode,
        public readonly ?int $lastAt,
        public readonly bool $unreadable,
    ) {
    }

    public static function none(): self {
        return new self(null, false, null, null, false);
    }

    public static function unreadable(): self {
        return new self(null, false, null, null, true);
    }

    // Das Backend hat selbst bestaetigt, dass es zu diesem Platz nichts gibt.
    public function confirmedEnded(): bool {
        return $this->lastCode !== null && in_array($this->lastCode, self::ENDED_CODES, true);
    }
}
