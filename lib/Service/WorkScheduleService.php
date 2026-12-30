<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\Db\WorkSchedule;
use OCA\WorkTime\Db\WorkScheduleMapper;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\IL10N;
use Psr\Log\LoggerInterface;

class WorkScheduleService {

    /** Day keys of a work schedule, Monday first (ISO order). */
    public const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

    public function __construct(
        private WorkScheduleMapper $mapper,
        private EmployeeMapper $employeeMapper,
        private TimeEntryMapper $timeEntryMapper,
        private CompanySettingsService $companySettingsService,
        private AuditLogService $auditLogService,
        private LoggerInterface $logger,
        private IL10N $l,
        private UserTimeZone $dateTimeZone,
    ) {
    }

    /**
     * Today's calendar date in the user's timezone (#716). Wrapped in a method
     * so tests can pin "today" for the "active today" schedule lookups.
     */
    protected function today(): DateTime {
        return LocalDate::today($this->dateTimeZone->getTimeZone());
    }

    /**
     * @return WorkSchedule[]
     */
    public function findByEmployee(int $employeeId): array {
        return $this->mapper->findByEmployeeId($employeeId);
    }

    /**
     * @throws NotFoundException
     */
    public function find(int $id): WorkSchedule {
        try {
            return $this->mapper->find($id);
        } catch (DoesNotExistException) {
            throw new NotFoundException($this->l->t('Arbeitszeitprofil nicht gefunden.'));
        }
    }

    /**
     * Get the active schedule for a specific date.
     * Falls back to a default 40h/5-day schedule if none exists.
     */
    public function getScheduleForDate(int $employeeId, DateTime $date): WorkSchedule {
        try {
            return $this->mapper->findForDate($employeeId, $date);
        } catch (DoesNotExistException) {
            // Fallback: create a default in-memory schedule (not persisted)
            $schedule = new WorkSchedule();
            $schedule->setEmployeeId($employeeId);
            $schedule->setValidFrom(new DateTime('2020-01-01'));
            $schedule->setMonHours('8.00');
            $schedule->setTueHours('8.00');
            $schedule->setWedHours('8.00');
            $schedule->setThuHours('8.00');
            $schedule->setFriHours('8.00');
            $schedule->setSatHours('0.00');
            $schedule->setSunHours('0.00');
            $schedule->setVacationDays(30);
            return $schedule;
        }
    }

    /**
     * Schedule to SHOW for an employee today (#581).
     *
     * Unlike getScheduleForDate(), which returns the synthetic 40h/30 default as
     * soon as no profile is active *today*, this prefers the employee's earliest
     * profile when they only have future-dated ones - e.g. a new hire whose entry
     * date (and therefore the initial profile's valid_from) lies ahead. Without
     * this, the overview would show 40h/30 until the entry date is reached and the
     * employee could appear to have more leave than they do.
     *
     * Display only: getScheduleForDate() itself is unchanged. buildSegments()
     * (used by calculateTargetMinutes/countWorkingDays/entitlement) has its own
     * gap-fill (#629): it extends the earliest known profile backward instead of
     * using the synthetic default, so it no longer matches getScheduleForDate()
     * for dates before the first profile either.
     */
    public function getDisplaySchedule(int $employeeId): WorkSchedule {
        try {
            return $this->mapper->findForDate($employeeId, $this->today());
        } catch (DoesNotExistException) {
            // No profile active today - fall back to the earliest one if any exist.
        }

        $schedules = $this->mapper->findByEmployeeId($employeeId);
        if (!empty($schedules)) {
            usort(
                $schedules,
                static fn (WorkSchedule $a, WorkSchedule $b): int => $a->getValidFrom() <=> $b->getValidFrom(),
            );
            return $schedules[0];
        }

        // Truly profile-less employee: keep the synthetic default.
        return $this->getScheduleForDate($employeeId, $this->today());
    }

