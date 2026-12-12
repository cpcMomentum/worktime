<?php

declare(strict_types=1);

/**
 * Raw.php
 *
 * @category    Library
 * @package     Barcode
 * @author      Nicola Asuni <info@tecnick.com>
 * @copyright   2015-2026 Nicola Asuni - Tecnick.com LTD
 * @license     https://www.gnu.org/copyleft/lesser.html GNU-LGPL v3 (see LICENSE)
 * @link        https://github.com/tecnickcom/tc-lib-barcode
 *
 * This file is part of tc-lib-barcode software library.
 */

namespace OCA\WorkTime\Vendor\Com\Tecnick\Barcode\Type;

use OCA\WorkTime\Vendor\Com\Tecnick\Barcode\Exception as BarcodeException;

/**
 * OCA\WorkTime\Vendor\Com\Tecnick\Barcode\Type\Raw
 *
 * Raw Barcode type class
 * RAW MODE (comma-separated rows)
 *
 * @category    Library
 * @package     Barcode
 * @author      Nicola Asuni <info@tecnick.com>
 * @copyright   2015-2026 Nicola Asuni - Tecnick.com LTD
 * @license     https://www.gnu.org/copyleft/lesser.html GNU-LGPL v3 (see LICENSE)
 * @link        https://github.com/tecnickcom/tc-lib-barcode
 */
class Raw extends \OCA\WorkTime\Vendor\Com\Tecnick\Barcode\Type
{
    /**
     * Generate the bars array
     *
     * @throws BarcodeException in case of error
     */
    protected function setBars(): void
    {
        $this->processBinarySequence($this->getRawCodeRows($this->code));
    }
}
