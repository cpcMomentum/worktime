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
use OCP\IL10N;

/**
 * @method int getId()
 * @method void setId(int $id)
 * @method int getEmployeeId()
 * @method void setEmployeeId(int $employeeId)
 * @method string|null getType()
 * @method void setType(?string $type)
 * @method DateTime getStartDate()
 * @method void setStartDate(DateTime $startDate)
 * @method DateTime getEndDate()
 * @method void setEndDate(DateTime $endDate)
 * @method string getDays()
 * @method void setDays(string $days)
 * @method string|null getNote()
 * @method void setNote(?string $note)
 * @method string|null getStatus()
 * @method void setStatus(?string $status)
 * @method int|null getApprovedBy()
 * @method void setApprovedBy(?int $approvedBy)
 * @method DateTime|null getApprovedAt()
 * @method void setApprovedAt(?DateTime $approvedAt)
 * @method DateTime getCreatedAt()
 * @method void setCreatedAt(DateTime $createdAt)
 * @method DateTime getUpdatedAt()
 * @method void setUpdatedAt(DateTime $updatedAt)
 * @method string getScope()
 * @method void setScope(string $scope)
 * @method int|null getAbsenceMinutes()
 * @method void setAbsenceMinutes(?int $absenceMinutes)
 * @method int getIsCentral()
 * @method void setIsCentral(int $isCentral)
 * @method string|null getCentralGroup()
 * @method void setCentralGroup(?string $centralGroup)
 * @method int|null getHrOnly()
 * @method void setHrOnly(?int $hrOnly)
 * @method DateTime|null getOriginalStart()
 * @method void setOriginalStart(?DateTime $originalStart)
 */
class Absence extends Entity implements JsonSerializable {

    public const TYPE_VACATION = 'vacation';
    public const TYPE_SICK = 'sick';
    public const TYPE_CHILD_SICK = 'child_sick';
    public const TYPE_UNPAID = 'unpaid';
    public const TYPE_SPECIAL = 'special';
    public const TYPE_TRAINING = 'training';
    public const TYPE_COMPENSATORY = 'compensatory';
    /** #15 Stufe 2: bezahlte Freistellung bei Betriebsschließung — nur zentral setzbar. */
    public const TYPE_COMPANY_CLOSURE = 'company_closure';
    /** Paid release set by HR/Admin, whole day or minutes; credited to the target, no vacation or overtime deduction. */
    public const TYPE_PAID_RELEASE = 'paid_release';

    /** Type shown instead of the real one when the viewer may not see absence details. */
    public const TYPE_MASKED = 'absent';

    /** Types that go through an approval; sick leave is only reported and closures are set centrally. */
    public const APPROVAL_TYPES = [
        self::TYPE_VACATION,
        self::TYPE_SPECIAL,
        self::TYPE_TRAINING,
        self::TYPE_UNPAID,
        self::TYPE_COMPENSATORY,
    ];

    public const STATUS_PENDING = 'pending';
    public const STATUS_APPROVED = 'approved';
    public const STATUS_REJECTED = 'rejected';
    public const STATUS_CANCELLED = 'cancelled';

    public const TYPES = [
        self::TYPE_VACATION => 'Urlaub',
        self::TYPE_SICK => 'Krank',
        self::TYPE_CHILD_SICK => 'Kind krank',
        self::TYPE_UNPAID => 'Unbezahlt',
        self::TYPE_SPECIAL => 'Sonderurlaub',
        self::TYPE_TRAINING => 'Weiterbildung',
        self::TYPE_COMPENSATORY => 'Freizeitausgleich',
        self::TYPE_COMPANY_CLOSURE => 'Betriebsschließung',
        self::TYPE_PAID_RELEASE => 'Bezahlte Freistellung',
    ];

