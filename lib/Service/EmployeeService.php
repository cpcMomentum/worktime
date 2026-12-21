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
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\WorkSchedule;
use OCA\WorkTime\Db\WorkScheduleMapper;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\DB\Exception as DbException;
use OCP\IDBConnection;
use OCP\IL10N;
use OCP\IUserManager;
use Psr\Log\LoggerInterface;

class EmployeeService {

    /** Backend name the Guests app reports via IUser::getBackendClassName(). */
    private const GUEST_BACKEND = 'Guests';

    /** Matches the locked_reason column width (Version000022). */
    private const MAX_LOCKED_REASON_LENGTH = 500;

    /**
     * #696: sentinel meaning "defaultBreakMinutes was not sent" (leave untouched),
     * as opposed to an explicit null (clear the personal default). Must match the
     * controller default. Upper cap for a sane personal break value.
     */
    public const UNSET_BREAK = -1;
    private const MAX_BREAK_MINUTES = 480;

    public function __construct(
        private EmployeeMapper $employeeMapper,
        private WorkScheduleMapper $workScheduleMapper,
        private WorkScheduleService $workScheduleService,
        private AuditLogService $auditLogService,
        private EmployeeDeletionService $deletionService,
        private IUserManager $userManager,
        private LoggerInterface $logger,
        private IL10N $l,
        private UserTimeZone $dateTimeZone,
        private IDBConnection $db,
        private AbsenceMapper $absenceMapper,
        private RestingPeriodService $restingPeriodService,
    ) {
    }

    /**
     * Copy the weeklyHours, vacationDays and workingDaysPerWeek from a work
     * schedule onto the employee, so the (denormalised) top fields in the editor
     * mirror the currently valid profile (#571). The work schedule is the single
     * source of truth; the entity is mutated in memory only and never persisted
     * here.
     */
    private function applyScheduleValues(Employee $employee, WorkSchedule $schedule): Employee {
        $employee->setWeeklyHours((string)$schedule->getWeeklyHours());
        $employee->setVacationDays($schedule->getVacationDays());
        $employee->setWorkingDaysPerWeek($schedule->getWorkingDaysPerWeek());
        return $employee;
    }

    /**
     * Surface the weeklyHours and vacationDays from the work schedule that is
     * active today, so the employee overview always matches the currently
     * valid profile.
     */
    private function withActiveSchedule(Employee $employee): Employee {
        return $this->applyScheduleValues(
            $employee,
            // #581: show the earliest profile for a not-yet-started employee
            // instead of the synthetic 40h/30 default.
            $this->workScheduleService->getDisplaySchedule($employee->getId()),
        );
    }

    /**
     * Batch variant of {@see withActiveSchedule}: resolves the active schedule
     * for all employees in a single query instead of one lookup per employee.
     *
     * @param Employee[] $employees
     * @return Employee[]
     */
    private function withActiveScheduleEach(array $employees): array {
        if (empty($employees)) {
            return [];
        }

        $ids = array_map(static fn (Employee $e): int => $e->getId(), $employees);
        // #716: "aktiv heute" in der Nutzer-Zeitzone, nicht am UTC-Tag.
        $active = $this->workScheduleMapper->findActiveForEmployees($ids, LocalDate::today($this->dateTimeZone->getTimeZone()));

        return array_map(
            fn (Employee $e): Employee => isset($active[$e->getId()])
                ? $this->applyScheduleValues($e, $active[$e->getId()])
                : $this->withActiveSchedule($e), // no profile active today: resolve via getDisplaySchedule (#581)
            $employees,
        );
    }

    /**
     * Enrich a list of employees obtained elsewhere (e.g. via PermissionService)
     * with the weeklyHours/vacationDays of their currently-active schedule, so
     * callers that bypass the find* methods still get the live values.
     *
     * @param Employee[] $employees
     * @return Employee[]
     */
    public function applyActiveSchedules(array $employees): array {
        return $this->withActiveScheduleEach($employees);
    }

