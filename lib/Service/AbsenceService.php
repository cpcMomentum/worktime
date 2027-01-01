<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use DateTimeZone;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\AbsenceMapper;
use OCA\WorkTime\Db\ActivePunch;
use OCA\WorkTime\Db\ActivePunchMapper;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Db\HolidayMapper;
use OCA\WorkTime\Notification\NotificationService;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\IDBConnection;
use OCP\IL10N;
use Psr\Log\LoggerInterface;

class AbsenceService {

    /** Largest start-to-end year difference the day preview accepts. */
    public const PREVIEW_MAX_YEAR_SPAN = 2;

    private const SICK_AUDIT_REASON = 'Krankmeldung';
    private const SYSTEM_USER = 'system';

    /** #15 Stufe 2: Überhang-Behandlung wenn der Resturlaub die Betriebsferien nicht deckt. */
    public const OVERAGE_SKIP = 'skip';
    public const OVERAGE_CLOSURE = 'closure';
    public const OVERAGE_COMPENSATORY = 'compensatory';
    public const OVERAGE_NEGATIVE = 'negative';

    public const OVERAGE_OPTIONS = [
        self::OVERAGE_SKIP,
        self::OVERAGE_CLOSURE,
        self::OVERAGE_COMPENSATORY,
        self::OVERAGE_NEGATIVE,
    ];

    public function __construct(
        private AbsenceMapper $absenceMapper,
        private EmployeeMapper $employeeMapper,
        private HolidayMapper $holidayMapper,
        private TimeEntryService $timeEntryService,
        private AuditLogService $auditLogService,
        private NotificationService $notificationService,
        private WorkScheduleService $workScheduleService,
        private HolidayService $holidayService,
        private YearlyCarryoverService $carryoverService,
        private CompanySettingsService $companySettingsService,
        private ActivePunchMapper $activePunchMapper,
        private IDBConnection $db,
        private UserTimeZone $dateTimeZone,
        private LoggerInterface $logger,
        private IL10N $l,
    ) {
    }

    /**
     * Parse a date coming in from the API, or fail with a validation error (#537).
     *
     * Without this, `new DateTime($string)` accepted relative expressions like
     * "+1 week" — the resulting absence then depended on the request time.
     *
     * @throws ValidationException
     */
    private function parseDateOrFail(string $value, string $field): DateTime {
        $date = DateParser::parseIsoDate($value);
        if ($date === null) {
            throw ValidationException::fromSingleError(
                $field,
                $this->l->t('Ungültiges Datum. Erwartet wird das Format JJJJ-MM-TT.')
            );
        }

        return $date;
    }

    /**
     * Resting employees must not gain new or changed absences (#486).
     *
     * Mirrors TimeEntryService::assertEmployeeNotResting(). Approving, rejecting
     * and cancelling stay open so an already-recorded absence can still be
     * settled after the employee went resting.
     *
     * @throws ForbiddenException
     */
    private function assertEmployeeNotResting(int $employeeId, bool $allowCorrection = false): void {
        // HR/Admin correction (#148 override) stays possible — see the same
        // reasoning in TimeEntryService::assertEmployeeNotResting().
        if ($allowCorrection) {
            return;
        }

        try {
            $employee = $this->employeeMapper->find($employeeId);
        } catch (DoesNotExistException) {
            return; // absent employee is handled by the regular validation paths
        }

        if (!$employee->getIsActive()) {
            throw new ForbiddenException(
                $this->l->t('Für ruhende Mitarbeiter können keine Abwesenheiten erfasst oder geändert werden.')
            );
        }
    }

    /** @throws ValidationException */
    private function assertNotAfterExitDate(int $employeeId, DateTime $endDate, bool $allowCorrection): void {
        if ($allowCorrection) {
            return;
        }
        try {
            $employee = $this->employeeMapper->find($employeeId);
        } catch (DoesNotExistException) {
            return;
        }
        if ($employee->hasLeftBefore($endDate)) {
            throw ValidationException::fromSingleError(
                'endDate',
                $this->l->t('Abwesenheiten sind nur bis zum Austrittsdatum (%s) möglich.', [$employee->getExitDate()->format('d.m.Y')])
            );
        }
    }

    /**
     * @return Absence[]
     */
    public function findByEmployee(int $employeeId): array {
        return $this->absenceMapper->findByEmployee($employeeId);
    }

    /**
     * @return Absence[]
     */
    public function findByEmployeeAndYear(int $employeeId, int $year): array {
        return $this->absenceMapper->findByEmployeeAndYear($employeeId, $year);
    }

    /**
     * @return Absence[]
     */
    public function findByEmployeeAndMonth(int $employeeId, int $year, int $month): array {
        return $this->absenceMapper->findByEmployeeAndMonth($employeeId, $year, $month);
    }

    /**
     * @return Absence[]
     */
    public function findByEmployeeAndDateRange(int $employeeId, DateTime $startDate, DateTime $endDate): array {
        return $this->absenceMapper->findByEmployeeAndDateRange($employeeId, $startDate, $endDate);
    }

    /**
     * @return Absence[]
     */
    public function findActiveInformationalForSupervisor(int $supervisorEmployeeId): array {
        // #716: "heute" in der Nutzer-Zeitzone bilden und an den Mapper reichen,
        // damit der end_date-Filter nicht am UTC-Tag haengt.
        $today = LocalDate::today($this->dateTimeZone->getTimeZone())->format('Y-m-d');
        return $this->absenceMapper->findActiveInformationalForSupervisor($supervisorEmployeeId, $today);
    }

    public function findPendingForApproval(int $supervisorEmployeeId): array {
        return $this->absenceMapper->findPendingForApproval($supervisorEmployeeId);
    }

    /**
     * Pending absences for an explicit set of approvable employee ids (#343).
     *
     * @param int[] $employeeIds
     * @return \OCA\WorkTime\Db\Absence[]
     */
    public function findPendingByEmployeeIds(array $employeeIds): array {
        return $this->absenceMapper->findPendingByEmployeeIds($employeeIds);
    }

    /**
     * Approved absences that went through an approval, ending in $sinceYear or later.
     *
     * @param int[] $employeeIds
     * @return Absence[]
     */
    public function findApprovedForOverview(array $employeeIds, int $sinceYear): array {
        if ($employeeIds === []) {
            return [];
        }
        return $this->absenceMapper->findApprovedByEmployeeIds($employeeIds, Absence::APPROVAL_TYPES, sprintf('%04d-01-01', $sinceYear));
    }

    /**
     * @throws NotFoundException
     */
    public function find(int $id): Absence {
        try {
            return $this->absenceMapper->find($id);
        } catch (DoesNotExistException $e) {
            throw new NotFoundException($this->l->t('Abwesenheit nicht gefunden.'));
        }
    }

    /**
     * @throws ValidationException
     */
    public function create(
        int $employeeId,
        string $type,
        string $startDate,
        string $endDate,
        ?string $note = null,
        string $federalState = 'BY',
        string $currentUserId = '',
        float $scope = 1.0,
        ?string $reason = null,
        bool $allowLockedOverride = false,
        ?int $absenceMinutes = null
    ): Absence {
        $this->assertEmployeeNotResting($employeeId, $allowLockedOverride);

        $startDateObj = $this->parseDateOrFail($startDate, 'startDate');
        $endDateObj = $this->parseDateOrFail($endDate, 'endDate');
        $this->assertNotAfterExitDate($employeeId, $endDateObj, $allowLockedOverride);

        // #625: serverseitig gedeckelte Krank-Minuten (oder null, wenn n/a).
        $hourlySick = $this->resolveHourlySickMinutes($type, $startDateObj, $endDateObj, $employeeId, $absenceMinutes, $federalState);
        $effectiveAbsenceMinutes = $hourlySick['minutes'] ?? null;

        // #15 Stufe 2: Betriebsschließung entsteht nur über den zentralen Weg.
        if ($type === Absence::TYPE_COMPANY_CLOSURE) {
            throw new ValidationException(['type' => [$this->l->t('Betriebsschließung kann nur zentral über die Betriebsferien gesetzt werden')]]);
        }

        // Validate
        $errors = $this->validate($employeeId, $type, $startDateObj, $endDateObj, null, $scope, $effectiveAbsenceMinutes);
        if (!empty($errors)) {
            throw new ValidationException($errors);
        }

        // #360: a full-day absence must not overlap existing time entries.
        $this->checkTimeEntryConflict($employeeId, $startDateObj, $endDateObj, $scope, $effectiveAbsenceMinutes);

        // Closed-month rules (#148): block employees, require a reason for HR corrections.
        $lockedMonths = $this->timeEntryService->lockedMonthsInRange($employeeId, $startDateObj, $endDateObj);
        $effectiveReason = $this->timeEntryService->requireReasonForLockedMonths($lockedMonths, $allowLockedOverride, $reason);
        $this->timeEntryService->assertNoSubmittedMonthTouched($employeeId, $startDateObj, $endDateObj, $allowLockedOverride);

        // Calculate working days and apply scope (schedule-aware)
        $workingDays = $this->calculateWorkingDays($startDateObj, $endDateObj, $federalState, $employeeId);
        $days = $workingDays * $scope;

        // #625: persisted days reflect the sick share (minutes/daily target) so
        // reports that read Absence.days directly show a partial, not a full, day.
        // Das Tagessoll kommt aus resolveHourlySickMinutes (keine zweite Abfrage).
        if ($hourlySick !== null) {
            $days = $hourlySick['dayTarget'] > 0 ? $hourlySick['minutes'] / $hourlySick['dayTarget'] : 0.0;
        }

        if ($type === Absence::TYPE_VACATION) {
            $this->checkVacationQuota($employeeId, $startDateObj, $endDateObj, $federalState, $scope);
        }

        $isInformational = in_array($type, [Absence::TYPE_SICK, Absence::TYPE_CHILD_SICK], true);
        $isPaidRelease = $type === Absence::TYPE_PAID_RELEASE;

        $absence = new Absence();
        $absence->setEmployeeId($employeeId);
        $absence->setType($type);
        $absence->setStartDate($startDateObj);
        $absence->setEndDate($endDateObj);
        $absence->setDays((string)$days);
        $absence->setScopeValue($scope);
        $absence->setAbsenceMinutes($effectiveAbsenceMinutes);
        $absence->setNote($note);
        $absence->setCreatedAt(new DateTime());
        $absence->setUpdatedAt(new DateTime());
        if ($isPaidRelease) {
            $absence->setIsCentral(1);
            $absence->setCentralGroup($this->newCentralGroup());
        }

        if ($isInformational || $isPaidRelease) {
            // #665: informational absences (Krank/Kind krank) are approved on the
            // spot, so a full day of one would trap a running punch immediately —
            // the same trap approve() guards against for pending absences. A pending
            // (non-informational) create cannot trap anything yet, so it is not
            // checked here; approve() catches it later.
            $this->checkActivePunchConflict($absence);
            // Krankheit/Kind krank werden nicht genehmigt — direkt approved
            $absence->setStatus(Absence::STATUS_APPROVED);
            $absence->setApprovedAt(new DateTime());
            $absence->setApprovedBy(null);
        } else {
            $absence->setStatus(Absence::STATUS_PENDING);
        }

        $auditReason = $this->timeEntryService->auditReason($effectiveReason, $allowLockedOverride, $reason);
        $absence = $this->inTransaction(function () use ($absence, $type, $federalState, $currentUserId, $auditReason): Absence {
            $absence = $this->absenceMapper->insert($absence);

            if ($currentUserId) {
                $newValues = $absence->jsonSerialize();
                if ($auditReason !== null) {
                    $newValues['reason'] = $auditReason;
                }
                $this->auditLogService->logCreate($currentUserId, 'absence', $absence->getId(), $newValues);
            }

            if ($type === Absence::TYPE_SICK) {
                $this->splitVacationsAroundSick($absence, $federalState, $currentUserId, $auditReason);
            }

            return $absence;
        });

        // HR correction in a closed month: reopen the affected time-entry months.
        if ($effectiveReason !== null) {
            foreach ($lockedMonths as [$lockedYear, $lockedMonth]) {
                $this->timeEntryService->reopenMonth($employeeId, $lockedYear, $lockedMonth, $effectiveReason, $currentUserId, true);
            }
        }

        try {
            if ($isInformational) {
                $this->notificationService->notifyAbsenceInformational($absence);
            } elseif (!$isPaidRelease) {
                $this->notificationService->notifyAbsenceSubmitted($absence);
            }
        } catch (\Throwable $e) {
            $this->logger->error('Failed to send absence notification', ['exception' => $e]);
        }

        return $absence;
    }

