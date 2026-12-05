<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Db;

use DateTime;
use JsonSerializable;
use OCP\AppFramework\Db\Entity;

/**
 * @method int getId()
 * @method void setId(int $id)
 * @method int getEmployeeId()
 * @method void setEmployeeId(int $employeeId)
 * @method int getYear()
 * @method void setYear(int $year)
 * @method int getMonth()
 * @method void setMonth(int $month)
 * @method string getClosedBy()
 * @method void setClosedBy(string $closedBy)
 * @method DateTime getClosedAt()
 * @method void setClosedAt(DateTime $closedAt)
 */
class MonthClose extends Entity implements JsonSerializable {

    protected int $employeeId = 0;
    protected int $year = 0;
    protected int $month = 0;
    protected string $closedBy = '';
    protected ?DateTime $closedAt = null;

    public function __construct() {
        $this->addType('id', 'integer');
        $this->addType('employeeId', 'integer');
        $this->addType('year', 'integer');
        $this->addType('month', 'integer');
        $this->addType('closedAt', 'datetime');
    }

    public function jsonSerialize(): array {
        return [
            'id' => $this->id,
            'employeeId' => $this->employeeId,
            'year' => $this->year,
            'month' => $this->month,
            'closedBy' => $this->closedBy,
            'closedAt' => $this->closedAt?->format('c'),
        ];
    }
}
