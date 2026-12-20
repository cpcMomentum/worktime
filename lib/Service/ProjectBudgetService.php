<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\Project;
use OCA\WorkTime\Db\ProjectLeadMapper;
use OCA\WorkTime\Db\ProjectMapper;
use OCA\WorkTime\Db\ProjectRate;
use OCA\WorkTime\Db\ProjectRateMapper;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\Notification\NotificationService;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\IGroupManager;
use OCP\IL10N;
use Psr\Log\LoggerInterface;

// Ohne WerkPlus-Flag bleiben Budgets, Sätze und Projektleitungen gespeichert, wirken aber nicht.
class ProjectBudgetService {

    public const FLAG = 'wt_project_budget';
    public const SURCHARGE_FLAG = 'wt_project_surcharges';
    private const MAX_SURCHARGE_PERCENT = 1000;
    private const LEVELS = [80, 100];
    private const MAX_BUDGET_HOURS = 1_000_000;
    private const MAX_AMOUNT = 1_000_000_000;
    private const MAX_RATE = 100_000;

    public function __construct(
        private ProjectMapper $projectMapper,
        private ProjectRateMapper $rateMapper,
        private ProjectLeadMapper $leadMapper,
        private TimeEntryMapper $timeEntryMapper,
        private EmployeeMapper $employeeMapper,
        private EntitlementService $entitlementService,
        private PermissionService $permissionService,
        private NotificationService $notificationService,
        private IGroupManager $groupManager,
        private AuditLogService $auditLogService,
        private IL10N $l,
        private LoggerInterface $logger,
    ) {
    }

    public function isLicensed(): bool {
        return $this->entitlementService->hasFeature(self::FLAG);
    }

    public function isSurchargeLicensed(): bool {
        return $this->entitlementService->hasFeature(self::SURCHARGE_FLAG);
    }

    /** @throws ForbiddenException */
    private function requireLicense(): void {
        if (!$this->isLicensed()) {
            throw new ForbiddenException($this->l->t('Die Budgetüberwachung ist Teil von WerkPlus und derzeit nicht aktiv.'));
        }
    }

    /** @throws NotFoundException */
    private function project(int $projectId): Project {
        try {
            return $this->projectMapper->find($projectId);
        } catch (DoesNotExistException) {
            throw new NotFoundException($this->l->t('Projekt nicht gefunden.'));
        }
    }

    /** @return array{projectBudgetLicensed: bool, isProjectLead: bool} */
    public function permissionFields(?string $userId): array {
        $licensed = $this->isLicensed();
        $employee = $licensed && $userId !== null ? $this->permissionService->getEmployeeForUser($userId) : null;
        return [
            'projectBudgetLicensed' => $licensed,
            'isProjectLead' => $employee !== null && $this->leadProjectIds($employee->getId()) !== [],
        ];
    }

    public function isLead(int $employeeId, int $projectId): bool {
        return in_array($employeeId, $this->leadMapper->findEmployeeIdsForProject($projectId), true);
    }

    /** @return int[] */
    public function leadProjectIds(int $employeeId): array {
        return $this->leadMapper->findProjectIdsForEmployee($employeeId);
    }

    /** @throws ForbiddenException|NotFoundException */
    public function settings(int $projectId): array {
        $this->requireLicense();
        $project = $this->project($projectId);
        return [
            'poNumber' => $project->getPoNumber(),
            'budgetHours' => $project->getBudgetMinutes() === null ? null : round($project->getBudgetMinutes() / 60, 2),
            'budgetAmount' => $project->getBudgetCents() === null ? null : self::money($project->getBudgetCents()),
            'rates' => array_map(static fn (ProjectRate $r): array => [
                'employeeId' => $r->getEmployeeId(),
                'hourlyRate' => $r->getHourlyRateCents() / 100.0,
                'validFrom' => $r->getValidFrom()->format('Y-m-d'),
            ], $this->rateMapper->findForProject($projectId)),
            'leadIds' => $this->leadMapper->findEmployeeIdsForProject($projectId),
            'surchargePercent' => $project->getSurchargeBasisPoints() === null ? null : $project->getSurchargeBasisPoints() / 100.0,
            'firstBookings' => $this->timeEntryMapper->firstBookingDatesForProject($projectId),
        ];
    }