    /**
     * @throws ValidationException
     */
    public function create(
        int $employeeId,
        string $validFrom,
        array $dayHours,
        int $vacationDays,
        string $currentUserId,
        ?array $includedOvertime = null,
    ): WorkSchedule {
        $errors = $this->validate($dayHours, $vacationDays) + $this->validFromErrors($employeeId, $validFrom);

        // Check for duplicate valid_from date
        if (empty($errors['validFrom'])) {
            $existingSchedules = $this->mapper->findByEmployeeId($employeeId);
            foreach ($existingSchedules as $existing) {
                if ($existing->getValidFrom()->format('Y-m-d') === $validFrom) {
                    $errors['validFrom'] = [$this->l->t('Ein Profil mit diesem Gültig-ab Datum existiert bereits')];
                    break;
                }
            }
        }

        if (!empty($errors)) {
            throw new ValidationException($errors);
        }

        $schedule = new WorkSchedule();
        $schedule->setEmployeeId($employeeId);
        $schedule->setValidFrom(new DateTime($validFrom));
        $schedule->setMonHours(number_format((float)($dayHours['mon'] ?? 8), 2, '.', ''));
        $schedule->setTueHours(number_format((float)($dayHours['tue'] ?? 8), 2, '.', ''));
        $schedule->setWedHours(number_format((float)($dayHours['wed'] ?? 8), 2, '.', ''));
        $schedule->setThuHours(number_format((float)($dayHours['thu'] ?? 8), 2, '.', ''));
        $schedule->setFriHours(number_format((float)($dayHours['fri'] ?? 8), 2, '.', ''));
        $schedule->setSatHours(number_format((float)($dayHours['sat'] ?? 0), 2, '.', ''));
        $schedule->setSunHours(number_format((float)($dayHours['sun'] ?? 0), 2, '.', ''));
        $schedule->setVacationDays($vacationDays);
        if ($includedOvertime !== null) {
            $schedule->setIncludedOvertimeMinutes($includedOvertime['minutes']);
            $schedule->setIncludedOvertimeBasisPoints($includedOvertime['basisPoints']);
            $schedule->setSurchargesAsTime($includedOvertime['surchargesAsTime'] ?? 0);
        }
        $schedule->setCreatedAt(new DateTime());
        $schedule->setUpdatedAt(new DateTime());

        try {
            $schedule = $this->mapper->insert($schedule);
        } catch (\Exception $e) {
            if (str_contains($e->getMessage(), 'wt_ws_emp_valid_idx') || str_contains($e->getMessage(), 'Unique violation')) {
                throw new ValidationException(['validFrom' => [$this->l->t('Ein Profil mit diesem Gültig-ab Datum existiert bereits')]]);
            }
            throw $e;
        }

        // Sync the employee's cached values from the schedule active today
        $this->syncEmployeeFromActiveSchedule($employeeId);

        if ($currentUserId) {
            $this->auditLogService->logCreate($currentUserId, 'work_schedule', $schedule->getId(), $schedule->jsonSerialize());
        }

        return $schedule;
    }

    /**
     * @throws ValidationException
     */
    public function parseValidFrom(int $employeeId, string $validFrom): DateTime {
        $errors = $this->validFromErrors($employeeId, $validFrom);
        if ($errors !== []) {
            throw new ValidationException($errors);
        }
        return (new DateTime($validFrom))->setTime(0, 0, 0);
    }

    /** @return array<string, list<string>> */
    private function validFromErrors(int $employeeId, string $validFrom): array {
        $parsed = DateTime::createFromFormat('!Y-m-d', $validFrom);
        if ($parsed === false || $parsed->format('Y-m-d') !== $validFrom) {
            return ['validFrom' => [$this->l->t('Ungültiges Datum. Erwartet wird JJJJ-MM-TT.')]];
        }

        // #453: Rückdatierung ist erlaubt, solange sie keinen bereits genehmigten Zeitraum verändert und nicht vor dem Eintrittsdatum liegt.
        [$earliestAllowed, $reason] = $this->earliestValidFrom($employeeId);
        if ($earliestAllowed === null || $parsed >= $earliestAllowed) {
            return [];
        }
        $formatted = $earliestAllowed->format('d.m.Y');
        return ['validFrom' => [$reason === 'approved'
            ? $this->l->t('Gültig-ab darf nicht in einen bereits genehmigten Zeitraum fallen. Frühestens möglich: %s', [$formatted])
            : $this->l->t('Gültig-ab darf nicht vor dem Eintrittsdatum liegen (%s)', [$formatted])]];
    }

    /**
     * #453: earliest date a new work schedule may become valid. Back-dating is
     * allowed, but must not reach into an already-approved period (its Soll would
     * change retroactively) and must not predate the employee's entry date.
     *
     * Returns [?DateTime $earliest, string $reason] where reason is 'approved'
     * (bound comes from an approved period), 'entry' (bound comes from the entry
     * date), or '' (no lower bound at all).
     *
     * @return array{0: ?DateTime, 1: string}
     */
    private function earliestValidFrom(int $employeeId): array {
        $earliest = null;
        $reason = '';

        // Entry date lower bound.
        try {
            $employee = $this->employeeMapper->find($employeeId);
            $entryDate = $employee->getEntryDate();
            if ($entryDate !== null) {
                $earliest = (clone $entryDate)->setTime(0, 0, 0);
                $reason = 'entry';
            }
        } catch (DoesNotExistException) {
            // No employee row -> no entry-date bound.
        }

        // Approved-period lower bound: a schedule may start at the earliest on the
        // day AFTER the last approved entry, so approved months stay untouched.
        $lastApproved = $this->timeEntryMapper->findLatestApprovedDate($employeeId);
        if ($lastApproved !== null) {
            $dayAfterApproved = (clone $lastApproved)->modify('+1 day')->setTime(0, 0, 0);
            if ($earliest === null || $dayAfterApproved > $earliest) {
                $earliest = $dayAfterApproved;
                $reason = 'approved';
            }
        }

        return [$earliest, $reason];
    }

