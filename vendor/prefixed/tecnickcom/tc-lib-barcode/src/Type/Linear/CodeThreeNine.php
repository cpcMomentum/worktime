<?php

declare(strict_types=1);

/**
 * CodeThreeNine.php
 *
 * @category    Library
 * @package     Barcode
 * @author      Nicola Asuni <info@tecnick.com>
 * @copyright   2010-2026 Nicola Asuni - Tecnick.com LTD
 * @license     https://www.gnu.org/copyleft/lesser.html GNU-LGPL v3 (see LICENSE)
 * @link        https://github.com/tecnickcom/tc-lib-barcode
 *
 * This file is part of tc-lib-barcode software library.
 */

namespace OCA\WorkTime\Vendor\Com\Tecnick\Barcode\Type\Linear;

use OCA\WorkTime\Vendor\Com\Tecnick\Barcode\Exception as BarcodeException;

/**
 * OCA\WorkTime\Vendor\Com\Tecnick\Barcode\Type\Linear\CodeThreeNine
 *
 * CodeThreeNine Barcode type class
 * CODE 39
 *
 * @category    Library
 * @package     Barcode
 * @author      Nicola Asuni <info@tecnick.com>
 * @copyright   2010-2026 Nicola Asuni - Tecnick.com LTD
 * @license     https://www.gnu.org/copyleft/lesser.html GNU-LGPL v3 (see LICENSE)
 * @link        https://github.com/tecnickcom/tc-lib-barcode
 */
class CodeThreeNine extends \OCA\WorkTime\Vendor\Com\Tecnick\Barcode\Type\Linear\CodeThreeNineExtCheck
{
    /**
     * Barcode format
     *
     * @var string
     */
    protected const FORMAT = 'C39';

    /**
     * Format code
     *
     * @throws BarcodeException in case of error
     */
    protected function formatCode(): void
    {
        $this->validateNoStartStop($this->code);
        $this->extcode = '*' . \strtoupper($this->code) . '*';
    }
}