    /**
     * @return Employee[]
     */
    public function findAll(): array {
        return $this->withActiveScheduleEach($this->employeeMapper->findAll());
    }

    /**
     * @return Employee[]
     */
    /**
     * Minimal id + name list of all active employees, for pickers such as the
     * deputy selection (#343). No schedule enrichment, no sensitive fields —
     * safe to expose to any authenticated employee.
     *
     * @return array<int, array{id: int, fullName: string}>
     */
    public function getSelectableColleagues(): array {
        return array_map(
            static fn (Employee $e): array => ['id' => $e->getId(), 'fullName' => $e->getFullName()],
            $this->employeeMapper->findAllActive()
        );
    }

    public function findAllActive(): array {
        return $this->withActiveScheduleEach($this->employeeMapper->findAllActive());
    }

    /**
     * @throws NotFoundException
     */
    public function find(int $id): Employee {
        try {
            return $this->withActiveSchedule($this->employeeMapper->find($id));
        } catch (DoesNotExistException $e) {
            throw new NotFoundException($this->l->t('Mitarbeitende Person nicht gefunden.'));
        }
    }

    /**
     * @throws NotFoundException
     */
    public function findByUserId(string $userId): Employee {
        try {
            return $this->withActiveSchedule($this->employeeMapper->findByUserId($userId));
        } catch (DoesNotExistException $e) {
            throw new NotFoundException($this->l->t('Für diesen Benutzer existiert kein Mitarbeiterprofil.'));
        }
    }

    /**
     * @return Employee[]
     */
    public function findBySupervisor(int $supervisorId): array {
        return $this->withActiveScheduleEach($this->employeeMapper->findBySupervisor($supervisorId));
    }

    /**
     * Without $dayHours the initial profile is derived from weeklyHours /
     * workingDaysPerWeek (first N weekdays, legacy path). With $dayHours (#579)
     * the profile is taken from the Mon-Sun pattern, weeklyHours and
     * workingDaysPerWeek are derived from it, and employee + profile are created
     * atomically: either both exist afterwards or neither.
     *
     * @param array<mixed>|null $dayHours Mon-Sun hours keyed 'mon'..'sun'
     * @throws ValidationException
     */
    public function create(
        string $userId,
        string $firstName,
        string $lastName,
        ?string $email = null,
        ?string $personnelNumber = null,
        float $weeklyHours = 40.0,
        int $vacationDays = 30,
        ?int $supervisorId = null,
        string $federalState = 'BY',
        ?string $entryDate = null,
        string $currentUserId = '',
        int $workingDaysPerWeek = 5,
        ?float $vacationDaysUsed = null,
        bool $vacationTransferred = false,
        ?int $departmentId = null,
        ?array $dayHours = null
    ): Employee {
        // Validate
        $errors = $this->validate($userId, $firstName, $lastName, $federalState);
        if (!empty($errors)) {
            throw new ValidationException($errors);
        }

        $this->validateVacationDaysUsed($vacationDaysUsed, $entryDate);

        // #579: build (but do not yet persist) the first profile from the day
        // pattern, and take weekly hours / working days from it, so the values
        // the client sent for them are ignored.
        $schedule = null;
        if ($dayHours !== null) {
            $schedule = $this->buildInitialSchedule($dayHours, $vacationDays, $entryDate);
            $weeklyHours = round($schedule->getWeeklyHours(), 2);
            $workingDaysPerWeek = $schedule->getWorkingDaysPerWeek();
        }

        // Weekly hours must be > 0: the initial work schedule is derived from them
        // (weeklyHours / 5). A value of 0 would produce a zero-hour profile, which
        // makes every working-day and absence-day calculation collapse to 0. A
        // genuine "currently not working" situation is modelled as an absence, not
        // as a 0-hour contract.
        if ($weeklyHours <= 0) {
            throw ValidationException::fromSingleError('weeklyHours', 'Weekly hours must be greater than zero');
        }

        // Check if user already exists
        if ($this->employeeMapper->existsByUserId($userId)) {
            throw $this->employeeExistsError();
        }

        $employee = new Employee();
        $employee->setUserId($userId);
        $employee->setFirstName($firstName);
        $employee->setLastName($lastName);
        $employee->setEmail($email);
        $employee->setPersonnelNumber($personnelNumber);
        $employee->setWeeklyHours((string)$weeklyHours);
        $employee->setVacationDays($vacationDays);
        $employee->setSupervisorId($supervisorId);
        $employee->setDepartmentId($departmentId);
        $employee->setWorkingDaysPerWeek(max(1, min(7, $workingDaysPerWeek)));
        $employee->setFederalState($federalState);

        if ($entryDate) {
            $employee->setEntryDate(new DateTime($entryDate));
        }

        $employee->setVacationDaysUsed(self::normalizeVacationDaysUsed($vacationDaysUsed));
        $employee->setVacationTransferred($vacationTransferred);

        $employee->setIsActive(true);
        $employee->setCreatedAt(new DateTime());
        $employee->setUpdatedAt(new DateTime());

        if ($schedule !== null) {
            return $this->insertWithSchedule($employee, $schedule, $currentUserId);
        }

        $employee = $this->employeeMapper->insert($employee);

        // Create initial work schedule profile
        $this->createInitialWorkSchedule($employee);

        // Audit log
        if ($currentUserId) {
            $this->auditLogService->logCreate($currentUserId, 'employee', $employee->getId(), $employee->jsonSerialize());
        }

        return $employee;
    }