    /**
     * @throws NotFoundException
     * @throws ValidationException
     */
    public function update(
        int $id,
        int $employeeId,
        array $dayHours,
        mixed $vacationDays,
        string $currentUserId,
        ?array $includedOvertime = null,
    ): WorkSchedule {
        $schedule = $this->find($id);

        if ($schedule->getEmployeeId() !== $employeeId) {
            throw new NotFoundException($this->l->t('Arbeitszeitprofil nicht gefunden.'));
        }
        $oldValues = $schedule->jsonSerialize();

        if ($vacationDays === null && $includedOvertime === null && array_intersect_key($dayHours, array_flip(self::DAY_KEYS)) === []) {
            throw new ValidationException(['dayHours' => [$this->l->t('Es wurde keine Änderung angegeben')]]);
        }
        $errors = $this->validate($dayHours, $vacationDays);
        if (!empty($errors)) {
            throw new ValidationException($errors);
        }

        // Absent keys keep the stored value, so a partial update cannot reset the profile.
        $setters = [
            'mon' => 'setMonHours',
            'tue' => 'setTueHours',
            'wed' => 'setWedHours',
            'thu' => 'setThuHours',
            'fri' => 'setFriHours',
            'sat' => 'setSatHours',
            'sun' => 'setSunHours',
        ];
        foreach ($setters as $key => $setter) {
            if (array_key_exists($key, $dayHours)) {
                $schedule->$setter(number_format((float)$dayHours[$key], 2, '.', ''));
            }
        }

        if ($vacationDays !== null) {
            $schedule->setVacationDays((int)$vacationDays);
        }
        if ($includedOvertime !== null) {
            $schedule->setIncludedOvertimeMinutes($includedOvertime['minutes']);
            $schedule->setIncludedOvertimeBasisPoints($includedOvertime['basisPoints']);
            $schedule->setSurchargesAsTime($includedOvertime['surchargesAsTime'] ?? 0);
        }
        $schedule->setUpdatedAt(new DateTime());

        $schedule = $this->mapper->update($schedule);

        $this->syncEmployeeFromActiveSchedule($schedule->getEmployeeId());

        if ($currentUserId) {
            $this->auditLogService->logUpdate($currentUserId, 'work_schedule', $schedule->getId(), $oldValues, $schedule->jsonSerialize());
        }

        return $schedule;
    }

    /**
     * @throws NotFoundException
     * @throws ForbiddenException
     */
    public function delete(int $id, int $employeeId, string $currentUserId): void {
        $schedule = $this->find($id);

        if ($schedule->getEmployeeId() !== $employeeId) {
            throw new NotFoundException($this->l->t('Arbeitszeitprofil nicht gefunden.'));
        }

        // Cannot delete the last schedule
        $allSchedules = $this->mapper->findByEmployeeId($schedule->getEmployeeId());
        if (count($allSchedules) <= 1) {
            throw new ForbiddenException($this->l->t('Das letzte Arbeitszeitprofil kann nicht gelöscht werden.'));
        }

        if ($currentUserId) {
            $this->auditLogService->logDelete($currentUserId, 'work_schedule', $schedule->getId(), $schedule->jsonSerialize());
        }

        $this->mapper->delete($schedule);

        // Re-sync employee from the schedule that is now active today
        $this->syncEmployeeFromActiveSchedule($schedule->getEmployeeId());
    }

    /**
     * Delete all schedules for an employee.
     */
    public function deleteByEmployeeId(int $employeeId): void {
        $this->mapper->deleteByEmployeeId($employeeId);
    }

    // ---- Calculation methods ----

    /**
     * Calculate target minutes for a date range, respecting schedule changes and holidays.
     *
     * @param int $employeeId
     * @param DateTime $start
     * @param DateTime $end
     * @param array $holidays Holiday objects with getDate() and getScopeValue()
     * @return int Target minutes
     */
    public function calculateTargetMinutes(int $employeeId, DateTime $start, DateTime $end, array $holidays): int {
        $segments = $this->buildSegments($employeeId, $start, $end);

        // Build holiday lookup
        $holidayScopes = self::holidayScopes($holidays);

        $totalMinutes = 0;

        foreach ($segments as $segment) {
            /** @var WorkSchedule $schedule */
            $schedule = $segment['schedule'];
            $segStart = $segment['start'];
            $segEnd = $segment['end'];

            $current = clone $segStart;
            while ($current <= $segEnd) {
                $dow = (int)$current->format('N');
                $dateStr = $current->format('Y-m-d');
                $hours = $schedule->getHoursForDayOfWeek($dow);

                if ($hours > 0) {
                    if (isset($holidayScopes[$dateStr])) {
                        $holidayScope = $holidayScopes[$dateStr];
                        // scope=1.0 = full holiday → 0 hours; scope=0.5 = half holiday → 50% hours
                        $totalMinutes += (int)round($hours * (1.0 - $holidayScope) * 60);
                    } else {
                        $totalMinutes += (int)round($hours * 60);
                    }
                }

                $current->modify('+1 day');
            }
        }

        return $totalMinutes;
    }

