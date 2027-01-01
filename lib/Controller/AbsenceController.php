<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Controller;

use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\LocalDate;
use OCA\WorkTime\Service\NotFoundException;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\WorkScheduleService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCA\WorkTime\Service\UserTimeZone;
use OCP\IL10N;
use OCP\IRequest;

class AbsenceController extends BaseController {

    public function __construct(
        IRequest $request,
        ?string $userId,
        private AbsenceService $absenceService,
        private EmployeeService $employeeService,
        private PermissionService $permissionService,
        private WorkScheduleService $workScheduleService,
        private YearlyCarryoverService $carryoverService,
        private UserTimeZone $dateTimeZone,
        private IL10N $l10n,
    ) {
        parent::__construct($request, $userId);
    }

    #[NoAdminRequired]
    public function index(?int $employeeId = null, ?int $year = null, ?int $month = null): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if ($error = $this->requireEmployeeId($employeeId)) {
            return $error;
        }

        if (!$this->permissionService->canViewEmployee($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        if ($year && $month) {
            $absences = $this->absenceService->findByEmployeeAndMonth($employeeId, $year, $month);
        } elseif ($year) {
            $absences = $this->absenceService->findByEmployeeAndYear($employeeId, $year);
        } else {
            $absences = $this->absenceService->findByEmployee($employeeId);
        }

        return $this->successResponse($absences);
    }

    #[NoAdminRequired]
    public function show(int $id): JSONResponse {
        // The `\d+` requirement on absence#show already keeps non-numeric ids
        // from reaching this method, so no manual guard is needed here (#537).
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        try {
            $absence = $this->absenceService->find($id);

            if (!$this->permissionService->canViewEmployee($this->userId, $absence->getEmployeeId())) {
                return $this->forbiddenResponse();
            }

            return $this->successResponse($absence);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function create(
        ?int $employeeId = null,
        string $type = '',
        string $startDate = '',
        string $endDate = '',
        ?string $note = null,
        float $scope = 1.0,
        ?string $reason = null,
        ?int $absenceMinutes = null
    ): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if ($error = $this->requireEmployeeId($employeeId)) {
            return $error;
        }

        if (!$this->permissionService->canEditTimeEntry($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        if ($type === Absence::TYPE_PAID_RELEASE && !$this->permissionService->canManageEmployees($this->userId)) {
            return $this->paidReleaseForbidden();
        }

        // Validate scope
        if ($scope < 0 || $scope > 1) {
            return $this->successResponse(['error' => 'Scope must be between 0 and 1'], 400);
        }

        // Only HR/Admin may correct closed months (with a mandatory reason).
        $allowLockedOverride = $this->permissionService->canManageEmployees($this->userId);

        try {
            // Get employee's federal state
            $employee = $this->employeeService->find($employeeId);
            $federalState = $employee->getFederalState();

            $absence = $this->absenceService->create(
                $employeeId,
                $type,
                $startDate,
                $endDate,
                $note,
                $federalState,
                $this->userId,
                $scope,
                $reason,
                $allowLockedOverride,
                $absenceMinutes
            );

            return $this->createdResponse($absence);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function update(
        int $id,
        string $type,
        string $startDate,
        string $endDate,
        ?string $note = null,
        float $scope = 1.0,
        ?string $reason = null,
        ?int $absenceMinutes = null
    ): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        // Validate scope
        if ($scope < 0 || $scope > 1) {
            return $this->successResponse(['error' => 'Scope must be between 0 and 1'], 400);
        }

        // Only HR/Admin may correct closed months (with a mandatory reason).
        $allowLockedOverride = $this->permissionService->canManageEmployees($this->userId);

        try {
            $absence = $this->absenceService->find($id);

            if (!$this->permissionService->canEditTimeEntry($this->userId, $absence->getEmployeeId())) {
                return $this->forbiddenResponse();
            }

            // #15: centrally set Betriebsferien may only be changed by HR/Admin.
            if ($guard = $this->centralGuard($absence)) {
                return $guard;
            }

            if ($type === Absence::TYPE_PAID_RELEASE && !$this->permissionService->canManageEmployees($this->userId)) {
                return $this->paidReleaseForbidden();
            }

            // Get employee's federal state
            $employee = $this->employeeService->find($absence->getEmployeeId());
            $federalState = $employee->getFederalState();

            $absence = $this->absenceService->update(
                $id,
                $type,
                $startDate,
                $endDate,
                $note,
                $federalState,
                $this->userId,
                $scope,
                $reason,
                $allowLockedOverride,
                $absenceMinutes
            );

            return $this->successResponse($absence);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function destroy(int $id, ?string $reason = null): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        // Only HR/Admin may delete in closed months (with a mandatory reason).
        $allowLockedOverride = $this->permissionService->canManageEmployees($this->userId);

        try {
            $absence = $this->absenceService->find($id);

            if (!$this->permissionService->canEditTimeEntry($this->userId, $absence->getEmployeeId())) {
                return $this->forbiddenResponse();
            }

            // #15: centrally set Betriebsferien may only be removed by HR/Admin.
            if ($guard = $this->centralGuard($absence)) {
                return $guard;
            }

            $this->absenceService->delete($id, $this->userId, $reason, $allowLockedOverride);

            return $this->deletedResponse();
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function approve(int $id): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        try {
            $absence = $this->absenceService->find($id);

            if (!$this->permissionService->canApprove($this->userId, $absence->getEmployeeId())) {
                return $this->forbiddenResponse();
            }

            // The approver does not need an own employee profile: HR/Admins may
            // manage staff without being tracked as employees themselves. If no
            // profile exists, approvedBy stays null (same as reject()).
            $approverEmployee = $this->permissionService->getEmployeeForUser($this->userId);
            $approverEmployeeId = $approverEmployee?->getId();

            $absence = $this->absenceService->approve(
                $id, $approverEmployeeId, $this->userId, $this->permissionService->canManageEmployees($this->userId)
            );

            return $this->successResponse($absence);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function reject(int $id): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        try {
            $absence = $this->absenceService->find($id);

            if (!$this->permissionService->canApprove($this->userId, $absence->getEmployeeId())) {
                return $this->forbiddenResponse();
            }

            $absence = $this->absenceService->reject($id, $this->userId);

            return $this->successResponse($absence);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function cancel(int $id): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        $isHr = $this->permissionService->canManageEmployees($this->userId);

        try {
            $absence = $this->absenceService->find($id);

            // User can cancel their own absences, or admins/HR can cancel any
            if (!$this->permissionService->canEditTimeEntry($this->userId, $absence->getEmployeeId()) && !$isHr) {
                return $this->forbiddenResponse();
            }

            // #15: centrally set Betriebsferien may only be cancelled by HR/Admin,
            // never by the affected employee.
            if ($guard = $this->centralGuard($absence)) {
                return $guard;
            }

            $absence = $this->absenceService->cancel($id, $this->userId, $isHr);

            return $this->successResponse($absence);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /**
     * #15 Betriebsferien: book a closure as vacation for all/selected employees.
     */
    #[NoAdminRequired]
    public function companyVacation(
        string $startDate = '',
        string $endDate = '',
        ?array $employeeIds = null,
        ?string $note = null,
        string $overageHandling = AbsenceService::OVERAGE_SKIP
    ): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        try {
            $result = $this->absenceService->createCompanyVacation($startDate, $endDate, $employeeIds, $note, $this->userId, $overageHandling);
            return $this->createdResponse($result);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function paidRelease(
        string $startDate = '',
        string $endDate = '',
        ?int $absenceMinutes = null,
        ?array $employeeIds = null,
        ?string $note = null
    ): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        try {
            $result = $this->absenceService->createPaidRelease($startDate, $endDate, $absenceMinutes, $employeeIds, $note, $this->userId);
            return $this->createdResponse($result);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function paidReleases(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        return $this->successResponse($this->absenceService->findPaidReleases());
    }

    #[NoAdminRequired]
    public function deletePaidRelease(string $group = ''): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        try {
            return $this->successResponse($this->absenceService->deletePaidReleaseGroup($group, $this->userId));
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /**
     * Book further employees into an existing Betriebsferien block.
     *
     * @param int[] $employeeIds
     */
    #[NoAdminRequired]
    public function addCompanyVacationEmployees(
        string $group = '',
        array $employeeIds = [],
        string $startDate = '',
        string $endDate = '',
        string $overageHandling = AbsenceService::OVERAGE_SKIP
    ): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        $ids = array_map('intval', array_values(array_filter($employeeIds, 'is_numeric')));
        if ($ids === []) {
            return new JSONResponse(
                ['error' => $this->l10n->t('Bitte mindestens einen Mitarbeiter auswählen.')],
                Http::STATUS_BAD_REQUEST
            );
        }

        try {
            $result = $this->absenceService->addEmployeesToCompanyVacation($group, $ids, $startDate, $endDate, $this->userId, $overageHandling);
            return $this->createdResponse($result);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /**
     * Take one employee out of an existing Betriebsferien block.
     */
    #[NoAdminRequired]
    public function removeCompanyVacationEmployee(string $group = '', int $employeeId = 0): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        try {
            $count = $this->absenceService->removeEmployeeFromCompanyVacation($group, $employeeId, $this->userId);
            return $this->successResponse(['removed' => $count]);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /**
     * #15: list all active Betriebsferien entries for the settings overview.
     */
    #[NoAdminRequired]
    public function centralAbsences(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        return $this->successResponse($this->absenceService->findCentralAbsences());
    }

    /**
     * #15: remove a whole Betriebsferien operation. Preferred: by group id
     * (Stufe 2, covers split entries); fallback: by exact range (legacy
     * entries created before the group id existed).
     */
    #[NoAdminRequired]
    public function deleteCompanyVacation(string $group = '', string $startDate = '', string $endDate = ''): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        try {
            if ($group !== '') {
                $count = $this->absenceService->deleteCompanyVacationByGroup($group, $this->userId);
            } else {
                $count = $this->absenceService->deleteCompanyVacation($startDate, $endDate, $this->userId);
            }
            return $this->successResponse(['removed' => $count]);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function previewDays(?int $employeeId = null, string $startDate = '', string $endDate = '', float $scope = 1.0): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if ($error = $this->requireEmployeeId($employeeId)) {
            return $error;
        }

        if (!$this->permissionService->canViewEmployee($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        try {
            $federalState = $this->employeeService->find($employeeId)->getFederalState();
            $days = $this->absenceService->previewDays($employeeId, $startDate, $endDate, $scope, $federalState);

            return $this->successResponse(['days' => $days]);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function vacationStats(?int $employeeId = null, int $year = 0): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if ($error = $this->requireEmployeeId($employeeId)) {
            return $error;
        }

        if (!$this->permissionService->canViewEmployee($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        try {
            if ($year === 0) {
                // #716: aktuelles Jahr in der Nutzer-Zeitzone, nicht am UTC-Tag.
                $year = (int)LocalDate::today($this->dateTimeZone->getTimeZone())->format('Y');
            }

            // Base entitlement, carryover and the entry-year deduction are
            // combined in AbsenceService::effectiveVacationDays() so overview,
            // quota check and yearly report cannot drift apart (#500, #501, #522).
            $baseEntitlement = $this->absenceService->baseVacationEntitlement($employeeId, $year);
            $carryover = $this->carryoverService->getVacationCarryoverDays($employeeId, $year);
            $used = $this->absenceService->vacationDaysUsedInYear($employeeId, $year);

            $stats = $this->absenceService->getVacationStats(
                $employeeId,
                $year,
                $this->absenceService->effectiveVacationDays($employeeId, $year)
            );
            $stats['entitlement'] = $baseEntitlement;
            $stats['carryover'] = $carryover;
            $stats['usedBeforeEntry'] = $used;

            return $this->successResponse($stats);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function overview(int $year = 0, int $month = 0): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        $today = LocalDate::today($this->dateTimeZone->getTimeZone());
        if ($year === 0) {
            $year = (int)$today->format('Y');
        }
        if ($month === 0) {
            $month = (int)$today->format('n');
        }

        // Admin/HR see everything unmasked across all employees.
        // Supervisors see their whole subtree (recursive) unmasked incl. pending (#347).
        // Everyone else falls back to per-employee visibility rules.
        $isPrivileged = $this->permissionService->canManageEmployees($this->userId);
        $isSupervisor = $this->permissionService->isSupervisor($this->userId);

        $currentEmployee = $this->permissionService->getEmployeeForUser($this->userId);
        $currentEmployeeId = $currentEmployee?->getId();

        // Sicht (#347): ein Vorgesetzter sieht seinen ganzen Unterbaum rekursiv,
        // nicht nur direkte Unterstellte. Genehmigen bleibt davon unberuehrt.
        $subtreeEmployeeIds = ($isSupervisor && $currentEmployeeId !== null)
            ? array_map(
                static fn($e) => $e->getId(),
                $this->permissionService->getSubordinateEmployees($currentEmployeeId)
            )
            : [];

        $overview = $this->absenceService->getAbsenceOverview(
            $year,
            $month,
            $this->userId,
            $isPrivileged,
            $currentEmployeeId,
            $subtreeEmployeeIds
        );

        return $this->successResponse($overview);
    }

    #[NoAdminRequired]
    public function types(): JSONResponse {
        return $this->successResponse($this->absenceService->getTypeLabels());
    }

    #[NoAdminRequired]
    public function pending(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        $employee = $this->permissionService->getEmployeeForUser($this->userId);

        if (!$employee && !$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        if ($this->permissionService->canManageEmployees($this->userId)) {
            // Admin/HR sees all pending
            $absences = $this->absenceService->findPendingForApproval(0);
        } elseif ($employee) {
            // Supervisor sees their team's pending, plus deputized employees
            // whose supervisor is currently absent (#343).
            $absences = $this->absenceService->findPendingByEmployeeIds(
                $this->permissionService->getApprovableEmployeeIds($this->userId)
            );
        } else {
            $absences = [];
        }

        $result = $this->enrichWithEmployeeData($absences);
        foreach ($absences as $i => $absence) {
            $result[$i]['bookedCarryoverYear'] = $this->carryoverService->bookedCarryoverYear(
                $absence->getEmployeeId(), $absence->getStartDate(), $absence->getEndDate()
            );
        }
        return $this->successResponse($result);
    }

    #[NoAdminRequired]
    public function approved(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        $team = [];
        foreach ($this->permissionService->getTeamMembers($this->userId) as $member) {
            $team[$member->getId()] = $member;
        }
        if ($team === []) {
            return $this->successResponse([]);
        }

        $sinceYear = (int)LocalDate::today($this->dateTimeZone->getTimeZone())->format('Y') - 1;
        $absences = $this->absenceService->findApprovedForOverview(array_keys($team), $sinceYear);

        // Names come from the team already loaded; only the few approvers are looked up.
        $approverNames = [];
        $result = [];
        foreach ($absences as $absence) {
            $data = $absence->jsonSerialize();
            $employee = $team[$absence->getEmployeeId()] ?? null;
            $data['employeeName'] = $employee?->getFullName() ?? '';
            $data['employeeUserId'] = $employee?->getUserId() ?? '';

            $approverId = $absence->getApprovedBy();
            if ($approverId !== null && !array_key_exists($approverId, $approverNames)) {
                try {
                    $approverNames[$approverId] = ($team[$approverId] ?? $this->employeeService->find($approverId))->getFullName();
                } catch (NotFoundException) {
                    $approverNames[$approverId] = '';
                }
            }
            $data['approvedByName'] = $approverId === null ? '' : $approverNames[$approverId];
            $result[] = $data;
        }

        return $this->successResponse($result);
    }

    #[NoAdminRequired]
    public function informational(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        $employee = $this->permissionService->getEmployeeForUser($this->userId);

        if (!$employee && !$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        if ($this->permissionService->canManageEmployees($this->userId)) {
            // Admin/HR sees all active sick leaves
            $absences = $this->absenceService->findActiveInformationalForSupervisor(0);
        } elseif ($employee) {
            // Supervisor sees their team's active sick leaves
            $absences = $this->absenceService->findActiveInformationalForSupervisor($employee->getId());
        } else {
            $absences = [];
        }

        return $this->successResponse($this->enrichWithEmployeeData($absences));
    }

    private function enrichWithEmployeeData(array $absences): array {
        $result = [];
        foreach ($absences as $absence) {
            $absenceData = $absence->jsonSerialize();
            try {
                $emp = $this->employeeService->find($absence->getEmployeeId());
                $absenceData['employeeName'] = $emp->getFullName();
                $absenceData['employeeUserId'] = $emp->getUserId();
            } catch (\Exception $e) {
                $absenceData['employeeName'] = 'Unbekannt';
                $absenceData['employeeUserId'] = '';
            }
            $result[] = $absenceData;
        }
        return $result;
    }

    private function paidReleaseForbidden(): JSONResponse {
        return $this->forbiddenResponse($this->l10n->t('Bezahlte Freistellung kann nur HR oder Admin eintragen.'));
    }

    private function centralGuard(Absence $absence): ?JSONResponse {
        if ($this->permissionService->canManageEmployees($this->userId)) {
            return null;
        }
        if ($absence->getType() === Absence::TYPE_PAID_RELEASE) {
            return $this->paidReleaseForbidden();
        }
        return $absence->isCentral() ? $this->centralForbidden() : null;
    }

    private function centralForbidden(): JSONResponse {
        return $this->forbiddenResponse($this->l10n->t('Zentral eingetragene Betriebsferien kann nur HR oder Admin ändern.'));
    }
}