    /**
     * @throws NotFoundException
     * @throws ValidationException
     */
    public function update(
        int $id,
        string $firstName,
        string $lastName,
        ?string $email = null,
        ?string $personnelNumber = null,
        ?int $supervisorId = null,
        string $federalState = 'BY',
        ?string $entryDate = null,
        ?string $exitDate = null,
        string $currentUserId = '',
        ?float $vacationDaysUsed = null,
        bool $vacationTransferred = false,
        ?int $departmentId = null
    ): Employee {
        $employee = $this->find($id);
        $oldValues = $employee->jsonSerialize();

        // Validate
        $errors = $this->validate($employee->getUserId(), $firstName, $lastName, $federalState);
        if (!empty($errors)) {
            throw new ValidationException($errors);
        }

        $this->validateVacationDaysUsed($vacationDaysUsed, $entryDate);

        // Prevent circular supervisor reference
        if ($supervisorId === $id) {
            throw ValidationException::fromSingleError('supervisorId', 'Employee cannot be their own supervisor');
        }

        // weeklyHours, vacationDays and workingDaysPerWeek are intentionally not
        // set here: they are owned by the work schedule profile and mirrored onto
        // the employee via applyScheduleValues() on every read (withActiveSchedule).
        // #573: workingDaysPerWeek used to be written from the client payload here,
        // a dead control path - the field is derived from the profile day pattern
        // and the editor shows it read-only since #571, so the persisted value was
        // always shadowed on the next read anyway.
        $employee->setFirstName($firstName);
        $employee->setLastName($lastName);
        $employee->setEmail($email);
        $employee->setPersonnelNumber($personnelNumber);
        $employee->setSupervisorId($supervisorId);
        $employee->setDepartmentId($departmentId);
        $employee->setFederalState($federalState);

        $employee->setEntryDate($entryDate ? new DateTime($entryDate) : null);
        $newExit = $exitDate ? new DateTime($exitDate) : null;
        // A changed exit date ends the protection of the pre-migration exit-year value.
        if ($employee->getExitDate()?->format('Y-m-d') !== $newExit?->format('Y-m-d')) {
            $employee->setVacationExitLegacy(false);
        }
        $employee->setExitDate($newExit);
        $employee->setVacationDaysUsed(self::normalizeVacationDaysUsed($vacationDaysUsed));
        $employee->setVacationTransferred($vacationTransferred);

        // isActive is intentionally not set here: the resting state is owned by
        // setResting()/reactivate(), which also clear deputy references (#486).
        $employee->setUpdatedAt(new DateTime());

        $employee = $this->withActiveSchedule($this->employeeMapper->update($employee));

        // Audit log
        if ($currentUserId) {
            $this->auditLogService->logUpdate($currentUserId, 'employee', $employee->getId(), $oldValues, $employee->jsonSerialize());
        }

        return $employee;
    }