    /**
     * Count working days for a date range, respecting schedule changes and holidays.
     *
     * @return float Working days (fractional for half-holidays)
     */
    public function countWorkingDays(int $employeeId, DateTime $start, DateTime $end, array $holidays): float {
        return array_sum($this->getWorkingDayValues($employeeId, $start, $end, $holidays));
    }

    /**
     * Working-day value per date: 1.0 for a scheduled day, 0.5 for a half holiday,
     * days with value 0 (off in the schedule, full holiday) are left out.
     *
     * @return array<string, float> Y-m-d => value
     */
    public function getWorkingDayValues(int $employeeId, DateTime $start, DateTime $end, array $holidays): array {
        $segments = $this->buildSegments($employeeId, $start, $end);

        $holidayScopes = self::holidayScopes($holidays);

        $values = [];

        foreach ($segments as $segment) {
            /** @var WorkSchedule $schedule */
            $schedule = $segment['schedule'];
            $segStart = $segment['start'];
            $segEnd = $segment['end'];

            $current = clone $segStart;
            while ($current <= $segEnd) {
                $dow = (int)$current->format('N');
                $dateStr = $current->format('Y-m-d');

                if ($schedule->isWorkingDay($dow)) {
                    $value = isset($holidayScopes[$dateStr])
                        ? 1.0 - $holidayScopes[$dateStr]
                        : 1.0;
                    if ($value > 0) {
                        $values[$dateStr] = $value;
                    }
                }

                $current->modify('+1 day');
            }
        }

        return $values;
    }

    /** Holidays that lower the target: scheduled working days only, half holidays count 0.5. */
    public function countHolidayDays(int $employeeId, DateTime $start, DateTime $end, array $holidays): float {
        $holidayScopes = self::holidayScopes($holidays);
        if ($holidayScopes === []) {
            return 0.0;
        }

        $holidayDays = 0.0;
        foreach ($this->buildSegments($employeeId, $start, $end) as $segment) {
            /** @var WorkSchedule $schedule */
            $schedule = $segment['schedule'];
            $current = clone $segment['start'];
            while ($current <= $segment['end']) {
                $dateStr = $current->format('Y-m-d');
                if (isset($holidayScopes[$dateStr]) && $schedule->isWorkingDay((int)$current->format('N'))) {
                    $holidayDays += $holidayScopes[$dateStr];
                }
                $current->modify('+1 day');
            }
        }

        return $holidayDays;
    }

    /**
     * Holiday scope per date (Y-m-d); the largest scope wins when two holidays share a date.
     *
     * @param Holiday[] $holidays
     * @return array<string, float>
     */
    public static function holidayScopes(array $holidays): array {
        $scopes = [];
        foreach ($holidays as $holiday) {
            $key = $holiday->getDate()->format('Y-m-d');
            $scopes[$key] = max($scopes[$key] ?? 0.0, $holiday->getScopeValue());
        }
        return $scopes;
    }

    /**
     * Scheduled day minutes reduced by the holiday on that date.
     *
     * @param Holiday[] $holidays
     */
    public static function applyHolidays(int $scheduledMinutes, DateTime $date, array $holidays): int {
        $scope = self::holidayScopes($holidays)[$date->format('Y-m-d')] ?? 0.0;
        return (int)round($scheduledMinutes * (1.0 - $scope));
    }

    /**
     * Get the daily target minutes for a specific date.
     */
    public function getDailyMinutesForDate(int $employeeId, DateTime $date): int {
        $schedule = $this->getScheduleForDate($employeeId, $date);
        $dow = (int)$date->format('N');
        return (int)round($schedule->getHoursForDayOfWeek($dow) * 60);
    }

    /**
     * Day-specific target minutes for the employee's "today" (user timezone).
     *
     * Uses the actual per-day schedule value for today's weekday, NOT a flat
     * weekly average (weeklyHours / workingDaysPerWeek). The average is wrong for
     * any non-uniform week: on a scheduled 0h day (e.g. Wednesday for a Mon-Tue-
     * Thu-Fri part-timer) it must return 0, not the weekly mean. Consumed by
     * EmployeeController::me() as `todayTargetMinutes` so the mobile client no
     * longer has to (and must not) reconstruct the Soll itself.
     * Before the time balance start there is no target yet.
     */
    public function getTodayTargetMinutes(int $employeeId, ?DateTime $timeBalanceStart = null): int {
        if ($timeBalanceStart !== null && $this->today() < $timeBalanceStart) {
            return 0;
        }
        return $this->getDailyMinutesForDate($employeeId, $this->today());
    }

    /** Vacation entitlement for a calendar year, rounded per the company setting. */
    public function getVacationDaysForYear(int $employeeId, int $year, ?Employee $employee = null): float {
        $rules = $this->rules($employeeId, $year, $employee);
        $exact = $this->getVacationEntitlementForYear($employeeId, $year);
        return $rules['legacy'] ? (float)(int)round($exact) : $this->roundVacationDays($exact, $rules['mode']);
    }

