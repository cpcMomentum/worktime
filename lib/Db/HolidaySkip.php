<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Db;

use DateTime;
use OCP\AppFramework\Db\Entity;

/**
 * An automatic holiday the admin deleted; regeneration must not create it again.
 *
 * @method int getId()
 * @method DateTime getDate()
 * @method void setDate(DateTime $date)
 * @method string getFederalState()
 * @method void setFederalState(string $federalState)
 * @method int getYear()
 * @method void setYear(int $year)
 */
class HolidaySkip extends Entity {

    protected ?DateTime $date = null;
    protected string $federalState = '';
    protected int $year = 0;

    public function __construct() {
        $this->addType('id', 'integer');
        $this->addType('date', 'datetime');
        $this->addType('year', 'integer');
    }
}