    /**
     * $surchargePercent: null keeps the stored surcharge, 0 removes it; without its WerkPlus flag it is never changed.
     *
     * @throws ForbiddenException|NotFoundException|ValidationException
     */
    public function saveSettings(int $projectId, ?string $poNumber, ?float $budgetHours, ?float $budgetAmount, array $rates, array $leadIds, string $userId, ?float $surchargePercent = null): array {
        $this->requireLicense();
        $project = $this->project($projectId);
        $old = $this->settings($projectId);

        $knownEmployees = [];
        foreach ($this->employeeMapper->findAll() as $employee) {
            $knownEmployees[$employee->getId()] = true;
        }

        $errors = [];
        $poNumber = $poNumber === null ? null : trim($poNumber);
        if ($poNumber === '') {
            $poNumber = null;
        }
        if ($poNumber !== null && mb_strlen($poNumber) > 64) {
            $errors['poNumber'] = [$this->l->t('Die PO-Nummer darf höchstens 64 Zeichen lang sein.')];
        }
        if ($budgetHours !== null && ($budgetHours < 0 || $budgetHours > self::MAX_BUDGET_HOURS)) {
            $errors['budgetHours'] = [$this->l->t('Das Stundenbudget muss zwischen 0 und %s liegen.', [self::MAX_BUDGET_HOURS])];
        }
        if ($budgetAmount !== null && ($budgetAmount < 0 || $budgetAmount > self::MAX_AMOUNT)) {
            $errors['budgetAmount'] = [$this->l->t('Das Eurobudget muss zwischen 0 und %s liegen.', [self::MAX_AMOUNT])];
        }

        $entities = [];
        $seen = [];
        foreach ($rates as $row) {
            $employeeId = (int)($row['employeeId'] ?? 0);
            $rate = $row['hourlyRate'] ?? null;
            $validFrom = DateTime::createFromFormat('!Y-m-d', (string)($row['validFrom'] ?? ''));
            $validDate = $validFrom !== false && $validFrom->format('Y-m-d') === (string)($row['validFrom'] ?? '');
            if (!isset($knownEmployees[$employeeId]) || !is_numeric($rate) || (float)$rate < 0 || (float)$rate > self::MAX_RATE || !$validDate) {
                $errors['rates'] = [$this->l->t('Jeder Stundensatz braucht einen Mitarbeitenden, einen Betrag zwischen 0 und %s und ein gültiges Datum.', [self::MAX_RATE])];
                continue;
            }
            $key = $employeeId . '|' . $validFrom->format('Y-m-d');
            if (isset($seen[$key])) {
                $errors['rates'] = [$this->l->t('Je Mitarbeitendem und Datum ist nur ein Stundensatz möglich.')];
                continue;
            }
            $seen[$key] = true;
            $entity = new ProjectRate();
            $entity->setEmployeeId($employeeId);
            $entity->setHourlyRateCents((int)round((float)$rate * 100));
            $entity->setValidFrom($validFrom);
            $entities[] = $entity;
        }

        $applySurcharge = $surchargePercent !== null && $this->isSurchargeLicensed();
        if ($applySurcharge && ($surchargePercent < 0 || $surchargePercent > self::MAX_SURCHARGE_PERCENT)) {
            $errors['surchargePercent'] = [$this->l->t('Der Projektzuschlag muss zwischen 0 und %s %% liegen.', [self::MAX_SURCHARGE_PERCENT])];
        }

        $leadIds = array_values(array_unique(array_map('intval', $leadIds)));
        foreach ($leadIds as $leadId) {
            if (!isset($knownEmployees[$leadId])) {
                $errors['leadIds'] = [$this->l->t('Als Projektleitung lassen sich nur vorhandene Mitarbeitende wählen.')];
                break;
            }
        }

        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        $project->setPoNumber($poNumber);
        $project->setBudgetMinutes($budgetHours === null ? null : (int)round($budgetHours * 60));
        $project->setBudgetCents($budgetAmount === null ? null : (int)round($budgetAmount * 100));
        if ($applySurcharge) {
            $basisPoints = (int)round($surchargePercent * 100);
            $project->setSurchargeBasisPoints($basisPoints === 0 ? null : $basisPoints);
        }
        $project->setUpdatedAt(new DateTime());
        $this->projectMapper->update($project);
        $this->rateMapper->replaceForProject($projectId, $entities);
        $this->leadMapper->setLeads($projectId, $leadIds);

        $new = $this->settings($projectId);
        $this->auditLogService->logUpdate($userId, 'project_budget', $projectId, self::auditValues($old), self::auditValues($new));
        $this->checkThresholds($projectId);

        return $new;
    }

