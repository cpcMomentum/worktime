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
 * @method string getUserId()
 * @method void setUserId(string $userId)
 * @method string|null getPersonnelNumber()
 * @method void setPersonnelNumber(?string $personnelNumber)
 * @method string getFirstName()
 * @method void setFirstName(string $firstName)
 * @method string getLastName()
 * @method void setLastName(string $lastName)
 * @method string|null getEmail()
 * @method void setEmail(?string $email)
 * @method string getWeeklyHours()
 * @method void setWeeklyHours(string $weeklyHours)
 * @method int getVacationDays()
 * @method void setVacationDays(int $vacationDays)
 * @method string|null getVacationDaysUsed()
 * @method void setVacationDaysUsed(?string $vacationDaysUsed)
 * @method int|null getSupervisorId()
 * @method void setSupervisorId(?int $supervisorId)
 * @method int|null getDeputyId()
 * @method void setDeputyId(?int $deputyId)
 * @method int|null getDepartmentId()
 * @method void setDepartmentId(?int $departmentId)
 * @method string getFederalState()
 * @method void setFederalState(string $federalState)
 * @method DateTime|null getEntryDate()
 * @method void setEntryDate(?DateTime $entryDate)
 * @method DateTime|null getExitDate()
 * @method void setExitDate(?DateTime $exitDate)
 * @method DateTime|null getRestingFrom()
 * @method void setRestingFrom(?DateTime $restingFrom)
 * @method DateTime|null getRestingUntil()
 * @method void setRestingUntil(?DateTime $restingUntil)
 * @method DateTime|null getTimeBalanceStartDate()
 * @method void setTimeBalanceStartDate(?DateTime $timeBalanceStartDate)
 * @method int|null getTimeBalanceOpeningMinutes()
 * @method void setTimeBalanceOpeningMinutes(?int $timeBalanceOpeningMinutes)
 * @method int getIsActive()
 * @method string|null getLockedReason()
 * @method void setLockedReason(?string $lockedReason)
 * @method DateTime getCreatedAt()
 * @method void setCreatedAt(DateTime $createdAt)
 * @method DateTime getUpdatedAt()
 * @method void setUpdatedAt(DateTime $updatedAt)
 * @method int getWorkingDaysPerWeek()
 * @method void setWorkingDaysPerWeek(int $workingDaysPerWeek)
 * @method bool getVacationTransferred()
 * @method void setVacationTransferred(bool $vacationTransferred)
 * @method bool|null getVacationExitLegacy()
 * @method void setVacationExitLegacy(?bool $vacationExitLegacy)
 * @method DateTime|null getDefaultStartTime()
 * @method void setDefaultStartTime(?DateTime $defaultStartTime)
 * @method DateTime|null getDefaultEndTime()
 * @method void setDefaultEndTime(?DateTime $defaultEndTime)
 * @method int|null getDefaultBreakMinutes()
 * @method void setDefaultBreakMinutes(?int $defaultBreakMinutes)
 * @method string getAbsenceVisibility()
 * @method void setAbsenceVisibility(string $absenceVisibility)
 * @method string getAbsenceDetail()
 * @method void setAbsenceDetail(string $absenceDetail)
 */
class Employee extends Entity implements JsonSerializable {

    public const FEDERAL_STATES = [
        'BW' => 'Baden-Württemberg',
        'BY' => 'Bayern',
        'BE' => 'Berlin',
        'BB' => 'Brandenburg',
        'HB' => 'Bremen',
        'HH' => 'Hamburg',
        'HE' => 'Hessen',
        'MV' => 'Mecklenburg-Vorpommern',
        'NI' => 'Niedersachsen',
        'NW' => 'Nordrhein-Westfalen',
        'RP' => 'Rheinland-Pfalz',
        'SL' => 'Saarland',
        'SN' => 'Sachsen',
        'ST' => 'Sachsen-Anhalt',
        'SH' => 'Schleswig-Holstein',
        'TH' => 'Thüringen',
    ];

    protected string $userId = '';
    protected ?string $personnelNumber = null;
    protected string $firstName = '';
    protected string $lastName = '';
    protected ?string $email = null;
    protected string $weeklyHours = '40.00';
    protected int $vacationDays = 30;
    protected ?string $vacationDaysUsed = null;
    protected ?int $supervisorId = null;
    protected ?int $deputyId = null;
    protected ?int $departmentId = null;
    protected string $federalState = 'BY';
    protected ?DateTime $entryDate = null;
    protected ?DateTime $exitDate = null;
    protected ?DateTime $restingFrom = null;
    protected ?DateTime $restingUntil = null;
    protected ?DateTime $timeBalanceStartDate = null;
    protected ?int $timeBalanceOpeningMinutes = null;
    protected int $workingDaysPerWeek = 5;
    protected bool $vacationTransferred = false;
    protected ?bool $vacationExitLegacy = false;
    protected int $isActive = 1;
    protected ?string $lockedReason = null;
    protected ?DateTime $createdAt = null;
    protected ?DateTime $updatedAt = null;
    protected ?DateTime $defaultStartTime = null;
    protected ?DateTime $defaultEndTime = null;
    protected ?int $defaultBreakMinutes = null;
    protected string $absenceVisibility = 'none';
    protected string $absenceDetail = 'hidden';

