<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\AppInfo\Application;
use OCA\WorkTime\Db\CompanySetting;
use OCP\IConfig;
use OCP\IL10N;
use OCP\L10N\IFactory;

/**
 * Generates and stores the monthly report PDF in the configured archive folder.
 * Used both by the background job (ArchivePdfJob) and the on-demand
 * "archive now" action (#323), so the archive logic lives in one place.
 */
class ArchiveService {

    public const RESULT_CREATED = 'created';
    public const RESULT_REPLACED = 'replaced';
    public const RESULT_NOT_CONFIGURED = 'not_configured';

    public function __construct(
        private CompanySettingsService $settingsService,
        private EmployeeService $employeeService,
        private TimeEntryService $timeEntryService,
        private AbsenceService $absenceService,
        private HolidayService $holidayService,
        private OvertimeCalculationService $overtimeCalc,
        private PdfService $pdfService,
        private IFactory $l10nFactory,
        private IConfig $config,
        private ExpenseAllowanceService $expenseAllowanceService,
    ) {
    }

    /** Company record: instance language rather than the triggering user's, German if unset. */
    private function archiveL10n(): IL10N {
        foreach (['force_language', 'default_language'] as $key) {
            $configured = $this->config->getSystemValue($key, false);
            if (!is_string($configured) || $configured === '') {
                continue;
            }
            // A regional variant without its own catalog (en_GB) uses the base language.
            foreach ([$configured, explode('_', $configured)[0]] as $lang) {
                if ($this->l10nFactory->languageExists(Application::APP_ID, $lang)) {
                    return $this->l10nFactory->get(Application::APP_ID, $lang, $this->archiveLocale($lang));
                }
            }
        }
        return $this->l10nFactory->get(Application::APP_ID, 'de', $this->archiveLocale('de'));
    }

    private function archiveLocale(string $lang): string {
        $locale = $this->config->getSystemValue('default_locale', false);
        return is_string($locale) && $this->l10nFactory->localeExists($locale) ? $locale : $lang;
    }

    /**
     * Generate the monthly report PDF and store it in the archive folder.
     * Returns RESULT_CREATED / RESULT_REPLACED / RESULT_NOT_CONFIGURED.
     * Throws on generation/storage failure.
     */
    public function archiveMonth(
        int $employeeId,
        int $year,
        int $month,
        ?int $approverId = null,
        ?DateTime $approvedAt = null,
        ?DateTime $submittedAt = null
    ): string {
        $archiveUserId = $this->settingsService->get(CompanySetting::KEY_PDF_ARCHIVE_USER);
        $archivePath = $this->settingsService->get(CompanySetting::KEY_PDF_ARCHIVE_PATH);
        if (empty($archiveUserId) || empty($archivePath)) {
            return self::RESULT_NOT_CONFIGURED;
        }

        $employee = $this->employeeService->find($employeeId);
        $timeEntries = $this->timeEntryService->findByEmployeeAndMonth($employeeId, $year, $month);
        $absences = $this->absenceService->findByEmployeeAndMonth($employeeId, $year, $month);
        $holidays = $this->holidayService->findByMonth($year, $month, $employee->getFederalState());

        // For on-demand archiving the submission timestamp is not passed in; derive
        // it from the entries so the PDF footer still shows when the month was submitted.
        if ($submittedAt === null) {
            foreach ($timeEntries as $entry) {
                if ($entry->getSubmittedAt() !== null) {
                    $submittedAt = $entry->getSubmittedAt();
                    break;
                }
            }
        }

        $stats = $this->overtimeCalc->getMonthlyStats($employee, $year, $month, $timeEntries, $absences, $holidays, true);
        $stats['expenseAllowance'] = $this->expenseAllowanceService->summarize($timeEntries);
        $stats['vacationBalance'] = $this->absenceService->vacationBalanceAt($employee->getId(), (new DateTime(sprintf('%d-%02d-01', $year, $month)))->modify('last day of this month'));

        $approvalInfo = [
            'submittedBy' => $employee,
            'submittedAt' => $submittedAt,
            'approvedBy' => null,
            'approvedAt' => $approvedAt,
        ];
        if ($approverId) {
            try {
                $approvalInfo['approvedBy'] = $this->employeeService->find($approverId);
            } catch (NotFoundException) {
                // Approver not found, continue without
            }
        }

        $existed = $this->pdfService->archivedReportExists($archiveUserId, $employee, $year, $month);

        $pdfContent = $this->pdfService->generateMonthlyReport(
            $employee,
            $year,
            $month,
            $timeEntries,
            $absences,
            $holidays,
            $stats,
            $approvalInfo,
            $this->archiveL10n()
        );

        $this->pdfService->archiveMonthlyReport($archiveUserId, $employee, $year, $month, $pdfContent);

        return $existed ? self::RESULT_REPLACED : self::RESULT_CREATED;
    }
}