    // Stundensätze sind Lohndaten und gehören nicht ins Protokoll, das das Löschen eines Mitarbeiters überdauert.
    private static function auditValues(array $settings): array {
        $settings['rateCount'] = count($settings['rates']);
        unset($settings['rates']);
        return $settings;
    }

    /** @throws ForbiddenException|NotFoundException */
    public function usage(int $projectId): array {
        $this->requireLicense();
        return $this->computeUsage($this->project($projectId), true);
    }

    private function computeUsage(Project $project, bool $withDetail = false): array {
        $surchargeBasisPoints = $this->isSurchargeLicensed() ? $project->getSurchargeBasisPoints() : null;
        $factorBasisPoints = 10000 + ($surchargeBasisPoints ?? 0);
        $ratesByEmployee = [];
        foreach ($this->rateMapper->findForProject($project->getId()) as $rate) {
            $ratesByEmployee[$rate->getEmployeeId()][] = [$rate->getValidFrom()->format('Y-m-d'), $rate->getHourlyRateCents()];
        }
        foreach ($ratesByEmployee as &$list) {
            usort($list, static fn (array $a, array $b): int => strcmp($a[0], $b[0]));
        }
        unset($list);

        $names = [];
        if ($withDetail) {
            foreach ($this->employeeMapper->findAll() as $employee) {
                $names[$employee->getId()] = $employee->getFullName();
            }
        }

        $totalMinutes = 0;
        $totalCents = 0;
        $unratedMinutes = 0;
        $employees = [];
        $months = [];
        foreach ($this->timeEntryMapper->sumWorkMinutesByEmployeeAndDateForProject($project->getId()) as $row) {
            $rateCents = null;
            foreach ($ratesByEmployee[$row['employeeId']] ?? [] as [$from, $cents]) {
                if ($from > $row['date']) {
                    break;
                }
                $rateCents = $cents;
            }
            $cents = $rateCents === null ? 0 : (int)round($row['minutes'] * $rateCents * $factorBasisPoints / 600000);
            $unrated = $rateCents === null ? $row['minutes'] : 0;

            $totalMinutes += $row['minutes'];
            $totalCents += $cents;
            $unratedMinutes += $unrated;

            $employees[$row['employeeId']] ??= ['minutes' => 0, 'cents' => 0, 'unrated' => 0];
            $employees[$row['employeeId']]['minutes'] += $row['minutes'];
            $employees[$row['employeeId']]['cents'] += $cents;
            $employees[$row['employeeId']]['unrated'] += $unrated;

            $month = substr($row['date'], 0, 7);
            $months[$month] ??= ['minutes' => 0, 'cents' => 0];
            $months[$month]['minutes'] += $row['minutes'];
            $months[$month]['cents'] += $cents;
        }

        $budgetMinutes = $project->getBudgetMinutes();
        $budgetCents = $project->getBudgetCents();

        $employeeRows = [];
        foreach ($employees as $employeeId => $sum) {
            $employeeRows[] = [
                'employeeId' => $employeeId,
                'name' => $names[$employeeId] ?? '#' . $employeeId,
                'hours' => self::hours($sum['minutes']),
                'amount' => self::money($sum['cents']),
                'unratedHours' => self::hours($sum['unrated']),
            ];
        }
        usort($employeeRows, static fn (array $a, array $b): int => strcmp($a['name'], $b['name']));

        ksort($months);
        $monthRows = [];
        $cumMinutes = 0;
        $cumCents = 0;
        foreach ($months as $month => $sum) {
            $cumMinutes += $sum['minutes'];
            $cumCents += $sum['cents'];
            $monthRows[] = [
                'month' => $month,
                'hours' => self::hours($sum['minutes']),
                'amount' => self::money($sum['cents']),
                'cumulativeHours' => self::hours($cumMinutes),
                'cumulativeAmount' => self::money($cumCents),
                'remainingHours' => $budgetMinutes === null ? null : self::hours($budgetMinutes - $cumMinutes),
                'remainingAmount' => $budgetCents === null ? null : self::money($budgetCents - $cumCents),
            ];
        }

        $percentHours = self::percent($totalMinutes, $budgetMinutes);
        $percentAmount = self::percent($totalCents, $budgetCents);

        $summary = [
            'projectId' => $project->getId(),
            'name' => $project->getName(),
            'code' => $project->getCode(),
            'displayName' => $project->getDisplayName(),
            'isActive' => (bool)$project->getIsActive(),
            'poNumber' => $project->getPoNumber(),
            'budgetHours' => $budgetMinutes === null ? null : self::hours($budgetMinutes),
            'budgetAmount' => $budgetCents === null ? null : self::money($budgetCents),
            'usedHours' => self::hours($totalMinutes),
            'usedAmount' => self::money($totalCents),
            'unratedHours' => self::hours($unratedMinutes),
            'remainingHours' => $budgetMinutes === null ? null : self::hours($budgetMinutes - $totalMinutes),
            'remainingAmount' => $budgetCents === null ? null : self::money($budgetCents - $totalCents),
            'percentHours' => $percentHours,
            'percentAmount' => $percentAmount,
            'surchargePercent' => $surchargeBasisPoints === null ? null : $surchargeBasisPoints / 100.0,
        ];
        return $withDetail ? $summary + ['employees' => $employeeRows, 'months' => $monthRows] : $summary;
    }