    public function __construct() {
        $this->addType('id', 'integer');
        $this->addType('vacationDays', 'integer');
        $this->addType('supervisorId', 'integer');
        $this->addType('deputyId', 'integer');
        $this->addType('departmentId', 'integer');
        $this->addType('workingDaysPerWeek', 'integer');
        $this->addType('vacationTransferred', 'boolean');
        $this->addType('vacationExitLegacy', 'boolean');
        $this->addType('entryDate', 'datetime');
        $this->addType('exitDate', 'datetime');
        $this->addType('restingFrom', 'datetime');
        $this->addType('restingUntil', 'datetime');
        $this->addType('timeBalanceStartDate', 'datetime');
        $this->addType('timeBalanceOpeningMinutes', 'integer');
        $this->addType('isActive', 'integer');
        $this->addType('createdAt', 'datetime');
        $this->addType('updatedAt', 'datetime');
        $this->addType('defaultStartTime', 'time');
        $this->addType('defaultEndTime', 'time');
        $this->addType('defaultBreakMinutes', 'integer');
    }

    /** The exit date itself is still a working day. */
    public function hasLeftBefore(DateTime $day): bool {
        return $this->exitDate !== null && $day->format('Y-m-d') > $this->exitDate->format('Y-m-d');
    }

    public function setIsActive(bool|int $isActive): void {
        $value = is_bool($isActive) ? ($isActive ? 1 : 0) : $isActive;
        $this->isActive = $value;
        $this->markFieldUpdated('isActive');
    }

    public function getFullName(): string {
        return trim($this->firstName . ' ' . $this->lastName);
    }

    /**
     * #522: Urlaubstage, die im Eintrittsjahr bereits verbraucht waren.
     * Null (kein Wert hinterlegt) und 0 sind rechnerisch gleichbedeutend.
     */
    public function getVacationDaysUsedFloat(): float {
        return $this->vacationDaysUsed === null ? 0.0 : (float)$this->vacationDaysUsed;
    }

    /**
     * @deprecated Use WorkScheduleService::getDailyMinutesForDate() instead.
     * This assumes a 5-day week which is incorrect for part-time employees.
     */
    public function getDailyHours(): float {
        return (float)$this->weeklyHours / 5;
    }

    public function jsonSerialize(): array {
        return [
            'id' => $this->id,
            'userId' => $this->userId,
            'personnelNumber' => $this->personnelNumber,
            'firstName' => $this->firstName,
            'lastName' => $this->lastName,
            'fullName' => $this->getFullName(),
            'email' => $this->email,
            'weeklyHours' => (float)$this->weeklyHours,
            'vacationDays' => $this->vacationDays,
            'vacationDaysUsed' => $this->vacationDaysUsed === null ? null : (float)$this->vacationDaysUsed,
            'workingDaysPerWeek' => $this->workingDaysPerWeek,
            'vacationTransferred' => (bool)$this->vacationTransferred,
            'supervisorId' => $this->supervisorId,
            'deputyId' => $this->deputyId,
            'departmentId' => $this->departmentId,
            'federalState' => $this->federalState,
            'federalStateName' => self::FEDERAL_STATES[$this->federalState] ?? $this->federalState,
            'entryDate' => $this->entryDate?->format('Y-m-d'),
            'exitDate' => $this->exitDate?->format('Y-m-d'),
            'restingFrom' => $this->restingFrom?->format('Y-m-d'),
            'restingUntil' => $this->restingUntil?->format('Y-m-d'),
            'timeBalanceStartDate' => $this->timeBalanceStartDate?->format('Y-m-d'),
            'timeBalanceOpeningMinutes' => $this->timeBalanceOpeningMinutes,
            'isActive' => (bool)$this->isActive,
            'lockedReason' => $this->lockedReason,
            'createdAt' => $this->createdAt?->format('c'),
            'updatedAt' => $this->updatedAt?->format('c'),
            'defaultStartTime' => $this->defaultStartTime?->format('H:i'),
            'defaultEndTime' => $this->defaultEndTime?->format('H:i'),
            'defaultBreakMinutes' => $this->defaultBreakMinutes,
            'absenceVisibility' => $this->absenceVisibility,
            'absenceDetail' => $this->absenceDetail,
        ];
    }
}