    /**
     * Who is affected when this employee is put into the resting state (#486).
     *
     * Deputy references are cleared automatically, team members are not: their
     * supervisor link is left alone so the admin can decide, but they are
     * reported here so the confirmation dialog can name them.
     *
     * @throws NotFoundException
     * @return array{deputyFor: array<int, array{id: int, fullName: string}>, supervisorOf: array<int, array{id: int, fullName: string}>}
     */
    public function getRestingImpact(int $id): array {
        $this->find($id); // ensure the employee exists

        $toName = static fn (Employee $e): array => ['id' => $e->getId(), 'fullName' => $e->getFullName()];

        return [
            'deputyFor' => array_values(array_map($toName, $this->employeeMapper->findAllByDeputy($id))),
            'supervisorOf' => array_values(array_map($toName, $this->employeeMapper->findBySupervisor($id))),
        ];
    }

    /**
     * Put an employee into the resting state: no new time entries or absences,
     * gone from pickers and operational lists, but still visible and
     * exportable (#486, decision in #424).
     *
     * Any deputy references to this employee are cleared, because a resting
     * deputy cannot approve anything and would leave the colleague believing
     * they still have a stand-in.
     *
     * @throws NotFoundException
     * @throws ValidationException
     */
    public function setResting(int $id, ?string $reason, string $currentUserId = '', ?string $restingFrom = null): Employee {
        $employee = $this->find($id);
        $oldValues = $employee->jsonSerialize();

        // #497: the resting state carries a start date so no target (Soll) accrues
        // from that day on. Default to today when the caller does not specify one.
        $restingFromDate = $this->parseRestingDate($restingFrom, 'restingFrom');

        $reason = $reason !== null ? trim($reason) : null;
        if ($reason !== null && mb_strlen($reason) > self::MAX_LOCKED_REASON_LENGTH) {
            throw ValidationException::fromSingleError(
                'reason',
                'Reason must not exceed ' . self::MAX_LOCKED_REASON_LENGTH . ' characters'
            );
        }

        $this->restingPeriodService->assertChangedDaysUnlocked($id, $employee->getRestingFrom(), $employee->getRestingUntil(), $restingFromDate, null);

        foreach ($this->employeeMapper->findAllByDeputy($id) as $dependent) {
            $dependentOld = $dependent->jsonSerialize();
            $dependent->setDeputyId(null);
            $dependent->setUpdatedAt(new DateTime());
            $this->employeeMapper->update($dependent);

            if ($currentUserId) {
                $this->auditLogService->logUpdate(
                    $currentUserId,
                    'employee',
                    $dependent->getId(),
                    $dependentOld,
                    $dependent->jsonSerialize(),
                );
            }
        }

        $employee->setIsActive(false);
        $employee->setLockedReason($reason === '' ? null : $reason);
        // #497: a fresh resting spell — start set, open end.
        $employee->setRestingFrom($restingFromDate);
        $employee->setRestingUntil(null);
        $employee->setUpdatedAt(new DateTime());

        $employee = $this->withActiveSchedule($this->employeeMapper->update($employee));

        if ($currentUserId) {
            $this->auditLogService->logUpdate($currentUserId, 'employee', $employee->getId(), $oldValues, $employee->jsonSerialize());
        }

        return $employee;
    }

