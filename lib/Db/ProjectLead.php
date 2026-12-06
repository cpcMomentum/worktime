<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Db;

use OCP\AppFramework\Db\Entity;

/**
 * @method int getProjectId()
 * @method void setProjectId(int $projectId)
 * @method int getEmployeeId()
 * @method void setEmployeeId(int $employeeId)
 */
class ProjectLead extends Entity {

    protected int $projectId = 0;
    protected int $employeeId = 0;

    public function __construct() {
        $this->addType('id', 'integer');
        $this->addType('projectId', 'integer');
        $this->addType('employeeId', 'integer');
    }
}
