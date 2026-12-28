<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Migration;

/** Repeats the holiday backfill: below PHP 8.4 it failed when updating straight to 0.30.0 or 0.31.0. Adds nothing where it already ran. */
class Version000049Date20261228000000 extends Version000045Date20261217000000 {
}
