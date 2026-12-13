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
 * @method int getProjectId()
 * @method void setProjectId(int $projectId)
 * @method int getEmployeeId()
 * @method void setEmployeeId(int $employeeId)
 * @method int getHourlyRateCents()
 * @method DateTime getValidFrom()
 * @method void setValidFrom(DateTime $validFrom)
 */
class ProjectRate extends Entity {

    protected int $projectId = 0;
    protected int $employeeId = 0;
    protected int $hourlyRateCents = 0;
    protected ?DateTime $validFrom = null;

    public function __construct() {
        $this->addType('id', 'integer');
        $this->addType('projectId', 'integer');
        $this->addType('employeeId', 'integer');
        $this->addType('hourlyRateCents', 'integer');
        $this->addType('validFrom', 'date');
    }

    // the base setter skips unchanged values, so a rate of 0 would be left out of the INSERT
    public function setHourlyRateCents(int $hourlyRateCents): void {
        $this->hourlyRateCents = $hourlyRateCents;
        $this->markFieldUpdated('hourlyRateCents');
    }
}