    /** True when the year keeps the pre-protection calculation (whole-day round, no exit proration, no month floor). */
    public function usesLegacyVacationRules(int $employeeId, int $year, ?Employee $employee = null): bool {
        return $this->rules($employeeId, $year, $employee)['legacy'];
    }

    /**
     * @return array{employee: ?Employee, legacy: bool, burlg: bool, mode: string}
     */
    private function rules(int $employeeId, int $year, ?Employee $employee): array {
        if ($employee !== null && $employee->getId() !== $employeeId) {
            throw new \InvalidArgumentException('Employee does not match the given employee id');
        }
        if ($employee === null) {
            try {
                $employee = $this->employeeMapper->find($employeeId);
            } catch (DoesNotExistException) {
                $employee = null;
            }
        }

        $settings = $this->vacationSettings();
        $exit = $employee?->getExitDate();
        $legacy = $year < $settings['from']
            || ($employee !== null && $employee->getVacationExitLegacy() === true && $exit !== null && (int)$exit->format('Y') === $year);

        return ['employee' => $employee, 'legacy' => $legacy, 'burlg' => $settings['burlg'], 'mode' => $settings['mode']];
    }

    /** @return array{from: int, burlg: bool, mode: string} */
    private function vacationSettings(): array {
        $burlg = $this->companySettingsService->get(CompanySetting::KEY_VACATION_BURLG)
            ?? CompanySetting::DEFAULTS[CompanySetting::KEY_VACATION_BURLG];
        $mode = $this->companySettingsService->get(CompanySetting::KEY_VACATION_ROUNDING)
            ?? CompanySetting::DEFAULTS[CompanySetting::KEY_VACATION_ROUNDING];

        return [
            'from' => (int)($this->companySettingsService->get(CompanySetting::KEY_VACATION_RULES_FROM_YEAR) ?? 0),
            'burlg' => $burlg === '1' || $burlg === 'true',
            'mode' => in_array($mode, ['up', 'half', 'none'], true) ? $mode : 'up',
        ];
    }

    /** Pre-rounding to 4 decimals keeps float noise like 25.0000001 from becoming 26. */
    public function roundVacationDays(float $days, ?string $mode = null): float {
        $mode ??= $this->vacationSettings()['mode'];
        $days = round($days, 4);
        return match ($mode) {
            'half' => (float)floor($days + 0.5),
            'none' => round($days, 2),
            default => (float)ceil($days),
        };
    }

    public function isTeilurlaubByBurlg(): bool {
        return $this->vacationSettings()['burlg'];
    }

    /**
     * Exact (unrounded) vacation entitlement for a year, computed
     * zeitabschnittsweise across the work-schedule profiles that apply during
     * the year (#571, BAG 19.03.2019 - 9 AZR 406/17; EuGH C-415/12, C-219/14).
     *
     * Each vacation_days on a profile is read as the full-year entitlement of
     * that day pattern (e.g. 24 for a 4-day week, 30 for a 5-day week). The
     * year's entitlement is the sum of each segment's full-year value weighted
     * by the share of scheduled working days that fall into the segment:
     *
     *   sum( profil.vacationDays * Arbeitstage_im_Abschnitt / Arbeitstage_im_vollen_Jahr_des_Musters )
     *
     * Weighting is by scheduled working days, not calendar days, matching the
     * legal reference (... x arbeitspflichtige Tage / 260) and the day-by-day
     * logic of calculateTargetMinutes. Public holidays are deliberately NOT
     * netted out here - they reduce the Soll, not the contractual leave rhythm.
     *
     * This replaces the earlier reference-date pick (#281), which took a single
     * profile's value and therefore ignored mid-year pensum changes. The reason
     * #281 avoided a blend - it disagreed with the per-profile editor - is
     * resolved by reading each profile's value as its own full-year entitlement
     * and labelling the year total as a distinct figure.
     */
    public function getVacationEntitlementForYear(int $employeeId, int $year): float {
        $yearStart = new DateTime("$year-01-01");
        $yearEnd = new DateTime("$year-12-31");

        $total = 0.0;
        foreach ($this->buildSegments($employeeId, $yearStart, $yearEnd) as $segment) {
            /** @var WorkSchedule $schedule */
            $schedule = $segment['schedule'];
            $workingDaysFullYear = $this->countScheduledWorkingDays($schedule, $yearStart, $yearEnd);
            if ($workingDaysFullYear <= 0) {
                continue; // a profile without working days carries no entitlement
            }
            $workingDaysInSegment = $this->countScheduledWorkingDays($schedule, $segment['start'], $segment['end']);
            $total += $schedule->getVacationDays() * $workingDaysInSegment / $workingDaysFullYear;
        }

        return $total;
    }