    /**
     * Return a resting employee to normal operation (#486). Deputy references
     * cleared on resting are not restored: the colleagues chose a new stand-in
     * or none, and silently reinstating an old one would be surprising.
     *
     * @throws NotFoundException
     * @throws ValidationException
     */
    public function reactivate(int $id, string $currentUserId = '', ?string $restingUntil = null): Employee {
        $employee = $this->find($id);
        $oldValues = $employee->jsonSerialize();

        // #497: close the resting spell so Soll resumes after this date. Only set
        // when the employee actually had an open resting_from (guards odd states).
        if ($employee->getRestingFrom() !== null && $employee->getRestingUntil() === null) {
            $until = $this->parseRestingDate($restingUntil, 'restingUntil');
            if ($until < $employee->getRestingFrom()) {
                throw ValidationException::fromSingleError('restingUntil', $this->l->t('Das Reaktivierungsdatum darf nicht vor dem Ruhend-ab-Datum liegen.'));
            }
            $this->restingPeriodService->assertChangedDaysUnlocked($id, $employee->getRestingFrom(), null, $employee->getRestingFrom(), $until);
            $employee->setRestingUntil($until);
        }

        $employee->setIsActive(true);
        $employee->setLockedReason(null);
        $employee->setUpdatedAt(new DateTime());

        $employee = $this->withActiveSchedule($this->employeeMapper->update($employee));

        if ($currentUserId) {
            $this->auditLogService->logUpdate($currentUserId, 'employee', $employee->getId(), $oldValues, $employee->jsonSerialize());
        }

        return $employee;
    }

    /**
     * Pending and approved absences inside the resting spell, for the HR hint.
     *
     * @return list<array{id: int, type: string, typeLabel: string, status: string, startDate: string, endDate: string}>
     */
    public function getAbsencesInResting(Employee $employee): array {
        $from = $employee->getRestingFrom();
        if ($from === null) {
            return [];
        }

        try {
            $until = $employee->getRestingUntil() ?? LocalDate::today($this->dateTimeZone->getTimeZone())->modify('+50 years');
            $result = [];
            foreach ($this->absenceMapper->findByEmployeeAndDateRange($employee->getId(), $from, $until) as $absence) {
                if (!in_array($absence->getStatus(), [Absence::STATUS_PENDING, Absence::STATUS_APPROVED], true)) {
                    continue;
                }
                $result[] = [
                    'id' => $absence->getId(),
                    'type' => $absence->getType(),
                    'typeLabel' => Absence::typeLabel($this->l, $absence->getType()),
                    'status' => $absence->getStatus(),
                    'startDate' => $absence->getStartDate()->format('Y-m-d'),
                    'endDate' => $absence->getEndDate()->format('Y-m-d'),
                ];
            }
            return $result;
        } catch (\Throwable $e) {
            $this->logger->warning('Could not list absences inside the resting spell', ['exception' => $e, 'employeeId' => $employee->getId()]);
            return [];
        }
    }

    /**
     * #497: parse a resting date (JJJJ-MM-TT), defaulting to today. Strict, so
     * relative expressions like "+1 week" (which new DateTime() would accept, #537)
     * are rejected.
     *
     * @throws ValidationException
     */
    private function parseRestingDate(?string $date, string $field): DateTime {
        if ($date === null || $date === '') {
            return LocalDate::today($this->dateTimeZone->getTimeZone());
        }
        $parsed = DateTime::createFromFormat('!Y-m-d', $date);
        $errors = DateTime::getLastErrors();
        if ($parsed === false || ($errors !== false && ($errors['warning_count'] > 0 || $errors['error_count'] > 0))) {
            throw ValidationException::fromSingleError($field, $this->l->t('Ungültiges Datum. Erwartet wird JJJJ-MM-TT.'));
        }
        return $parsed;
    }

    /**
     * What a deletion would remove, for the confirmation dialog (#424).
     *
     * @throws NotFoundException
     * @return array{
     *     counts: array<string, int>,
     *     deputyFor: list<array{id: int, fullName: string}>,
     *     supervisorOf: list<array{id: int, fullName: string}>
     * }
     */
    public function getDeletionImpact(int $id): array {
        return $this->deletionService->getImpact($this->find($id));
    }

