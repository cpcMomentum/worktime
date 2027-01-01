<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Db;

use OCP\AppFramework\Db\Entity;

/**
 * An open request to delete an employee. All times are Unix timestamps.
 *
 * @method int getId()
 * @method void setId(int $id)
 * @method int getEmployeeId()
 * @method void setEmployeeId(int $employeeId)
 * @method string getReason()
 * @method void setReason(string $reason)
 * @method string getRequestedBy()
 * @method void setRequestedBy(string $requestedBy)
 * @method int getRequestedAt()
 * @method void setRequestedAt(int $requestedAt)
 * @method int getDueAt()
 * @method void setDueAt(int $dueAt)
 * @method int|null getRemindedAt()
 * @method void setRemindedAt(?int $remindedAt)
 */
class DeletionRequest extends Entity {

    /** A fixed list: free text could name the person in the protocol that outlives the data. */
    public const REASONS = ['retention_over', 'own_request', 'created_by_mistake', 'test_data', 'other'];

    protected int $employeeId = 0;
    protected string $reason = '';
    protected string $requestedBy = '';
    protected int $requestedAt = 0;
    protected int $dueAt = 0;
    protected ?int $remindedAt = null;

    public function __construct() {
        $this->addType('id', 'integer');
        $this->addType('employeeId', 'integer');
        $this->addType('requestedAt', 'integer');
        $this->addType('dueAt', 'integer');
        $this->addType('remindedAt', 'integer');
    }
}