    /** Entry year of a genuine new hire: full entitlement when the waiting period completes in-year, else working-day method with a per-month floor. */
    public function getVacationDaysForEntryYear(int $employeeId, int $year, ?Employee $employee = null): float {
        $rules = $this->rules($employeeId, $year, $employee);
        $entry = $this->entryDateInYear($rules['employee'], $year);
        if ($rules['legacy']) {
            if ($entry !== null && $entry->format('m-d') <= '07-01') {
                return (float)(int)round($this->getVacationEntitlementForYear($employeeId, $year));
            }
            return (float)(int)round($this->getProratedEntitlement($employeeId, $year, $entry, null));
        }

        if ($entry !== null && $rules['burlg'] && $entry->format('m-d') <= '07-01') {
            return $this->roundVacationDays($this->getVacationEntitlementForYear($employeeId, $year), $rules['mode']);
        }

        $exact = $this->getProratedEntitlement($employeeId, $year, $entry, null);
        if ($entry !== null && $rules['burlg']) {
            $months = $this->fullMonthsBetween($entry, new DateTime("$year-12-31"));
            $exact = max($exact, $this->entitlementForFullMonths($employeeId, $year, $entry, $months));
        }
        return $this->roundVacationDays($exact, $rules['mode']);
    }

    /** Exit year: 1/12 per full month, or the full entitlement after the waiting period from 01.07.; null when not the exit year. */
    public function getVacationDaysForExitYear(int $employeeId, int $year, ?Employee $employee = null): ?float {
        $rules = $this->rules($employeeId, $year, $employee);
        $employee = $rules['employee'];
        if ($rules['legacy'] || $employee === null) {
            return null;
        }
        $exit = $employee->getExitDate();
        if ($exit === null || (int)$exit->format('Y') !== $year) {
            return null;
        }
        $exit = (clone $exit)->setTime(0, 0, 0);
        $yearStart = new DateTime("$year-01-01");
        $genuineEntry = $employee->getVacationTransferred() ? null : $this->entryDateInYear($employee, $year);

        if (!$rules['burlg']) {
            return $this->roundVacationDays($this->getProratedEntitlement($employeeId, $year, $genuineEntry, $exit), $rules['mode']);
        }

        $entry = $employee->getEntryDate();
        $waitingFulfilled = $employee->getVacationTransferred()
            || $entry === null
            || $this->fullMonthsBetween((clone $entry)->setTime(0, 0, 0), $exit) >= 6;
        if ($waitingFulfilled && $exit->format('m-d') >= '07-01') {
            return $this->roundVacationDays($this->getVacationEntitlementForYear($employeeId, $year), $rules['mode']);
        }

        $accrualStart = $genuineEntry !== null && $genuineEntry > $yearStart ? $genuineEntry : $yearStart;
        $months = $this->fullMonthsBetween($accrualStart, $exit);
        return $this->roundVacationDays($this->entitlementForFullMonths($employeeId, $year, $accrualStart, $months), $rules['mode']);
    }

    /** Each of the $months months from $start counts 1/12 of the entitlement valid on its first day. */
    private function entitlementForFullMonths(int $employeeId, int $year, DateTime $start, int $months): float {
        $yearStart = new DateTime("$year-01-01");
        $yearEnd = new DateTime("$year-12-31");
        $segments = $this->buildSegments($employeeId, $yearStart, $yearEnd);
        foreach ($segments as $i => $segment) {
            $segments[$i]['hasWorkingDays'] = $this->countScheduledWorkingDays($segment['schedule'], $yearStart, $yearEnd) > 0;
        }

        $total = 0.0;
        for ($k = 0; $k < $months; $k++) {
            $monthStart = $this->monthPeriodEnd($start, $k)->modify('+1 day');
            foreach ($segments as $segment) {
                if ($segment['start'] <= $monthStart && $monthStart <= $segment['end']) {
                    if ($segment['hasWorkingDays']) {
                        $total += $segment['schedule']->getVacationDays() / 12;
                    }
                    break;
                }
            }
        }
        return $total;
    }

    /** Completed months in [start, end] per § 188 BGB (15.08. to 14.09. is one month). */
    private function fullMonthsBetween(DateTime $start, DateTime $end): int {
        $months = 0;
        while ($this->monthPeriodEnd($start, $months + 1) <= $end) {
            $months++;
        }
        return $months;
    }

    /** Last day of the $m-th month period counted from $start (a missing day ends on the month's last day). */
    private function monthPeriodEnd(DateTime $start, int $m): DateTime {
        $startDay = (int)$start->format('j');
        $idx = (int)$start->format('Y') * 12 + (int)$start->format('n') - 1 + $m;
        $y = intdiv($idx, 12);
        $mo = $idx % 12 + 1;
        if ($startDay === 1) {
            return (new DateTime(sprintf('%04d-%02d-01', $y, $mo)))->modify('-1 day');
        }
        $last = (int)(new DateTime(sprintf('%04d-%02d-01', $y, $mo)))->format('t');
        return new DateTime(sprintf('%04d-%02d-%02d', $y, $mo, min($startDay - 1, $last)));
    }

    private function entryDateInYear(?Employee $employee, int $year): ?DateTime {
        $entry = $employee?->getEntryDate();
        if ($entry === null || (int)$entry->format('Y') !== $year) {
            return null;
        }
        return (clone $entry)->setTime(0, 0, 0);
    }

