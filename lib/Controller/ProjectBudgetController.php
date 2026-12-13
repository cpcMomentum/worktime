<?php

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Controller;

use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\ProjectBudgetService;
use OCA\WorkTime\Service\ReportFormatter;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\DataDownloadResponse;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IL10N;
use OCP\IRequest;

class ProjectBudgetController extends BaseController {

    public function __construct(
        IRequest $request,
        ?string $userId,
        private ProjectBudgetService $budgetService,
        private PermissionService $permissionService,
        private IL10N $l10n,
    ) {
        parent::__construct($request, $userId);
    }

    private function licenseError(): ?JSONResponse {
        if ($this->budgetService->isLicensed()) {
            return null;
        }
        return new JSONResponse(
            ['error' => $this->l10n->t('Die Budgetüberwachung ist Teil von WerkPlus und derzeit nicht aktiv.'), 'code' => 'werkplus_required', 'werkplusLimit' => true],
            Http::STATUS_FORBIDDEN,
        );
    }

    private function isHr(): bool {
        return $this->permissionService->canManageProjects($this->userId);
    }

    /** @return int[] */
    private function ledProjectIds(): array {
        $employee = $this->permissionService->getEmployeeForUser($this->userId);
        return $employee === null ? [] : $this->budgetService->leadProjectIds($employee->getId());
    }

    private function canView(int $projectId): bool {
        if ($this->isHr()) {
            return true;
        }
        $employee = $this->permissionService->getEmployeeForUser($this->userId);
        return $employee !== null && $this->budgetService->isLead($employee->getId(), $projectId);
    }

    #[NoAdminRequired]
    public function overview(): JSONResponse {
        if ($error = $this->requireAuth() ?? $this->licenseError()) {
            return $error;
        }
        $ids = $this->isHr() ? $this->budgetService->budgetedProjectIds() : $this->ledProjectIds();
        try {
            return $this->successResponse($this->budgetService->overview($ids));
        } catch (\Exception $e) {
            return $this->handleException($e, 'projectBudgetOverview');
        }
    }

    #[NoAdminRequired]
    public function usage(int $id): JSONResponse {
        if ($error = $this->requireAuth() ?? $this->licenseError()) {
            return $error;
        }
        if (!$this->canView($id)) {
            return $this->forbiddenResponse();
        }
        try {
            return $this->successResponse($this->budgetService->usage($id));
        } catch (\Exception $e) {
            return $this->handleException($e, 'projectBudgetUsage');
        }
    }

    #[NoAdminRequired]
    public function settings(int $id): JSONResponse {
        if ($error = $this->requireAuth() ?? $this->licenseError()) {
            return $error;
        }
        if (!$this->isHr()) {
            return $this->forbiddenResponse();
        }
        try {
            return $this->successResponse($this->budgetService->settings($id));
        } catch (\Exception $e) {
            return $this->handleException($e, 'projectBudgetSettings');
        }
    }

    #[NoAdminRequired]
    public function save(int $id, ?string $poNumber = null, ?float $budgetHours = null, ?float $budgetAmount = null, array $rates = [], array $leadIds = [], ?float $surchargePercent = null): JSONResponse {
        if ($error = $this->requireAuth() ?? $this->licenseError()) {
            return $error;
        }
        if (!$this->isHr()) {
            return $this->forbiddenResponse();
        }
        try {
            return $this->successResponse($this->budgetService->saveSettings($id, $poNumber, $budgetHours, $budgetAmount, $rates, $leadIds, $this->userId, $surchargePercent));
        } catch (\Exception $e) {
            return $this->handleException($e, 'projectBudgetSave');
        }
    }

    #[NoAdminRequired]
    #[NoCSRFRequired]
    public function csv(int $id): DataDownloadResponse|JSONResponse {
        if ($error = $this->requireAuth() ?? $this->licenseError()) {
            return $error;
        }
        if (!$this->canView($id)) {
            return $this->forbiddenResponse();
        }
        try {
            $usage = $this->budgetService->usage($id);
        } catch (\Exception $e) {
            return $this->handleException($e, 'projectBudgetCsv');
        }

        $formatter = new ReportFormatter($this->l10n);
        $num = static fn (?float $value): string => $value === null ? '' : $formatter->number($value, 2, false);

        $lines = [
            $this->row([$this->l10n->t('Projekt'), $usage['displayName']]),
            $this->row([$this->l10n->t('PO-Nummer'), (string)($usage['poNumber'] ?? '')]),
            $this->row([$this->l10n->t('Budget Stunden'), $num($usage['budgetHours']), $this->l10n->t('Budget Euro'), $num($usage['budgetAmount'])]),
            $this->row([$this->l10n->t('Verbraucht Stunden'), $num($usage['usedHours']), $this->l10n->t('Verbraucht Euro'), $num($usage['usedAmount'])]),
        ];
        if (($usage['surchargePercent'] ?? null) !== null) {
            $lines[] = $this->row([$this->l10n->t('Projektzuschlag (Prozent)'), $num($usage['surchargePercent'])]);
        }
        array_push($lines,
            '',
            $this->row([$this->l10n->t('Mitarbeiter'), $this->l10n->t('Stunden'), $this->l10n->t('Euro'), $this->l10n->t('Stunden ohne Satz')]),
        );
        foreach ($usage['employees'] as $employee) {
            $lines[] = $this->row([$employee['name'], $num($employee['hours']), $num($employee['amount']), $num($employee['unratedHours'])]);
        }
        $lines[] = '';
        $lines[] = $this->row([
            $this->l10n->t('Monat'), $this->l10n->t('Stunden'), $this->l10n->t('Euro'),
            $this->l10n->t('Kumuliert Stunden'), $this->l10n->t('Kumuliert Euro'),
            $this->l10n->t('Rest Stunden'), $this->l10n->t('Rest Euro'),
        ]);
        foreach ($usage['months'] as $month) {
            $lines[] = $this->row([
                $month['month'], $num($month['hours']), $num($month['amount']),
                $num($month['cumulativeHours']), $num($month['cumulativeAmount']),
                $num($month['remainingHours']), $num($month['remainingAmount']),
            ]);
        }

        $csv = "\xEF\xBB\xBF" . implode("\r\n", $lines) . "\r\n";
        $name = str_replace(' ', '_', $this->l10n->t('Projektbudget')) . '_' . preg_replace('/[^\p{L}\p{N}_-]+/u', '-', $usage['displayName']);
        return new DataDownloadResponse($csv, $name . '.csv', 'text/csv; charset=UTF-8');
    }

    /** @param string[] $cells */
    private function row(array $cells): string {
        return implode(';', array_map(static function (string $c): string {
            // Tabellenprogramme werten Zellen mit führendem =, +, - oder @ als Formel aus.
            if ($c !== '' && in_array($c[0], ['=', '+', '-', '@'], true) && !is_numeric(str_replace(',', '.', $c))) {
                $c = "'" . $c;
            }
            return '"' . str_replace('"', '""', $c) . '"';
        }, $cells));
    }
}