    protected int $employeeId = 0;
    protected ?string $type = null;
    protected ?DateTime $startDate = null;
    protected ?DateTime $endDate = null;
    protected string $days = '0.00';
    protected ?string $note = null;
    protected ?string $status = null;
    protected ?int $approvedBy = null;
    protected ?DateTime $approvedAt = null;
    protected ?DateTime $createdAt = null;
    protected ?DateTime $updatedAt = null;
    protected string $scope = '1.00';
    /** #625: Krank-Minuten eines Einzeltags. NULL = scope-basiertes Verhalten (ganz/halb). */
    protected ?int $absenceMinutes = null;
    /** @deprecated Use scope instead - kept for DB compatibility during migration */
    protected int $isHalfDay = 0;
    /** #15: 1 = centrally created by admin/HR (Betriebsferien) — protected from employee edits. */
    protected int $isCentral = 0;
    /** #15 Stufe 2: ties all entries of one central booking together (split entries per employee). */
    protected ?string $centralGroup = null;
    /** 1 = this sick note cost vacation days that removing it would not restore; only HR may shorten or remove it. */
    protected ?int $hrOnly = null;
    /** First day of the approved vacation this entry was cut from by a sick note. */
    protected ?DateTime $originalStart = null;

    public function __construct() {
        $this->addType('id', 'integer');
        $this->addType('employeeId', 'integer');
        $this->addType('startDate', 'datetime');
        $this->addType('endDate', 'datetime');
        $this->addType('approvedBy', 'integer');
        $this->addType('approvedAt', 'datetime');
        $this->addType('createdAt', 'datetime');
        $this->addType('updatedAt', 'datetime');
        $this->addType('absenceMinutes', 'integer');
        $this->addType('isHalfDay', 'integer');
        $this->addType('isCentral', 'integer');
        $this->addType('hrOnly', 'integer');
        $this->addType('originalStart', 'datetime');
    }

    public function isCentral(): bool {
        return $this->isCentral === 1;
    }

    public function getScopeValue(): float {
        return (float) $this->scope;
    }

    public function setScopeValue(float $scope): void {
        $this->scope = number_format($scope, 2, '.', '');
        $this->markFieldUpdated('scope');
    }

    public function isHalfDay(): bool {
        return $this->getScopeValue() < 1.0;
    }

    public function getTypeName(): string {
        return self::TYPES[$this->type] ?? $this->type;
    }

    /** Translated display name; same source strings as ABSENCE_TYPE_LABELS in the frontend. */
    public static function typeLabel(IL10N $l, string $type): string {
        return match ($type) {
            self::TYPE_VACATION => $l->t('Urlaub'),
            self::TYPE_SICK => $l->t('Krankheit'),
            self::TYPE_CHILD_SICK => $l->t('Kind krank'),
            self::TYPE_UNPAID => $l->t('Unbezahlter Urlaub'),
            self::TYPE_SPECIAL => $l->t('Sonderurlaub'),
            self::TYPE_TRAINING => $l->t('Fortbildung'),
            self::TYPE_COMPENSATORY => $l->t('Freizeitausgleich'),
            self::TYPE_COMPANY_CLOSURE => $l->t('Betriebsschließung'),
            self::TYPE_PAID_RELEASE => $l->t('Bezahlte Freistellung'),
            self::TYPE_MASKED => $l->t('Abwesend'),
            default => $type,
        };
    }

    /** @return array<string, string> type => translated name */
    public static function typeLabels(IL10N $l): array {
        $labels = [];
        foreach (array_keys(self::TYPES) as $type) {
            $labels[$type] = self::typeLabel($l, $type);
        }
        return $labels;
    }

    public function isApproved(): bool {
        return $this->status === self::STATUS_APPROVED;
    }

    public function isPending(): bool {
        return $this->status === self::STATUS_PENDING;
    }

    public function countsAsVacation(): bool {
        return $this->type === self::TYPE_VACATION;
    }

    public function jsonSerialize(): array {
        return [
            'id' => $this->id,
            'employeeId' => $this->employeeId,
            'type' => $this->type,
            'typeName' => $this->getTypeName(),
            'startDate' => $this->startDate?->format('Y-m-d'),
            'endDate' => $this->endDate?->format('Y-m-d'),
            'days' => (float)$this->days,
            'scope' => $this->getScopeValue(),
            'absenceMinutes' => $this->absenceMinutes,
            'note' => $this->note,
            'status' => $this->status,
            'approvedBy' => $this->approvedBy,
            'approvedAt' => $this->approvedAt?->format('c'),
            'createdAt' => $this->createdAt?->format('c'),
            'updatedAt' => $this->updatedAt?->format('c'),
            'isCentral' => $this->isCentral === 1,
            'centralGroup' => $this->centralGroup,
            'hrOnly' => $this->hrOnly === 1,
            'originalStart' => $this->originalStart?->format('Y-m-d'),
        ];
    }
}
