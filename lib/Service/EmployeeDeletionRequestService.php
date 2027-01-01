<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use OCA\WorkTime\Db\AuditLog;
use OCA\WorkTime\Db\DeletionRequest;
use OCA\WorkTime\Db\DeletionRequestMapper;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Notification\NotificationService;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\DB\Exception as DbException;
use OCP\IL10N;
use OCP\IUserManager;
use Psr\Log\LoggerInterface;

/** The only way to delete an employee: recorded data goes after a second person confirms or after 30 days. */
class EmployeeDeletionRequestService {

    private const DAY = 86400;
    private const WAIT = 30 * self::DAY;
    private const NOTICE = 7 * self::DAY;

    public function __construct(
        private DeletionRequestMapper $mapper,
        private EmployeeMapper $employeeMapper,
        private EmployeeDeletionService $deletionService,
        private PermissionService $permissionService,
        private NotificationService $notifications,
        private AuditLogService $auditLogService,
        private IUserManager $userManager,
        private ITimeFactory $time,
        private IL10N $l,
        private LoggerInterface $logger,
    ) {
    }

    /**
     * @return DeletionRequest|null null when there was nothing to protect and the person is already gone
     * @throws NotFoundException
     * @throws ValidationException
     */
    public function deleteOrRequest(int $employeeId, ?string $reason, string $userId): ?DeletionRequest {
        $employee = $this->findEmployee($employeeId);
        if ($this->mapper->existsForEmployee($employeeId)) {
            throw $this->alreadyRequested();
        }
        if (!$this->deletionService->needsRequest($employee)) {
            $this->deletionService->delete($employee, $userId);
            return null;
        }
        if (!in_array($reason, DeletionRequest::REASONS, true)) {
            throw ValidationException::fromSingleError('reason', $this->l->t('Bitte einen Grund für die Löschung auswählen.'));
        }

        $now = $this->time->getTime();
        $request = new DeletionRequest();
        $request->setEmployeeId($employeeId);
        $request->setReason($reason);
        $request->setRequestedBy($userId);
        $request->setRequestedAt($now);
        $request->setDueAt($now + self::WAIT);
        try {
            $request = $this->mapper->insert($request);
        } catch (DbException $e) {
            throw $e->getReason() === DbException::REASON_UNIQUE_CONSTRAINT_VIOLATION ? $this->alreadyRequested() : $e;
        }

        $this->auditLogService->logUpdate($userId, AuditLog::ENTITY_EMPLOYEE, $employeeId, [], $this->auditValues($request));
        try {
            $this->notify($request, false);
        } catch (\Throwable $e) {
            $this->logger->error('WorkTime: nobody could be told about a deletion request', ['requestId' => $request->getId(), 'exception' => $e]);
        }

        return $request;
    }

    /**
     * @throws NotFoundException
     * @throws ForbiddenException
     */
    public function confirm(int $requestId, string $userId): void {
        $request = $this->findRequest($requestId);
        $employee = $this->findEmployee($request->getEmployeeId());
        if ($request->getRequestedBy() === $userId) {
            throw new ForbiddenException($this->l->t('Die Löschung muss eine andere Person bestätigen als die, die sie beantragt hat.'));
        }
        if ($employee->getUserId() === $userId) {
            throw new ForbiddenException($this->l->t('Die Löschung der eigenen Daten muss eine andere Person bestätigen.'));
        }
        try {
            $this->execute($request, $employee, $userId, $userId);
        } catch (NotFoundException) {
            throw $this->alreadyDecided();
        }
    }

    /**
     * @throws NotFoundException
     */
    public function withdraw(int $requestId, string $userId): void {
        $request = $this->findRequest($requestId);
        if ($this->mapper->deleteById($requestId) !== 1) {
            throw $this->alreadyDecided();
        }
        $this->auditLogService->logUpdate($userId, AuditLog::ENTITY_EMPLOYEE, $request->getEmployeeId(), $this->auditValues($request), []);
        $this->notifications->withdrawEmployeeDeletion($requestId);
    }

    /** @return list<array<string, mixed>> */
    public function findAll(string $userId): array {
        $requests = $this->mapper->findAll();
        if ($requests === []) {
            return [];
        }
        $accounts = [];
        foreach ($this->employeeMapper->findAll() as $employee) {
            $accounts[$employee->getId()] = $employee->getUserId();
        }
        return array_map(fn (DeletionRequest $r): array => $this->toArray($r, $userId, $accounts[$r->getEmployeeId()] ?? ''), $requests);
    }

