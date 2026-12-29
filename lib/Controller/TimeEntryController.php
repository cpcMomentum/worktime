<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Controller;

use DateTime;
use OCA\WorkTime\Db\ActivePunch;
use OCA\WorkTime\Db\ArchiveQueue;
use OCA\WorkTime\Db\ArchiveQueueMapper;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Service\ArchiveService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\OvertimeCalculationService;
use OCA\WorkTime\Service\PdfService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\ProjectService;
use OCA\WorkTime\Service\PunchConfirmationRequiredException;
use OCA\WorkTime\Service\PunchEndCorrectionNotAllowedException;
use OCA\WorkTime\Service\PunchOnlyService;
use OCA\WorkTime\Service\PunchConflictException;
use OCA\WorkTime\Service\PunchReasonRequiredException;
use OCA\WorkTime\Service\PunchService;
use OCA\WorkTime\Service\PunchTooLongException;
use OCA\WorkTime\Service\TimeEntryService;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IL10N;
use OCP\IRequest;
use Psr\Log\LoggerInterface;

class TimeEntryController extends BaseController {

    public function __construct(
        IRequest $request,
        ?string $userId,
        private TimeEntryService $timeEntryService,
        private PermissionService $permissionService,
        private ArchiveQueueMapper $archiveQueueMapper,
        private CompanySettingsService $settingsService,
        private PdfService $pdfService,
        private EmployeeService $employeeService,
        private ArchiveService $archiveService,
        private PunchService $punchService,
        private ProjectService $projectService,
        private LoggerInterface $logger,
        private PunchOnlyService $punchOnlyService,
        private IL10N $l10n,
        private OvertimeCalculationService $overtimeCalc,
    ) {
        parent::__construct($request, $userId);
    }

    /**
     * #682: serialise entries and add each entry's projectName (display name).
     * The web lists resolve the project name from this field instead of holding
     * the full project list in memory, so the client no longer has to preload
     * every project just to label entries. One findAll() query, mapped in memory.
     *
     * #707: also add each entry's approverName (display name of the employee who
     * approved it), so an employee can see who approved their month. approvedBy
     * holds the approver's employee id; the name is resolved once per approver.
     *
     * @param \OCA\WorkTime\Db\TimeEntry[] $entries
     */
    private function withProjectNames(array $entries): array {
        $names = [];
        foreach ($this->projectService->findAll() as $project) {
            $names[$project->getId()] = $project->getDisplayName();
        }

        $approverNames = [];
        foreach ($entries as $entry) {
            $approverId = $entry->getApprovedBy();
            if ($approverId !== null && !array_key_exists($approverId, $approverNames)) {
                try {
                    $approverNames[$approverId] = $this->employeeService->find($approverId)->getFullName();
                } catch (\Throwable) {
                    $approverNames[$approverId] = null;
                }
            }
        }

        return array_map(static function ($entry) use ($names, $approverNames): array {
            $data = $entry->jsonSerialize();
            $data['projectName'] = $entry->getProjectId() ? ($names[$entry->getProjectId()] ?? null) : null;
            $approverId = $entry->getApprovedBy();
            $data['approverName'] = $approverId !== null ? ($approverNames[$approverId] ?? null) : null;
            return $data;
        }, $entries);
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
            $entries = $this->timeEntryService->findByEmployeeAndMonth($employeeId, $year, $month);
        } else {
            $entries = $this->timeEntryService->findByEmployee($employeeId);
        }