    /** @param int[] $projectIds summaries only, without per-employee and per-month rows */
    public function overview(array $projectIds): array {
        $this->requireLicense();
        $wanted = array_fill_keys($projectIds, true);
        $rows = [];
        foreach ($this->projectMapper->findAll() as $project) {
            if (!isset($wanted[$project->getId()])) {
                continue;
            }
            $rows[] = $this->computeUsage($project);
        }
        return $rows;
    }

    /** @return int[] */
    public function budgetedProjectIds(): array {
        $ids = [];
        foreach ($this->projectMapper->findAll() as $project) {
            if ($project->getBudgetMinutes() !== null || $project->getBudgetCents() !== null) {
                $ids[] = $project->getId();
            }
        }
        return $ids;
    }

    /** Called after every booking change; must never break the booking itself. */
    public function projectChanged(?int $projectId): void {
        if ($projectId === null || $projectId <= 0) {
            return;
        }
        try {
            $this->checkThresholds($projectId);
        } catch (\Throwable $e) {
            $this->logger->error('Project budget check failed', ['exception' => $e, 'projectId' => $projectId]);
        }
    }

    public function checkThresholds(int $projectId): void {
        if (!$this->isLicensed()) {
            return;
        }
        $project = $this->project($projectId);
        if ($project->getBudgetMinutes() === null && $project->getBudgetCents() === null && $project->getBudgetNotifiedLevel() === null) {
            return;
        }
        $usage = $this->computeUsage($project);
        $percent = max($usage['percentHours'] ?? 0.0, $usage['percentAmount'] ?? 0.0);

        $reached = 0;
        foreach (self::LEVELS as $level) {
            if ($percent >= $level) {
                $reached = $level;
            }
        }
        $notified = $project->getBudgetNotifiedLevel() ?? 0;
        if ($reached === $notified) {
            return;
        }

        $project->setBudgetNotifiedLevel($reached === 0 ? null : $reached);
        $this->projectMapper->update($project);

        if ($reached > $notified) {
            foreach ($this->recipients($projectId) as $userId) {
                $this->notificationService->notifyProjectBudgetThreshold($userId, $projectId, $project->getDisplayName(), $reached);
            }
        }
    }

    /** @return string[] */
    private function recipients(int $projectId): array {
        $userIds = $this->permissionService->getHrManagerUserIds();
        if ($userIds === []) {
            foreach ($this->groupManager->get('admin')?->getUsers() ?? [] as $user) {
                $userIds[] = $user->getUID();
            }
        }
        $leadIds = array_fill_keys($this->leadMapper->findEmployeeIdsForProject($projectId), true);
        if ($leadIds !== []) {
            foreach ($this->employeeMapper->findAll() as $employee) {
                if (isset($leadIds[$employee->getId()]) && $employee->getUserId() !== '') {
                    $userIds[] = $employee->getUserId();
                }
            }
        }
        return array_values(array_unique($userIds));
    }

    private static function hours(int $minutes): float {
        return round($minutes / 60, 2);
    }

    private static function money(int $cents): float {
        return round($cents / 100, 2);
    }

    private static function percent(int $used, ?int $budget): ?float {
        if ($budget === null || $budget <= 0) {
            return null;
        }
        return round($used / $budget * 100, 1);
    }
}
