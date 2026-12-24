<?php

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Db;

use DateTime;
use JsonSerializable;
use OCP\AppFramework\Db\Entity;

/**
 * @method string getCategory()
 * @method void setCategory(string $category)
 * @method DateTime getValidFrom()
 * @method void setValidFrom(DateTime $validFrom)
 * @method int getBasisPoints()
 * @method ?string getWindowStart()
 * @method void setWindowStart(?string $windowStart)
 * @method ?string getWindowEnd()
 * @method void setWindowEnd(?string $windowEnd)
 * @method ?string getCreatedBy()
 * @method void setCreatedBy(?string $createdBy)
 * @method ?DateTime getCreatedAt()
 * @method void setCreatedAt(?DateTime $createdAt)
 */
class TimeSurchargeRule extends Entity implements JsonSerializable {

    public const CATEGORIES = ['holiday', 'sunday', 'special_day', 'saturday', 'night'];

    protected string $category = '';
    protected ?DateTime $validFrom = null;
    protected int $basisPoints = 0;
    protected ?string $windowStart = null;
    protected ?string $windowEnd = null;
    protected ?string $createdBy = null;
    protected ?DateTime $createdAt = null;

    public function __construct() {
        $this->addType('id', 'integer');
        $this->addType('validFrom', 'date');
        $this->addType('basisPoints', 'integer');
        $this->addType('createdAt', 'datetime');
    }

    // the base setter skips unchanged values, so a rate of 0 would be left out of the INSERT
    public function setBasisPoints(int $basisPoints): void {
        $this->basisPoints = $basisPoints;
        $this->markFieldUpdated('basisPoints');
    }

    public function jsonSerialize(): array {
        return [
            'id' => $this->id,
            'category' => $this->category,
            'validFrom' => $this->validFrom?->format('Y-m-d'),
            'percent' => $this->basisPoints / 100,
            'windowStart' => $this->windowStart,
            'windowEnd' => $this->windowEnd,
            'createdAt' => $this->createdAt?->format('c'),
        ];
    }
}