    /**
     * Delete an employee and every record attached to them (#424).
     *
     * The cleanup itself lives in {@see EmployeeDeletionService}: it is the one
     * place that has to know all employee-scoped tables, and keeping it there
     * means a new table gets one obvious home instead of being forgotten.
     *
     * @throws NotFoundException
     * @return array<string, int> Rows actually removed, per table.
     */
    public function delete(int $id, string $currentUserId = ''): array {
        return $this->deletionService->delete($this->find($id), $currentUserId);
    }

    /**
     * @return array<string, string[]>
     */
    private function validate(string $userId, string $firstName, string $lastName, string $federalState): array {
        $errors = [];

        if (empty($userId)) {
            $errors['userId'] = ['User ID is required'];
        }

        if (empty(trim($firstName))) {
            $errors['firstName'] = ['First name is required'];
        }

        if (empty(trim($lastName))) {
            $errors['lastName'] = ['Last name is required'];
        }

        if (!array_key_exists($federalState, Employee::FEDERAL_STATES)) {
            $errors['federalState'] = ['Invalid federal state'];
        }

        return $errors;
    }

    /**
     * Update the current user's default working times.
     *
     * @throws NotFoundException
     */
    public function updateMyDefaults(
        string $userId,
        ?string $defaultStartTime = null,
        ?string $defaultEndTime = null,
        ?string $absenceVisibility = null,
        ?string $absenceDetail = null,
        ?int $defaultBreakMinutes = self::UNSET_BREAK
    ): Employee {
        $employee = $this->findByUserId($userId);
        $oldValues = $employee->jsonSerialize();

        // null = not sent (keep), '' = clear; the AppFramework turns a JSON null into the default.
        foreach (['defaultStartTime' => $defaultStartTime, 'defaultEndTime' => $defaultEndTime] as $field => $value) {
            if ($value !== null && $value !== '' && !preg_match('/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/', $value)) {
                throw ValidationException::fromSingleError($field, $this->l->t('Ungültiges Zeitformat. Erwartet wird HH:MM.'));
            }
        }

        if ($defaultStartTime !== null) {
            $employee->setDefaultStartTime($defaultStartTime !== '' ? new DateTime($defaultStartTime) : null);
        }
        if ($defaultEndTime !== null) {
            $employee->setDefaultEndTime($defaultEndTime !== '' ? new DateTime($defaultEndTime) : null);
        }

        // #696: personal default break. UNSET_BREAK = field not sent → leave it
        // untouched (a partial save, e.g. visibility only, must not wipe it).
        // A value of 0 means "no personal default" (max(legal, 0) = legal), which
        // is how clients clear the field: the NC AppFramework substitutes the
        // parameter default for a null request body, so a literal null never
        // reaches here — clients send 0 to clear. null is still handled here
        // defensively (equivalent to clearing). This is only a prefill; the day
        // check of TimeEntryService (level warning or block) judges the break.
        if ($defaultBreakMinutes !== self::UNSET_BREAK) {
            if ($defaultBreakMinutes !== null && ($defaultBreakMinutes < 0 || $defaultBreakMinutes > self::MAX_BREAK_MINUTES)) {
                throw ValidationException::fromSingleError('defaultBreakMinutes', $this->l->t('Die Pause muss zwischen 0 und %d Minuten liegen.', [self::MAX_BREAK_MINUTES]));
            }
            $employee->setDefaultBreakMinutes($defaultBreakMinutes);
        }

        if ($absenceVisibility !== null && in_array($absenceVisibility, ['all', 'team', 'none'], true)) {
            $employee->setAbsenceVisibility($absenceVisibility);
        }

        if ($absenceDetail !== null && in_array($absenceDetail, ['detailed', 'hidden'], true)) {
            $employee->setAbsenceDetail($absenceDetail);
        }

        $employee->setUpdatedAt(new DateTime());

        $employee = $this->employeeMapper->update($employee);

        // Audit log
        $this->auditLogService->logUpdate($userId, 'employee', $employee->getId(), $oldValues, $employee->jsonSerialize());

        return $employee;
    }

