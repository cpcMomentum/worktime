<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Controller;

use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Service\EmployeeDeletionRequestService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\WorkScheduleService;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;

class EmployeeController extends BaseController {

    public function __construct(
        IRequest $request,
        ?string $userId,
        private EmployeeService $employeeService,
        private PermissionService $permissionService,
        private WorkScheduleService $workScheduleService,
        private EmployeeDeletionRequestService $deletionRequestService,
    ) {
        parent::__construct($request, $userId);
    }

    #[NoAdminRequired]
    public function index(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if ($this->permissionService->canManageEmployees($this->userId)) {
            $employees = $this->employeeService->findAll();
        } else {
            // Regular users can only see their team or themselves
            $employees = $this->employeeService->applyActiveSchedules(
                $this->permissionService->getTeamMembers($this->userId)
            );
        }

        return $this->successResponse($employees);
    }

    #[NoAdminRequired]
    public function show(int $id): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canViewEmployee($this->userId, $id)) {
            return $this->forbiddenResponse();
        }

        try {
            $employee = $this->employeeService->find($id);
            return $this->successResponse($employee);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function me(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        try {
            $employee = $this->employeeService->findByUserId($this->userId);
            // #739: today's Soll is day-specific (e.g. 0 on a scheduled non-working
            // day). Serve it authoritatively so the client stops averaging
            // weeklyHours / workingDaysPerWeek, which is wrong for non-uniform
            // weeks (showed 7:30 on a 0h Wednesday for a 30h/4-day part-timer).
            $data = $employee->jsonSerialize();
            $data['todayTargetMinutes'] = $this->workScheduleService->getTodayTargetMinutes($employee->getId(), $employee->getTimeBalanceStartDate());
            return $this->successResponse($data);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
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
        int $workingDaysPerWeek = 5,
        ?float $vacationDaysUsed = null,
        bool $vacationTransferred = false,
        ?int $departmentId = null,
        ?array $dayHours = null
    ): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        try {
            $employee = $this->employeeService->create(
                $userId,
                $firstName,
                $lastName,
                $email,
                $personnelNumber,
                $weeklyHours,
                $vacationDays,
                $supervisorId,
                $federalState,
                $entryDate,
                $this->userId,
                $workingDaysPerWeek,
                $vacationDaysUsed,
                $vacationTransferred,
                $departmentId,
                $dayHours // #579: Mon-Sun pattern of the first profile
            );

            return $this->createdResponse($employee);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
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
        ?float $vacationDaysUsed = null,
        bool $vacationTransferred = false,
        ?int $departmentId = null
    ): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        try {
            $employee = $this->employeeService->update(
                $id,
                $firstName,
                $lastName,
                $email,
                $personnelNumber,
                $supervisorId,
                $federalState,
                $entryDate,
                $exitDate,
                $this->userId,
                $vacationDaysUsed,
                $vacationTransferred,
                $departmentId
            );

            return $this->successResponse($employee);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /** Deletes at once only when nothing is recorded, otherwise files a request (202). */
    #[NoAdminRequired]
    public function destroy(int $id, ?string $reason = null): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        try {
            $request = $this->deletionRequestService->deleteOrRequest($id, $reason, $this->userId);
            return $request === null ? $this->deletedResponse() : $this->successResponse(
                ['status' => 'requested', 'request' => $this->deletionRequestService->describe($request, $this->userId)],
                Http::STATUS_ACCEPTED,
            );
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function deletionRequests(): JSONResponse {
        return $this->asEmployeeManager(fn (string $userId): JSONResponse => $this->successResponse($this->deletionRequestService->findAll($userId)));
    }

    #[NoAdminRequired]
    public function confirmDeletion(int $requestId): JSONResponse {
        return $this->asEmployeeManager(function (string $userId) use ($requestId): JSONResponse {
            $this->deletionRequestService->confirm($requestId, $userId);
            return $this->deletedResponse();
        });
    }

    #[NoAdminRequired]
    public function withdrawDeletion(int $requestId): JSONResponse {
        return $this->asEmployeeManager(function (string $userId) use ($requestId): JSONResponse {
            $this->deletionRequestService->withdraw($requestId, $userId);
            return $this->successResponse(['status' => 'withdrawn']);
        });
    }

    /** @param callable(string): JSONResponse $action */
    private function asEmployeeManager(callable $action): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }
        try {
            return $action($this->userId);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /**
     * Preview what a deletion removes: the record count per table plus the
     * colleagues who lose this employee as supervisor or deputy (#424).
     * Read-only, feeds the confirmation dialog.
     */
    #[NoAdminRequired]
    public function deletionImpact(int $id): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        try {
            return $this->successResponse($this->employeeService->getDeletionImpact($id));
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /**
     * Preview what happens when this employee is put into the resting state:
     * which colleagues lose them as deputy, and which team members lose them as
     * supervisor (#486). Read-only, feeds the confirmation dialog.
     */
    #[NoAdminRequired]
    public function restingImpact(int $id): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        try {
            return $this->successResponse($this->employeeService->getRestingImpact($id));
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /**
     * Put an employee into the resting state or return them to normal
     * operation (#486).
     */
    #[NoAdminRequired]
    public function setResting(int $id, bool $resting, ?string $reason = null, ?string $restingFrom = null, ?string $restingUntil = null): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        try {
            $employee = $resting
                ? $this->employeeService->setResting($id, $reason, $this->userId, $restingFrom)
                : $this->employeeService->reactivate($id, $this->userId, $restingUntil);

            return $this->successResponse(array_merge(
                $employee->jsonSerialize(),
                ['restingAbsences' => $this->employeeService->getAbsencesInResting($employee)],
            ));
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function team(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        $teamMembers = $this->employeeService->applyActiveSchedules(
            $this->permissionService->getTeamMembers($this->userId)
        );

        return $this->successResponse($teamMembers);
    }

    #[NoAdminRequired]
    public function federalStates(): JSONResponse {
        return $this->successResponse(Employee::FEDERAL_STATES);
    }

    #[NoAdminRequired]
    public function updateMyDefaults(?string $defaultStartTime = null, ?string $defaultEndTime = null, ?string $absenceVisibility = null, ?string $absenceDetail = null, ?int $defaultBreakMinutes = EmployeeService::UNSET_BREAK): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        try {
            $employee = $this->employeeService->updateMyDefaults(
                $this->userId,
                $defaultStartTime,
                $defaultEndTime,
                $absenceVisibility,
                $absenceDetail,
                $defaultBreakMinutes
            );

            return $this->successResponse($employee);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function selectableEmployees(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        // Names of all active employees, for the deputy picker (#343). Any
        // authenticated employee may fetch this (id + name only).
        return $this->successResponse($this->employeeService->getSelectableColleagues());
    }

    #[NoAdminRequired]
    public function updateMyDeputy(?int $deputyId = null): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        try {
            $employee = $this->employeeService->updateMyDeputy($this->userId, $deputyId);
            return $this->successResponse($employee);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function availableUsers(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        $users = $this->employeeService->getAvailableUsers();
        return $this->successResponse($users);
    }
}
