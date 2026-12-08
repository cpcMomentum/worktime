<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\Project;
use OCA\WorkTime\Db\ProjectMapper;
use OCA\WorkTime\Db\ProjectEmployeeMapper;
use OCA\WorkTime\Db\EmployeeFavoriteProjectMapper;
use OCA\WorkTime\Db\ProjectLeadMapper;
use OCA\WorkTime\Db\ProjectRateMapper;
use OCA\WorkTime\License\EntitlementService;
use OCP\AppFramework\Db\DoesNotExistException;
use Psr\Log\LoggerInterface;
use OCP\IL10N;

class ProjectService {

    public const TERM_FLAG = 'wt_project_term';

    public function __construct(
        private ProjectMapper $projectMapper,
        private ProjectEmployeeMapper $projectEmployeeMapper,
        private EmployeeFavoriteProjectMapper $favoriteMapper,
        private AuditLogService $auditLogService,
        private LoggerInterface $logger,
        private IL10N $l,
        private ProjectRateMapper $rateMapper,
        private ProjectLeadMapper $leadMapper,
        private EntitlementService $entitlementService,
    ) {
    }

    public function isTermLicensed(): bool {
        return $this->entitlementService->hasFeature(self::TERM_FLAG);
    }

    /** Message why a booking on that day is refused because the project term ended, null when it is allowed. */
    public function termBlockMessage(int $projectId, DateTime $date): ?string {
        if (!$this->isTermLicensed()) {
            return null;
        }
        try {
            $project = $this->find($projectId);
        } catch (NotFoundException) {
            return null;
        }
        if (!self::termEndedBefore($project, $date)) {
            return null;
        }
        return $this->l->t('Die Laufzeit des Projekts „%1$s“ endete am %2$s. Danach lässt sich darauf nichts mehr buchen.', [
            $project->getDisplayName(),
            $project->getTermEnd()->format('d.m.Y'),
        ]);
    }

    /**
     * @param Project[] $projects
     * @return Project[]
     */
    public function filterBookableOn(array $projects, DateTime $date): array {
        if (!$this->isTermLicensed()) {
            return $projects;
        }
        return array_values(array_filter($projects, static fn (Project $p): bool => !self::termEndedBefore($p, $date)));
    }

    private static function termEndedBefore(Project $project, DateTime $date): bool {
        $termEnd = $project->getTermEnd();
        return $termEnd !== null && $date->format('Y-m-d') > $termEnd->format('Y-m-d');
    }

    /**
     * null (field not sent) and a missing WerkPlus flag keep the stored term end; '' clears it.
     *
     * @param array<string, string[]> $errors
     */
    private function applyTermEnd(Project $project, ?string $termEnd, array &$errors): void {
        if ($termEnd === null || !$this->isTermLicensed()) {
            return;
        }
        $termEnd = trim($termEnd);
        if ($termEnd === '') {
            $project->setTermEnd(null);
            return;
        }
        $parsed = DateParser::parseIsoDate($termEnd);
        if ($parsed === null) {
            $errors['termEnd'] = [$this->l->t('Bitte ein gültiges Datum für das Laufzeitende angeben.')];
            return;
        }
        $project->setTermEnd($parsed);
    }

    /**
     * @return Project[]
     */
    public function findAll(): array {
        return $this->projectMapper->findAll();
    }

    /**
     * @return Project[]
     */
    public function findAllActive(): array {
        return $this->projectMapper->findAllActive();
    }

    /**
     * @throws NotFoundException
     */
    public function find(int $id): Project {
        try {
            return $this->projectMapper->find($id);
        } catch (DoesNotExistException $e) {
            throw new NotFoundException($this->l->t('Projekt nicht gefunden.'));
        }
    }

    /**
     * @throws ValidationException
     */
    public function create(
        string $name,
        ?string $code = null,
        ?string $description = null,
        ?string $color = null,
        bool $isActive = true,
        bool $isBillable = true,
        string $currentUserId = '',
        ?string $customer = null,
        bool $allEmployees = true,
        ?array $memberIds = null,
        ?string $termEnd = null
    ): Project {
        $project = new Project();
        $errors = $this->validate($name, $code);
        $this->applyTermEnd($project, $termEnd, $errors);
        if (!empty($errors)) {
            throw new ValidationException($errors);
        }

        $project->setName($name);
        $project->setCode($code);
        $project->setDescription($description);
        $project->setCustomer($customer);
        $project->setColor($color);
        $project->setIsActive($isActive);
        $project->setIsBillable($isBillable);
        $project->setAllEmployees($allEmployees);
        $project->setCreatedAt(new DateTime());
        $project->setUpdatedAt(new DateTime());

        $project = $this->projectMapper->insert($project);

        if ($memberIds !== null) {
            $this->projectEmployeeMapper->setMembers($project->getId(), $memberIds);
        }

        // Audit log
        if ($currentUserId) {
            $this->auditLogService->logCreate($currentUserId, 'project', $project->getId(), $project->jsonSerialize());
        }

        return $project;
    }