    /**
     * Self-service: the current user sets (or clears) their own deputy who
     * stands in for their approvals while they are absent (#343). A null value
     * removes the deputy.
     *
     * @throws NotFoundException
     * @throws ValidationException
     */
    public function updateMyDeputy(string $userId, ?int $deputyId): Employee {
        $employee = $this->findByUserId($userId);
        $oldValues = $employee->jsonSerialize();

        // A user cannot be their own deputy.
        if ($deputyId === $employee->getId()) {
            throw ValidationException::fromSingleError('deputyId', $this->l->t('Die Vertretung muss eine andere Person sein.'));
        }

        $employee->setDeputyId($deputyId);
        $employee->setUpdatedAt(new DateTime());

        $employee = $this->employeeMapper->update($employee);

        $this->auditLogService->logUpdate($userId, 'employee', $employee->getId(), $oldValues, $employee->jsonSerialize());

        return $employee;
    }

    /**
     * #522: Im Eintrittsjahr bereits verbrauchte Urlaubstage.
     *
     * Der Wert wirkt ausschliesslich im Eintrittsjahr, deshalb ist er ohne
     * Eintrittsdatum wirkungslos — das wird abgewiesen statt still geschluckt,
     * sonst traegt ein Admin eine Zahl ein, die nirgends ankommt.
     *
     * @throws ValidationException
     */
    private function validateVacationDaysUsed(?float $vacationDaysUsed, ?string $entryDate): void {
        if ($vacationDaysUsed === null) {
            return;
        }

        if ($vacationDaysUsed < 0 || $vacationDaysUsed > 366) {
            throw ValidationException::fromSingleError(
                'vacationDaysUsed',
                'Vacation days already used must be between 0 and 366'
            );
        }

        if ($vacationDaysUsed > 0 && !$entryDate) {
            throw ValidationException::fromSingleError(
                'vacationDaysUsed',
                'Vacation days already used require an entry date'
            );
        }
    }

    /**
     * Null und 0 sind rechnerisch gleichbedeutend — beides wird als "kein Wert
     * hinterlegt" (NULL) abgelegt, damit Bestandsdatensaetze und bewusst
     * geleerte Felder identisch aussehen.
     */
    private static function normalizeVacationDaysUsed(?float $vacationDaysUsed): ?string {
        if ($vacationDaysUsed === null || $vacationDaysUsed <= 0) {
            return null;
        }

        return number_format($vacationDaysUsed, 1, '.', '');
    }

    private function employeeExistsError(): ValidationException {
        return ValidationException::fromSingleError('userId', $this->l->t('Für dieses Konto gibt es bereits einen Mitarbeiter'));
    }

    /**
     * #579: first profile from a strictly validated Mon-Sun pattern, valid from
     * the entry date (same fallback as the legacy path). Not persisted here.
     *
     * @param array<mixed> $dayHours
     * @throws ValidationException
     */
    private function buildInitialSchedule(array $dayHours, int $vacationDays, ?string $entryDate): WorkSchedule {
        $hours = WorkScheduleService::normalizeDayHours(
            $dayHours,
            $this->workScheduleService->getEffectiveMaxDailyHours(),
            $this->l,
        );

        if ($vacationDays < 0 || $vacationDays > 365) {
            throw ValidationException::fromSingleError('vacationDays', $this->l->t('Urlaubstage müssen zwischen 0 und 365 liegen'));
        }

        $schedule = new WorkSchedule();
        $schedule->setValidFrom($entryDate ? new DateTime($entryDate) : new DateTime('2020-01-01'));
        $schedule->setMonHours($hours['mon']);
        $schedule->setTueHours($hours['tue']);
        $schedule->setWedHours($hours['wed']);
        $schedule->setThuHours($hours['thu']);
        $schedule->setFriHours($hours['fri']);
        $schedule->setSatHours($hours['sat']);
        $schedule->setSunHours($hours['sun']);
        $schedule->setVacationDays($vacationDays);
        $schedule->setCreatedAt(new DateTime());
        $schedule->setUpdatedAt(new DateTime());
        return $schedule;
    }