    /**
     * #15 Betriebsferien: book a company-wide (or selected) closure as vacation.
     *
     * Each targeted employee gets approved, centrally-marked absence entries for
     * the period (schedule-aware, so part-time and holidays are handled per
     * person). Employees who already have time entries in the period are never
     * booked — they are returned in `skipped` for the admin to handle.
     *
     * When the remaining vacation does not cover the period, `$overageHandling`
     * decides (#15 Stufe 2 — a deliberate admin choice, the app makes no legal
     * assessment):
     *  - OVERAGE_SKIP: do not book, report as skipped (Stufe-1 behaviour).
     *  - OVERAGE_CLOSURE: vacation until the quota is used up, the rest as paid
     *    company closure (no vacation/overtime deduction).
     *  - OVERAGE_COMPENSATORY: vacation until the quota is used up, the rest as
     *    compensatory time (reduces the overtime balance).
     *  - OVERAGE_NEGATIVE: book everything as vacation, allowing the account to
     *    go negative (advance on next year's quota).
     *
     * All entries of one call share a `centralGroup` id so the operation can be
     * listed and removed as a whole even when it splits into several entries.
     *
     * @param int[]|null $employeeIds null/empty = all active employees
     * @param string|null $existingGroup book into this block instead of opening a new one
     * @return array{group: string, booked: list<array{employeeId:int,name:string,days:float,vacationDays:float,overageDays:float}>, skipped: list<array{employeeId:int,name:string,reason:string}>}
     * @throws ValidationException on invalid dates or overage option
     */
    public function createCompanyVacation(
        string $startDate,
        string $endDate,
        ?array $employeeIds,
        ?string $note,
        string $currentUserId = '',
        string $overageHandling = self::OVERAGE_SKIP,
        ?string $existingGroup = null
    ): array {
        $startDateObj = $this->parseDateOrFail($startDate, 'startDate');
        $endDateObj = $this->parseDateOrFail($endDate, 'endDate');
        if ($startDateObj > $endDateObj) {
            throw new ValidationException(['endDate' => [$this->l->t('Enddatum muss nach dem Startdatum liegen')]]);
        }
        if (!in_array($overageHandling, self::OVERAGE_OPTIONS, true)) {
            throw new ValidationException(['overageHandling' => [$this->l->t('Ungültige Option für den Umgang mit fehlendem Resturlaub')]]);
        }

        $employees = $this->resolveTargetEmployees($employeeIds);

        $group = $existingGroup ?? $this->newCentralGroup();
        $alreadyInBlock = [];
        if ($existingGroup !== null) {
            foreach ($this->absenceMapper->findCentralByGroup($existingGroup) as $entry) {
                $alreadyInBlock[$entry->getEmployeeId()] = true;
            }
        }
        $booked = [];
        $skipped = [];

        // Overage handling drives two things: the type booked once the yearly
        // quota is exhausted, and whether the quota is a hard limit at all.
        // NEGATIVE books everything as vacation (account goes negative), so it is
        // not limited by the quota; SKIP treats any overage as a reason to skip.
        $overageType = match ($overageHandling) {
            self::OVERAGE_CLOSURE => Absence::TYPE_COMPANY_CLOSURE,
            self::OVERAGE_COMPENSATORY => Absence::TYPE_COMPENSATORY,
            default => Absence::TYPE_VACATION,
        };
        $limitByQuota = $overageHandling !== self::OVERAGE_NEGATIVE;

        foreach ($employees as $employee) {
            $employeeId = $employee->getId();
            $name = trim($employee->getFirstName() . ' ' . $employee->getLastName());
            $federalState = $employee->getFederalState();

            if (isset($alreadyInBlock[$employeeId])) {
                $skipped[] = ['employeeId' => $employeeId, 'name' => $name, 'reason' => 'already_in_block'];
                continue;
            }

            // #454: days already covered by the employee's own (non-cancelled)
            // absences are skipped so the central booking never overlaps them —
            // double crediting/deducting would result otherwise.
            $blocked = $this->blockedDatesInPeriod($employeeId, $startDateObj, $endDateObj);

            [$segments, $vacationDays, $overageDays, $bookableDays, $rawWorkingDays] =
                $this->splitPeriod($employeeId, $startDateObj, $endDateObj, $federalState, $overageType, $limitByQuota, $blocked);

            if ($rawWorkingDays <= 0) {
                // No working day in the period for this employee (part-time not
                // scheduled, or only holidays) — nothing to book or report.
                continue;
            }

            try {
                $this->checkTimeEntryConflict($employeeId, $startDateObj, $endDateObj, 1.0);
            } catch (ValidationException) {
                $skipped[] = ['employeeId' => $employeeId, 'name' => $name, 'reason' => 'time_entry_conflict'];
                continue;
            }

            if ($bookableDays <= 0) {
                // Every working day is already covered by an existing absence.
                $skipped[] = ['employeeId' => $employeeId, 'name' => $name, 'reason' => 'absence_conflict'];
                continue;
            }

            if ($overageHandling === self::OVERAGE_SKIP && $overageDays > 0) {
                $skipped[] = ['employeeId' => $employeeId, 'name' => $name, 'reason' => 'insufficient_vacation'];
                continue;
            }

            foreach ($segments as $segment) {
                $this->insertCentralAbsence(
                    $employeeId, $segment['type'], $segment['start'], $segment['end'],
                    $segment['days'], $note, $group, $currentUserId
                );
            }

            $booked[] = [
                'employeeId' => $employeeId,
                'name' => $name,
                'days' => $vacationDays + $overageDays,
                'vacationDays' => $vacationDays,
                'overageDays' => $overageDays,
                'skippedDays' => $rawWorkingDays - $bookableDays,
            ];
        }

        return ['group' => $group, 'booked' => $booked, 'skipped' => $skipped];
    }

    /**
     * #454: collect the set of calendar days (Y-m-d) within [start, end] that are
     * already covered by the employee's own approved or pending absences. Those
     * days must not be re-booked by a central Betriebsferien entry, otherwise the
     * overtime and vacation accounting would count them twice. Rejected absences
     * are excluded — a declined request means the employee is not actually absent.
     *
     * @return array<string, true> keyed by 'Y-m-d' for O(1) lookup
     */
    private function blockedDatesInPeriod(int $employeeId, DateTime $startDate, DateTime $endDate): array {
        $existing = $this->absenceMapper->findOverlapping($employeeId, $startDate, $endDate);
        $blocked = [];
        foreach ($existing as $absence) {
            if ($absence->getStatus() === Absence::STATUS_REJECTED) {
                continue;
            }
            $from = $absence->getStartDate() < $startDate ? clone $startDate : clone $absence->getStartDate();
            $to = $absence->getEndDate() > $endDate ? $endDate : $absence->getEndDate();
            for ($day = clone $from; $day <= $to; $day->modify('+1 day')) {
                $blocked[$day->format('Y-m-d')] = true;
            }
        }
        return $blocked;
    }

    /**
     * #15 Stufe 2 / #454: walk the period day by day and classify each bookable
     * working day as vacation (while the employee's yearly quota still covers it,
     * unless $limitByQuota is false) or as the chosen overage type. Consecutive
     * days of the same class become one entry; non-working days in between attach
     * to the running segment. Year-aware: a period crossing New Year draws on each
     * year's own remaining quota.
     *
     * Days present in $blocked (already covered by the employee's own absences)
     * are skipped entirely — they neither count nor get booked — and act as hard
     * segment boundaries so no emitted entry ever spans an already-absent day.
     *
     * @param array<string, true> $blocked calendar days ('Y-m-d') to skip
     * @return array{0: list<array{type:string,start:DateTime,end:DateTime,days:float}>, 1: float, 2: float, 3: float, 4: float}
     *         [segments, vacationDays, overageDays, bookableWorkingDays, rawWorkingDays]
     */
    private function splitPeriod(
        int $employeeId,
        DateTime $startDate,
        DateTime $endDate,
        string $federalState,
        string $overageType,
        bool $limitByQuota,
        array $blocked
    ): array {
        // #438: ensure the period's holidays exist so the day-walk classifies them
        // as non-working (not vacation/overage).
        $this->holidayService->ensureHolidaysForRange($startDate, $endDate, $federalState);
        $holidays = $this->holidayMapper->findHolidaysInRange($startDate, $endDate, $federalState);

        $remaining = [];
        $segments = [];
        $currentType = null;
        $segStart = null;
        $segDays = 0.0;
        $vacationDays = 0.0;
        $overageDays = 0.0;
        $bookableWorkingDays = 0.0;
        $rawWorkingDays = 0.0;
        // Earliest calendar day that may belong to the next segment; advances past
        // every blocked day so leading non-working days are absorbed but a segment
        // never reaches back across an already-absent day.
        $pendingStart = clone $startDate;

        for ($day = clone $startDate; $day <= $endDate; $day->modify('+1 day')) {
            $dayValue = $this->workScheduleService->countWorkingDays($employeeId, $day, $day, $holidays);

            if (isset($blocked[$day->format('Y-m-d')])) {
                if ($dayValue > 0) {
                    $rawWorkingDays += $dayValue;
                }
                // Close the open segment before the block and forbid the next one
                // from starting any earlier than the day after it.
                if ($currentType !== null) {
                    $segments[] = [
                        'type' => $currentType,
                        'start' => $segStart,
                        'end' => (clone $day)->modify('-1 day'),
                        'days' => $segDays,
                    ];
                    $currentType = null;
                    $segStart = null;
                    $segDays = 0.0;
                }
                $pendingStart = (clone $day)->modify('+1 day');
                continue;
            }

            if ($dayValue <= 0) {
                // Non-working, non-blocked day: absorbed by the surrounding segment.
                continue;
            }

            $rawWorkingDays += $dayValue;
            $bookableWorkingDays += $dayValue;

            $year = (int)$day->format('Y');
            if ($limitByQuota) {
                $remaining[$year] ??= $this->remainingVacationDays($employeeId, $year, $federalState);
            }

            if (!$limitByQuota || $remaining[$year] >= $dayValue - 1e-9) {
                $type = Absence::TYPE_VACATION;
                if ($limitByQuota) {
                    $remaining[$year] -= $dayValue;
                }
                $vacationDays += $dayValue;
            } else {
                $type = $overageType;
                $overageDays += $dayValue;
            }

            if ($currentType === null) {
                // Open a segment; it covers leading non-working days back to the
                // last boundary (period start or the day after a block).
                $currentType = $type;
                $segStart = clone $pendingStart;
            } elseif ($type !== $currentType) {
                $segments[] = [
                    'type' => $currentType,
                    'start' => $segStart,
                    'end' => (clone $day)->modify('-1 day'),
                    'days' => $segDays,
                ];
                $currentType = $type;
                $segStart = clone $day;
                $segDays = 0.0;
            }
            $segDays += $dayValue;
        }

        if ($currentType !== null) {
            // No block follows the last working day (a trailing block would have
            // closed the segment), so extend it over trailing non-working days.
            $segments[] = [
                'type' => $currentType,
                'start' => $segStart,
                'end' => clone $endDate,
                'days' => $segDays,
            ];
        }

        return [$segments, $vacationDays, $overageDays, $bookableWorkingDays, $rawWorkingDays];
    }

