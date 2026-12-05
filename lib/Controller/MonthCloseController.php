<?php

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Controller;

use OCA\WorkTime\Db\MonthClose;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\MonthCloseService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\TimeEntryService;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;

class MonthCloseController extends BaseController {

    public function __construct(
        IRequest $request,
        ?string $userId,
        private MonthCloseService $monthCloseService,
        private PermissionService $permissionService,
        private TimeEntryService $timeEntryService,
        private EmployeeService $employeeService,
    ) {
        parent::__construct($request, $userId);
    }

    #[NoAdminRequired]
    public function status(int $employeeId, int $year, int $month): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canViewEmployee($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        $close = $this->monthCloseService->find($employeeId, $year, $month);
        return $this->successResponse([
            'active' => $this->monthCloseService->isActive(),
            'licensed' => $this->monthCloseService->isLicensed(),
            'closed' => $close !== null && $this->monthCloseService->isActive(),
            'closedAt' => $close?->getClosedAt()?->format('c'),
            'closedBy' => $close !== null ? $this->closerName($close) : null,
            'monthEnded' => $this->monthCloseService->hasMonthEnded($year, $month),
            'canClose' => $this->permissionService->canEditTimeEntry($this->userId, $employeeId),
            'canReopen' => $this->permissionService->canManageEmployees($this->userId),
        ]);
    }

    #[NoAdminRequired]
    public function close(int $employeeId, int $year, int $month): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canEditTimeEntry($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        try {
            $close = $this->monthCloseService->close($employeeId, $year, $month, $this->userId);
        } catch (\Exception $e) {
            return $this->handleException($e, 'closeMonth');
        }

        $closer = $this->permissionService->getEmployeeForUser($this->userId);
        $archiveQueued = $this->monthCloseService->queueArchive($close, $closer?->getId());

        return $this->successResponse(['status' => 'success', 'close' => $close, 'archiveQueued' => $archiveQueued]);
    }

    #[NoAdminRequired]
    public function reopen(int $employeeId, int $year, int $month, string $reason = ''): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        try {
            $result = $this->timeEntryService->reopenMonth($employeeId, $year, $month, $reason, $this->userId, true);
        } catch (\Exception $e) {
            return $this->handleException($e, 'reopenClosedMonth');
        }

        if ($result['reopened'] > 0) {
            $this->monthCloseService->cleanupArchive($employeeId, $year, $month);
        }

        return $this->successResponse(['status' => 'success', 'reopened' => $result['reopened']]);
    }

    #[NoAdminRequired]
    public function overview(int $year, int $month): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        $employeeIds = $this->permissionService->getApprovableEmployeeIds($this->userId);
        $closes = $this->monthCloseService->closesForMonth($employeeIds, $year, $month);

        $rows = [];
        foreach ($employeeIds as $employeeId) {
            try {
                $employee = $this->employeeService->find($employeeId);
            } catch (\Exception) {
                continue;
            }
            $close = $closes[$employeeId] ?? null;
            $rows[] = [
                'employeeId' => $employeeId,
                'employeeName' => $employee->getFullName(),
                'employeeUserId' => $employee->getUserId(),
                'departmentId' => $employee->getDepartmentId(),
                'closed' => $close !== null,
                'closedAt' => $close?->getClosedAt()?->format('c'),
                'closedBy' => $close !== null ? $this->closerName($close) : null,
            ];
        }
        usort($rows, static fn(array $a, array $b): int => strcasecmp($a['employeeName'], $b['employeeName']));

        return $this->successResponse([
            'active' => $this->monthCloseService->isActive(),
            'canReopen' => $this->permissionService->canManageEmployees($this->userId),
            'employees' => $rows,
        ]);
    }

    /** @var array<string, string> */
    private array $closerNames = [];

    private function closerName(MonthClose $close): string {
        $userId = $close->getClosedBy();
        return $this->closerNames[$userId] ??= $this->permissionService->getEmployeeForUser($userId)?->getFullName() ?? $userId;
    }
}
