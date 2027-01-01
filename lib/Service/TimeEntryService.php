<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\AbsenceMapper;
use OCA\WorkTime\Db\CompanySettingMapper;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\Db\YearlyCarryoverMapper;
use OCA\WorkTime\Notification\NotificationService;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\IL10N;
use Psr\Log\LoggerInterface;

class TimeEntryService {

    private const MIN_COUNTABLE_BREAK_MINUTES = 15;

    public const LEVEL_OFF = 'off';
    public const LEVEL_WARNING = 'warning';
    public const LEVEL_BLOCK = 'block';

    public function __construct(
        private TimeEntryMapper $timeEntryMapper,
        private CompanySettingMapper $settingsMapper,
        private EmployeeMapper $employeeMapper,
        private AbsenceMapper $absenceMapper,
        private AuditLogService $auditLogService,
        private NotificationService $notificationService,
        private ProjectService $projectService,
        private LoggerInterface $logger,
        private IL10N $l,
        private UserTimeZone $dateTimeZone,
        private MonthCloseService $monthCloseService,
        private ProjectBudgetService $projectBudgetService,
        private ExpenseAllowanceService $expenseAllowanceService,
        private YearlyCarryoverMapper $carryoverMapper,
    ) {
    }

    /**
     * Today as a calendar date (UTC midnight), seen through the user's timezone
     * (#713). Wrapped in a method so tests can pin "today" and check the
     * future-date guard deterministically.
     */
    protected function today(): DateTime {
        return LocalDate::today($this->dateTimeZone->getTimeZone());
    }

    /**
     * Parse a date coming in from the API, or fail with a validation error (#537).
     *
     * Without this, `new DateTime($string)` accepted relative expressions like
     * "+1 week" — the resulting time entry then depended on the request time.
     *
     * @throws ValidationException
     */
    private function parseDateOrFail(string $value): DateTime {
        $date = DateParser::parseIsoDate($value);
        if ($date === null) {
            throw ValidationException::fromSingleError(
                'date',
                $this->l->t('Ungültiges Datum. Erwartet wird das Format JJJJ-MM-TT.')
            );
        }

        return $date;
    }

    /** createFromFormat alone would roll 34:00 over to the next day. */
    private function parseTime(string $value): ?DateTime {
        if (preg_match('/^([01]?\d|2[0-3]):[0-5]\d$/D', $value) !== 1) {
            return null;
        }

        return DateTime::createFromFormat('H:i', $value) ?: null;
    }

    /**
     * Get employee ID for a user ID
     */
    private function getEmployeeIdForUser(string $userId): ?int {
        try {
            $employee = $this->employeeMapper->findByUserId($userId);
            return $employee->getId();
        } catch (DoesNotExistException) {
            return null;
        }
    }