    private function newCentralGroup(): string {
        return bin2hex(random_bytes(16));
    }

    private function paidReleaseMinutesError(): ValidationException {
        return new ValidationException(['absenceMinutes' => [$this->l->t('Die Dauer muss zwischen einer Minute und 24 Stunden liegen.')]]);
    }

    /**
     * @param int[]|null $employeeIds null/empty = all active employees
     * @return Employee[]
     */
    private function resolveTargetEmployees(?array $employeeIds): array {
        if ($employeeIds === null || $employeeIds === []) {
            return $this->employeeMapper->findAllActive();
        }

        $employees = [];
        foreach ($employeeIds as $id) {
            try {
                $employees[] = $this->employeeMapper->find((int)$id);
            } catch (\Exception) {
                // Unknown/removed employee id — silently ignore.
            }
        }
        return $employees;
    }

    private function insertCentralAbsence(
        int $employeeId,
        string $type,
        DateTime $startDate,
        DateTime $endDate,
        float $days,
        ?string $note,
        string $group,
        string $currentUserId,
        ?int $minutes = null
    ): Absence {
        $absence = $this->buildCentralAbsence($employeeId, $type, $startDate, $endDate, $days, $note, $group, $minutes);
        $absence = $this->absenceMapper->insert($absence);

        if ($currentUserId) {
            $this->auditLogService->logCreate($currentUserId, 'absence', $absence->getId(), $absence->jsonSerialize());
        }

        return $absence;
    }

    private function buildCentralAbsence(
        int $employeeId,
        string $type,
        DateTime $startDate,
        DateTime $endDate,
        float $days,
        ?string $note,
        string $group,
        ?int $minutes = null
    ): Absence {
        $absence = new Absence();
        $absence->setEmployeeId($employeeId);
        $absence->setType($type);
        $absence->setStartDate($startDate);
        $absence->setEndDate($endDate);
        $absence->setDays((string)$days);
        $absence->setScopeValue(1.0);
        $absence->setAbsenceMinutes($minutes);
        $absence->setNote($note);
        $absence->setIsCentral(1);
        $absence->setCentralGroup($group);
        $absence->setStatus(Absence::STATUS_APPROVED);
        $absence->setApprovedAt(new DateTime());
        $absence->setApprovedBy(null);
        $absence->setCreatedAt(new DateTime());
        $absence->setUpdatedAt(new DateTime());

        return $absence;
    }

    /**
     * @return Absence[]
     */
    public function findCentralAbsences(): array {
        return array_values(array_filter(
            $this->absenceMapper->findCentral(),
            static fn (Absence $a): bool => $a->getType() !== Absence::TYPE_PAID_RELEASE
        ));
    }

    /**
     * @return Absence[]
     */
    public function findPaidReleases(): array {
        return array_values(array_filter(
            $this->absenceMapper->findCentral(),
            static fn (Absence $a): bool => $a->getType() === Absence::TYPE_PAID_RELEASE
        ));
    }

    /**
     * @param int[]|null $employeeIds null/empty = all active employees
     * @return array{group: string, booked: list<array{employeeId:int,name:string,days:float,minutes:int|null}>, skipped: list<array{employeeId:int,name:string,reason:string}>}
     * @throws ValidationException
     */
    public function createPaidRelease(
        string $startDate,
        string $endDate,
        ?int $minutes,
        ?array $employeeIds,
        ?string $note,
        string $currentUserId = ''
    ): array {
        $startDateObj = $this->parseDateOrFail($startDate, 'startDate');
        $endDateObj = $this->parseDateOrFail($endDate, 'endDate');
        if ($startDateObj > $endDateObj) {
            throw new ValidationException(['endDate' => [$this->l->t('Enddatum muss nach dem Startdatum liegen')]]);
        }
        if ($startDateObj->diff($endDateObj)->days + 1 > 366) {
            throw new ValidationException(['endDate' => [$this->l->t('Der Zeitraum darf höchstens 366 Tage umfassen.')]]);
        }
        foreach ($employeeIds ?? [] as $id) {
            if (!is_int($id) && !(is_string($id) && preg_match('/^\d+$/', $id) === 1)) {
                throw new ValidationException(['employeeIds' => [$this->l->t('Ungültige Mitarbeiterauswahl.')]]);
            }
        }
        if ($minutes !== null) {
            if ($minutes <= 0 || $minutes > 24 * 60) {
                throw $this->paidReleaseMinutesError();
            }
            if ($startDateObj->format('Y-m-d') !== $endDateObj->format('Y-m-d')) {
                throw new ValidationException(['absenceMinutes' => [$this->l->t('Eine Dauer ist nur für einen einzelnen Tag möglich.')]]);
            }
        }

        $group = $this->newCentralGroup();
        $booked = [];
        $skipped = [];

        foreach ($this->resolveTargetEmployees($employeeIds) as $employee) {
            $employeeId = $employee->getId();
            $name = trim($employee->getFirstName() . ' ' . $employee->getLastName());
            $skip = static fn (string $reason): array => ['employeeId' => $employeeId, 'name' => $name, 'reason' => $reason];

            if (!$employee->getIsActive()) {
                $skipped[] = $skip('resting');
                continue;
            }

            $built = $this->buildPaidRelease($employee, $startDateObj, $endDateObj, $minutes, $note, $group);
            if ($built['absence'] === null) {
                $skipped[] = $skip((string)$built['reason']);
                continue;
            }

            $absence = $this->absenceMapper->insert($built['absence']);
            if ($currentUserId) {
                $this->auditLogService->logCreate($currentUserId, 'absence', $absence->getId(), $absence->jsonSerialize());
            }
            $booked[] = [
                'employeeId' => $employeeId,
                'name' => $name,
                'days' => (float)$absence->getDays(),
                'minutes' => $absence->getAbsenceMinutes(),
            ];
        }

        return ['group' => $group, 'booked' => $booked, 'skipped' => $skipped];
    }

    /**
     * @return array{absence: ?Absence, reason: ?string}
     */
    private function buildPaidRelease(Employee $employee, DateTime $start, DateTime $end, ?int $minutes, ?string $note, string $group): array {
        $fail = static fn (string $reason): array => ['absence' => null, 'reason' => $reason];
        $employeeId = $employee->getId();
        $federalState = $employee->getFederalState();

        if ($minutes !== null) {
            $dayTarget = $this->workScheduleService->getDailyMinutesForDate($employeeId, $start);
            try {
                $cap = $this->holidayCap($dayTarget, $start, $federalState);
            } catch (ValidationException) {
                return $fail('no_working_day');
            }
            if ($cap <= 0) {
                return $fail('no_working_day');
            }
            $bookedMinutes = min($minutes, $cap);
            $days = $bookedMinutes / $dayTarget;
        } else {
            $bookedMinutes = null;
            $days = $this->calculateWorkingDays($start, $end, $federalState, $employeeId);
            if ($days <= 0) {
                return $fail('no_working_day');
            }
        }

        if ($this->blockedDatesInPeriod($employeeId, $start, $end) !== []) {
            return $fail('absence_conflict');
        }

        if ($this->timeEntryService->lockedMonthsInRange($employeeId, $start, $end) !== []) {
            return $fail('month_closed');
        }
        try {
            $this->timeEntryService->assertNoSubmittedMonthTouched($employeeId, $start, $end, false);
            $this->checkTimeEntryConflict($employeeId, $start, $end, 1.0, $bookedMinutes);
        } catch (ValidationException $e) {
            return $fail(isset($e->getErrors()['timeEntryConflict']) ? 'time_entry_conflict' : 'month_closed');
        }

        $absence = $this->buildCentralAbsence($employeeId, Absence::TYPE_PAID_RELEASE, $start, $end, $days, $note, $group, $bookedMinutes);
        try {
            $this->checkActivePunchConflict($absence);
        } catch (ValidationException) {
            return $fail('active_punch');
        }

        return ['absence' => $absence, 'reason' => null];
    }

    /**
     * @return array{removed: int, skipped: list<array{employeeId:int,name:string,reason:string}>}
     */
    public function deletePaidReleaseGroup(string $group, string $currentUserId = ''): array {
        $removable = [];
        $skipped = [];
        foreach ($this->absenceMapper->findCentralByGroup($group) as $absence) {
            if ($absence->getType() !== Absence::TYPE_PAID_RELEASE) {
                continue;
            }
            if ($this->timeEntryService->lockedMonthsInRange($absence->getEmployeeId(), $absence->getStartDate(), $absence->getEndDate()) !== []) {
                $skipped[] = ['employeeId' => $absence->getEmployeeId(), 'name' => $this->employeeName($absence->getEmployeeId()), 'reason' => 'month_closed'];
                continue;
            }
            $removable[] = $absence;
        }

        return ['removed' => $this->deleteCentralEntries($removable, $currentUserId), 'skipped' => $skipped];
    }

    private function employeeName(int $employeeId): string {
        try {
            $employee = $this->employeeMapper->find($employeeId);
            return trim($employee->getFirstName() . ' ' . $employee->getLastName());
        } catch (\Exception) {
            return '';
        }
    }

    /**
     * Remove a whole Betriebsferien operation (all central entries for the exact
     * date range). Returns the number of removed entries (#15).
     */
    public function deleteCompanyVacation(string $startDate, string $endDate, string $currentUserId = ''): int {
        $entries = $this->absenceMapper->findCentralByRange(
            $this->parseDateOrFail($startDate, 'startDate'),
            $this->parseDateOrFail($endDate, 'endDate')
        );
        return $this->deleteCentralEntries($this->withoutPaidReleases($entries), $currentUserId);
    }

    /**
     * #15 Stufe 2: remove a whole Betriebsferien operation by its group id —
     * covers split entries whose date ranges differ per employee.
     */
    public function deleteCompanyVacationByGroup(string $group, string $currentUserId = ''): int {
        $entries = $this->absenceMapper->findCentralByGroup($group);
        return $this->deleteCentralEntries($this->withoutPaidReleases($entries), $currentUserId);
    }

    /**
     * @param Absence[] $entries
     * @return Absence[]
     */
    private function withoutPaidReleases(array $entries): array {
        return array_values(array_filter($entries, static fn (Absence $a): bool => $a->getType() !== Absence::TYPE_PAID_RELEASE));
    }

    /**
     * Hard delete with audit, so the derived vacation account is restored.
     *
     * @return int number of removed entries
     * @throws NotFoundException when the block does not contain the employee
     */
    public function removeEmployeeFromCompanyVacation(string $group, int $employeeId, string $currentUserId = ''): int {
        $entries = array_values(array_filter(
            $this->withoutPaidReleases($this->absenceMapper->findCentralByGroup($group)),
            static fn (Absence $a): bool => $a->getEmployeeId() === $employeeId
        ));
        if ($entries === []) {
            throw new NotFoundException($this->l->t('Der Mitarbeiter gehört nicht zu diesen Betriebsferien.'));
        }
        return $this->deleteCentralEntries($entries, $currentUserId);
    }

    /**
     * The period comes from the caller because the stored entries may be narrower than the original block.
     *
     * @param int[] $employeeIds must not be empty (empty never means "all" here)
     * @return array{group: string, booked: list<array<string,mixed>>, skipped: list<array<string,mixed>>}
     * @throws NotFoundException when the block does not exist
     * @throws ValidationException on an empty employee list, invalid range or overage option
     */
    public function addEmployeesToCompanyVacation(
        string $group,
        array $employeeIds,
        string $startDate,
        string $endDate,
        string $currentUserId = '',
        string $overageHandling = self::OVERAGE_SKIP
    ): array {
        $entries = $this->withoutPaidReleases($this->absenceMapper->findCentralByGroup($group));
        if ($entries === []) {
            throw new NotFoundException($this->l->t('Betriebsferien nicht gefunden.'));
        }
        if ($employeeIds === []) {
            throw new ValidationException(['employeeIds' => [$this->l->t('Bitte mindestens einen Mitarbeiter auswählen.')]]);
        }

        $startObj = $this->parseDateOrFail($startDate, 'startDate');
        $endObj = $this->parseDateOrFail($endDate, 'endDate');
        if ($startObj > $endObj) {
            throw ValidationException::fromSingleError('endDate', $this->l->t('Das Enddatum darf nicht vor dem Startdatum liegen.'));
        }

        $note = null;
        foreach ($entries as $entry) {
            $note = $entry->getNote();
            if ($note !== null && $note !== '') {
                break;
            }
            $note = null;
        }

        return $this->createCompanyVacation(
            $startObj->format('Y-m-d'),
            $endObj->format('Y-m-d'),
            $employeeIds,
            $note,
            $currentUserId,
            $overageHandling,
            $group
        );
    }

