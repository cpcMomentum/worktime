<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

class CsvCell {

    /** Spreadsheets run these as a formula; the last group is = + - @ in full width (UTF-8 bytes). */
    private const FORMULA_START = '~^(?:[\t\r\n]|\s*[=+\-@]|\s*\xEF\xBC[\x9D\x8B\x8D\xA0])~';

    public static function quote(string $value): string {
        if (preg_match(self::FORMULA_START, $value) === 1 && !is_numeric(str_replace(',', '.', $value))) {
            $value = "'" . $value;
        }
        return '"' . str_replace('"', '""', $value) . '"';
    }
}