    /** Exact entitlement for the window [entry or 01.01., exit or 31.12.], weighted like getVacationEntitlementForYear. */
    private function getProratedEntitlement(int $employeeId, int $year, ?DateTime $entry, ?DateTime $exit): float {
        $yearStart = new DateTime("$year-01-01");
        $yearEnd = new DateTime("$year-12-31");
        $windowStart = $entry !== null && $entry > $yearStart ? clone $entry : clone $yearStart;
        $windowEnd = $exit !== null && $exit < $yearEnd ? clone $exit : clone $yearEnd;

        $total = 0.0;
        foreach ($this->buildSegments($employeeId, $windowStart, $windowEnd) as $segment) {
            /** @var WorkSchedule $schedule */
            $schedule = $segment['schedule'];
            $workingDaysFullYear = $this->countScheduledWorkingDays($schedule, $yearStart, $yearEnd);
            if ($workingDaysFullYear <= 0) {
                continue;
            }
            $workingDaysInSegment = $this->countScheduledWorkingDays($schedule, $segment['start'], $segment['end']);
            $total += $schedule->getVacationDays() * $workingDaysInSegment / $workingDaysFullYear;
        }

        return $total;
    }

    /**
     * Scheduled working days of one profile's day pattern within [start, end],
     * inclusive. No holiday adjustment - see getVacationEntitlementForYear.
     */
    private function countScheduledWorkingDays(WorkSchedule $schedule, DateTime $start, DateTime $end): int {
        $count = 0;
        $current = clone $start;
        while ($current <= $end) {
            if ($schedule->isWorkingDay((int)$current->format('N'))) {
                $count++;
            }
            $current->modify('+1 day');
        }
        return $count;
    }

    /**
     * Check if an employee had a work schedule active in a given year.
     * Returns true if any schedule has valid_from <= Dec 31 of that year.
     */
    public function wasActiveInYear(int $employeeId, int $year): bool {
        $schedules = $this->mapper->findByEmployeeId($employeeId);
        $yearEnd = new DateTime("$year-12-31");

        foreach ($schedules as $schedule) {
            if ($schedule->getValidFrom() <= $yearEnd) {
                return true;
            }
        }

        return false;
    }

    /**
     * Weekly hours in a period in order of validity, without repeats; more than one value means
     * the profile changed. Empty when the employee is not employed in the period.
     *
     * @return list<float>
     */
    public function getWeeklyHoursForPeriod(Employee $employee, DateTime $start, DateTime $end): array {
        $start = max($start, $employee->getEntryDate() ?? $start);
        $end = min($end, $employee->getExitDate() ?? $end);
        if ($start > $end) {
            return [];
        }

        $hours = [];
        foreach ($this->buildSegments($employee->getId(), $start, $end) as $segment) {
            $weekly = round($segment['schedule']->getWeeklyHours(), 2);
            if ($hours === [] || end($hours) !== $weekly) {
                $hours[] = $weekly;
            }
        }
        return $hours;
    }

    // ---- Private helpers ----

    /**
     * Build date segments for a range, each with the applicable schedule.
     *
     * @return array<array{schedule: WorkSchedule, start: DateTime, end: DateTime}>
     */
    private function buildSegments(int $employeeId, DateTime $start, DateTime $end): array {
        $schedules = $this->mapper->findByEmployeeAndDateRange($employeeId, $start, $end);

        if (empty($schedules)) {
            // Fallback: use default schedule
            return [[
                'schedule' => $this->getScheduleForDate($employeeId, $start),
                'start' => clone $start,
                'end' => clone $end,
            ]];
        }

        $segments = [];
        $scheduleCount = count($schedules);

        for ($i = 0; $i < $scheduleCount; $i++) {
            $schedule = $schedules[$i];
            $segStart = $schedule->getValidFrom() > $start ? clone $schedule->getValidFrom() : clone $start;

            if ($i + 1 < $scheduleCount) {
                $nextValidFrom = clone $schedules[$i + 1]->getValidFrom();
                $nextValidFrom->modify('-1 day');
                $segEnd = $nextValidFrom < $end ? $nextValidFrom : clone $end;
            } else {
                $segEnd = clone $end;
            }

            if ($segStart <= $segEnd) {
                $segments[] = [
                    'schedule' => $schedule,
                    'start' => $segStart,
                    'end' => $segEnd,
                ];
            }
        }

        // If the earliest schedule starts after our range start, we need a segment for the gap
        if (!empty($schedules) && $schedules[0]->getValidFrom() > $start) {
            $gapEnd = clone $schedules[0]->getValidFrom();
            $gapEnd->modify('-1 day');
            if ($gapEnd >= $start) {
                // #629: extend the earliest real profile back over the gap, NOT the
                // synthetic 40h/30-day default from getScheduleForDate(). The only
                // caller that reaches this gap is the full-year entitlement
                // (getVacationEntitlementForYear scans Jan-Dec); for a mid-year hire
                // the 30-day default inflated the pro-rata sum and rounded the
                // entitlement up by a day (nils: 28 -> 28.66 -> 29). The Soll paths
                // clip their range to the entry date before calling and never reach
                // here. $schedules is ordered by valid_from ASC, so [0] is earliest.
                $fallback = $schedules[0];
                array_unshift($segments, [
                    'schedule' => $fallback,
                    'start' => clone $start,
                    'end' => $gapEnd > $end ? clone $end : $gapEnd,
                ]);
            }
        }

        return $segments;
    }