    /**
     * @param Absence[] $entries
     */
    private function deleteCentralEntries(array $entries, string $currentUserId): int {
        foreach ($entries as $absence) {
            if ($currentUserId) {
                $this->auditLogService->logDelete($currentUserId, 'absence', $absence->getId(), $absence->jsonSerialize());
            }
            $this->absenceMapper->delete($absence);
        }
        return count($entries);
    }

    /**
     * @throws NotFoundException
     * @throws ValidationException
     * @throws ForbiddenException
     */
    public function update(
        int $id,
        string $type,
        string $startDate,
        string $endDate,
        ?string $note = null,
        string $federalState = 'BY',
        string $currentUserId = '',
        float $scope = 1.0,
        ?string $reason = null,
        bool $allowLockedOverride = false,
        ?int $absenceMinutes = null
    ): Absence {
        $absence = $this->find($id);
        $this->assertEmployeeNotResting($absence->getEmployeeId(), $allowLockedOverride);
        $oldValues = $absence->jsonSerialize();
        $oldStart = clone $absence->getStartDate();
        $oldEnd = clone $absence->getEndDate();
        $wasApproved = $absence->isApproved();

        // Cannot edit cancelled absences
        if ($absence->getStatus() === Absence::STATUS_CANCELLED) {
            throw new ForbiddenException($this->l->t('Stornierte Abwesenheiten können nicht bearbeitet werden.'));
        }

        // #15 Stufe 2: Betriebsschließung entsteht nur über den zentralen Weg —
        // ein bestehender zentraler Eintrag darf den Typ aber behalten.
        if ($type === Absence::TYPE_COMPANY_CLOSURE && $absence->getType() !== Absence::TYPE_COMPANY_CLOSURE) {
            throw new ValidationException(['type' => [$this->l->t('Betriebsschließung kann nur zentral über die Betriebsferien gesetzt werden')]]);
        }

        $startDateObj = $this->parseDateOrFail($startDate, 'startDate');
        $endDateObj = $this->parseDateOrFail($endDate, 'endDate');
        $this->assertNotAfterExitDate($absence->getEmployeeId(), $endDateObj, $allowLockedOverride);

        // Validate basic rules
        $storedMinutes = $absence->getAbsenceMinutes();
        $featureEnabled = $type === Absence::TYPE_PAID_RELEASE || $this->companySettingsService->isHourlySickEnabled();
        $singleDay = $startDateObj->format('Y-m-d') === $endDateObj->format('Y-m-d');
        $holidayRelevantChange = $startDateObj->format('Y-m-d') !== $oldStart->format('Y-m-d')
            || $endDateObj->format('Y-m-d') !== $oldEnd->format('Y-m-d')
            || $type !== $absence->getType()
            || ($featureEnabled && $absenceMinutes !== $storedMinutes);

        if (!$holidayRelevantChange && $storedMinutes !== null && in_array($type, [Absence::TYPE_SICK, Absence::TYPE_PAID_RELEASE], true) && $singleDay) {
            $hourlySick = ['minutes' => $storedMinutes, 'dayTarget' => $this->workScheduleService->getDailyMinutesForDate($absence->getEmployeeId(), $startDateObj)];
            $effectiveAbsenceMinutes = $storedMinutes;
        } else {
            // Server-capped hourly sick minutes, or null when not applicable.
            $hourlySick = $this->resolveHourlySickMinutes($type, $startDateObj, $endDateObj, $absence->getEmployeeId(), $absenceMinutes, $federalState);
            $effectiveAbsenceMinutes = $hourlySick['minutes'] ?? null;
        }

        // an unchanged hourly entry is validated without minutes, so a note-only edit never fails
        $errors = $this->validate($absence->getEmployeeId(), $type, $startDateObj, $endDateObj, $id, $scope, $holidayRelevantChange ? $effectiveAbsenceMinutes : null);
        if (!empty($errors)) {
            throw new ValidationException($errors);
        }

        // With the feature switched off, editing an hourly sick entry must keep its minutes instead of turning it into a full day.
        if ($hourlySick === null
            && $storedMinutes !== null
            && !$featureEnabled
            && $type === Absence::TYPE_SICK
            && $singleDay) {
            // Cap to the target day's minutes, as resolveHourlySickMinutes does, so days never exceed 1.0.
            $dayTarget = $this->workScheduleService->getDailyMinutesForDate($absence->getEmployeeId(), $startDateObj);
            $preservedMinutes = min($storedMinutes, $this->holidayCap($dayTarget, $startDateObj, $federalState));
            if ($preservedMinutes > 0) {
                $hourlySick = ['minutes' => $preservedMinutes, 'dayTarget' => $dayTarget];
                $effectiveAbsenceMinutes = $preservedMinutes;
            }
        }

        // #360: a full-day absence must not overlap existing time entries.
        $this->checkTimeEntryConflict($absence->getEmployeeId(), $startDateObj, $endDateObj, $scope, $effectiveAbsenceMinutes);

        // Closed-month rules (#148): employees are blocked from any change that
        // touches a closed month (old or new range); HR corrections require a
        // reason and reopen the affected months.
        $rangeStart = min($oldStart, $startDateObj);
        $rangeEnd = max($oldEnd, $endDateObj);
        $lockedMonths = $this->timeEntryService->lockedMonthsInRange($absence->getEmployeeId(), $rangeStart, $rangeEnd);
        $effectiveReason = $this->timeEntryService->requireReasonForLockedMonths($lockedMonths, $allowLockedOverride, $reason);
        $this->timeEntryService->assertNoSubmittedMonthTouched($absence->getEmployeeId(), $rangeStart, $rangeEnd, $allowLockedOverride);
        $isInformational = in_array($type, [Absence::TYPE_SICK, Absence::TYPE_CHILD_SICK], true);
        if (!$allowLockedOverride) {
            $extendsSickNote = $type === $absence->getType()
                && $isInformational
                && $effectiveAbsenceMinutes === null
                && $scope >= $absence->getScopeValue()
                && $startDateObj <= $oldStart
                && $endDateObj >= $oldEnd;
            $this->assertEmployeeMayChange($absence, $extendsSickNote);
        }

        // Calculate working days and apply scope (schedule-aware)
        $workingDays = $this->calculateWorkingDays($startDateObj, $endDateObj, $federalState, $absence->getEmployeeId());
        $days = $workingDays * $scope;

        // #625: persisted days reflect the sick share (minutes/daily target).
        if ($hourlySick !== null) {
            $days = $hourlySick['dayTarget'] > 0 ? $hourlySick['minutes'] / $hourlySick['dayTarget'] : 0.0;
        }

        if ($type === Absence::TYPE_VACATION) {
            $this->checkVacationQuota($absence->getEmployeeId(), $startDateObj, $endDateObj, $federalState, $scope, $id);
        }

        $isPaidRelease = $type === Absence::TYPE_PAID_RELEASE;

        if ($isPaidRelease) {
            if ($absence->getType() !== Absence::TYPE_PAID_RELEASE || $absence->getCentralGroup() === null) {
                $absence->setCentralGroup($this->newCentralGroup());
            }
            $absence->setIsCentral(1);
        } elseif ($absence->getType() === Absence::TYPE_PAID_RELEASE) {
            $absence->setIsCentral(0);
            $absence->setCentralGroup(null);
        }

        if (!$isInformational && $absence->getHrOnly() !== null) {
            $absence->setHrOnly(null);
        }
        if ($absence->getOriginalStart() !== null) {
            $absence->setOriginalStart(null);
        }
        $absence->setType($type);
        $absence->setStartDate($startDateObj);
        $absence->setEndDate($endDateObj);
        $absence->setDays((string)$days);
        $absence->setScopeValue($scope);
        $absence->setAbsenceMinutes($effectiveAbsenceMinutes);
        $absence->setNote($note);
        $absence->setUpdatedAt(new DateTime());

        if ($isInformational || $isPaidRelease) {
            // #665: stays approved without a re-approval step, so re-check the
            // running punch here too (same trap as create/approve).
            $this->checkActivePunchConflict($absence);
            // Krankheit/Kind krank bleiben approved (kein Re-Approval noetig)
            $absence->setStatus(Absence::STATUS_APPROVED);
            $absence->setApprovedAt(new DateTime());
            $absence->setApprovedBy(null);
        } else {
            // Urlaub & Co: Re-Approval erforderlich
            $absence->setStatus(Absence::STATUS_PENDING);
            $absence->setApprovedBy(null);
            $absence->setApprovedAt(null);
        }

        $auditReason = $this->timeEntryService->auditReason($effectiveReason, $allowLockedOverride, $reason);
        $absence = $this->inTransaction(function () use ($absence, $type, $federalState, $currentUserId, $auditReason, $oldValues): Absence {
            $absence = $this->absenceMapper->update($absence);

            if ($currentUserId) {
                $newValues = $absence->jsonSerialize();
                if ($auditReason !== null) {
                    $newValues['reason'] = $auditReason;
                }
                $this->auditLogService->logUpdate($currentUserId, 'absence', $absence->getId(), $oldValues, $newValues);
            }

            if ($type === Absence::TYPE_SICK) {
                $this->splitVacationsAroundSick($absence, $federalState, $currentUserId, $auditReason);
            }

            return $absence;
        });

        // HR correction in a closed month: reopen the affected time-entry months.
        if ($effectiveReason !== null) {
            foreach ($lockedMonths as [$lockedYear, $lockedMonth]) {
                $this->timeEntryService->reopenMonth($absence->getEmployeeId(), $lockedYear, $lockedMonth, $effectiveReason, $currentUserId, true);
            }
        }

        if ($isInformational && ($holidayRelevantChange || $scope !== (float)$oldValues['scope'])) {
            try {
                $this->notificationService->notifyAbsenceInformational($absence);
            } catch (\Throwable $e) {
                $this->logger->error('Failed to send absence notification', ['exception' => $e]);
            }
        } elseif ($wasApproved && $absence->getStatus() === Absence::STATUS_PENDING) {
            $this->notificationService->notifyAbsenceResubmitted($absence, $currentUserId);
        }

        return $absence;
    }