    /**
     * #579: insert employee and first profile in one transaction, including
     * both audit entries. Any failure rolls everything back and reaches the
     * caller, instead of leaving an employee on the synthetic 40h/30 default.
     *
     * @throws ValidationException when a parallel request created the same user
     */
    private function insertWithSchedule(Employee $employee, WorkSchedule $schedule, string $currentUserId): Employee {
        $this->db->beginTransaction();
        try {
            $employee = $this->employeeMapper->insert($employee);
            $schedule->setEmployeeId($employee->getId());
            $schedule = $this->workScheduleMapper->insert($schedule);

            if ($currentUserId) {
                $this->auditLogService->logCreate($currentUserId, 'employee', $employee->getId(), $employee->jsonSerialize());
                $this->auditLogService->logCreate($currentUserId, 'work_schedule', $schedule->getId(), $schedule->jsonSerialize());
            }

            $this->db->commit();
        } catch (\Throwable $e) {
            $this->db->rollBack();
            // Unique index on user_id: a parallel create won the race.
            if ($e instanceof DbException && $e->getReason() === DbException::REASON_UNIQUE_CONSTRAINT_VIOLATION) {
                throw $this->employeeExistsError();
            }
            throw $e;
        }

        return $employee;
    }

    /**
     * Create the initial work schedule profile for a new employee.
     */
    private function createInitialWorkSchedule(Employee $employee): void {
        try {
            // Respect the requested number of working days per week instead of
            // always assuming Mon-Fri (#573): the first N weekdays are worked at
            // weeklyHours / N, the remaining days are off. N=5 reproduces the
            // previous Mon-Fri behaviour unchanged.
            $workingDays = max(1, min(7, $employee->getWorkingDaysPerWeek()));
            $dailyHours = round((float)$employee->getWeeklyHours() / $workingDays, 2);
            $formatted = number_format($dailyHours, 2, '.', '');
            $validFrom = $employee->getEntryDate() ?? new DateTime('2020-01-01');

            $hours = array_fill(0, 7, '0.00');
            for ($i = 0; $i < $workingDays; $i++) {
                $hours[$i] = $formatted;
            }

            $schedule = new \OCA\WorkTime\Db\WorkSchedule();
            $schedule->setEmployeeId($employee->getId());
            $schedule->setValidFrom($validFrom);
            $schedule->setMonHours($hours[0]);
            $schedule->setTueHours($hours[1]);
            $schedule->setWedHours($hours[2]);
            $schedule->setThuHours($hours[3]);
            $schedule->setFriHours($hours[4]);
            $schedule->setSatHours($hours[5]);
            $schedule->setSunHours($hours[6]);
            $schedule->setVacationDays($employee->getVacationDays());
            $schedule->setCreatedAt(new DateTime());
            $schedule->setUpdatedAt(new DateTime());

            $this->workScheduleMapper->insert($schedule);
        } catch (\Exception $e) {
            $this->logger->error('Failed to create initial work schedule: ' . $e->getMessage());
        }
    }

    /**
     * Get all Nextcloud users that don't have an employee profile yet.
     * Guest accounts (Guests app) and disabled accounts are not offered.
     *
     * @return array<array{user: string, displayName: string, subname: string}>
     */
    public function getAvailableUsers(): array {
        $existingUserIds = $this->employeeMapper->getAllUserIds();
        $users = [];

        $this->userManager->callForAllUsers(function ($user) use (&$users, $existingUserIds) {
            if (!$user->isEnabled() || $user->getBackendClassName() === self::GUEST_BACKEND) {
                return;
            }
            $uid = $user->getUID();
            if (!in_array($uid, $existingUserIds, true)) {
                $users[] = [
                    'user' => $uid,
                    'displayName' => $user->getDisplayName(),
                    'subname' => $user->getEMailAddress() ?? '',
                ];
            }
        });

        // Sort by display name
        usort($users, fn($a, $b) => strcasecmp($a['displayName'], $b['displayName']));

        return $users;
    }
}