    /** @return array<string, mixed> */
    public function describe(DeletionRequest $request, string $userId): array {
        return $this->toArray($request, $userId, $this->findEmployee($request->getEmployeeId())->getUserId());
    }

    /** Daily run: remind, then delete what nobody withdrew. */
    public function processDue(): void {
        foreach ($this->mapper->findAll() as $request) {
            try {
                $this->processRequest($request, $this->time->getTime());
            } catch (\Throwable $e) {
                $this->logger->error('WorkTime: deletion request could not be processed', ['requestId' => $request->getId(), 'exception' => $e]);
            }
        }
    }

    private function processRequest(DeletionRequest $request, int $now): void {
        if ($request->getRemindedAt() === null) {
            // One day earlier than promised, because the job runs only once a day.
            if ($now < $request->getDueAt() - self::NOTICE - self::DAY) {
                return;
            }
            // Cron was off for a while: nobody was reminded, so the seven days start now.
            $dueAt = max($request->getDueAt(), $now + self::NOTICE);
            $request->setDueAt($dueAt);
            // Sent first: a reminder that reached nobody is tried again tomorrow, and nothing is deleted.
            $this->notify($request, true);
            if ($this->mapper->markReminded($request->getId(), $now, $dueAt) !== 1 && !$this->mapper->existsForEmployee($request->getEmployeeId())) {
                $this->notifications->withdrawEmployeeDeletion($request->getId());
            }
            return;
        }
        if ($now < $request->getDueAt()) {
            return;
        }
        try {
            $employee = $this->employeeMapper->find($request->getEmployeeId());
        } catch (DoesNotExistException) {
            $this->mapper->deleteById($request->getId());
            $this->notifications->withdrawEmployeeDeletion($request->getId());
            return;
        }
        $this->execute($request, $employee, AuditLog::SYSTEM_USER, null);
    }

    private function execute(DeletionRequest $request, Employee $employee, string $actor, ?string $confirmedBy): void {
        // Their own account id would tell whose data it was.
        $requester = $request->getRequestedBy() === $employee->getUserId()
            ? ['requestedByAffectedPerson' => true]
            : ['requestedBy' => $request->getRequestedBy()];
        $this->deletionService->delete($employee, $actor, $requester + [
            'deletionReason' => $request->getReason(),
            'requestedAt' => gmdate('c', $request->getRequestedAt()),
            'confirmedBy' => $confirmedBy,
        ], $request->getId());
        $this->notifications->withdrawEmployeeDeletion($request->getId());
    }

    private function notify(DeletionRequest $request, bool $reminder): void {
        $delivered = $this->notifications->notifyEmployeeDeletion(
            $request,
            $this->permissionService->getEmployeeManagerUserIds(),
            $reminder,
            $this->displayName($request->getRequestedBy()),
        );
        if ($delivered === 0) {
            throw new \RuntimeException('No HR manager or admin could be notified');
        }
    }

    /** @return array<string, string> */
    private function auditValues(DeletionRequest $request): array {
        return ['deletionReason' => $request->getReason(), 'deletionDueAt' => gmdate('c', $request->getDueAt())];
    }

    /** @return array<string, mixed> */
    private function toArray(DeletionRequest $request, string $userId, string $affectedUserId): array {
        return [
            'id' => $request->getId(),
            'employeeId' => $request->getEmployeeId(),
            'reason' => $request->getReason(),
            'requestedByName' => $this->displayName($request->getRequestedBy()),
            'requestedAt' => gmdate('c', $request->getRequestedAt()),
            'dueAt' => gmdate('c', $request->getDueAt()),
            'canConfirm' => $userId !== $request->getRequestedBy() && $userId !== $affectedUserId,
        ];
    }

    private function displayName(string $userId): string {
        return $this->userManager->get($userId)?->getDisplayName() ?: $userId;
    }

    private function findEmployee(int $id): Employee {
        try {
            return $this->employeeMapper->find($id);
        } catch (DoesNotExistException) {
            throw new NotFoundException('Employee not found');
        }
    }

    private function findRequest(int $id): DeletionRequest {
        try {
            return $this->mapper->find($id);
        } catch (DoesNotExistException) {
            throw $this->alreadyDecided();
        }
    }

    private function alreadyDecided(): NotFoundException {
        return new NotFoundException($this->l->t('Dieser Löschantrag besteht nicht mehr. Bitte lade die Seite neu.'));
    }

    private function alreadyRequested(): ValidationException {
        return ValidationException::fromSingleError('reason', $this->l->t('Die Löschung ist bereits beantragt. Bitte lade die Seite neu.'));
    }
}
