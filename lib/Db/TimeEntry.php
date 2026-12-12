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
 * @method DateTime getDate()
 * @method void setDate(DateTime $date)
 * @method DateTime getStartTime()
 * @method void setStartTime(DateTime $startTime)
 * @method DateTime getEndTime()
 * @method void setEndTime(DateTime $endTime)
 * @method int getBreakMinutes()
 * @method void setBreakMinutes(int $breakMinutes)
 * @method int getWorkMinutes()
 * @method int|null getProjectId()
 * @method void setProjectId(?int $projectId)
 * @method string|null getDescription()
 * @method void setDescription(?string $description)
 * @method int getIsEmergency()
 * @method void setIsEmergency(int $isEmergency)
 * @method int getEmergencyApproved()
 * @method void setEmergencyApproved(int $emergencyApproved)
 * @method string getStatus()
 * @method void setStatus(string $status)
 * @method DateTime getCreatedAt()
 * @method void setCreatedAt(DateTime $createdAt)
 * @method DateTime getUpdatedAt()
 * @method void setUpdatedAt(DateTime $updatedAt)
 * @method DateTime|null getSubmittedAt()
 * @method void setSubmittedAt(?DateTime $submittedAt)
 * @method int|null getSubmittedBy()
 * @method void setSubmittedBy(?int $submittedBy)
 * @method DateTime|null getApprovedAt()
 * @method void setApprovedAt(?DateTime $approvedAt)
 * @method int|null getApprovedBy()
 * @method void setApprovedBy(?int $approvedBy)
 * @method int getIsOffSite()
 * @method void setIsOffSite(int $isOffSite)
 * @method int|null getOffSiteAllowanceCents()
 * @method void setOffSiteAllowanceCents(?int $offSiteAllowanceCents)
 */
class TimeEntry extends Entity implements JsonSerializable {

    public const STATUS_DRAFT = 'draft';
    public const STATUS_SUBMITTED = 'submitted';
    public const STATUS_APPROVED = 'approved';
    public const STATUS_REJECTED = 'rejected';

    protected int $employeeId = 0;
    protected ?DateTime $date = null;
    protected ?DateTime $startTime = null;
    protected ?DateTime $endTime = null;
    protected int $breakMinutes = 0;
    protected int $workMinutes = 0;
    protected ?int $projectId = null;
    protected ?string $description = null;
    /** #626-1: 1 = Notarbeit/Bereitschaft an einem genehmigten vollen Urlaubstag. */
    protected int $isEmergency = 0;
    /** #626-1: 0 = Notarbeit wartet auf Freigabe (nicht in Ueberstunden); 1 = wirksam. Default 1 haelt den Engine-Filter von Nicht-Notarbeit fern. */
    protected int $emergencyApproved = 1;
    protected string $status = self::STATUS_DRAFT;
    protected ?DateTime $createdAt = null;
    protected ?DateTime $updatedAt = null;
    protected ?DateTime $submittedAt = null;
    protected ?int $submittedBy = null;
    protected ?DateTime $approvedAt = null;
    protected ?int $approvedBy = null;
    protected int $isOffSite = 0;
    // Pauschale zum Zeitpunkt der Markierung, damit spätere Änderungen alte Monate nicht verschieben.
    protected ?int $offSiteAllowanceCents = null;

    public function __construct() {
        $this->addType('id', 'integer');
        $this->addType('employeeId', 'integer');
        $this->addType('date', 'date');
        $this->addType('startTime', 'time');
        $this->addType('endTime', 'time');
        $this->addType('breakMinutes', 'integer');
        $this->addType('workMinutes', 'integer');
        $this->addType('projectId', 'integer');
        $this->addType('isEmergency', 'integer');
        $this->addType('emergencyApproved', 'integer');
        $this->addType('createdAt', 'datetime');
        $this->addType('updatedAt', 'datetime');
        $this->addType('submittedAt', 'datetime');
        $this->addType('submittedBy', 'integer');
        $this->addType('approvedAt', 'datetime');
        $this->addType('approvedBy', 'integer');
        $this->addType('isOffSite', 'integer');
        $this->addType('offSiteAllowanceCents', 'integer');
    }

    // the base setter skips unchanged values, so 0 would be left out of the INSERT
    public function setWorkMinutes(int $workMinutes): void {
        $this->workMinutes = $workMinutes;
        $this->markFieldUpdated('workMinutes');
    }

    public function isEmergency(): bool {
        return $this->isEmergency === 1;
    }

    public function isEmergencyApproved(): bool {
        return $this->emergencyApproved === 1;
    }

    public function getWorkHours(): float {
        return $this->workMinutes / 60;
    }

    public function getBreakHours(): float {
        return $this->breakMinutes / 60;
    }

    public function getGrossMinutes(): int {
        return $this->workMinutes + $this->breakMinutes;
    }

    public function jsonSerialize(): array {
        return [
            'id' => $this->id,
            'employeeId' => $this->employeeId,
            'date' => $this->date?->format('Y-m-d'),
            'startTime' => $this->startTime?->format('H:i'),
            'endTime' => $this->endTime?->format('H:i'),
            'breakMinutes' => $this->breakMinutes,
            'workMinutes' => $this->workMinutes,
            'workHours' => $this->getWorkHours(),
            'projectId' => $this->projectId,
            'description' => $this->description,
            'isEmergency' => $this->isEmergency === 1,
            'emergencyApproved' => $this->emergencyApproved === 1,
            'status' => $this->status,
            'createdAt' => $this->createdAt?->format('c'),
            'updatedAt' => $this->updatedAt?->format('c'),
            'submittedAt' => $this->submittedAt?->format('c'),
            'submittedBy' => $this->submittedBy,
            'approvedAt' => $this->approvedAt?->format('c'),
            'approvedBy' => $this->approvedBy,
            'isOffSite' => $this->isOffSite === 1,
        ];
    }
}