    /**
     * Resting employees must not gain new or changed time entries (#486).
     *
     * Enforced here rather than in the controller because the controllers do not
     * share a guard and callers such as background jobs bypass them entirely.
     * Approving and rejecting are deliberately NOT guarded: an employee who goes
     * resting mid-month must still be closeable by their supervisor.
     *
     * @throws ForbiddenException
     */
    private function assertEmployeeNotResting(int $employeeId, bool $allowCorrection = false): void {
        // HR/Admin correction (#148 override) stays possible: the resting state
        // means the EMPLOYEE stops recording, not that a demonstrably wrong
        // record must remain wrong forever. Such a correction still requires a
        // reason and is written to the audit log.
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
                $this->l->t('Für ruhende Mitarbeiter können keine Zeiten erfasst oder geändert werden.')
            );
        }
    }

    private function exitDateBlockMessage(int $employeeId, DateTime $date): ?string {
        try {
            $employee = $this->employeeMapper->find($employeeId);
        } catch (DoesNotExistException) {
            return null;
        }

        return $employee->hasLeftBefore($date)
            ? $this->l->t('Nach dem Austrittsdatum (%s) können keine Zeiten mehr erfasst werden.', [$employee->getExitDate()->format('d.m.Y')])
            : null;
    }

    /** @throws ValidationException */
    private function assertNotAfterExitDate(int $employeeId, DateTime $date, bool $allowCorrection): void {
        $message = $allowCorrection ? null : $this->exitDateBlockMessage($employeeId, $date);
        if ($message !== null) {
            throw ValidationException::fromSingleError('date', $message);
        }
    }

    /**
     * @return TimeEntry[]
     */
    public function findByEmployee(int $employeeId): array {
        return $this->timeEntryMapper->findByEmployee($employeeId);
    }

    /**
     * @return TimeEntry[]
     */
    public function findByEmployeeAndMonth(int $employeeId, int $year, int $month): array {
        return $this->timeEntryMapper->findByEmployeeAndMonth($employeeId, $year, $month);
    }

    /**
     * @return TimeEntry[]
     */
    public function findByEmployeeAndDateRange(int $employeeId, DateTime $startDate, DateTime $endDate): array {
        return $this->timeEntryMapper->findByEmployeeAndDateRange($employeeId, $startDate, $endDate);
    }

    /**
     * @return TimeEntry[]
     */
    public function findByEmployeeAndDate(int $employeeId, DateTime $date): array {
        return $this->timeEntryMapper->findByEmployeeAndDate($employeeId, $date);
    }

    /**
     * @throws NotFoundException
     */
    public function find(int $id): TimeEntry {
        try {
            return $this->timeEntryMapper->find($id);
        } catch (DoesNotExistException $e) {
            throw new NotFoundException($this->l->t('Zeiteintrag nicht gefunden.'));
        }
    }

    /**
     * @throws ValidationException
     */
    public function create(
        int $employeeId,
        string $date,
        string $startTime,
        string $endTime,
        int $breakMinutes,
        ?int $projectId = null,
        ?string $description = null,
        string $currentUserId = '',
        ?string $reason = null,
        bool $allowLockedOverride = false,
        bool $isEmergency = false,
        ?bool $offSite = null,
        bool $enforceDayLimits = true
    ): TimeEntry {
        $this->assertEmployeeNotResting($employeeId, $allowLockedOverride);

        $dateObj = $this->parseDateOrFail($date);
        $this->assertNotAfterExitDate($employeeId, $dateObj, $allowLockedOverride);
        $startTimeObj = $this->parseTime($startTime);
        $endTimeObj = $this->parseTime($endTime);

        // #626: server decides whether this is eligible emergency work on a full
        // approved vacation day, and whether it needs approval.
        $emergency = $this->resolveEmergency($employeeId, $dateObj, $isEmergency);

        // Validate (including absence conflict check; emergency bypasses the vacation block)
        $errors = $this->validate($dateObj, $startTimeObj, $endTimeObj, $breakMinutes, $employeeId, $emergency['eligible']);

        // Company rule (#329): enforce required project / description when configured.
        $errors = array_merge($errors, $this->requiredFieldErrors($employeeId, $projectId, $description));

        // #626: a reason is mandatory for emergency work. It lives in the entry's
        // description so approvers and reports can see it directly. Set AFTER the
        // generic merge so the more specific emergency message wins.
        if ($emergency['eligible'] && trim((string)$description) === '') {
            $errors['description'] = [$this->l->t('Für Notarbeit im Urlaub ist eine Begründung erforderlich.')];
        }

        // Check for overlapping entries (only when times are valid)
        if ($startTimeObj !== null && $endTimeObj !== null) {
            $overlapError = $this->checkOverlap($employeeId, $dateObj, $startTimeObj, $endTimeObj);
            if ($overlapError) {
                $errors['overlap'] = [$overlapError];
            }
            if ($enforceDayLimits) {
                $errors += $this->blockingDayErrors($employeeId, $dateObj, $startTimeObj, $endTimeObj, $breakMinutes);
            }
        }

        if (!empty($errors)) {
            throw new ValidationException($errors);
        }

        // Project assignment (#58): the employee must be allowed to book on the project.
        if ($projectId !== null && !$this->projectService->isProjectAllowedForEmployee($projectId, $employeeId)) {
            throw ValidationException::fromSingleError('projectId', $this->l->t('Dieses Projekt ist dem Mitarbeiter nicht zugeordnet.'));
        }
        $this->assertProjectTermOpen($projectId, $dateObj);

        // Closed-month rules (#148): block employees, require a reason for HR corrections.
        $lockedMonths = $this->lockedMonthsInRange($employeeId, $dateObj, $dateObj);
        $effectiveReason = $this->requireReasonForLockedMonths($lockedMonths, $allowLockedOverride, $reason);
        $this->assertNoSubmittedMonthTouched($employeeId, $dateObj, $dateObj, $allowLockedOverride);

        // Calculate work minutes
        $workMinutes = $this->calculateWorkMinutes($startTimeObj, $endTimeObj, $breakMinutes);

        $entry = new TimeEntry();
        $entry->setEmployeeId($employeeId);
        $entry->setDate($dateObj);
        $entry->setStartTime($startTimeObj);
        $entry->setEndTime($endTimeObj);
        $entry->setBreakMinutes($breakMinutes);
        $entry->setWorkMinutes($workMinutes);
        $entry->setProjectId($projectId);
        $entry->setDescription($description);
        $entry->setStatus(TimeEntry::STATUS_DRAFT);
        if ($emergency['eligible']) {
            // #626: Notarbeit im Urlaub. approved=0 haelt sie aus den Ueberstunden,
            // bis der Chef freigibt (nur wenn der Freigabe-Schalter an ist).
            $entry->setIsEmergency(1);
            $entry->setEmergencyApproved($emergency['approved']);
        }
        $this->expenseAllowanceService->apply($entry, $offSite);
        $entry->setCreatedAt(new DateTime());
        $entry->setUpdatedAt(new DateTime());

        $entry = $this->timeEntryMapper->insert($entry);

        // Audit log (record the HR correction reason when present)
        if ($currentUserId) {
            $auditReason = $this->auditReason($effectiveReason, $allowLockedOverride, $reason);
            $newValues = $entry->jsonSerialize() + ['offSiteAllowanceCents' => $entry->getOffSiteAllowanceCents()];
            if ($auditReason !== null) {
                $newValues['reason'] = $auditReason;
            }
            $this->auditLogService->logCreate($currentUserId, 'time_entry', $entry->getId(), $newValues);
        }

        // #626: den/die Vorgesetzte(n) ueber die erfasste Notarbeit informieren.
        // Die Begruendung steht in der Beschreibung des Eintrags.
        if ($emergency['eligible']) {
            $this->notificationService->notifyEmergencyWorkRecorded($employeeId, $dateObj->format('d.m.Y'), $description);
        }

        // HR correction in a closed month: reopen the affected months for re-approval.
        if ($effectiveReason !== null) {
            $this->reopenLockedMonths($employeeId, $lockedMonths, $effectiveReason, $currentUserId);
        }

        $this->projectBudgetService->projectChanged($entry->getProjectId());

        return $entry;
    }

    /**
     * @throws NotFoundException
     * @throws ValidationException
     */
    public function update(
        int $id,
        string $date,
        string $startTime,
        string $endTime,
        int $breakMinutes,
        ?int $projectId = null,
        ?string $description = null,
        string $currentUserId = '',
        ?string $reason = null,
        bool $allowLockedOverride = false,
        ?bool $offSite = null
    ): TimeEntry {
        $entry = $this->find($id);
        $this->assertEmployeeNotResting($entry->getEmployeeId(), $allowLockedOverride);
        $oldValues = $entry->jsonSerialize() + ['offSiteAllowanceCents' => $entry->getOffSiteAllowanceCents()];
        $oldDate = clone $entry->getDate();

        $dateObj = $this->parseDateOrFail($date);
        $this->assertNotAfterExitDate($entry->getEmployeeId(), $dateObj, $allowLockedOverride);
        $startTimeObj = $this->parseTime($startTime);
        $endTimeObj = $this->parseTime($endTime);

        // #626: ein bestehender Notarbeit-Eintrag bleibt Notarbeit; sein Flag laesst
        // den Urlaubs-Konflikt beim Bearbeiten durch (sonst waere er nur loeschbar).
        $isEmergencyEntry = $entry->isEmergency();

        // Validate (including absence conflict check)
        $errors = $this->validate($dateObj, $startTimeObj, $endTimeObj, $breakMinutes, $entry->getEmployeeId(), $isEmergencyEntry);

        // Company rule (#329): enforce required project / description when configured.
        $errors = array_merge($errors, $this->requiredFieldErrors($entry->getEmployeeId(), $projectId, $description));

        // #626: die Begruendung (Beschreibung) bleibt auch beim Bearbeiten Pflicht.
        if ($isEmergencyEntry && trim((string)$description) === '') {
            $errors['description'] = [$this->l->t('Für Notarbeit im Urlaub ist eine Begründung erforderlich.')];
        }

        $timesChanged = false;
        // Check for overlapping entries (exclude current entry; only when times are valid)
        if ($startTimeObj !== null && $endTimeObj !== null) {
            $overlapError = $this->checkOverlap($entry->getEmployeeId(), $dateObj, $startTimeObj, $endTimeObj, $id);
            if ($overlapError) {
                $errors['overlap'] = [$overlapError];
            }
            $timesChanged = $dateObj->format('Y-m-d') !== $oldDate->format('Y-m-d')
                || $startTimeObj->format('H:i') !== $entry->getStartTime()?->format('H:i')
                || $endTimeObj->format('H:i') !== $entry->getEndTime()?->format('H:i')
                || $breakMinutes !== $entry->getBreakMinutes();
            if ($timesChanged) {
                $errors += $this->blockingDayErrors($entry->getEmployeeId(), $dateObj, $startTimeObj, $endTimeObj, $breakMinutes, $entry);
            }
        }

        if (!empty($errors)) {
            throw new ValidationException($errors);
        }

        // Project assignment (#58): only validate when the project actually changes,
        // so existing entries on a now-restricted project stay editable (grandfathering).
        if ($projectId !== null
            && $projectId !== $entry->getProjectId()
            && !$this->projectService->isProjectAllowedForEmployee($projectId, $entry->getEmployeeId())) {
            throw ValidationException::fromSingleError('projectId', $this->l->t('Dieses Projekt ist dem Mitarbeiter nicht zugeordnet.'));
        }
        // Corrections on an entry that already sits after the term stay possible; only a new project or day is checked.
        if ($projectId !== $entry->getProjectId() || $dateObj->format('Y-m-d') !== $oldDate->format('Y-m-d')) {
            $this->assertProjectTermOpen($projectId, $dateObj);
        }

        // Closed-month rules (#148): block employees, require a reason for HR
        // corrections. Cover both the old and the new date (a move can leave a
        // closed month).
        $rangeStart = $oldDate <= $dateObj ? $oldDate : $dateObj;
        $rangeEnd = $oldDate <= $dateObj ? $dateObj : $oldDate;
        $lockedMonths = $this->lockedMonthsInRange($entry->getEmployeeId(), $rangeStart, $rangeEnd);
        $effectiveReason = $this->requireReasonForLockedMonths($lockedMonths, $allowLockedOverride, $reason);
        $this->assertNoSubmittedMonthTouched($entry->getEmployeeId(), $rangeStart, $rangeEnd, $allowLockedOverride);

        // Employees cannot edit approved/submitted entries; an HR correction may.
        if (!$allowLockedOverride) {
            if ($entry->getStatus() === TimeEntry::STATUS_APPROVED) {
                throw ValidationException::fromSingleError('status', 'Cannot edit approved time entries');
            }
            if ($entry->getStatus() === TimeEntry::STATUS_SUBMITTED) {
                throw ValidationException::fromSingleError('status', 'Cannot edit submitted time entries');
            }
        }

        // Calculate work minutes
        $workMinutes = $this->calculateWorkMinutes($startTimeObj, $endTimeObj, $breakMinutes);

        $entry->setDate($dateObj);
        $entry->setStartTime($startTimeObj);
        $entry->setEndTime($endTimeObj);
        $entry->setBreakMinutes($breakMinutes);
        $entry->setWorkMinutes($workMinutes);
        $entry->setProjectId($projectId);
        $entry->setDescription($description);
        $this->expenseAllowanceService->apply($entry, $offSite);
        $entry->setUpdatedAt(new DateTime());

        // The approval covered the old times only.
        $approvalWithdrawn = $isEmergencyEntry && $entry->isEmergencyApproved() && $timesChanged && !$allowLockedOverride
            && $this->settingsMapper->getValueAsBool(CompanySetting::KEY_EMERGENCY_WORK_REQUIRES_APPROVAL);
        if ($approvalWithdrawn) {
            $entry->setEmergencyApproved(0);
        }

        if ($effectiveReason !== null) {
            // HR correction in a closed month: the entry returns to draft and the
            // month is reopened for re-approval.
            $entry->setStatus(TimeEntry::STATUS_DRAFT);
            $entry->setApprovedAt(null);
            $entry->setApprovedBy(null);
            $entry->setSubmittedAt(null);
            $entry->setSubmittedBy(null);
        } elseif ($entry->getStatus() === TimeEntry::STATUS_REJECTED) {
            // Reset to draft if was rejected
            $entry->setStatus(TimeEntry::STATUS_DRAFT);
        }

        $entry = $this->timeEntryMapper->update($entry);

        // Audit log (record the HR correction reason when present)
        if ($currentUserId) {
            $auditReason = $this->auditReason($effectiveReason, $allowLockedOverride, $reason);
            $newValues = $entry->jsonSerialize() + ['offSiteAllowanceCents' => $entry->getOffSiteAllowanceCents()];
            if ($auditReason !== null) {
                $newValues['reason'] = $auditReason;
            }
            $this->auditLogService->logUpdate($currentUserId, 'time_entry', $entry->getId(), $oldValues, $newValues);
        }

        if ($approvalWithdrawn) {
            $this->notificationService->notifyEmergencyWorkRecorded($entry->getEmployeeId(), $dateObj->format('d.m.Y'), $description);
        }

        // Reopen the affected closed months for re-approval.
        if ($effectiveReason !== null) {
            $this->reopenLockedMonths($entry->getEmployeeId(), $lockedMonths, $effectiveReason, $currentUserId);
        }

        foreach (array_unique([$oldValues['projectId'] ?? null, $entry->getProjectId()]) as $projectId) {
            $this->projectBudgetService->projectChanged($projectId);
        }

        return $entry;
    }

    /**
     * @throws NotFoundException
     * @throws ValidationException
     * @throws ForbiddenException
     */
    public function delete(int $id, string $currentUserId = '', ?string $reason = null, bool $allowLockedOverride = false): void {
        $entry = $this->find($id);
        $this->assertEmployeeNotResting($entry->getEmployeeId(), $allowLockedOverride);

        // Closed-month rules (#148): block employees, require a reason for HR corrections.
        $lockedMonths = $this->lockedMonthsInRange($entry->getEmployeeId(), $entry->getDate(), $entry->getDate());
        $effectiveReason = $this->requireReasonForLockedMonths($lockedMonths, $allowLockedOverride, $reason);
        $this->assertNoSubmittedMonthTouched($entry->getEmployeeId(), $entry->getDate(), $entry->getDate(), $allowLockedOverride);

        // Approved/submitted entries cannot be deleted — except by an HR correction
        // of a CLOSED month (which requires a reason and reopens the month). In open
        // months the rule applies to everyone (use reopen/reject instead).
        if (!($allowLockedOverride && !empty($lockedMonths))) {
            if ($entry->getStatus() === TimeEntry::STATUS_APPROVED) {
                throw new ForbiddenException($this->l->t('Genehmigte Zeiteinträge können nicht gelöscht werden.'));
            }
            if ($entry->getStatus() === TimeEntry::STATUS_SUBMITTED) {
                throw new ForbiddenException($this->l->t('Eingereichte Zeiteinträge können nicht gelöscht werden.'));
            }
        }

        // Audit log (record the HR correction reason when present)
        if ($currentUserId) {
            $auditReason = $this->auditReason($effectiveReason, $allowLockedOverride, $reason);
            $values = $entry->jsonSerialize();
            if ($auditReason !== null) {
                $values['reason'] = $auditReason;
            }
            $this->auditLogService->logDelete($currentUserId, 'time_entry', $entry->getId(), $values);
        }

        $this->timeEntryMapper->delete($entry);

        // HR correction in a closed month: reopen the affected months for re-approval.
        if ($effectiveReason !== null) {
            $this->reopenLockedMonths($entry->getEmployeeId(), $lockedMonths, $effectiveReason, $currentUserId);
        }

        $this->projectBudgetService->projectChanged($entry->getProjectId());
    }

    /**
     * @throws NotFoundException
     */
    public function submit(int $id, string $currentUserId = ''): TimeEntry {
        $entry = $this->find($id);
        $this->assertEmployeeNotResting($entry->getEmployeeId());
        $oldValues = $entry->jsonSerialize();

        if ($entry->getStatus() !== TimeEntry::STATUS_DRAFT && $entry->getStatus() !== TimeEntry::STATUS_REJECTED) {
            throw new ForbiddenException($this->l->t('Nur Entwürfe oder abgelehnte Einträge können eingereicht werden.'));
        }

        $entry->setStatus(TimeEntry::STATUS_SUBMITTED);
        $entry->setUpdatedAt(new DateTime());
        $entry->setSubmittedAt(new DateTime());
        if ($currentUserId) {
            $entry->setSubmittedBy($this->getEmployeeIdForUser($currentUserId));
        }
        // Clear any previous approval data when re-submitting
        $entry->setApprovedAt(null);
        $entry->setApprovedBy(null);

        $entry = $this->timeEntryMapper->update($entry);

        // Audit log
        if ($currentUserId) {
            $this->auditLogService->log($currentUserId, 'submit', 'time_entry', $entry->getId(), $oldValues, $entry->jsonSerialize());
        }

        return $entry;
    }

    /**
     * Submit all draft entries for a month
     *
     * @return array{submitted: int, skipped: int}
     */
    public function submitMonth(int $employeeId, int $year, int $month, string $currentUserId = ''): array {
        $this->assertEmployeeNotResting($employeeId);
        $entries = $this->findByEmployeeAndMonth($employeeId, $year, $month);

        $submitted = 0;
        $skipped = 0;
        $submittedByEmployeeId = $currentUserId ? $this->getEmployeeIdForUser($currentUserId) : null;
        // tz-ok: Zeitstempel fuer updatedAt und die Statusfelder
        $now = new DateTime();

        foreach ($entries as $entry) {
            if ($entry->getStatus() === TimeEntry::STATUS_DRAFT || $entry->getStatus() === TimeEntry::STATUS_REJECTED) {
                $oldValues = $entry->jsonSerialize();
                $entry->setStatus(TimeEntry::STATUS_SUBMITTED);
                $entry->setUpdatedAt($now);
                $entry->setSubmittedAt($now);
                $entry->setSubmittedBy($submittedByEmployeeId);
                // Clear any previous approval data when re-submitting
                $entry->setApprovedAt(null);
                $entry->setApprovedBy(null);
                $this->timeEntryMapper->update($entry);

                // Audit log
                if ($currentUserId) {
                    $this->auditLogService->log($currentUserId, 'submit', 'time_entry', $entry->getId(), $oldValues, $entry->jsonSerialize());
                }

                $submitted++;
            } else {
                $skipped++;
            }
        }

        if ($submitted > 0) {
            try {
                $this->notificationService->notifyTimeEntriesSubmitted($employeeId, $year, $month);
            } catch (\Throwable $e) {
                $this->logger->error('Failed to send time entries submitted notification', ['exception' => $e]);
            }
        }

        return [
            'submitted' => $submitted,
            'skipped' => $skipped,
        ];
    }

    /**
     * #626: einen Notarbeit-Eintrag freigeben, sodass er in die Ueberstunden
     * zaehlt. Idempotent. Die Berechtigung (canApprove) prueft der Controller.
     * Datum, Zeiten und Pause sind der Stand, den der Freigebende gesehen hat.
     *
     * @throws NotFoundException
     * @throws ValidationException
     */
    public function approveEmergency(
        int $id,
        string $currentUserId,
        ?string $seenDate,
        ?string $seenStartTime,
        ?string $seenEndTime,
        ?int $seenBreakMinutes
    ): TimeEntry {
        $entry = $this->find($id);

        if (!$entry->isEmergency()) {
            throw ValidationException::fromSingleError('id', $this->l->t('Nur Notarbeit-Einträge können freigegeben werden.'));
        }
        if ($entry->isEmergencyApproved()) {
            return $entry;
        }

        if ($seenDate !== $entry->getDate()?->format('Y-m-d')
            || $seenStartTime !== $entry->getStartTime()?->format('H:i')
            || $seenEndTime !== $entry->getEndTime()?->format('H:i')
            || $seenBreakMinutes !== $entry->getBreakMinutes()) {
            throw ValidationException::fromSingleError('stale', $this->l->t('Dieser Eintrag wurde inzwischen geändert. Bitte prüfe die neuen Zeiten und genehmige erneut.'));
        }

        // #626: eine Freigabe wuerde die Ueberstunden erhoehen. Ist der Monat bereits
        // abgeschlossen, darf das nicht still passieren — erst zur Korrektur freigeben.
        $date = $entry->getDate();
        if ($date !== null && $this->isMonthLocked($entry->getEmployeeId(), (int)$date->format('Y'), (int)$date->format('n'))) {
            throw ValidationException::fromSingleError('month', $this->l->t('Der Monat ist bereits abgeschlossen. Bitte zuerst zur Korrektur freigeben, dann die Notarbeit genehmigen.'));
        }

        $oldValues = $entry->jsonSerialize();
        $entry->setEmergencyApproved(1);
        $entry->setUpdatedAt(new DateTime());
        $entry = $this->timeEntryMapper->update($entry);

        if ($currentUserId) {
            $this->auditLogService->log($currentUserId, 'approve_emergency', 'time_entry', $entry->getId(), $oldValues, $entry->jsonSerialize());
        }

        return $entry;
    }

    /**
     * #626: offene Notarbeit-Freigaben fuer die Genehmigungs-Inbox, angereichert
     * mit Mitarbeiter-Name/-Konto. Aelteste zuerst.
     *
     * @param int[] $employeeIds
     * @return array<int, array<string, mixed>>
     */
    public function findPendingEmergency(array $employeeIds): array {
        $entries = $this->timeEntryMapper->findPendingEmergency($employeeIds);

        $employeeCache = [];
        $items = [];
        foreach ($entries as $entry) {
            $employeeId = $entry->getEmployeeId();
            if (!array_key_exists($employeeId, $employeeCache)) {
                try {
                    $employeeCache[$employeeId] = $this->employeeMapper->find($employeeId);
                } catch (\Exception) {
                    $employeeCache[$employeeId] = null;
                }
            }
            $employee = $employeeCache[$employeeId];
            $items[] = [
                'id' => $entry->getId(),
                'employeeId' => $employeeId,
                'employeeName' => $employee?->getFullName() ?? '',
                'employeeUserId' => $employee?->getUserId() ?? '',
                'date' => $entry->getDate()?->format('Y-m-d'),
                'startTime' => $entry->getStartTime()?->format('H:i'),
                'endTime' => $entry->getEndTime()?->format('H:i'),
                'breakMinutes' => $entry->getBreakMinutes(),
                'workMinutes' => $entry->getWorkMinutes(),
                'description' => $entry->getDescription() ?? '',
            ];
        }

        return $items;
    }

    /**
     * #664: Kann an diesem Tag Notarbeit im Urlaub erfasst werden? True nur, wenn
     * der Admin-Schalter aktiv ist UND ein ganztägiger genehmigter Urlaub vorliegt.
     * Kapselt {@see resolveEmergency} für den Stempel-Weg ({@see PunchService}).
     */
    public function isEmergencyEligible(int $employeeId, DateTime $date): bool {
        return $this->resolveEmergency($employeeId, $date, true)['eligible'];
    }

    public function projectTermBlockMessage(int $projectId, DateTime $date): ?string {
        return $this->projectService->termBlockMessage($projectId, $date);
    }

    /** @throws ValidationException */
    private function assertProjectTermOpen(?int $projectId, DateTime $date): void {
        if ($projectId === null) {
            return;
        }
        $message = $this->projectService->termBlockMessage($projectId, $date);
        if ($message !== null) {
            throw ValidationException::fromSingleError('projectId', $message);
        }
    }

    /**
     * #664: Meldung, wenn an diesem Tag NICHT eingestempelt werden darf, sonst null.
     * Bisher prüfte nur das Ausstempeln die Abwesenheit (über create()), das
     * Einstempeln nicht — dadurch startete am Urlaubstag eine Uhr, die sich nicht
     * mehr schließen ließ. Wir nutzen dieselbe Abwesenheits-Logik wie das Buchen:
     * ein Notarbeit-berechtigter Urlaubstag (Feature an) blockt NICHT, jede andere
     * ganztägige Abwesenheit schon. workMinutes ist für die Ganztags-Sperre
     * irrelevant, daher 0.
     */
    public function punchInBlockMessage(int $employeeId, DateTime $date): ?string {
        $eligible = $this->isEmergencyEligible($employeeId, $date);
        return $this->exitDateBlockMessage($employeeId, $date)
            ?? $this->checkAbsenceConflict($employeeId, $date, 0, $eligible);
    }

    /**
     * @throws NotFoundException
     */
    public function approve(int $id, string $currentUserId = ''): TimeEntry {
        $entry = $this->find($id);
        $oldValues = $entry->jsonSerialize();

        if ($entry->getStatus() !== TimeEntry::STATUS_SUBMITTED) {
            throw new ForbiddenException($this->l->t('Nur eingereichte Einträge können genehmigt werden.'));
        }

        $entry->setStatus(TimeEntry::STATUS_APPROVED);
        $entry->setUpdatedAt(new DateTime());
        $entry->setApprovedAt(new DateTime());
        if ($currentUserId) {
            $entry->setApprovedBy($this->getEmployeeIdForUser($currentUserId));
        }

        $entry = $this->timeEntryMapper->update($entry);

        // Audit log
        if ($currentUserId) {
            $this->auditLogService->log($currentUserId, 'approve', 'time_entry', $entry->getId(), $oldValues, $entry->jsonSerialize());
        }

        try {
            $date = $entry->getDate();
            $this->notificationService->notifyTimeEntriesApproved(
                $entry->getEmployeeId(),
                (int)$date->format('Y'),
                (int)$date->format('n')
            );
        } catch (\Throwable $e) {
            $this->logger->error('Failed to send time entry approval notification', ['exception' => $e]);
        }

        return $entry;
    }

    /**
     * @throws NotFoundException
     */
    public function reject(int $id, string $currentUserId = ''): TimeEntry {
        $entry = $this->find($id);
        $oldValues = $entry->jsonSerialize();

        if ($entry->getStatus() !== TimeEntry::STATUS_SUBMITTED) {
            throw new ForbiddenException($this->l->t('Nur eingereichte Einträge können abgelehnt werden.'));
        }

        $entry->setStatus(TimeEntry::STATUS_REJECTED);
        $entry->setUpdatedAt(new DateTime());
        // Also track who rejected and when
        $entry->setApprovedAt(new DateTime());
        if ($currentUserId) {
            $entry->setApprovedBy($this->getEmployeeIdForUser($currentUserId));
        }

        $entry = $this->timeEntryMapper->update($entry);

        // Audit log
        if ($currentUserId) {
            $this->auditLogService->log($currentUserId, 'reject', 'time_entry', $entry->getId(), $oldValues, $entry->jsonSerialize());
        }

        try {
            $date = $entry->getDate();
            $this->notificationService->notifyTimeEntriesRejected(
                $entry->getEmployeeId(),
                (int)$date->format('Y'),
                (int)$date->format('n')
            );
        } catch (\Throwable $e) {
            $this->logger->error('Failed to send time entry rejection notification', ['exception' => $e]);
        }

        return $entry;
    }

    /**
     * Approve all submitted entries for a month
     *
     * @return array{approved: int, skipped: int}
     */
    public function approveMonth(int $employeeId, int $year, int $month, string $currentUserId = ''): array {
        $entries = $this->findByEmployeeAndMonth($employeeId, $year, $month);

        $approved = 0;
        $skipped = 0;
        $approvedByEmployeeId = $currentUserId ? $this->getEmployeeIdForUser($currentUserId) : null;
        // tz-ok: Zeitstempel fuer updatedAt und die Statusfelder
        $now = new DateTime();

        foreach ($entries as $entry) {
            if ($entry->getStatus() === TimeEntry::STATUS_SUBMITTED) {
                $oldValues = $entry->jsonSerialize();
                $entry->setStatus(TimeEntry::STATUS_APPROVED);
                $entry->setUpdatedAt($now);
                $entry->setApprovedAt($now);
                $entry->setApprovedBy($approvedByEmployeeId);
                $this->timeEntryMapper->update($entry);

                // Audit log
                if ($currentUserId) {
                    $this->auditLogService->log($currentUserId, 'approve', 'time_entry', $entry->getId(), $oldValues, $entry->jsonSerialize());
                }

                $approved++;
            } else {
                $skipped++;
            }
        }

        if ($approved > 0) {
            try {
                $this->notificationService->notifyTimeEntriesApproved($employeeId, $year, $month);
            } catch (\Throwable $e) {
                $this->logger->error('Failed to send time entries approved notification', ['exception' => $e]);
            }
        }

        return [
            'approved' => $approved,
            'skipped' => $skipped,
        ];
    }

    /**
     * Reopen an approved or closed month for correction: approved entries go back to draft.
     * A reason is mandatory and recorded in the audit log.
     *
     * @return array{reopened: int, skipped: int}
     * @throws ValidationException
     */
    public function reopenMonth(int $employeeId, int $year, int $month, string $reason, string $currentUserId = '', bool $includeMonthClose = false): array {
        $reason = trim($reason);
        if ($reason === '') {
            throw ValidationException::fromSingleError('reason', $this->l->t('Begründung erforderlich'));
        }

        $entries = $this->findByEmployeeAndMonth($employeeId, $year, $month);
        $reopened = 0;
        $skipped = 0;
        // tz-ok: Zeitstempel fuer updatedAt und die Statusfelder
        $now = new DateTime();

        foreach ($entries as $entry) {
            if ($entry->getStatus() === TimeEntry::STATUS_APPROVED) {
                $oldValues = $entry->jsonSerialize();
                $entry->setStatus(TimeEntry::STATUS_DRAFT);
                $entry->setApprovedAt(null);
                $entry->setApprovedBy(null);
                $entry->setSubmittedAt(null);
                $entry->setSubmittedBy(null);
                $entry->setUpdatedAt($now);
                $this->timeEntryMapper->update($entry);

                if ($currentUserId) {
                    $newValues = $entry->jsonSerialize();
                    $newValues['reason'] = $reason;
                    $this->auditLogService->log($currentUserId, 'reopen', 'time_entry', $entry->getId(), $oldValues, $newValues);
                }

                $reopened++;
            } else {
                $skipped++;
            }
        }

        // A self-closed month may only be reopened by HR/Admin, never via the supervisor reopen.
        if ($includeMonthClose && $this->monthCloseService->removeClose($employeeId, $year, $month, $currentUserId, $reason)) {
            $reopened++;
        }

        if ($reopened > 0) {
            $this->notificationService->notifyTimeEntriesReopened($employeeId, $year, $month, $reason);
        }

        return [
            'reopened' => $reopened,
            'skipped' => $skipped,
        ];
    }

    /**
     * Reject a submitted month: set all submitted entries back to rejected so the
     * employee can correct and resubmit. Mirrors the per-entry reject (submitted → rejected).
     */
    public function rejectMonth(int $employeeId, int $year, int $month, string $reason, string $currentUserId = ''): array {
        $reason = trim($reason);
        if ($reason === '') {
            throw ValidationException::fromSingleError('reason', $this->l->t('Begründung erforderlich'));
        }

        $entries = $this->findByEmployeeAndMonth($employeeId, $year, $month);
        $rejected = 0;
        $skipped = 0;
        $rejectedByEmployeeId = $currentUserId ? $this->getEmployeeIdForUser($currentUserId) : null;
        // tz-ok: Zeitstempel fuer updatedAt und die Statusfelder
        $now = new DateTime();

        foreach ($entries as $entry) {
            if ($entry->getStatus() === TimeEntry::STATUS_SUBMITTED) {
                $oldValues = $entry->jsonSerialize();
                $entry->setStatus(TimeEntry::STATUS_REJECTED);
                $entry->setUpdatedAt($now);
                // Track who rejected and when (same fields as the per-entry reject)
                $entry->setApprovedAt($now);
                $entry->setApprovedBy($rejectedByEmployeeId);
                $this->timeEntryMapper->update($entry);

                if ($currentUserId) {
                    $newValues = $entry->jsonSerialize();
                    $newValues['reason'] = $reason;
                    $this->auditLogService->log($currentUserId, 'reject', 'time_entry', $entry->getId(), $oldValues, $newValues);
                }

                $rejected++;
            } else {
                $skipped++;
            }
        }

        if ($rejected > 0) {
            try {
                $this->notificationService->notifyTimeEntriesRejected($employeeId, $year, $month, $reason);
            } catch (\Throwable $e) {
                $this->logger->error('Failed to send time entries rejected notification', ['exception' => $e]);
            }
        }

        return [
            'rejected' => $rejected,
            'skipped' => $skipped,
        ];
    }

    /**
     * Calculate suggested break time based on German labor law (§4 ArbZG).
     *
     * §4 ArbZG ties the thresholds to the WORKING time (net, without the break;
     * §2 Abs. 1 ArbZG). Because the break itself reduces the working time, the
     * smallest legally sufficient break is determined — equivalently, the gross
     * (attendance) thresholds are 6h and (9h + break6h). Example: 9h01 attendance
     * with a 30 min break = 8h31 working time ≤ 9h → 30 min suffice, not 45. (#403)
     *
     * Rules (on working time):
     * - ≤6h working time: 0 min break
     * - >6h to 9h working time: break6h (default 30)
     * - >9h working time: break9h (default 45)
     *
     * @param int $personalDefaultMinutes #696: the employee's personal default
     *   break. The result is max(legal minimum, personal default) — the law can
     *   never be undercut. 0 (default) = no personal default.
     */
    public function suggestBreak(string $startTime, string $endTime, int $personalDefaultMinutes = 0): int {
        $startTimeObj = $this->parseTime($startTime);
        $endTimeObj = $this->parseTime($endTime);
        if ($startTimeObj === null || $endTimeObj === null) {
            return 0;
        }

        $grossMinutes = ($endTimeObj->getTimestamp() - $startTimeObj->getTimestamp()) / 60;

        // Handle overnight shifts
        if ($grossMinutes < 0) {
            $grossMinutes += 24 * 60;
        }

        // Get configured break times from settings
        $break6h = $this->settingsMapper->getValueAsInt(CompanySetting::KEY_MIN_BREAK_MINUTES_6H);
        $break9h = $this->settingsMapper->getValueAsInt(CompanySetting::KEY_MIN_BREAK_MINUTES_9H);

        if ($grossMinutes <= 6 * 60) {
            $legalMinimum = 0;
        } elseif ($grossMinutes <= 9 * 60 + $break6h) {
            $legalMinimum = $break6h;
        } else {
            $legalMinimum = $break9h;
        }

        // #696: the employee's personal default break raises the suggestion, but
        // can never undercut the legal minimum. max() makes the law win, so both
        // web and mobile receive a compliant value from one server-authoritative
        // place.
        return max($legalMinimum, max(0, $personalDefaultMinutes));
    }

    public function checkLevel(): string {
        $level = $this->settingsMapper->getValue(CompanySetting::KEY_WORKING_TIME_CHECK_LEVEL);
        return in_array($level, [self::LEVEL_OFF, self::LEVEL_BLOCK], true) ? $level : self::LEVEL_WARNING;
    }

    /**
     * Warnings for all entries of one day; empty when the check level is off.
     *
     * @param TimeEntry[] $entries
     * @return string[]
     */
    public function dayWarnings(array $entries): array {
        if (empty($entries) || $this->checkLevel() === self::LEVEL_OFF) {
            return [];
        }

        return array_column($this->dayViolations($this->dayStats($entries), $this->dayLimits()), 'message');
    }

    /**
     * @return array{level: string, break6h: int, break9h: int, maxHours: float}
     */
    private function dayLimits(): array {
        return [
            'level' => $this->checkLevel(),
            'break6h' => $this->settingsMapper->getValueAsInt(CompanySetting::KEY_MIN_BREAK_MINUTES_6H),
            'break9h' => $this->settingsMapper->getValueAsInt(CompanySetting::KEY_MIN_BREAK_MINUTES_9H),
            'maxHours' => $this->settingsMapper->getValueAsFloat(CompanySetting::KEY_MAX_DAILY_HOURS),
        ];
    }

    /**
     * Under "block", refuses a change that leaves the day in violation and does not improve it.
     *
     * @return array<string, string[]>
     */
    private function blockingDayErrors(int $employeeId, DateTime $date, DateTime $startTime, DateTime $endTime, int $breakMinutes, ?TimeEntry $existing = null): array {
        if ($this->checkLevel() !== self::LEVEL_BLOCK) {
            return [];
        }
        $limits = $this->dayLimits();

        $candidate = new TimeEntry();
        $candidate->setDate($date);
        $candidate->setStartTime($startTime);
        $candidate->setEndTime($endTime);
        $candidate->setBreakMinutes($breakMinutes);

        $sameDay = $existing !== null && $existing->getDate()->format('Y-m-d') === $date->format('Y-m-d');
        $before = array_values(array_filter(
            $this->timeEntryMapper->findByEmployeeAndDate($employeeId, $date),
            static fn(TimeEntry $other): bool => $existing === null || $sameDay || $other->getId() !== $existing->getId(),
        ));
        $others = array_values(array_filter(
            $before,
            static fn(TimeEntry $other): bool => $existing === null || $other->getId() !== $existing->getId(),
        ));

        $afterStats = $this->dayStats(array_merge($others, [$candidate]));
        $violations = $this->dayViolations($afterStats, $limits);
        if ($violations === []) {
            return [];
        }

        $beforeStats = $this->dayStats($before);
        if ($afterStats['working'] <= $beforeStats['working'] && $afterStats['taken'] >= $beforeStats['taken']) {
            return [];
        }

        return ['workingTime' => array_column($violations, 'message')];
    }

    /**
     * Working minutes and break minutes taken (recorded breaks plus gaps of 15+ minutes).
     *
     * @param TimeEntry[] $entries
     * @return array{working: int, taken: int}
     */
    private function dayStats(array $entries): array {
        $spans = [];
        foreach ($entries as $entry) {
            $start = $entry->getStartTime();
            $end = $entry->getEndTime();
            if (!$start || !$end) {
                continue;
            }
            $startMinute = (int)$start->format('H') * 60 + (int)$start->format('i');
            $endMinute = (int)$end->format('H') * 60 + (int)$end->format('i');
            if ($endMinute < $startMinute) {
                $endMinute += 24 * 60;
            }
            $spans[] = [$startMinute, $endMinute, max(0, $entry->getBreakMinutes())];
        }
        usort($spans, static fn(array $a, array $b): int => $a[0] <=> $b[0]);

        $gross = 0;
        $recordedBreak = 0;
        $gapBreak = 0;
        $previousEnd = null;
        foreach ($spans as [$startMinute, $endMinute, $breakMinutes]) {
            $gross += $endMinute - $startMinute;
            $recordedBreak += $breakMinutes;
            if ($previousEnd !== null) {
                $gap = $startMinute - $previousEnd;
                if ($gap >= self::MIN_COUNTABLE_BREAK_MINUTES) {
                    $gapBreak += $gap;
                }
            }
            $previousEnd = max($previousEnd ?? 0, $endMinute);
        }

        return ['working' => max(0, $gross - $recordedBreak), 'taken' => $recordedBreak + $gapBreak];
    }

    /**
     * @param array{working: int, taken: int} $stats
     * @param array{level: string, break6h: int, break9h: int, maxHours: float} $limits
     * @return array<int, array{type: string, message: string}>
     */
    private function dayViolations(array $stats, array $limits): array {
        $violations = [];
        $working = $stats['working'];

        $requiredBreak = 0;
        if ($working > 9 * 60) {
            $requiredBreak = $limits['break9h'];
        } elseif ($working > 6 * 60) {
            $requiredBreak = $limits['break6h'];
        }
        if ($requiredBreak > 0 && $stats['taken'] < $requiredBreak) {
            $violations[] = [
                'type' => 'break',
                'message' => $this->l->t(
                    'Mindestpause nicht eingehalten: Bei %1$d Min Arbeitszeit sind %2$d Min Pause erforderlich (§4 ArbZG), erfasst sind %3$d Min (Lücken ab 15 Min zwischen Einträgen zählen als Pause).',
                    [$working, $requiredBreak, $stats['taken']]
                ),
            ];
        }

        $hours = $working / 60;
        if ($limits['maxHours'] > 0 && $hours > $limits['maxHours']) {
            $violations[] = [
                'type' => 'maxHours',
                'message' => $this->l->t(
                    'Maximale tägliche Arbeitszeit (%1$s h) überschritten: an diesem Tag sind %2$s h erfasst.',
                    [self::hoursAndMinutes((int)round($limits['maxHours'] * 60)), self::hoursAndMinutes($working)]
                ),
            ];
        }

        return $violations;
    }

    private static function hoursAndMinutes(int $minutes): string {
        return sprintf('%d:%02d', intdiv($minutes, 60), $minutes % 60);
    }

    /**
     * Build the cross-month approval inbox for submitted month-ends (#344).
     * Groups all submitted entries of the given (already permission-scoped)
     * employees by (employee, year, month) and returns one item per submitted
     * month, oldest submission first (FIFO).
     *
     * @param int[] $employeeIds Employees the requester may see/approve.
     * @return array<int, array{employeeId:int, employeeName:string, employeeUserId:string, year:int, month:int, actualMinutes:int, entryCount:int, submittedAt:?string}>
     */
    public function findSubmittedMonths(array $employeeIds): array {
        $entries = $this->timeEntryMapper->findSubmittedByEmployeeIds($employeeIds);

        $groups = [];
        foreach ($entries as $entry) {
            $employeeId = $entry->getEmployeeId();
            $date = $entry->getDate();
            $year = (int)$date->format('Y');
            $month = (int)$date->format('n');
            $key = $employeeId . '-' . $year . '-' . $month;

            if (!isset($groups[$key])) {
                $groups[$key] = [
                    'employeeId' => $employeeId,
                    'year' => $year,
                    'month' => $month,
                    'actualMinutes' => 0,
                    'entryCount' => 0,
                    'submittedAt' => null,
                ];
            }
            $groups[$key]['actualMinutes'] += $entry->getWorkMinutes();
            $groups[$key]['entryCount']++;

            // FIFO key: earliest submission timestamp of the month.
            $submittedAt = $entry->getSubmittedAt();
            if ($submittedAt !== null) {
                $iso = $submittedAt->format('c');
                if ($groups[$key]['submittedAt'] === null || $iso < $groups[$key]['submittedAt']) {
                    $groups[$key]['submittedAt'] = $iso;
                }
            }
        }

        // Resolve employee names (once per employee).
        $employeeCache = [];
        $items = [];
        foreach ($groups as $group) {
            $employeeId = $group['employeeId'];
            if (!isset($employeeCache[$employeeId])) {
                try {
                    $employeeCache[$employeeId] = $this->employeeMapper->find($employeeId);
                } catch (\Exception) {
                    $employeeCache[$employeeId] = null;
                }
            }
            $employee = $employeeCache[$employeeId];
            $group['employeeName'] = $employee?->getFullName() ?? '';
            $group['employeeUserId'] = $employee?->getUserId() ?? '';
            $items[] = $group;
        }

        // Oldest first: by submission time, then by calendar month as fallback.
        usort($items, static function (array $a, array $b): int {
            $byTime = ($a['submittedAt'] ?? '') <=> ($b['submittedAt'] ?? '');
            if ($byTime !== 0) {
                return $byTime;
            }
            return [$a['year'], $a['month']] <=> [$b['year'], $b['month']];
        });

        return $items;
    }

    /**
     * Approved months for the given employees, newest approval first (#387).
     * Lets HR find and reopen a recently approved month for correction.
     *
     * @param int[] $employeeIds
     */
    public function findApprovedMonths(array $employeeIds): array {
        $entries = $this->timeEntryMapper->findApprovedByEmployeeIds($employeeIds);

        $groups = [];
        foreach ($entries as $entry) {
            $employeeId = $entry->getEmployeeId();
            $date = $entry->getDate();
            $year = (int)$date->format('Y');
            $month = (int)$date->format('n');
            $key = $employeeId . '-' . $year . '-' . $month;

            if (!isset($groups[$key])) {
                $groups[$key] = [
                    'employeeId' => $employeeId,
                    'year' => $year,
                    'month' => $month,
                    'actualMinutes' => 0,
                    'entryCount' => 0,
                    'approvedAt' => null,
                ];
            }
            $groups[$key]['actualMinutes'] += $entry->getWorkMinutes();
            $groups[$key]['entryCount']++;

            // Newest approval timestamp of the month (for sorting newest first).
            $approvedAt = $entry->getApprovedAt();
            if ($approvedAt !== null) {
                $iso = $approvedAt->format('c');
                if ($groups[$key]['approvedAt'] === null || $iso > $groups[$key]['approvedAt']) {
                    $groups[$key]['approvedAt'] = $iso;
                }
            }
        }

        $employeeCache = [];
        $items = [];
        foreach ($groups as $group) {
            $employeeId = $group['employeeId'];
            if (!isset($employeeCache[$employeeId])) {
                try {
                    $employeeCache[$employeeId] = $this->employeeMapper->find($employeeId);
                } catch (\Exception) {
                    $employeeCache[$employeeId] = null;
                }
            }
            $employee = $employeeCache[$employeeId];
            $group['employeeName'] = $employee?->getFullName() ?? '';
            $group['employeeUserId'] = $employee?->getUserId() ?? '';
            $items[] = $group;
        }

        // Newest approval first.
        usort($items, static function (array $a, array $b): int {
            $byTime = ($b['approvedAt'] ?? '') <=> ($a['approvedAt'] ?? '');
            if ($byTime !== 0) {
                return $byTime;
            }
            return [$b['year'], $b['month']] <=> [$a['year'], $a['month']];
        });

        return $items;
    }

    /**
     * Check if a month is fully approved (all time entries approved)
     */
    public function isMonthApproved(int $employeeId, int $year, int $month): bool {
        $summary = $this->timeEntryMapper->getMonthlyStatusSummary($employeeId, $year, $month);
        $total = $summary['draft'] + $summary['submitted'] + $summary['approved'] + $summary['rejected'];
        return $total > 0 && $summary['approved'] === $total;
    }

    /**
     * Whether a month is locked for employee self-service (#148): a month is
     * locked when it is fully approved, closed by the employee, or when it
     * lies in a past calendar year (regardless of approval status), except for
     * December during the following January. HR/Admin can still correct it via the
     * HR correction flow (reason + month reopening).
     */
    public function isMonthLocked(int $employeeId, int $year, int $month): bool {
        // #716: das laufende Jahr in der Nutzer-Zeitzone bestimmen (Silvester/Neujahr).
        $today = $this->today();
        if ($year < (int)$today->format('Y') && !$this->isDecemberStillOpen($employeeId, $year, $month, $today)) {
            return true;
        }
        if ($this->monthCloseService->isClosed($employeeId, $year, $month)) {
            return true;
        }
        return $this->isMonthApproved($employeeId, $year, $month);
    }

    /** A locked carryover is a booked figure: later December hours would not reach the new year. */
    private function isDecemberStillOpen(int $employeeId, int $year, int $month, DateTime $today): bool {
        if ($month !== 12 || $today->format('Y-n') !== ($year + 1) . '-1') {
            return false;
        }
        try {
            return !$this->carryoverMapper->findActiveByEmployeeAndYear($employeeId, $year + 1)->isLocked();
        } catch (DoesNotExistException) {
            return true;
        }
    }

    /**
     * The locked months that a date range touches.
     *
     * @return array<array{0: int, 1: int}> list of [year, month] pairs
     */
    public function lockedMonthsInRange(int $employeeId, DateTime $start, DateTime $end): array {
        $locked = [];
        $cursor = new DateTime($start->format('Y-m-01'));
        $last = new DateTime($end->format('Y-m-01'));
        while ($cursor <= $last) {
            $year = (int)$cursor->format('Y');
            $month = (int)$cursor->format('n');
            if ($this->isMonthLocked($employeeId, $year, $month)) {
                $locked[] = [$year, $month];
            }
            $cursor->modify('+1 month');
        }
        return $locked;
    }

    /**
     * Closed or approved months a range touches, without the past-year rule:
     * these are the months HR can reopen.
     *
     * @return array<array{0: int, 1: int}> list of [year, month] pairs
     */
    public function reopenableLockedMonthsInRange(int $employeeId, DateTime $start, DateTime $end): array {
        $locked = [];
        $cursor = new DateTime($start->format('Y-m-01'));
        $last = new DateTime($end->format('Y-m-01'));
        while ($cursor <= $last) {
            $year = (int)$cursor->format('Y');
            $month = (int)$cursor->format('n');
            if ($this->monthCloseService->isClosed($employeeId, $year, $month) || $this->isMonthApproved($employeeId, $year, $month)) {
                $locked[] = [$year, $month];
            }
            $cursor->modify('+1 month');
        }
        return $locked;
    }

    /**
     * Months awaiting approval, by the same rule as the month badge in the UI.
     *
     * @return array<array{0: int, 1: int}> list of [year, month] pairs
     */
    public function submittedMonthsInRange(int $employeeId, DateTime $start, DateTime $end): array {
        if (!$this->settingsMapper->getValueAsBool(CompanySetting::KEY_APPROVAL_REQUIRED)
            || $this->monthCloseService->isActive()) {
            return [];
        }
        $submitted = [];
        $cursor = new DateTime($start->format('Y-m-01'));
        $last = new DateTime($end->format('Y-m-01'));
        while ($cursor <= $last) {
            $year = (int)$cursor->format('Y');
            $month = (int)$cursor->format('n');
            $summary = $this->timeEntryMapper->getMonthlyStatusSummary($employeeId, $year, $month);
            if ($summary['submitted'] > 0 && $summary['draft'] === 0 && $summary['rejected'] === 0) {
                $submitted[] = [$year, $month];
            }
            $cursor->modify('+1 month');
        }
        return $submitted;
    }

    /** Closed, approved or awaiting approval. */
    public function isMonthHandedIn(int $employeeId, int $year, int $month): bool {
        $start = new DateTime(sprintf('%04d-%02d-01', $year, $month));
        return $this->reopenableLockedMonthsInRange($employeeId, $start, $start) !== []
            || $this->submittedMonthsInRange($employeeId, $start, $start) !== [];
    }

    /**
     * Corrections in a month awaiting approval go through "reject month" or HR.
     *
     * @throws ValidationException
     */
    public function assertNoSubmittedMonthTouched(int $employeeId, DateTime $start, DateTime $end, bool $allowOverride): void {
        if ($allowOverride || $this->submittedMonthsInRange($employeeId, $start, $end) === []) {
            return;
        }
        throw ValidationException::fromSingleError(
            'period',
            $this->l->t('Dieser Monat ist eingereicht und wartet auf Genehmigung. Für Änderungen muss er zuerst abgelehnt werden.')
        );
    }

    /**
     * Enforce the closed-month rules for a create/update (#148), shared by the
     * time-entry and absence services.
     *
     * - No locked month touched: returns null (normal save).
     * - Locked month touched without override: blocks (employee self-service).
     * - Locked month touched with override (HR/Admin): requires a reason of at
     *   least 10 characters and returns it (the caller records it in the audit
     *   log and reopens the affected months).
     *
     * @param array<array{0: int, 1: int}> $lockedMonths
     * @throws ValidationException
     */
    public function requireReasonForLockedMonths(array $lockedMonths, bool $allowOverride, ?string $reason): ?string {
        if (empty($lockedMonths)) {
            return null;
        }
        if (!$allowOverride) {
            throw ValidationException::fromSingleError(
                'period',
                $this->l->t('Dieser Zeitraum ist abgeschlossen. Bitte wende dich an HR.')
            );
        }
        $reason = trim((string)$reason);
        if (mb_strlen($reason) < 10) {
            throw ValidationException::fromSingleError(
                'reason',
                $this->l->t('Begründung erforderlich (mindestens 10 Zeichen).')
            );
        }
        return $reason;
    }

    /**
     * The reason to record in the audit log for a create/update (#148): the
     * enforced reason for a closed month, otherwise any reason an HR/Admin
     * deliberately supplied (so every HR correction stays documented), else null.
     */
    public function auditReason(?string $effectiveReason, bool $allowOverride, ?string $reason): ?string {
        if ($effectiveReason !== null) {
            return $effectiveReason;
        }
        if ($allowOverride) {
            $trimmed = trim((string)$reason);
            if ($trimmed !== '') {
                return $trimmed;
            }
        }
        return null;
    }

    /**
     * Reopen the given (closed) months after an HR correction: their approved
     * entries go back to draft and the employee is notified.
     *
     * @param array<array{0: int, 1: int}> $lockedMonths
     */
    private function reopenLockedMonths(int $employeeId, array $lockedMonths, string $reason, string $currentUserId): void {
        foreach ($lockedMonths as [$year, $month]) {
            $this->reopenMonth($employeeId, $year, $month, $reason, $currentUserId, true);
        }
    }

    /**
     * Calculate work minutes from start/end time and break
     */
    private function calculateWorkMinutes(DateTime $startTime, DateTime $endTime, int $breakMinutes): int {
        $grossMinutes = ($endTime->getTimestamp() - $startTime->getTimestamp()) / 60;

        // Handle overnight shifts
        if ($grossMinutes < 0) {
            $grossMinutes += 24 * 60;
        }

        return max(0, (int)$grossMinutes - $breakMinutes);
    }

    /**
     * Enforce the company rules "Projekt erforderlich" / "Beschreibung erforderlich"
     * (#329). Returns field errors for any required-but-missing value; empty when
     * the rules are off or satisfied.
     *
     * @return array<string, string[]>
     */
    private function requiredFieldErrors(int $employeeId, ?int $projectId, ?string $description): array {
        $errors = [];
        // No project selected = null or 0 (an empty form value binds to 0); real
        // projects always have a positive id.
        //
        // "Projekt erforderlich" only applies to employees who actually have at
        // least one selectable project (#329 follow-up): otherwise an employee
        // without any assigned/open project could not book time at all.
        if ($this->settingsMapper->getValueAsBool(CompanySetting::KEY_REQUIRE_PROJECT)
            && empty($projectId)
            && $this->projectService->getProjectsForEmployee($employeeId) !== []) {
            $errors['projectId'] = [$this->l->t('Projekt ist erforderlich.')];
        }
        if ($this->settingsMapper->getValueAsBool(CompanySetting::KEY_REQUIRE_DESCRIPTION) && trim((string)$description) === '') {
            $errors['description'] = [$this->l->t('Beschreibung ist erforderlich.')];
        }
        return $errors;
    }

    /**
     * @return array<string, string[]>
     */
    private function validate(DateTime $date, ?DateTime $startTime, ?DateTime $endTime, int $breakMinutes, ?int $employeeId = null, bool $isEmergency = false): array {
        $errors = [];

        // Check future dates
        $allowFuture = $this->settingsMapper->getValueAsBool(CompanySetting::KEY_ALLOW_FUTURE_ENTRIES);
        if (!$allowFuture && $date > $this->today()) {
            $errors['date'] = [$this->l->t('Zukünftige Einträge sind nicht erlaubt')];
        }

        if (!$startTime) {
            $errors['startTime'] = [$this->l->t('Ungültiges Zeitformat')];
        }

        if (!$endTime) {
            $errors['endTime'] = [$this->l->t('Ungültiges Zeitformat')];
        }

        if ($startTime && $endTime) {
            $grossMinutes = ($endTime->getTimestamp() - $startTime->getTimestamp()) / 60;
            if ($endTime->format('H:i') === $startTime->format('H:i')) {
                $errors['endTime'] = [$this->l->t('Beginn und Ende dürfen nicht gleich sein.')];
            } elseif ($grossMinutes < 0) {
                $grossMinutes += 24 * 60;
            }

            // Note (#338): the minimum-break (§4 ArbZG) and max-daily-hours checks
            // are NOT enforced here anymore. A single entry cannot see the rest of
            // the day, so splitting a day into several short entries used to bypass
            // them entirely. Both are now evaluated on DAY level (see dayWarnings())
            // and surfaced as non-blocking warnings, so retroactive corrections are
            // never hard-blocked.

            // Check for absence conflict
            if ($employeeId !== null) {
                $absenceError = $this->checkAbsenceConflict($employeeId, $date, (int)$grossMinutes - $breakMinutes, $isEmergency);
                if ($absenceError !== null) {
                    $errors['date'] = [$absenceError];
                }
            }
        }

        if ($breakMinutes < 0) {
            $errors['breakMinutes'] = [$this->l->t('Pause kann nicht negativ sein')];
        }

        return $errors;
    }

    /**
     * Check if a time entry conflicts with an approved absence
     *
     * @param int $employeeId Employee ID
     * @param DateTime $date Date of the time entry
     * @param int $workMinutes Net work minutes planned
     * @return string|null Error message if conflict, null otherwise
     */
    private function checkAbsenceConflict(int $employeeId, DateTime $date, int $workMinutes, bool $isEmergency = false): ?string {
        // Find absences that cover this date
        $absences = $this->absenceMapper->findByEmployeeAndDate($employeeId, $date);

        foreach ($absences as $absence) {
            // Only check approved absences
            if ($absence->getStatus() !== Absence::STATUS_APPROVED) {
                continue;
            }

            if ($absence->getAbsenceMinutes() !== null) {
                // #625: stundenweise Krank koexistiert mit Zeiteintraegen wie ein
                // Halbtag; die Pro-Tag-Deckelung verhindert kuenstliche Ueberstunden.
                continue;
            }

            if ($isEmergency
                && $absence->getType() === Absence::TYPE_VACATION
                && $absence->getScopeValue() >= 1.0) {
                // #626: Notarbeit an einem genehmigten vollen Urlaubstag darf
                // koexistieren; der Urlaub bleibt, die Arbeit zaehlt als Ueberstunden.
                continue;
            }

            if ($absence->isHalfDay()) {
                // Half-day absence: allow time entry without restriction
                // The overtime calculation handles the reduced target time correctly
                continue;
            } else {
                // Full-day absence: block entry completely
                return $this->l->t('An diesem Tag hast du %s. Bitte storniere zuerst die Abwesenheit.', [Absence::typeLabel($this->l, (string)$absence->getType())]);
            }
        }

        return null;
    }

    /**
     * #626: true, wenn der Tag einen genehmigten VOLLEN Urlaubstag traegt (nicht
     * halb, nicht stundenweise). Nur dann ist Notarbeit erlaubt.
     */
    private function hasFullApprovedVacationOnDate(int $employeeId, DateTime $date): bool {
        foreach ($this->absenceMapper->findByEmployeeAndDate($employeeId, $date) as $absence) {
            if ($absence->getStatus() === Absence::STATUS_APPROVED
                && $absence->getType() === Absence::TYPE_VACATION
                && $absence->getAbsenceMinutes() === null
                && $absence->getScopeValue() >= 1.0) {
                return true;
            }
        }
        return false;
    }

    /**
     * #626: die serverseitig geprueften Notarbeit-Flags fuer einen create/update.
     * Notarbeit gilt nur, wenn das Feature an ist UND der Tag einen genehmigten
     * vollen Urlaubstag traegt. `approved` folgt dem Freigabe-Schalter.
     *
     * @return array{eligible: bool, approved: int}
     */
    private function resolveEmergency(int $employeeId, DateTime $date, bool $isEmergency): array {
        $eligible = $isEmergency
            && $this->settingsMapper->getValueAsBool(CompanySetting::KEY_EMERGENCY_WORK_ENABLED)
            && $this->hasFullApprovedVacationOnDate($employeeId, $date);
        if (!$eligible) {
            return ['eligible' => false, 'approved' => 1];
        }
        $needsApproval = $this->settingsMapper->getValueAsBool(CompanySetting::KEY_EMERGENCY_WORK_REQUIRES_APPROVAL);
        return ['eligible' => true, 'approved' => $needsApproval ? 0 : 1];
    }

    /**
     * Check if new time entry overlaps with existing entries
     *
     * @param int $employeeId
     * @param DateTime $date
     * @param DateTime $startTime
     * @param DateTime $endTime
     * @param int|null $excludeId Entry ID to exclude (for updates)
     * @return string|null Error message if overlap found, null otherwise
     */
    private function checkOverlap(int $employeeId, DateTime $date, DateTime $startTime, DateTime $endTime, ?int $excludeId = null): ?string {
        $existingEntries = $this->timeEntryMapper->findByEmployeeAndDateRange(
            $employeeId,
            (clone $date)->modify('-1 day'),
            (clone $date)->modify('+1 day'),
        );

        [$newStart, $newEnd] = $this->absoluteSpan($date, $date, $startTime, $endTime);

        foreach ($existingEntries as $entry) {
            if ($excludeId !== null && $entry->getId() === $excludeId) {
                continue;
            }

            [$existingStart, $existingEnd] = $this->absoluteSpan(
                $date,
                $entry->getDate(),
                $entry->getStartTime(),
                $entry->getEndTime(),
            );

            if ($newStart < $existingEnd && $newEnd > $existingStart) {
                $existingStartStr = $entry->getStartTime()->format('H:i');
                $existingEndStr = $entry->getEndTime()->format('H:i');
                return $this->l->t('Überlappung mit bestehendem Eintrag (%1$s - %2$s)', [$existingStartStr, $existingEndStr]);
            }
        }

        return null;
    }

    /**
     * Minutes relative to midnight of $reference; an end at or before the start runs past midnight.
     *
     * @return array{0: int, 1: int}
     */
    private function absoluteSpan(DateTime $reference, DateTime $entryDate, DateTime $startTime, DateTime $endTime): array {
        $dayOffset = (int)round(
            (strtotime($entryDate->format('Y-m-d') . ' UTC') - strtotime($reference->format('Y-m-d') . ' UTC')) / 86400
        );
        $start = $dayOffset * 24 * 60 + (int)$startTime->format('H') * 60 + (int)$startTime->format('i');
        $end = $dayOffset * 24 * 60 + (int)$endTime->format('H') * 60 + (int)$endTime->format('i');
        if ($end <= $start) {
            $end += 24 * 60;
        }
        return [$start, $end];
    }
}