    /**
     * @throws NotFoundException
     * @throws ValidationException
     * @throws ForbiddenException
     */
    public function delete(int $id, string $currentUserId = '', ?string $reason = null, bool $allowLockedOverride = false): void {
        $absence = $this->find($id);
        $this->assertEmployeeNotResting($absence->getEmployeeId(), $allowLockedOverride);

        // Closed-month rules (#148): block employees, require a reason for HR corrections.
        $lockedMonths = $this->timeEntryService->lockedMonthsInRange($absence->getEmployeeId(), $absence->getStartDate(), $absence->getEndDate());
        $effectiveReason = $this->timeEntryService->requireReasonForLockedMonths($lockedMonths, $allowLockedOverride, $reason);
        $this->timeEntryService->assertNoSubmittedMonthTouched($absence->getEmployeeId(), $absence->getStartDate(), $absence->getEndDate(), $allowLockedOverride);
        if (!$allowLockedOverride) {
            $this->assertEmployeeMayChange($absence);
        }

        // Approved absences cannot be deleted (they are cancelled instead) — except by
        // an HR correction of a CLOSED month. In open months the rule applies to
        // everyone, regardless of role.
        if (!($allowLockedOverride && !empty($lockedMonths))
            && $absence->getStatus() === Absence::STATUS_APPROVED
            && !in_array($absence->getType(), [Absence::TYPE_SICK, Absence::TYPE_CHILD_SICK, Absence::TYPE_PAID_RELEASE], true)) {
            throw new ForbiddenException($this->l->t('Genehmigte Abwesenheiten können nicht gelöscht werden.'));
        }

        // Audit log (record the HR correction reason when present)
        if ($currentUserId) {
            $auditReason = $this->timeEntryService->auditReason($effectiveReason, $allowLockedOverride, $reason);
            $values = $absence->jsonSerialize();
            if ($auditReason !== null) {
                $values['reason'] = $auditReason;
            }
            $this->auditLogService->logDelete($currentUserId, 'absence', $absence->getId(), $values);
        }

        $this->absenceMapper->delete($absence);

        // HR correction in a closed month: reopen the affected time-entry months.
        if ($effectiveReason !== null) {
            foreach ($lockedMonths as [$lockedYear, $lockedMonth]) {
                $this->timeEntryService->reopenMonth($absence->getEmployeeId(), $lockedYear, $lockedMonth, $effectiveReason, $currentUserId, true);
            }
        }
    }

    /**
     * @throws NotFoundException
     */
    public function approve(int $id, ?int $approverEmployeeId, string $currentUserId = '', bool $allowLockedOverride = false): Absence {
        $absence = $this->find($id);
        $oldValues = $absence->jsonSerialize();

        if ($absence->getStatus() !== Absence::STATUS_PENDING) {
            throw new ForbiddenException($this->l->t('Nur offene Abwesenheiten können genehmigt werden.'));
        }

        $bookedYear = $allowLockedOverride ? null : $this->carryoverService->bookedCarryoverYear(
            $absence->getEmployeeId(), $absence->getStartDate(), $absence->getEndDate()
        );
        if ($bookedYear !== null) {
            throw new ForbiddenException($this->l->t('Der Übertrag ins Jahr %s ist schon durchgeführt. Genehmigen kann nur noch HR oder Admin.', [(string)$bookedYear]));
        }

        // #443: re-check the time-entry conflict at approval time. The create-time
        // #360 guard cannot see entries booked AFTER the (still pending) absence,
        // and TimeEntryService only blocks entries against ALREADY-approved
        // absences — so the order "pending full-day absence → book entries →
        // approve" would otherwise create an approved full-day absence coexisting
        // with time entries on the same day, double-counted in the overtime
        // calculation. Block the approval until the entries are removed.
        $this->checkTimeEntryConflict(
            $absence->getEmployeeId(),
            $absence->getStartDate(),
            $absence->getEndDate(),
            $absence->getScopeValue()
        );

        // #665: a running punch is invisible to the committed-entry check above, but
        // approving a full-day absence over it would trap it (punchOut can no longer
        // book). Block the approval until the punch is closed.
        $this->checkActivePunchConflict($absence);

        $absence->setStatus(Absence::STATUS_APPROVED);
        $absence->setApprovedBy($approverEmployeeId);
        $absence->setApprovedAt(new DateTime());
        $absence->setUpdatedAt(new DateTime());

        $absence = $this->absenceMapper->update($absence);

        // Audit log
        if ($currentUserId) {
            $this->auditLogService->log($currentUserId, 'approve', 'absence', $absence->getId(), $oldValues, $absence->jsonSerialize());
        }

        try {
            $this->notificationService->notifyAbsenceApproved($absence);
        } catch (\Throwable $e) {
            $this->logger->error('Failed to send absence approval notification', ['exception' => $e]);
        }

        return $absence;
    }

    /**
     * @throws NotFoundException
     */
    public function reject(int $id, string $currentUserId = ''): Absence {
        $absence = $this->find($id);
        $oldValues = $absence->jsonSerialize();

        if ($absence->getStatus() !== Absence::STATUS_PENDING) {
            throw new ForbiddenException($this->l->t('Nur offene Abwesenheiten können abgelehnt werden.'));
        }

        $absence->setStatus(Absence::STATUS_REJECTED);
        $absence->setUpdatedAt(new DateTime());

        $absence = $this->absenceMapper->update($absence);

        // Audit log
        if ($currentUserId) {
            $this->auditLogService->log($currentUserId, 'reject', 'absence', $absence->getId(), $oldValues, $absence->jsonSerialize());
        }

        try {
            $this->notificationService->notifyAbsenceRejected($absence);
        } catch (\Throwable $e) {
            $this->logger->error('Failed to send absence rejection notification', ['exception' => $e]);
        }

        return $absence;
    }

    /**
     * @throws NotFoundException
     * @throws ValidationException
     * @throws ForbiddenException
     */
    public function cancel(int $id, string $currentUserId = '', bool $allowLockedOverride = false): Absence {
        $absence = $this->find($id);
        if (!$allowLockedOverride) {
            $lockedMonths = $this->timeEntryService->lockedMonthsInRange($absence->getEmployeeId(), $absence->getStartDate(), $absence->getEndDate());
            $this->timeEntryService->requireReasonForLockedMonths($lockedMonths, false, null);
            $this->timeEntryService->assertNoSubmittedMonthTouched($absence->getEmployeeId(), $absence->getStartDate(), $absence->getEndDate(), false);
            $this->assertEmployeeMayChange($absence);
        }
        $oldValues = $absence->jsonSerialize();
        $wasApproved = $absence->isApproved();

        $absence->setStatus(Absence::STATUS_CANCELLED);
        $absence->setUpdatedAt(new DateTime());

        $absence = $this->absenceMapper->update($absence);

        // Audit log
        if ($currentUserId) {
            $this->auditLogService->log($currentUserId, 'cancel', 'absence', $absence->getId(), $oldValues, $absence->jsonSerialize());
        }

        if ($wasApproved) {
            try {
                $this->notificationService->notifyAbsenceCancelled($absence, $currentUserId);
            } catch (\Throwable $e) {
                $this->logger->error('Failed to send absence_cancelled notification', ['exception' => $e]);
            }
        }

        return $absence;
    }

    /** Changes that alter days already taken or cannot be undone are left to HR; extending a sick note stays open to the employee. */
    private function assertEmployeeMayChange(Absence $absence, bool $extendsSickNote = false): void {
        if (!$absence->isApproved()) {
            return;
        }
        if (in_array($absence->getType(), [Absence::TYPE_SICK, Absence::TYPE_CHILD_SICK], true)) {
            if ($absence->getHrOnly() === 1 && !$extendsSickNote) {
                throw new ForbiddenException($this->l->t('Diese Krankmeldung hat genehmigten Urlaub gekürzt. Verkürzen oder entfernen kann sie nur HR.'));
            }
            return;
        }
        $start = $absence->getOriginalStart() ?? $absence->getStartDate();
        if ($start->format('Y-m-d') <= LocalDate::today($this->dateTimeZone->getTimeZone())->format('Y-m-d')) {
            throw new ForbiddenException($this->l->t('Diese genehmigte Abwesenheit hat bereits begonnen. Ändern oder stornieren kann sie nur HR.'));
        }
        if ($this->companySettingsService->areApprovedAbsencesHrOnly()) {
            throw new ForbiddenException($this->l->t('Genehmigte Abwesenheiten kann nur HR ändern oder stornieren.'));
        }
    }

    /**
     * Get vacation statistics for an employee in a given year
     */
    public function getVacationStats(int $employeeId, int $year, float $totalVacationDays): array {
        $employee = $this->employeeMapper->find($employeeId);
        $federalState = $employee->getFederalState();

        // Overlap query + per-year day split (#439): a vacation spanning the year
        // boundary is counted only with the portion that falls into this year.
        $usedDays = 0.0;
        $pendingDays = 0.0;
        foreach ($this->absenceMapper->findByEmployeeAndYear($employeeId, $year) as $absence) {
            if ($absence->getType() !== Absence::TYPE_VACATION) {
                continue;
            }
            $daysInYear = $this->vacationDaysInYear($absence, $year, $federalState);
            if ($absence->getStatus() === Absence::STATUS_APPROVED) {
                $usedDays += $daysInYear;
            } elseif ($absence->getStatus() === Absence::STATUS_PENDING) {
                $pendingDays += $daysInYear;
            }
        }

        $remaining = $totalVacationDays - $usedDays;
        $exitClamped = $remaining < 0 && $this->isExitYear($employeeId, $year, $employee);

        return [
            'total' => $totalVacationDays,
            'used' => $usedDays,
            'pending' => $pendingDays,
            'remaining' => $exitClamped ? 0.0 : $remaining,
            'available' => $exitClamped ? 0.0 : $remaining - $pendingDays,
            'exitNoRefund' => $exitClamped,
        ];
    }

    /** @return array<string, string> absence type => name in the user's language */
    public function getTypeLabels(): array {
        return Absence::typeLabels($this->l);
    }

    /** Same calculation as create(), so the form preview matches the stored days. */
    public function previewDays(int $employeeId, string $startDate, string $endDate, float $scope, string $federalState): float {
        $startDateObj = $this->parseDateOrFail($startDate, 'startDate');
        $endDateObj = $this->parseDateOrFail($endDate, 'endDate');

        if ($startDateObj > $endDateObj) {
            throw new ValidationException(['endDate' => [$this->l->t('Enddatum muss nach dem Startdatum liegen')]]);
        }
        if ($scope < 0 || $scope > 1) {
            throw new ValidationException(['scope' => [$this->l->t('Scope muss zwischen 0 und 1 liegen')]]);
        }
        // Holidays are generated per year; a read must not trigger that for arbitrary spans.
        if ((int)$endDateObj->format('Y') - (int)$startDateObj->format('Y') > self::PREVIEW_MAX_YEAR_SPAN) {
            throw new ValidationException(['endDate' => [$this->l->t('Der Zeitraum ist für eine Vorschau zu lang')]]);
        }

        return $this->calculateWorkingDays($startDateObj, $endDateObj, $federalState, $employeeId) * $scope;
    }

    /**
     * Calculate number of working days between two dates.
     * Schedule-aware: uses the employee's work schedule to determine which days are working days.
     */
    public function calculateWorkingDays(DateTime $startDate, DateTime $endDate, string $federalState, int $employeeId): float {
        // #438: make sure the range's holidays exist before subtracting them —
        // otherwise a holiday in a never-generated year/state counts as a working
        // (and thus deducted) day.
        $this->holidayService->ensureHolidaysForRange($startDate, $endDate, $federalState);

        $holidays = $this->holidayMapper->findHolidaysInRange($startDate, $endDate, $federalState);
        return $this->workScheduleService->countWorkingDays($employeeId, $startDate, $endDate, $holidays);
    }

    /**
     * Vacation working days of an absence that fall WITHIN the given calendar year.
     *
     * This is the single source of truth for "how many vacation days does this
     * absence count towards year X". For an absence fully contained in the year
     * it is the stored `days`; for one spanning the year boundary (e.g. a
     * Christmas→New Year vacation) only the clipped, in-year portion is counted —
     * schedule- and holiday-aware — so the days are split across both years and
     * never counted twice (#439). All per-year vacation counting must go through
     * this method.
     */
    public function vacationDaysInYear(Absence $absence, int $year, string $federalState): float {
        return $this->absenceDaysBetween($absence, new DateTime("$year-01-01"), new DateTime("$year-12-31"), $federalState);
    }

    /**
     * Days of an absence that fall into [$from, $to]: the stored value when it lies fully
     * inside, otherwise the clipped working days, so a split never counts a day twice.
     */
    private function absenceDaysBetween(Absence $absence, DateTime $from, DateTime $to, string $federalState): float {
        $start = $absence->getStartDate();
        $end = $absence->getEndDate();

        if ($from > $to || $end < $from || $start > $to) {
            return 0.0;
        }
        if ($start >= $from && $end <= $to) {
            return (float)$absence->getDays();
        }
        $clipStart = $start < $from ? $from : $start;
        $clipEnd = $end > $to ? $to : $end;
        return $this->calculateWorkingDays($clipStart, $clipEnd, $federalState, $absence->getEmployeeId())
            * $absence->getScopeValue();
    }