    /**
     * @throws NotFoundException
     * @throws ValidationException
     */
    public function update(
        int $id,
        string $name,
        ?string $code = null,
        ?string $description = null,
        ?string $color = null,
        bool $isActive = true,
        bool $isBillable = true,
        string $currentUserId = '',
        ?string $customer = null,
        bool $allEmployees = true,
        ?array $memberIds = null,
        ?string $termEnd = null
    ): Project {
        $project = $this->find($id);
        $oldValues = $project->jsonSerialize();

        $errors = $this->validate($name, $code, $id);
        $this->applyTermEnd($project, $termEnd, $errors);
        if (!empty($errors)) {
            throw new ValidationException($errors);
        }

        $project->setName($name);
        $project->setCode($code);
        $project->setDescription($description);
        $project->setCustomer($customer);
        $project->setColor($color);
        $project->setIsActive($isActive);
        $project->setIsBillable($isBillable);
        $project->setAllEmployees($allEmployees);
        $project->setUpdatedAt(new DateTime());

        $project = $this->projectMapper->update($project);

        if ($memberIds !== null) {
            $this->projectEmployeeMapper->setMembers($project->getId(), $memberIds);
        }

        // Audit log
        if ($currentUserId) {
            $this->auditLogService->logUpdate($currentUserId, 'project', $project->getId(), $oldValues, $project->jsonSerialize());
        }

        return $project;
    }

    /**
     * @throws NotFoundException
     */
    public function delete(int $id, string $currentUserId = ''): void {
        $project = $this->find($id);

        // Audit log
        if ($currentUserId) {
            $this->auditLogService->logDelete($currentUserId, 'project', $project->getId(), $project->jsonSerialize());
        }

        $this->projectEmployeeMapper->deleteForProject($id);
        $this->favoriteMapper->deleteForProject($id);
        $this->rateMapper->deleteForProject($id);
        $this->leadMapper->deleteForProject($id);
        $this->projectMapper->delete($project);
    }

    /**
     * Employee IDs assigned to a project (only meaningful when allEmployees=0).
     *
     * @return int[]
     */
    public function getMemberIds(int $projectId): array {
        return $this->projectEmployeeMapper->findEmployeeIdsForProject($projectId);
    }

    /**
     * All project member IDs in a single query, grouped by project ID.
     * Use this instead of calling getMemberIds() per project to avoid N+1 queries.
     *
     * @return array<int, int[]>
     */
    public function getAllMemberIds(): array {
        return $this->projectEmployeeMapper->findAllGroupedByProject();
    }

    /**
     * Active projects an employee may book on: projects open to all employees,
     * plus the ones the employee is explicitly assigned to (#58).
     *
     * @return Project[]
     */
    public function getProjectsForEmployee(int $employeeId): array {
        $assignedIds = $this->projectEmployeeMapper->findProjectIdsForEmployee($employeeId);
        $assigned = array_fill_keys($assignedIds, true);

        return array_values(array_filter(
            $this->projectMapper->findAllActive(),
            static fn (Project $p) => (bool)$p->getAllEmployees() || isset($assigned[$p->getId()])
        ));
    }

    /**
     * #682: filter an already-scoped list of projects by a free-text query and
     * cap the result size. Kept as a pure in-memory helper over a pre-authorised
     * set (e.g. getProjectsForEmployee()) so the search can never widen what the
     * caller may already see — it only narrows. Matches the project name and the
     * code (the two parts of the display name), case-insensitively. The input
     * order is preserved (callers pass the code-sorted set from #550).
     *
     * @param Project[] $projects already visibility-scoped projects
     * @param string $query free-text needle; empty = no filtering
     * @param int $limit max results (<= 0 means no limit)
     * @return Project[]
     */
    public function search(array $projects, string $query, int $limit = 20): array {
        $query = trim($query);
        if ($query !== '') {
            $needle = mb_strtolower($query);
            $projects = array_values(array_filter(
                $projects,
                static function (Project $p) use ($needle): bool {
                    $haystack = mb_strtolower(trim(($p->getCode() ?? '') . ' ' . $p->getName()));
                    return str_contains($haystack, $needle);
                }
            ));
        }

        if ($limit > 0 && count($projects) > $limit) {
            $projects = array_slice($projects, 0, $limit);
        }

        return $projects;
    }

    /**
     * Whether the given employee may book on the given project (#58).
     */
    public function isProjectAllowedForEmployee(int $projectId, int $employeeId): bool {
        try {
            $project = $this->find($projectId);
        } catch (NotFoundException $e) {
            return false;
        }
        if ((bool)$project->getAllEmployees()) {
            return true;
        }
        return in_array($employeeId, $this->projectEmployeeMapper->findEmployeeIdsForProject($projectId), true);
    }

    /**
     * Project IDs the employee marked as favourite (#710).
     *
     * @return int[]
     */
    public function getFavoriteProjectIds(int $employeeId): array {
        return $this->favoriteMapper->findProjectIdsForEmployee($employeeId);
    }

    /**
     * Mark a project as favourite for the employee. Scoped exactly like the
     * bookable list (#682 principle): an employee can only favourite a project
     * they may actually book on, never widening the visible set. A project the
     * employee cannot book is reported as not found (no existence leak).
     *
     * @throws NotFoundException when the project is not bookable for the employee
     */
    public function addFavorite(int $employeeId, int $projectId): void {
        if (!$this->isProjectAllowedForEmployee($projectId, $employeeId)) {
            throw new NotFoundException($this->l->t('Projekt nicht gefunden.'));
        }
        $this->favoriteMapper->add($employeeId, $projectId);
    }

    /**
     * Remove a favourite. No-op when it is not set.
     */
    public function removeFavorite(int $employeeId, int $projectId): void {
        $this->favoriteMapper->remove($employeeId, $projectId);
    }

    /**
     * @return array<string, string[]>
     */
    private function validate(string $name, ?string $code, ?int $excludeId = null): array {
        $errors = [];

        if (empty(trim($name))) {
            $errors['name'] = ['Project name is required'];
        }

        // Check for duplicate code
        if ($code && $this->projectMapper->existsByCode($code, $excludeId)) {
            $errors['code'] = ['Project code already exists'];
        }

        // Validate code length
        if ($code !== null && strlen($code) > 50) {
            $errors['code'] = ['Project code must be 50 characters or less'];
        }

        return $errors;
    }
}
