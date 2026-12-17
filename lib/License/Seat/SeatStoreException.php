<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License\Seat;

// Ein gespeicherter Wert hat ein unbekanntes Format: er wird nie von selbst ueberschrieben, nur `occ` setzt ihn zurueck.
final class SeatStoreException extends \RuntimeException {
}