    /**
     * Vacation balance of the cutoff's calendar year as of the cutoff day, for the timesheet PDF.
     * Same figures as the vacation overview: remaining already deducts approved vacation later in the year.
     *
     * @return array{year: int, cutoff: string, entitlement: float, usedBeforeEntry: float, carryover: float, taken: float, planned: float, remaining: float, specialTaken: float}
     */
    public function vacationBalanceAt(int $employeeId, DateTime $cutoff): array {
        $year = (int)$cutoff->format('Y');
        $yearStart = new DateTime("$year-01-01");
        $yearEnd = new DateTime("$year-12-31");
        $cutoffDay = new DateTime($cutoff->format('Y-m-d'));
        $employee = $this->employeeMapper->find($employeeId);
        $federalState = $employee->getFederalState();

        $effective = $this->effectiveVacationDays($employeeId, $year, $employee);
        $carryover = $this->carryoverService->getVacationCarryoverDays($employeeId, $year);

        $taken = 0.0;
        $yearTotal = 0.0;
        $specialTaken = 0.0;
        foreach ($this->absenceMapper->findByEmployeeAndYear($employeeId, $year) as $absence) {
            if ($absence->getStatus() !== Absence::STATUS_APPROVED) {
                continue;
            }
            if ($absence->getType() === Absence::TYPE_VACATION) {
                // The year total uses the same day source as the overview, so remaining always matches it.
                $yearTotal += $this->vacationDaysInYear($absence, $year, $federalState);
                $taken += $this->absenceDaysBetween($absence, $yearStart, $cutoffDay, $federalState);
            } elseif ($absence->getType() === Absence::TYPE_SPECIAL) {
                $specialTaken += $this->absenceDaysBetween($absence, $yearStart, $cutoffDay, $federalState);
            }
        }

        return [
            'year' => $year,
            'cutoff' => $cutoffDay->format('Y-m-d'),
            'entitlement' => $this->baseVacationEntitlement($employeeId, $year, $employee),
            'usedBeforeEntry' => $this->vacationDaysUsedInYear($employeeId, $year, $employee),
            'carryover' => $carryover,
            'taken' => min($taken, $yearTotal),
            'planned' => max(0.0, $yearTotal - $taken),
            'remaining' => $this->isExitYear($employeeId, $year, $employee) ? max(0.0, $effective - $yearTotal) : $effective - $yearTotal,
            'specialTaken' => $specialTaken,
        ];
    }

