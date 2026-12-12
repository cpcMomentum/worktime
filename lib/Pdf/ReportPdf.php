<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Pdf;

require_once __DIR__ . '/autoload.php';

// The library footer prints a hard-coded English "page" word; reports show only "N / M".
class ReportPdf extends \OCA_WorkTime_Vendor_TCPDF {
    public function Footer(): void {
        $this->setLineStyle([
            'width' => 0.85 / $this->getScaleFactor(),
            'cap' => 'butt',
            'join' => 'miter',
            'dash' => 0,
            'color' => [0, 0, 0],
        ]);
        $this->setTextColor(0, 0, 0);
        $this->setX($this->getOriginalMargins()['left']);
        $this->Cell(0, 0, $this->getAliasNumPage() . ' / ' . $this->getAliasNbPages(), 'T', 0, 'R');
    }
}
