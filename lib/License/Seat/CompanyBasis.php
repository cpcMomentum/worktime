<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License\Seat;

// Was die Firmenlizenz der Nextcloud zur Handy-Freigabe beitraegt; die App liefert es aus ihrem eigenen Lizenzdienst.
final class CompanyBasis {

    private function __construct(
        public readonly bool $paid,
        public readonly ?int $trialEnd,
        public readonly ?int $validUntil,
        public readonly bool $unreachable = false,
    ) {
    }

    public static function none(): self {
        return new self(false, null, null);
    }

    // Bezahlt oder von Hand vergeben (`tier`), nicht ein Test.
    public static function paid(?int $validUntil): self {
        return new self(true, null, $validUntil);
    }

    public static function trial(int $trialEnd): self {
        return new self(false, $trialEnd, null);
    }

    // Token samt Karenz abgelaufen, die Lizenz laeuft laut Token aber noch und das Backend hat nicht geantwortet.
    public static function unreachable(): self {
        return new self(false, null, null, true);
    }

    public function hasTrial(): bool {
        return $this->trialEnd !== null;
    }
}