    /**
     * Adds legal holidays earlier versions did not know and recounts the vacation lying over them,
     * including past vacation. All or nothing.
     *
     * @return array{added: int, recounted: int}
     */
    public function backfillLegalHolidays(): array {
        $this->db->beginTransaction();
        try {
            $result = $this->holidayService->backfillLegalHolidays();
            $recounted = $this->recountVacationOnHolidays($result['holidays']);
            $this->db->commit();
        } catch (\Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
        return ['added' => $result['added'], 'recounted' => $recounted];
    }

    /**
     * Only lowers the deducted days: a holiday never costs vacation, any other difference is not ours to fix here.
     *
     * @param list<Holiday> $holidays
     */
    private function recountVacationOnHolidays(array $holidays): int {
        if ($holidays === []) {
            return 0;
        }
        $employeesByState = [];
        foreach ($this->employeeMapper->findAll() as $employee) {
            $employeesByState[$employee->getFederalState()][] = $employee->getId();
        }

        $recounted = 0;
        foreach ($holidays as $holiday) {
            $date = $holiday->getDate();
            $federalState = $holiday->getFederalState();
            foreach ($employeesByState[$federalState] ?? [] as $employeeId) {
                foreach ($this->absenceMapper->findByEmployeeAndDate($employeeId, $date) as $absence) {
                    if ($absence->getType() !== Absence::TYPE_VACATION
                        || !in_array($absence->getStatus(), [Absence::STATUS_APPROVED, Absence::STATUS_PENDING], true)
                        || $this->workScheduleService->countWorkingDays($employeeId, $date, $date, []) <= 0.0) {
                        continue;
                    }
                    $newDays = $this->calculateWorkingDays($absence->getStartDate(), $absence->getEndDate(), $federalState, $employeeId)
                        * $absence->getScopeValue();
                    if ($newDays > (float)$absence->getDays() - 0.0001) {
                        continue;
                    }
                    $reason = sprintf('Feiertag %s (%s)', $holiday->getName(), $date->format('d.m.Y'));
                    $this->storeRecountedDays($absence, $newDays, self::SYSTEM_USER, $reason);
                    $recounted++;
                }
            }
        }
        return $recounted;
    }

    /** @return bool false when the stored value already matches */
    public function storeRecountedDays(Absence $absence, float $newDays, string $userId, string $reason): bool {
        if (abs($newDays - (float)$absence->getDays()) < 0.0001) {
            return false;
        }
        $oldValues = $absence->jsonSerialize();
        $absence->setDays(number_format($newDays, 2, '.', ''));
        $absence->setUpdatedAt(new DateTime());
        $this->absenceMapper->update($absence);
        $newValues = $absence->jsonSerialize();
        $newValues['reason'] = $reason;
        $this->auditLogService->logUpdate($userId, 'absence', $absence->getId(), $oldValues, $newValues);
        return true;
    }

    /** @return int number of absences rewritten */
    public function recomputeFutureVacationDaysForAll(string $userId = self::SYSTEM_USER): int {
        $updated = 0;
        foreach ($this->employeeMapper->findAllActive() as $employee) {
            $result = $this->recomputeFutureVacationDays($employee->getId(), $userId);
            $updated += $result['updated'];
            foreach ($result['quotaWarnings'] as $warning) {
                $this->logger->warning('Vacation quota exceeded after holiday change', [
                    'employeeId' => $employee->getId(),
                    'year' => $warning['year'],
                    'over' => $warning['over'],
                ]);
            }
        }
        return $updated;
    }

    /**
     * #717: after a work-schedule change, future vacation deductions can be
     * stale. The per-absence `days` is computed and stored at creation from the
     * schedule active then (see create()); a later profile change (more/fewer
     * working days per week) covering an already-planned future vacation is not
     * reflected, so the quota keeps deducting the old day count.
     *
     * Recompute and persist `days` for the employee's future (start >= today),
     * approved/pending vacation absences, using the same schedule-aware count as
     * creation.
     *
     * #724: after persisting, re-check the yearly quota for every year a changed
     * absence touches. The profile change is an admin action and must not be
     * blocked, but a recompute that pushes a year over its quota (deduction grew
     * because the new profile has more working days) would otherwise silently
     * leave the vacation account negative. Such years are reported back so the
     * caller can warn the admin. The message text is built in the frontend; the
     * backend only returns structured data.
     *
     * @return array{updated: int, quotaWarnings: list<array{year: int, over: float}>}
     *   `updated` = number of absences actually rewritten; `quotaWarnings` = one
     *   entry per touched year now over quota, with `over` = days above the quota.
     *
     * Scope is deliberately narrow: vacation only (it is what consumes the
     * quota) and only future absences. Past and running vacation is recounted by
     * VacationRecountService, and only where the change moved its working days.
     */
    public function recomputeFutureVacationDays(int $employeeId, string $userId = self::SYSTEM_USER): array {
        $today = LocalDate::today($this->dateTimeZone->getTimeZone());
        $federalState = $this->employeeMapper->find($employeeId)->getFederalState();

        $updated = 0;
        $touchedYears = [];
        foreach ($this->absenceMapper->findFutureVacationByEmployee($employeeId, $today) as $absence) {
            // Defensive guard: the mapper already filters to future vacation, but
            // keep the check so the service stays correct if the query ever changes.
            if ($absence->getStartDate() < $today) {
                continue;
            }

            $newDays = $this->calculateWorkingDays(
                $absence->getStartDate(),
                $absence->getEndDate(),
                $federalState,
                $employeeId
            ) * $absence->getScopeValue();

            if (!$this->storeRecountedDays($absence, $newDays, $userId, 'Arbeitstage neu berechnet')) {
                continue;
            }
            $updated++;

            $startYear = (int)$absence->getStartDate()->format('Y');
            $endYear = (int)$absence->getEndDate()->format('Y');
            for ($year = $startYear; $year <= $endYear; $year++) {
                $touchedYears[$year] = true;
            }
        }

        return ['updated' => $updated, 'quotaWarnings' => $this->vacationQuotaWarnings($employeeId, array_keys($touchedYears))];
    }

    /**
     * @param list<int> $years
     * @return list<array{year: int, over: float}> years whose vacation exceeds the quota
     */
    public function vacationQuotaWarnings(int $employeeId, array $years): array {
        if ($years === []) {
            return [];
        }
        $federalState = $this->employeeMapper->find($employeeId)->getFederalState();
        $warnings = [];
        foreach ($years as $year) {
            $remaining = $this->remainingVacationDays($employeeId, $year, $federalState);
            if ($remaining < -0.0001) {
                $warnings[] = ['year' => $year, 'over' => round(-$remaining, 2)];
            }
        }
        return $warnings;
    }

    /**
     * Server caps hourly sick minutes to the holiday-adjusted day target; dayTarget is the profile target (days denominator).
     *
     * @return array{minutes: int, dayTarget: int}|null
     * @throws ValidationException
     */
    private function resolveHourlySickMinutes(string $type, DateTime $startDate, DateTime $endDate, int $employeeId, ?int $absenceMinutes, string $federalState): ?array {
        $paidRelease = $type === Absence::TYPE_PAID_RELEASE;
        if ($paidRelease && $absenceMinutes !== null && $absenceMinutes <= 0) {
            throw $this->paidReleaseMinutesError();
        }
        if ($absenceMinutes === null || $absenceMinutes <= 0) {
            return null;
        }
        if (!$paidRelease && !$this->companySettingsService->isHourlySickEnabled()) {
            return null;
        }
        if ($type !== Absence::TYPE_SICK && !$paidRelease) {
            return null;
        }
        if ($startDate->format('Y-m-d') !== $endDate->format('Y-m-d')) {
            if ($paidRelease) {
                throw new ValidationException(['absenceMinutes' => [$this->l->t('Eine Dauer ist nur für einen einzelnen Tag möglich.')]]);
            }
            return null;
        }
        $scheduled = $this->workScheduleService->getDailyMinutesForDate($employeeId, $startDate);
        $cap = $this->holidayCap($scheduled, $startDate, $federalState);
        $capped = min($absenceMinutes, $cap);
        return $capped > 0 ? ['minutes' => $capped, 'dayTarget' => $scheduled] : null;
    }

    /**
     * @throws ValidationException on a full holiday of a scheduled day
     */
    private function holidayCap(int $scheduled, DateTime $date, string $federalState): int {
        if ($scheduled === 0) {
            return 0;
        }
        $this->holidayService->ensureHolidaysForRange($date, $date, $federalState);
        $holidays = $this->holidayMapper->findHolidaysInRange($date, $date, $federalState);
        $cap = WorkScheduleService::applyHolidays($scheduled, $date, $holidays);
        if ($cap === 0) {
            throw new ValidationException(['absenceMinutes' => [$this->l->t('Feiertag, an diesem Tag gibt es kein Soll')]]);
        }
        return $cap;
    }

    /**
     * #360: A full-day absence is logically incompatible with time entries on the
     * same day — you cannot work and take the whole day off, and the overtime
     * would be counted twice (the absence consumes the daily target while the
     * booked work credits the actual time). Block creation/edit when the covered
     * range already contains time entries.
     *
     * Half-day absences (scope < 1.0) are deliberately allowed to coexist: the
     * overtime calculation handles the reduced target correctly. The overlap is
     * surfaced as a non-blocking day warning in the monthly report instead
     * (ReportController::buildDayWarnings).
     *
     * @throws ValidationException
     */
    private function checkTimeEntryConflict(int $employeeId, DateTime $startDate, DateTime $endDate, float $scope, ?int $absenceMinutes = null): void {
        // #625: stundenweise Krank (absenceMinutes gesetzt) koexistiert wie ein Halbtag.
        if ($absenceMinutes !== null) {
            return;
        }
        // Half-day absences may coexist with time entries — no hard block.
        if ($scope < 1.0) {
            return;
        }

        $entries = $this->timeEntryService->findByEmployeeAndDateRange($employeeId, $startDate, $endDate);
        if (empty($entries)) {
            return;
        }

        // Collect the distinct conflicting days for a helpful error message.
        $dates = [];
        foreach ($entries as $entry) {
            $entryDate = $entry->getDate();
            if ($entryDate) {
                $dates[$entryDate->format('Y-m-d')] = $entryDate->format('d.m.Y');
            }
        }
        ksort($dates);

        throw new ValidationException([
            'timeEntryConflict' => [$this->l->t(
                'An folgenden Tagen sind bereits Zeiteinträge erfasst: %s. Eine ganztägige Abwesenheit ist dort nicht möglich. Bitte zuerst die Zeiteinträge entfernen.',
                [implode(', ', array_values($dates))]
            )],
        ]);
    }

    /**
     * #665: block approving a full-day absence while the employee has a running
     * punch on a day the absence covers. Otherwise the punch is trapped: punchOut()
     * books through create(), which blocks a full-day absence, the transaction rolls
     * back, and the open punch cannot be closed until the absence is cancelled.
     *
     * Mirrors checkTimeEntryConflict's coexistence rules — hourly (absenceMinutes)
     * and half-day absences never block work, so a punch is fine there. And a
     * vacation day with emergency work enabled is deliberately allowed: once
     * approved, the running punch becomes emergency work (#664/#626) and punchOut()
     * succeeds, so there is no trap to prevent.
     */
    private function checkActivePunchConflict(Absence $absence): void {
        if ($absence->getAbsenceMinutes() !== null || $absence->getScopeValue() < 1.0) {
            return;
        }
        if ($absence->getType() === Absence::TYPE_VACATION && $this->companySettingsService->isEmergencyWorkEnabled()) {
            return;
        }

        $punch = $this->activePunchMapper->findByEmployeeOrNull($absence->getEmployeeId());
        if ($punch === null) {
            return;
        }

        // Compare calendar days as Y-m-d strings, NOT DateTime instants: the punch
        // day is in the local zone while the absence dates are UTC-midnight, so a
        // setTime()+instant comparison would place local midnight two hours before
        // UTC midnight and silently drop the conflict (found live in a UTC+2 zone).
        // Formatting each in its own zone yields the intended calendar day, and
        // lexicographic Y-m-d order equals chronological order.
        $punchLocal = $this->punchLocalDate($punch);
        $punchDay = $punchLocal->format('Y-m-d');
        if ($punchDay < $absence->getStartDate()->format('Y-m-d')
            || $punchDay > $absence->getEndDate()->format('Y-m-d')) {
            return;
        }

        throw new ValidationException([
            'activePunchConflict' => [$this->l->t(
                'Der Mitarbeiter hat am %s eine laufende Stempelung. Bitte zuerst die Stempelung beenden, dann die ganztägige Abwesenheit genehmigen.',
                [$punchLocal->format('d.m.Y')]
            )],
        ]);
    }

    /**
     * The running punch's local calendar day. Stored datetimes are UTC wall-clock
     * digits hydrated with the PHP default timezone (see ActivePunch::jsonSerialize
     * and PunchService); reinterpret them as UTC, then convert to the configured
     * local zone so the day is correct regardless of the server's default timezone.
     */
    private function punchLocalDate(ActivePunch $punch): DateTime {
        $stored = $punch->getStartedAt();
        $utc = DateTime::createFromFormat('Y-m-d H:i:s', $stored->format('Y-m-d H:i:s'), new DateTimeZone('UTC')) ?: $stored;
        return $utc->setTimezone($this->dateTimeZone->getTimeZone());
    }

    /**
     * Enforce the yearly vacation quota for a new/edited absence. Checked per
     * calendar year the request touches: a vacation spanning the year boundary
     * consumes each year's quota only with its in-year portion (#439), so the
     * quota is neither over- nor under-counted.
     */
    private function checkVacationQuota(
        int $employeeId,
        DateTime $startDate,
        DateTime $endDate,
        string $federalState,
        float $scope,
        ?int $excludeId = null
    ): void {
        $startYear = (int)$startDate->format('Y');
        $endYear = (int)$endDate->format('Y');

        for ($year = $startYear; $year <= $endYear; $year++) {
            $yearStart = new DateTime("$year-01-01");
            $yearEnd = new DateTime("$year-12-31");
            $clipStart = $startDate < $yearStart ? $yearStart : $startDate;
            $clipEnd = $endDate > $yearEnd ? $yearEnd : $endDate;

            $requestedInYear = $this->calculateWorkingDays($clipStart, $clipEnd, $federalState, $employeeId) * $scope;
            if ($requestedInYear <= 0) {
                continue;
            }

            $remaining = $this->remainingVacationDays($employeeId, $year, $federalState, $excludeId);
            if ($requestedInYear > $remaining) {
                throw new ValidationException([
                    'vacationQuota' => [$this->l->t(
                        'Nicht genügend Urlaubstage. Verfügbar: %s, beantragt: %s.',
                        [
                            number_format(max(0, $remaining), 1, '.', ''),
                            number_format($requestedInYear, 1, '.', ''),
                        ]
                    )],
                ]);
            }
        }
    }

    /**
     * The vacation quota of one calendar year, as every part of the app must see
     * it. This is the single place where the three components are combined:
     *
     *  - base entitlement from the year's own work-schedule profile
     *    (#501 — the employee cache field only ever holds today's profile),
     *  - plus the previous-year carryover (#500), counted exactly, including
     *    half days (#525),
     *  - minus the days already used in the entry year (#522).
     *
     * Callers (vacation overview, quota check when requesting, Betriebsferien,
     * yearly report) used to assemble this themselves and drifted apart; #500 and
     * #501 were both symptoms of exactly that.
     */
    public function effectiveVacationDays(int $employeeId, int $year, ?Employee $employee = null): float {
        // #525: the carryover is stored and entered with half-day precision
        // (step 0.5, DECIMAL(4,1)); count it exactly instead of rounding, so the
        // displayed and the charged carryover match in balance and quota check.
        $carryover = $this->carryoverService->getVacationCarryoverDays($employeeId, $year);
        $employee ??= $this->employeeMapper->find($employeeId);
        $used = $this->vacationDaysUsedInYear($employeeId, $year, $employee);
        $fullYear = $this->workScheduleService->getVacationDaysForYear($employeeId, $year, $employee);

        $entryDate = $employee->getEntryDate();
        $isEntryYear = $entryDate !== null && (int)$entryDate->format('Y') === $year;

        $exitEntitlement = $this->workScheduleService->getVacationDaysForExitYear($employeeId, $year, $employee);
        if ($exitEntitlement !== null) {
            return max(0.0, min($exitEntitlement, $fullYear - $used)) + $carryover;
        }

        // A takeover (vacation_transferred) keeps the full annual entitlement; a genuine new hire accrues Teilurlaub.
        if ($isEntryYear && !$employee->getVacationTransferred()) {
            $teilurlaub = $this->workScheduleService->getVacationDaysForEntryYear($employeeId, $year, $employee);
            return max(0.0, min($teilurlaub, $fullYear - $used)) + $carryover;
        }

        return $fullYear + $carryover - $used;
    }

    /**
     * The year's own entitlement as shown in the overview: entry- and exit-year
     * Teilurlaub applied, before carryover and the days used before entry.
     */
    public function baseVacationEntitlement(int $employeeId, int $year, ?Employee $employee = null): float {
        $employee ??= $this->employeeMapper->find($employeeId);
        if ($this->workScheduleService->usesLegacyVacationRules($employeeId, $year, $employee)) {
            return $this->workScheduleService->getVacationDaysForYear($employeeId, $year, $employee);
        }
        $exitEntitlement = $this->workScheduleService->getVacationDaysForExitYear($employeeId, $year, $employee);
        if ($exitEntitlement !== null) {
            return $exitEntitlement;
        }
        $entryDate = $employee->getEntryDate();
        if ($entryDate !== null && (int)$entryDate->format('Y') === $year && !$employee->getVacationTransferred()) {
            return $this->workScheduleService->getVacationDaysForEntryYear($employeeId, $year, $employee);
        }
        return $this->workScheduleService->getVacationDaysForYear($employeeId, $year, $employee);
    }

    /** Exit year: a negative balance is not reclaimed (§ 5 Abs. 3 BUrlG), so it shows as 0. */
    private function isExitYear(int $employeeId, int $year, Employee $employee): bool {
        return $this->workScheduleService->getVacationDaysForExitYear($employeeId, $year, $employee) !== null;
    }

    /**
     * #522: days already used in the year the employee joined — at a previous
     * employer, or before the company moved to this app. The value belongs to
     * that one year only; every later year gets the full entitlement.
     *
     * Deliberately exact: half days are not rounded (same as the carryover).
     */
    public function vacationDaysUsedInYear(int $employeeId, int $year, ?Employee $employee = null): float {
        $employee ??= $this->employeeMapper->find($employeeId);
        $entryDate = $employee->getEntryDate();

        if ($entryDate === null || (int)$entryDate->format('Y') !== $year) {
            return 0.0;
        }

        return $employee->getVacationDaysUsedFloat();
    }

    /**
     * Remaining vacation days of one calendar year: quota minus the in-year
     * portion of all approved + pending vacation entries (#439). May be
     * negative after an OVERAGE_NEGATIVE booking (#15 Stufe 2).
     */
    private function remainingVacationDays(int $employeeId, int $year, string $federalState, ?int $excludeId = null): float {
        $totalVacationDays = $this->effectiveVacationDays($employeeId, $year);

        $usedDays = 0.0;
        foreach ($this->absenceMapper->findByEmployeeAndYear($employeeId, $year) as $absence) {
            if ($absence->getType() !== Absence::TYPE_VACATION) {
                continue;
            }
            // #443: only APPROVED + PENDING consume quota (matches this method's
            // docstring and getVacationStats). Previously only CANCELLED was
            // skipped, so a REJECTED request permanently ate quota and wrongly
            // blocked later bookings / mis-classified Betriebsferien days.
            if ($absence->getStatus() !== Absence::STATUS_APPROVED
                && $absence->getStatus() !== Absence::STATUS_PENDING) {
                continue;
            }
            if ($excludeId !== null && $absence->getId() === $excludeId) {
                continue;
            }
            $usedDays += $this->vacationDaysInYear($absence, $year, $federalState);
        }

        return $totalVacationDays - $usedDays;
    }

    private function validate(int $employeeId, string $type, DateTime $startDate, DateTime $endDate, ?int $excludeId = null, float $scope = 1.0, ?int $absenceMinutes = null): array {
        $errors = [];

        if (!array_key_exists($type, Absence::TYPES)) {
            $errors['type'] = [$this->l->t('Ungültige Abwesenheitsart')];
        }

        if ($startDate > $endDate) {
            $errors['endDate'] = [$this->l->t('Enddatum muss nach dem Startdatum liegen')];
        }

        // Scope must be between 0 and 1
        if ($scope < 0 || $scope > 1) {
            $errors['scope'] = [$this->l->t('Scope muss zwischen 0 und 1 liegen')];
        }

        // Half day (scope < 1) must be single day
        if ($scope < 1.0 && $startDate->format('Y-m-d') !== $endDate->format('Y-m-d')) {
            $errors['scope'] = [$this->l->t('Halber Tag ist nur für einen einzelnen Tag möglich')];
        }

        // Check for overlapping absences. #443: only a STANDING absence
        // (pending or approved) blocks — a REJECTED request means the employee is
        // not actually absent (same reasoning blockedDatesInPeriod already
        // applies). findOverlapping already excludes CANCELLED at the query level.
        $overlapping = $this->absenceMapper->findOverlapping($employeeId, $startDate, $endDate, $excludeId);
        $blocking = array_filter(
            $overlapping,
            static fn (Absence $a): bool => $a->getStatus() === Absence::STATUS_APPROVED
                || $a->getStatus() === Absence::STATUS_PENDING
        );
        // § 9 BUrlG: a sick note over APPROVED vacation does not block, the vacation is split.
        $splittable = $type === Absence::TYPE_SICK
            ? array_filter($blocking, fn (Absence $a): bool => $this->isSplittableVacation($a))
            : [];
        $blocking = array_filter($blocking, static fn (Absence $a): bool => !in_array($a, $splittable, true));

        if (!empty($blocking)) {
            $pendingVacation = array_filter(
                $blocking,
                static fn (Absence $a): bool => $a->getType() === Absence::TYPE_VACATION
                    && $a->getStatus() === Absence::STATUS_PENDING
            );
            $errors['startDate'] = [$type === Absence::TYPE_SICK && !empty($pendingVacation)
                ? $this->l->t('In diesem Zeitraum liegt ein noch nicht genehmigter Urlaubsantrag. Bitte den Antrag zurückziehen oder anpassen.')
                : $this->l->t('Es existiert bereits eine Abwesenheit in diesem Zeitraum')];
        } elseif (!empty($splittable)) {
            if ($absenceMinutes !== null) {
                $errors['startDate'] = [$this->l->t('Stundenweise Krankheit ist an einem genehmigten Urlaubstag nicht möglich, weil dort kein Soll offen ist.')];
            } elseif ($scope < 1.0 && array_filter($splittable, static fn (Absence $a): bool => $a->getScopeValue() >= 1.0)) {
                $errors['scope'] = [$this->l->t('Ein halber Krankheitstag ist über einem ganzen Urlaubstag nicht möglich. Bitte den ganzen Tag eintragen.')];
            }
        }

        return $errors;
    }

    private function isSplittableVacation(Absence $absence): bool {
        return $absence->getStatus() === Absence::STATUS_APPROVED
            && in_array($absence->getType(), [Absence::TYPE_VACATION, Absence::TYPE_COMPANY_CLOSURE], true);
    }

    private function inTransaction(callable $work): mixed {
        $this->db->beginTransaction();
        try {
            $result = $work();
            $this->db->commit();
            return $result;
        } catch (\Throwable $e) {
            try {
                $this->db->rollBack();
            } catch (\Throwable $rollbackError) {
                $this->logger->error('Rollback failed', ['exception' => $rollbackError]);
            }
            throw $e;
        }
    }

    // The tail is written before the head so a failure can only leave an overlap, never lose days.
    private function splitVacationsAroundSick(Absence $sick, string $federalState, string $currentUserId, ?string $auditReason): void {
        if ($sick->getAbsenceMinutes() !== null) {
            return;
        }

        $reasonText = $auditReason !== null ? self::SICK_AUDIT_REASON . ': ' . $auditReason : self::SICK_AUDIT_REASON;
        $sickStart = $sick->getStartDate();
        $sickEnd = $sick->getEndDate();
        $sickStartDay = $sickStart->format('Y-m-d');
        $sickEndDay = $sickEnd->format('Y-m-d');
        $employeeId = $sick->getEmployeeId();
        $costsVacationDays = false;

        foreach ($this->absenceMapper->findOverlapping($employeeId, $sickStart, $sickEnd, $sick->getId()) as $vacation) {
            if (!$this->isSplittableVacation($vacation)) {
                continue;
            }

            $oldValues = $vacation->jsonSerialize();
            $scope = $vacation->getScopeValue();
            $originalStart = clone ($vacation->getOriginalStart() ?? $vacation->getStartDate());
            $parts = [];
            if ($vacation->getStartDate()->format('Y-m-d') < $sickStartDay) {
                $parts[] = [clone $vacation->getStartDate(), (clone $sickStart)->modify('-1 day')];
            }
            if ($vacation->getEndDate()->format('Y-m-d') > $sickEndDay) {
                $parts[] = [(clone $sickEnd)->modify('+1 day'), clone $vacation->getEndDate()];
            }

            $kept = [];
            foreach ($parts as [$partStart, $partEnd]) {
                $days = $this->calculateWorkingDays($partStart, $partEnd, $federalState, $employeeId) * $scope;
                if ($days > 0) {
                    $kept[] = [$partStart, $partEnd, $days];
                }
            }

            $costsVacationDays = $costsVacationDays || array_sum(array_column($kept, 2)) < $this->calculateWorkingDays($vacation->getStartDate(), $vacation->getEndDate(), $federalState, $employeeId) * $scope;

            if ($kept === []) {
                $vacation->setStatus(Absence::STATUS_CANCELLED);
                $vacation->setUpdatedAt(new DateTime());
                $vacation = $this->absenceMapper->update($vacation);
                if ($currentUserId) {
                    $values = $vacation->jsonSerialize();
                    $values['reason'] = $reasonText;
                    $values['causedBySickAbsenceId'] = $sick->getId();
                    $this->auditLogService->log($currentUserId, 'cancel', 'absence', $vacation->getId(), $oldValues, $values);
                }
                continue;
            }

            [$headStart, $headEnd, $headDays] = $kept[0];
            if (count($kept) > 1) {
                [$tailStart, $tailEnd, $tailDays] = $kept[1];
                $tail = new Absence();
                $tail->setEmployeeId($employeeId);
                $tail->setType($vacation->getType());
                $tail->setStartDate($tailStart);
                $tail->setEndDate($tailEnd);
                $tail->setDays((string)$tailDays);
                $tail->setScopeValue($scope);
                $tail->setNote($vacation->getNote());
                $tail->setStatus(Absence::STATUS_APPROVED);
                $tail->setApprovedBy($vacation->getApprovedBy());
                $tail->setApprovedAt($vacation->getApprovedAt());
                $tail->setIsCentral($vacation->isCentral() ? 1 : 0);
                $tail->setCentralGroup($vacation->getCentralGroup());
                $tail->setOriginalStart($originalStart);
                $tail->setCreatedAt(new DateTime());
                $tail->setUpdatedAt(new DateTime());
                $tail = $this->absenceMapper->insert($tail);
                if ($currentUserId) {
                    $values = $tail->jsonSerialize();
                    $values['reason'] = $reasonText;
                    $values['causedBySickAbsenceId'] = $sick->getId();
                    $this->auditLogService->logCreate($currentUserId, 'absence', $tail->getId(), $values);
                }
            }

            $vacation->setStartDate($headStart);
            $vacation->setEndDate($headEnd);
            $vacation->setDays((string)$headDays);
            $vacation->setOriginalStart($originalStart);
            $vacation->setUpdatedAt(new DateTime());
            $vacation = $this->absenceMapper->update($vacation);
            if ($currentUserId) {
                $values = $vacation->jsonSerialize();
                $values['reason'] = $reasonText;
                $values['causedBySickAbsenceId'] = $sick->getId();
                $this->auditLogService->logUpdate($currentUserId, 'absence', $vacation->getId(), $oldValues, $values);
            }
        }

        if ($costsVacationDays && $sick->getHrOnly() !== 1) {
            $sick->setHrOnly(1);
            $this->absenceMapper->update($sick);
        }
    }

    /**
     * Get absence overview for all visible employees in a given month.
     *
     * @param int[] $subtreeEmployeeIds Employees the viewer supervises (recursively, #347) — shown unmasked incl. pending. Empty for non-supervisors.
     * @return array[] Array of { employeeId, employeeName, departmentId, absences }
     */
    public function getAbsenceOverview(int $year, int $month, string $currentUserId, bool $isPrivileged, ?int $currentEmployeeId, array $subtreeEmployeeIds = []): array {
        $allEmployees = $this->employeeMapper->findAllActive();
        $result = [];

        foreach ($allEmployees as $employee) {
            if (!$this->isEmployeeVisibleInOverview($employee, $isPrivileged, $currentEmployeeId, $subtreeEmployeeIds)) {
                continue;
            }

            $isTeamMember = in_array($employee->getId(), $subtreeEmployeeIds, true);
            $unmasked = $isPrivileged || $isTeamMember;

            // Status-Kalender (#345): wer den Mitarbeiter unmaskiert sieht (Admin/HR
            // oder dessen Vorgesetzter), bekommt auch OFFENE Anträge (Status
            // 'pending') zur Engpass-Planung. Kollegen sehen unverändert NUR
            // genehmigte Abwesenheiten – kein Datenschutz-Leak offener Anträge.
            if ($unmasked) {
                $absences = array_values(array_filter(
                    $this->absenceMapper->findByEmployeeAndMonth($employee->getId(), $year, $month),
                    static fn($absence) => in_array(
                        $absence->getStatus(),
                        [Absence::STATUS_APPROVED, Absence::STATUS_PENDING],
                        true
                    )
                ));
            } else {
                $absences = $this->absenceMapper->findApprovedByEmployeeAndMonth($employee->getId(), $year, $month);
            }

            $absenceData = [];
            $detail = $employee->getAbsenceDetail();
            foreach ($absences as $absence) {
                $data = $absence->jsonSerialize();

                if (!$unmasked) {
                    // Notes are free text and may hold health details; colleagues only get the dates.
                    $data['note'] = null;
                    $data['approvedBy'] = null;
                    $data['centralGroup'] = null;
                    $data['isCentral'] = false;
                    $data['hrOnly'] = false;
                    $data['originalStart'] = null;
                }
                if (!$unmasked && $detail !== 'detailed') {
                    // Hours, day fractions and an immediate approval would give a sick note away.
                    if ($data['absenceMinutes'] !== null) {
                        $data['days'] = $data['scope'];
                    }
                    $data['absenceMinutes'] = null;
                    $data['approvedAt'] = null;
                    $data['updatedAt'] = $data['createdAt'];
                    $data['type'] = Absence::TYPE_MASKED;
                }
                $data['typeName'] = Absence::typeLabel($this->l, $data['type']);

                $absenceData[] = $data;
            }

            $result[] = [
                'employeeId' => $employee->getId(),
                'employeeName' => $employee->getFullName(),
                'departmentId' => $employee->getDepartmentId(),
                'absences' => $absenceData,
            ];
        }

        // Sort by employee name
        usort($result, fn(array $a, array $b) => strcasecmp($a['employeeName'], $b['employeeName']));

        return $result;
    }

    /**
     * Check if an employee's absences should be visible to the current user.
     */
    private function isEmployeeVisibleInOverview(Employee $employee, bool $isPrivileged, ?int $currentEmployeeId, array $subtreeEmployeeIds): bool {
        // Admin/HR see all employees
        if ($isPrivileged) {
            return true;
        }

        // Own entry is always visible
        if ($currentEmployeeId !== null && $employee->getId() === $currentEmployeeId) {
            return true;
        }

        // Supervisors see everyone in their (recursive) subtree, regardless of
        // the per-employee visibility setting.
        if (in_array($employee->getId(), $subtreeEmployeeIds, true)) {
            return true;
        }

        $visibility = $employee->getAbsenceVisibility();

        if ($visibility === 'none') {
            return false;
        }

        if ($visibility === 'team') {
            // Visible only if same supervisor
            if ($currentEmployeeId === null) {
                return false;
            }
            try {
                $currentEmployee = $this->employeeMapper->find($currentEmployeeId);
                // Same team = same supervisor, or the viewer is the supervisor
                return $employee->getSupervisorId() === $currentEmployee->getSupervisorId()
                    || $employee->getSupervisorId() === $currentEmployeeId;
            } catch (DoesNotExistException) {
                return false;
            }
        }

        // 'all' — visible to everyone
        return true;
    }
}