    /**
     * Sync the employee's cached weeklyHours and vacationDays from the
     * schedule that is active today (newest valid_from <= today).
     *
     * A future-dated schedule must not overwrite the stored values, otherwise
     * the employee overview would show a value that does not yet apply.
     */
    private function syncEmployeeFromActiveSchedule(int $employeeId): void {
        try {
            $active = $this->getScheduleForDate($employeeId, $this->today());
            $employee = $this->employeeMapper->find($employeeId);
            $employee->setWeeklyHours((string)$active->getWeeklyHours());
            $employee->setVacationDays($active->getVacationDays());
            $employee->setUpdatedAt(new DateTime());
            $this->employeeMapper->update($employee);
        } catch (\Exception $e) {
            $this->logger->warning('Failed to sync employee from active schedule: ' . $e->getMessage());
        }
    }

    /**
     * Maximum hours per day from the company settings, falling back to the
     * built-in default when the setting is missing or not positive.
     */
    public function getEffectiveMaxDailyHours(): float {
        $maxDailyHours = $this->companySettingsService->getMaxDailyHours();
        if ($maxDailyHours <= 0) {
            $maxDailyHours = (float)(CompanySetting::DEFAULTS[CompanySetting::KEY_MAX_DAILY_HOURS]);
        }
        return $maxDailyHours;
    }

    /**
     * #579: strict check of a Mon-Sun hour pattern for a new profile.
     *
     * Unlike validate(), every day must be present and numeric (no silent 0 or
     * default 8), values are rounded to the stored precision BEFORE the range
     * and sum checks, so the derived weekly hours and working days match what
     * is persisted. Pure function, so the rules are testable without mocks.
     *
     * @param array<mixed> $dayHours
     * @return array<string, string> day key => hours as stored ('7.50')
     * @throws ValidationException field 'dayHours'
     */
    public static function normalizeDayHours(array $dayHours, float $maxDailyHours, IL10N $l): array {
        $normalized = [];
        $errors = [];
        $total = 0.0;

        foreach (self::DAY_KEYS as $day) {
            if (!array_key_exists($day, $dayHours)) {
                $errors['missing'] = $l->t('Für jeden Wochentag von Montag bis Sonntag muss ein Stundenwert angegeben werden');
                continue;
            }
            $value = $dayHours[$day];
            if (!is_numeric($value)) {
                $errors['numeric'] = $l->t('Die Tagesstunden müssen Zahlen sein');
                continue;
            }
            $hours = round((float)$value, 2);
            if ((float)$value < 0 || $hours > $maxDailyHours) {
                $errors['range'] = $l->t('Maximale tägliche Arbeitszeit ist %s Stunden (siehe Verwaltung)', [(string)$maxDailyHours]);
                continue;
            }
            $normalized[$day] = number_format($hours, 2, '.', '');
            $total += $hours;
        }

        if (empty($errors) && round($total, 2) <= 0) {
            $errors['sum'] = $l->t('Mindestens ein Wochentag braucht Arbeitsstunden. Für Elternzeit oder Ähnliches eine Abwesenheit erfassen');
        }

        if (!empty($errors)) {
            throw new ValidationException(['dayHours' => array_values($errors)]);
        }

        return $normalized;
    }

    /**
     * @return array<string, string[]>
     */
    private function validate(array $dayHours, mixed $vacationDays): array {
        $errors = [];

        $maxDailyHours = $this->getEffectiveMaxDailyHours();

        $days = self::DAY_KEYS;
        foreach ($days as $day) {
            if (array_key_exists($day, $dayHours) && !is_numeric($dayHours[$day])) {
                $errors[$day] = [$this->l->t('Die Tagesstunden müssen Zahlen sein')];
                continue;
            }
            $value = (float)($dayHours[$day] ?? 0);
            if ($value < 0 || $value > $maxDailyHours) {
                $errors[$day] = [$this->l->t('Maximale tägliche Arbeitszeit ist %s Stunden (siehe Verwaltung)', [(string)$maxDailyHours])];
            }
        }

        $validDays = !is_bool($vacationDays)
            && filter_var($vacationDays, FILTER_VALIDATE_INT, ['options' => ['min_range' => 0, 'max_range' => 365]]) !== false;
        if ($vacationDays !== null && !$validDays) {
            $errors['vacationDays'] = [$this->l->t('Urlaubstage müssen zwischen 0 und 365 liegen')];
        }

        // Check total weekly hours
        $total = 0;
        foreach ($days as $day) {
            $total += (float)($dayHours[$day] ?? 0);
        }
        if ($total < 0) {
            $errors['weeklyHours'] = ['Total weekly hours must not be negative'];
        }

        return $errors;
    }
}