        return $this->successResponse($this->withProjectNames($entries));
    }

    /**
     * Cross-month approval inbox of submitted month-ends (#344). Scope is the
     * requester's visible employees (Admin/HR: all; supervisor: their team);
     * non-approvers get an empty list.
     */
    #[NoAdminRequired]
    public function pendingMonths(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        // Approvable scope: own team, plus deputized employees whose supervisor
        // is currently absent (#343).
        $employeeIds = $this->permissionService->getApprovableEmployeeIds($this->userId);

        return $this->successResponse($this->timeEntryService->findSubmittedMonths($employeeIds));
    }

    /**
     * Already-approved months in the requester's scope, newest approval first (#387),
     * so HR can find and reopen a month for correction.
     */
    #[NoAdminRequired]
    public function approvedMonths(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        $employeeIds = array_map(
            static fn($employee) => $employee->getId(),
            $this->permissionService->getTeamMembers($this->userId)
        );

        return $this->successResponse($this->timeEntryService->findApprovedMonths($employeeIds));
    }

    #[NoAdminRequired]
    public function show(int $id): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        try {
            $entry = $this->timeEntryService->find($id);

            if (!$this->permissionService->canViewEmployee($this->userId, $entry->getEmployeeId())) {
                return $this->forbiddenResponse();
            }

            return $this->successResponse($entry);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function create(
        ?int $employeeId = null,
        string $date = '',
        string $startTime = '',
        string $endTime = '',
        int $breakMinutes = 0,
        ?int $projectId = null,
        ?string $description = null,
        ?string $reason = null,
        bool $isEmergency = false,
        ?bool $offSite = null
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
        if ($this->punchOnlyService->restricts($this->userId)) {
            return $this->punchOnlyResponse();
        }

        // Only HR/Admin may correct closed months (with a mandatory reason).
        $allowLockedOverride = $this->permissionService->canManageEmployees($this->userId);

        try {
            $entry = $this->timeEntryService->create(
                $employeeId,
                $date,
                $startTime,
                $endTime,
                $breakMinutes,
                $projectId,
                $description,
                $this->userId,
                $reason,
                $allowLockedOverride,
                $isEmergency,
                $offSite
            );

            return $this->createdResponse($entry);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /**
     * Stopwatch (#584): the requester's own open punch, or null.
     */
    #[NoAdminRequired]
    public function active(?int $employeeId = null): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if ($error = $this->requireEmployeeId($employeeId)) {
            return $error;
        }
        if (!$this->permissionService->canEditTimeEntry($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        return $this->successResponse($this->punchPayload($this->punchService->getActive($employeeId)));
    }

    /**
     * Start a punch (#584).
     */
    #[NoAdminRequired]
    public function punchIn(?int $employeeId = null, ?int $projectId = null, ?string $description = null): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if ($error = $this->requireEmployeeId($employeeId)) {
            return $error;
        }
        if (!$this->permissionService->canEditTimeEntry($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        try {
            return $this->createdResponse($this->punchPayload($this->punchService->punchIn($employeeId, $projectId, $description, 'web')));
        } catch (PunchConflictException $e) {
            return $this->conflictResponse($e->getMessage());
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /**
     * Start a live break (#584).
     */
    #[NoAdminRequired]
    public function punchPause(?int $employeeId = null): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if ($error = $this->requireEmployeeId($employeeId)) {
            return $error;
        }
        if (!$this->permissionService->canEditTimeEntry($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        try {
            return $this->successResponse($this->punchPayload($this->punchService->punchPause($employeeId)));
        } catch (PunchConflictException $e) {
            return $this->conflictResponse($e->getMessage());
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /**
     * End a live break (#584).
     */
    #[NoAdminRequired]
    public function punchResume(?int $employeeId = null): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if ($error = $this->requireEmployeeId($employeeId)) {
            return $error;
        }
        if (!$this->permissionService->canEditTimeEntry($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        try {
            return $this->successResponse($this->punchPayload($this->punchService->punchResume($employeeId)));
        } catch (PunchConflictException $e) {
            return $this->conflictResponse($e->getMessage());
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /**
     * Discard the open punch without booking (#613).
     */
    #[NoAdminRequired]
    public function punchDiscard(?int $employeeId = null): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if ($error = $this->requireEmployeeId($employeeId)) {
            return $error;
        }
        if (!$this->permissionService->canEditTimeEntry($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        try {
            $this->punchService->discard($employeeId);
            return $this->successResponse(null);
        } catch (PunchConflictException $e) {
            return $this->conflictResponse($e->getMessage());
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /**
     * End the punch and book a time entry (#584). On an overlong punch without
     * confirmation/correction, returns 409 with the derived values so the client
     * can show a confirm/correct dialog.
     */
    #[NoAdminRequired]
    public function punchOut(
        ?int $employeeId = null,
        ?int $breakMinutes = null,
        ?int $projectId = null,
        ?string $description = null,
        ?string $endTime = null,
        bool $confirm = false,
        ?bool $offSite = null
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
        try {
            $entry = $this->punchService->punchOut(
                $employeeId,
                $this->userId,
                $breakMinutes,
                $projectId,
                $description,
                $endTime,
                $confirm,
                !$this->punchOnlyService->restricts($this->userId),
                $offSite
            );
            return $this->createdResponse($entry);
        } catch (PunchEndCorrectionNotAllowedException) {
            return $this->punchOnlyResponse();
        } catch (PunchConfirmationRequiredException $e) {
            return new JSONResponse(
                ['error' => $e->getMessage(), 'code' => 'confirmation_required', 'suggested' => $e->getSuggested()],
                Http::STATUS_CONFLICT
            );
        } catch (PunchReasonRequiredException $e) {
            // #664: emergency work on a vacation day needs a mandatory reason.
            return new JSONResponse(
                ['error' => $e->getMessage(), 'code' => 'reason_required', 'suggested' => $e->getSuggested()],
                Http::STATUS_CONFLICT
            );
        } catch (PunchTooLongException $e) {
            // #613: open > 24h — cannot be one entry. Client offers to discard.
            return new JSONResponse(
                ['error' => $e->getMessage(), 'code' => 'punch_too_long'],
                Http::STATUS_CONFLICT
            );
        } catch (PunchConflictException $e) {
            return $this->conflictResponse($e->getMessage());
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    private function punchOnlyResponse(): JSONResponse {
        return new JSONResponse([
            'error' => $this->l10n->t('Arbeitszeiten werden nur über die Stempeluhr erfasst. Korrekturen übernimmt HR.'),
            'code' => 'punch_only',
        ], Http::STATUS_FORBIDDEN);
    }

    private function conflictResponse(string $message): JSONResponse {
        return new JSONResponse(['error' => $message, 'code' => 'punch_conflict'], Http::STATUS_CONFLICT);
    }

    /**
     * #664: serialize an open punch, enriched with emergencyEligible so the
     * punch-out dialog can show the emergency-work hint proactively (rather than
     * only reacting to a reason_required 409). null passes through unchanged.
     */
    private function punchPayload(?ActivePunch $punch): ?array {
        if ($punch === null) {
            return null;
        }
        return $punch->jsonSerialize() + ['emergencyEligible' => $this->punchService->isPunchEmergencyEligible($punch)];
    }

    #[NoAdminRequired]
    public function update(
        int $id,
        string $date,
        string $startTime,
        string $endTime,
        int $breakMinutes,
        ?int $projectId = null,
        ?string $description = null,
        ?string $reason = null,
        ?bool $offSite = null
    ): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        // Only HR/Admin may correct closed months (with a mandatory reason).
        $allowLockedOverride = $this->permissionService->canManageEmployees($this->userId);

        try {
            $entry = $this->timeEntryService->find($id);

            if (!$this->permissionService->canEditTimeEntry($this->userId, $entry->getEmployeeId())) {
                return $this->forbiddenResponse();
            }
            if ($this->punchOnlyService->restricts($this->userId)) {
                return $this->punchOnlyResponse();
            }

            $entry = $this->timeEntryService->update(
                $id,
                $date,
                $startTime,
                $endTime,
                $breakMinutes,
                $projectId,
                $description,
                $this->userId,
                $reason,
                $allowLockedOverride,
                $offSite
            );

            return $this->successResponse($entry);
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
            $entry = $this->timeEntryService->find($id);

            if (!$this->permissionService->canEditTimeEntry($this->userId, $entry->getEmployeeId())) {
                return $this->forbiddenResponse();
            }
            if ($this->punchOnlyService->restricts($this->userId)) {
                return $this->punchOnlyResponse();
            }

            $this->timeEntryService->delete($id, $this->userId, $reason, $allowLockedOverride);

            return $this->deletedResponse();
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function submit(int $id): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        try {
            $entry = $this->timeEntryService->find($id);

            if (!$this->permissionService->canEditTimeEntry($this->userId, $entry->getEmployeeId())) {
                return $this->forbiddenResponse();
            }

            $entry = $this->timeEntryService->submit($id, $this->userId);

            return $this->successResponse($entry);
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
            $entry = $this->timeEntryService->find($id);

            if (!$this->permissionService->canApprove($this->userId, $entry->getEmployeeId())) {
                return $this->forbiddenResponse();
            }

            $entry = $this->timeEntryService->approve($id, $this->userId);

            return $this->successResponse($entry);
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
            $entry = $this->timeEntryService->find($id);

            if (!$this->permissionService->canApprove($this->userId, $entry->getEmployeeId())) {
                return $this->forbiddenResponse();
            }

            $entry = $this->timeEntryService->reject($id, $this->userId);

            return $this->successResponse($entry);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function submitMonth(?int $employeeId = null, int $year = 0, int $month = 0): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if ($error = $this->requireEmployeeId($employeeId)) {
            return $error;
        }

        if (!$this->permissionService->canEditTimeEntry($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        $result = $this->timeEntryService->submitMonth($employeeId, $year, $month, $this->userId);

        return $this->successResponse([
            'status' => 'success',
            'submitted' => $result['submitted'],
            'skipped' => $result['skipped'],
        ]);
    }

    /**
     * #626: offene Notarbeit-Freigaben im Genehmiger-Bereich (fuer die Inbox).
     */
    #[NoAdminRequired]
    public function pendingEmergency(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        $employeeIds = $this->permissionService->getApprovableEmployeeIds($this->userId);

        return $this->successResponse($this->timeEntryService->findPendingEmergency($employeeIds));
    }

    /**
     * #626: Notarbeit im Urlaub freigeben, damit sie in die Ueberstunden zaehlt.
     */
    #[NoAdminRequired]
    public function approveEmergency(
        int $id,
        ?string $date = null,
        ?string $startTime = null,
        ?string $endTime = null,
        ?int $breakMinutes = null
    ): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        try {
            $entry = $this->timeEntryService->find($id);
            if (!$this->permissionService->canApprove($this->userId, $entry->getEmployeeId())) {
                return $this->forbiddenResponse();
            }

            $updated = $this->timeEntryService->approveEmergency($id, $this->userId, $date, $startTime, $endTime, $breakMinutes);
            return $this->successResponse($updated);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function approveMonth(int $employeeId, int $year, int $month): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canApprove($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        $result = $this->timeEntryService->approveMonth($employeeId, $year, $month, $this->userId);

        // Queue PDF archiving if any entries were approved
        $archiveQueued = false;
        if ($result['approved'] > 0) {
            $archiveQueued = $this->queueArchiveJob($employeeId, $year, $month);
        }

        return $this->successResponse([
            'status' => 'success',
            'approved' => $result['approved'],
            'skipped' => $result['skipped'],
            'archiveQueued' => $archiveQueued,
        ]);
    }

    #[NoAdminRequired]
    public function reopenMonth(int $employeeId, int $year, int $month, string $reason = ''): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canApprove($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        try {
            $result = $this->timeEntryService->reopenMonth($employeeId, $year, $month, $reason, $this->userId);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }

        // The archived PDF no longer reflects an approved month — remove it and cancel
        // any still-queued archive job so the archive stays consistent (#323).
        if ($result['reopened'] > 0) {
            $this->cleanupArchiveOnReopen($employeeId, $year, $month);
        }

        return $this->successResponse([
            'status' => 'success',
            'reopened' => $result['reopened'],
            'skipped' => $result['skipped'],
        ]);
    }

    #[NoAdminRequired]
    public function rejectMonth(int $employeeId, int $year, int $month, string $reason = ''): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canApprove($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        try {
            $result = $this->timeEntryService->rejectMonth($employeeId, $year, $month, $reason, $this->userId);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }

        return $this->successResponse([
            'status' => 'success',
            'rejected' => $result['rejected'],
            'skipped' => $result['skipped'],
        ]);
    }

    #[NoAdminRequired]
    public function archiveStatus(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageSettings($this->userId)) {
            return $this->forbiddenResponse();
        }

        $jobs = $this->archiveQueueMapper->findRecent(20);
        $names = [];
        $items = array_map(function (ArchiveQueue $job) use (&$names) {
            $empId = $job->getEmployeeId();
            if (!isset($names[$empId])) {
                try {
                    $names[$empId] = $this->employeeService->find($empId)->getFullName();
                } catch (\Throwable) {
                    $names[$empId] = '#' . $empId;
                }
            }
            return [
                'id' => $job->getId(),
                'employeeName' => $names[$empId],
                'year' => $job->getYear(),
                'month' => $job->getMonth(),
                'status' => $job->getStatus(),
                'attempts' => $job->getAttempts(),
                'lastError' => $job->getLastError(),
                'processedAt' => $job->getProcessedAt()?->format('c'),
            ];
        }, $jobs);

        $pending = $this->archiveQueueMapper->countByStatus([ArchiveQueue::STATUS_PENDING, ArchiveQueue::STATUS_PROCESSING]);
        $failed = $this->archiveQueueMapper->countByStatus([ArchiveQueue::STATUS_FAILED]);

        return $this->successResponse([
            'configured' => !empty($this->settingsService->get(CompanySetting::KEY_PDF_ARCHIVE_USER)),
            'pending' => $pending,
            'failed' => $failed,
            'jobs' => $items,
        ]);
    }

    #[NoAdminRequired]
    public function archiveRetry(int $id): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageSettings($this->userId)) {
            return $this->forbiddenResponse();
        }

        try {
            $job = $this->archiveQueueMapper->find($id);
            if ($job->getStatus() !== ArchiveQueue::STATUS_FAILED) {
                return $this->successResponse(['status' => 'skipped']);
            }
            $job->setStatus(ArchiveQueue::STATUS_PENDING);
            $job->setAttempts(0);
            $job->setLastError(null);
            $this->archiveQueueMapper->update($job);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }

        return $this->successResponse(['status' => 'success']);
    }

    #[NoAdminRequired]
    public function archiveNow(int $employeeId, int $year, int $month): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canApprove($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        try {
            $approver = $this->permissionService->getEmployeeForUser($this->userId);
            // tz-ok: Zeitstempel der Genehmigung (approvedAt)
            $result = $this->archiveService->archiveMonth($employeeId, $year, $month, $approver?->getId(), new DateTime());
            // A queued background archive for this month would now be redundant.
            $this->archiveQueueMapper->deletePendingFor($employeeId, $year, $month);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }

        return $this->successResponse([
            'status' => 'success',
            'result' => $result,
        ]);
    }

    /**
     * Remove the archived PDF and cancel queued archive jobs for a month that has
     * been un-approved (reopened), so the archive never holds a stale PDF (#323).
     */
    private function cleanupArchiveOnReopen(int $employeeId, int $year, int $month): void {
        try {
            $this->archiveQueueMapper->deletePendingFor($employeeId, $year, $month);

            $archiveUserId = $this->settingsService->get(CompanySetting::KEY_PDF_ARCHIVE_USER);
            if (!empty($archiveUserId)) {
                $employee = $this->employeeService->find($employeeId);
                $this->pdfService->deleteArchivedReport($archiveUserId, $employee, $year, $month);
            }
        } catch (\Throwable $e) {
            $this->logger->warning('Archive cleanup on reopen failed: ' . $e->getMessage());
        }
    }

    /**
     * Queue a PDF archive job for background processing
     */
    private function queueArchiveJob(int $employeeId, int $year, int $month): bool {
        // Check if archive is configured
        $archiveUserId = $this->settingsService->get(CompanySetting::KEY_PDF_ARCHIVE_USER);
        if (empty($archiveUserId)) {
            $this->logger->info('PDF archive not configured, skipping archive job');
            return false;
        }

        // Check if job already exists
        if ($this->archiveQueueMapper->existsPending($employeeId, $year, $month)) {
            $this->logger->info('Archive job already pending for employee ' . $employeeId);
            return true;
        }

        try {
            $approverEmployee = $this->permissionService->getEmployeeForUser($this->userId);

            // Get submittedAt from time entries
            $timeEntries = $this->timeEntryService->findByEmployeeAndMonth($employeeId, $year, $month);
            $submittedAt = null;
            foreach ($timeEntries as $entry) {
                if ($entry->getSubmittedAt() !== null) {
                    $submittedAt = $entry->getSubmittedAt();
                    break;
                }
            }

            $job = new ArchiveQueue();
            $job->setEmployeeId($employeeId);
            $job->setYear($year);
            $job->setMonth($month);
            $job->setApproverId($approverEmployee?->getId());
            $job->setApprovedAt(new DateTime());
            $job->setSubmittedAt($submittedAt);
            $job->setStatus(ArchiveQueue::STATUS_PENDING);
            $job->setAttempts(0);
            $job->setCreatedAt(new DateTime());

            $this->archiveQueueMapper->insert($job);

            $this->logger->info('Archive job queued for employee ' . $employeeId . ', ' . $year . '-' . $month);
            return true;
        } catch (\Exception $e) {
            $this->logger->error('Failed to queue archive job: ' . $e->getMessage());
            return false;
        }
    }

    #[NoAdminRequired]
    public function suggestBreak(string $startTime, string $endTime): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        // #696: fold the employee's personal default break into the suggestion so
        // web and mobile both get max(legal, personal) from one place.
        $employee = $this->permissionService->getEmployeeForUser($this->userId);
        $personalDefault = $employee?->getDefaultBreakMinutes() ?? 0;

        $breakMinutes = $this->timeEntryService->suggestBreak($startTime, $endTime, $personalDefault);

        return $this->successResponse(['breakMinutes' => $breakMinutes]);
    }

    #[NoAdminRequired]
    public function monthlyStats(?int $employeeId = null, int $year = 0, int $month = 0): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if ($error = $this->requireEmployeeId($employeeId)) {
            return $error;
        }

        if (!$this->permissionService->canViewEmployee($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        if ($year <= 0 || $month < 1 || $month > 12) {
            return new JSONResponse(
                ['error' => $this->l10n->t('Ungültiges Jahr oder ungültiger Monat.')],
                Http::STATUS_BAD_REQUEST
            );
        }

        $stats = $this->overtimeCalc->getMonthWorkSummary($employeeId, $year, $month);

        return $this->successResponse($stats);
    }
}
