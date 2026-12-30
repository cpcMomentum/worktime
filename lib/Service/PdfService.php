<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Db\ProjectMapper;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Pdf\ReportPdf;
use OCP\Files\IRootFolder;
use OCP\Files\NotFoundException as FilesNotFoundException;
use OCP\IL10N;

class PdfService {

    private const FONT_FAMILY = 'freesans';
    private const FONT_SIZE_NORMAL = 10;
    private const FONT_SIZE_SMALL = 8;
    private const FONT_SIZE_TITLE = 14;
    private const FONT_SIZE_HEADER = 12;
    private const EXPORT_HEADER_HEIGHT = 7;

    private IL10N $l;
    private ReportFormatter $fmt;

    public function __construct(
        private CompanySettingsService $settingsService,
        private IRootFolder $rootFolder,
        private ProjectMapper $projectMapper,
        private WorkScheduleService $workScheduleService,
        private IL10N $defaultL10n,
    ) {
        $this->useLanguage(null);
    }

    /** Null means the language of the current request; the archive passes its own. */
    private function useLanguage(?IL10N $l): void {
        $this->l = $l ?? $this->defaultL10n;
        $this->fmt = new ReportFormatter($this->l);
    }

    /**
     * Generate a monthly time report PDF
     *
     * @param Employee $employee
     * @param int $year
     * @param int $month
     * @param TimeEntry[] $timeEntries
     * @param Absence[] $absences
     * @param Holiday[] $holidays
     * @param array $statistics
     * @param array|null $approvalInfo Optional approval info: ['approvedBy' => Employee, 'approvedAt' => DateTime]
     * @return string PDF content
     */
    public function generateMonthlyReport(
        Employee $employee,
        int $year,
        int $month,
        array $timeEntries,
        array $absences,
        array $holidays,
        array $statistics,
        ?array $approvalInfo = null,
        ?IL10N $l = null
    ): string {
        $this->useLanguage($l);
        $startDate = new DateTime("$year-$month-01");
        $endDate = (clone $startDate)->modify('last day of this month');
        $periodLabel = $this->fmt->monthYear($year, $month);

        return $this->renderReport($employee, $periodLabel, $startDate, $endDate, $timeEntries, $absences, $holidays, $statistics, $approvalInfo, $this->l->t('Arbeitstage im Monat:'), false);
    }

    /**
     * Generate an Arbeitszeitnachweis PDF for an arbitrary inclusive [start, end]
     * range (#102 custom period, e.g. the 20th to the 20th).
     */
    public function generateRangeReport(
        Employee $employee,
        DateTime $startDate,
        DateTime $endDate,
        array $timeEntries,
        array $absences,
        array $holidays,
        array $statistics,
        ?array $approvalInfo = null,
        ?IL10N $l = null
    ): string {
        $this->useLanguage($l);
        $periodLabel = $this->fmt->date($startDate) . ' – ' . $this->fmt->date($endDate);
        return $this->renderReport($employee, $periodLabel, $startDate, $endDate, $timeEntries, $absences, $holidays, $statistics, $approvalInfo, $this->l->t('Arbeitstage im Zeitraum:'), true);
    }

    /**
     * Shared rendering for both the monthly and the custom-period timesheet.
     */
    private function renderReport(
        Employee $employee,
        string $periodLabel,
        DateTime $startDate,
        DateTime $endDate,
        array $timeEntries,
        array $absences,
        array $holidays,
        array $statistics,
        ?array $approvalInfo,
        string $workingDaysLabel,
        bool $isRange
    ): string {
        $pdf = $this->createPdf();

        // Header
        $this->addHeader($pdf, $employee, $periodLabel, $startDate, $endDate);

        // Time entries table
        $this->addTimeEntriesTable($pdf, $timeEntries, $absences, $holidays, $startDate, $endDate, $statistics['paidAbsenceByDay'] ?? [], $statistics['workingDayValues'] ?? null);

        // Absences section
        $approved = array_values(array_filter($absences, static fn (Absence $a): bool => $a->getStatus() === Absence::STATUS_APPROVED));
        $pending = array_values(array_filter($absences, static fn (Absence $a): bool => $a->getStatus() === Absence::STATUS_PENDING));
        if ($approved !== []) {
            $this->addAbsencesSection($pdf, $approved, $this->l->t('Abwesenheiten'), $startDate, $endDate, $statistics['absenceDaysById'] ?? null, $isRange);
        }
        if ($pending !== []) {
            $this->addAbsencesSection($pdf, $pending, $this->l->t('Offene Anträge, zählen noch nicht'), $startDate, $endDate, null, $isRange);
        }

        // Summary
        $this->addSummary($pdf, $employee, $statistics, $workingDaysLabel, $isRange);

        if (($statistics['surcharges'] ?? []) !== []) {
            $this->addSurcharges($pdf, $statistics['surcharges'], $this->surchargeNote($statistics));
        }

        if (isset($statistics['vacationBalance']['year'])) {
            $this->addVacationBalance($pdf, $statistics['vacationBalance']);
        }

        // Signature section
        $this->addSignatureSection($pdf);

        // Approval info section (if provided)
        if ($approvalInfo !== null) {
            $this->addApprovalInfoSection($pdf, $approvalInfo);
        }

        return $pdf->Output('', 'S');
    }

    /**
     * Generate a project evaluation PDF (#57): individual bookings over a period,
     * usable as a customer proof. Landscape for the wide table.
     *
     * @param string $label Period label (e.g. "06/2026", "Q2 2026", "2026")
     * @param array<array{date: string, projectName: ?string, customer: ?string, employeeName: ?string, minutes: int, description: ?string, isBillable: bool}> $entries
     * @param array{totalMinutes: int, billableMinutes: int} $totals
     * @return string PDF content
     */
    public function generateProjectEvaluation(string $label, array $entries, array $totals, array $filter = [], ?IL10N $l = null, int $absenceMinutes = 0): string {
        $this->useLanguage($l);
        $pdf = new ReportPdf('L', 'mm', 'A4', true, 'UTF-8', false);
        $companyName = $this->settingsService->getCompanyName() ?: $this->l->t('Projektauswertung');
        $pdf->SetCreator('WorkTime Nextcloud App');
        $pdf->SetAuthor($companyName);
        $pdf->SetTitle($this->l->t('Projektauswertung'));
        $pdf->setPrintHeader(false);
        $pdf->setPrintFooter(true);
        $pdf->setFooterFont([self::FONT_FAMILY, '', self::FONT_SIZE_SMALL]);
        $pdf->setFooterMargin(10);
        $pdf->SetMargins(15, 15, 15);
        $pdf->SetAutoPageBreak(true, 20);
        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);
        $pdf->AddPage();

        if ($this->settingsService->getCompanyName()) {
            $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_TITLE);
            $pdf->Cell(0, 10, $companyName, 0, 1, 'C');
            $pdf->Ln(1);
        }
        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_HEADER);
        $pdf->Cell(0, 8, $this->l->t('Projektauswertung'), 0, 1, 'C');
        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);
        $pdf->Cell(0, 6, $label, 0, 1, 'C');
        $this->addFilterContext($pdf, $filter);
        $pdf->Ln(4);

        // Column widths (landscape A4 content width ~267mm)
        $cols = [
            [$this->l->t('Datum'), 19, 'L'],
            [$this->l->t('Zeit'), 21, 'L'],
            [$this->l->t('Projekt'), 50, 'L'],
            [$this->l->t('Kunde'), 36, 'L'],
            [$this->l->t('Mitarbeiter'), 36, 'L'],
            [$this->l->t('Stunden'), 18, 'R'],
            [$this->l->t('Tätigkeit'), 87, 'L'],
        ];
        $labelWidth = array_sum(array_column(array_slice($cols, 0, 5), 1));
        $hoursWidth = $cols[5][1];
        $descriptionWidth = $cols[6][1];

        $this->renderExportHeader($pdf, $cols);
        $margins = $pdf->getMargins();
        $maxRowHeight = $pdf->getPageHeight() - $pdf->getBreakMargin() - $margins['top'] - self::EXPORT_HEADER_HEIGHT;

        foreach ($entries as $entry) {
            $date = $this->fmt->date(new DateTime($entry['date']));
            $start = $entry['startTime'] ?? null;
            $end = $entry['endTime'] ?? null;
            $time = ($start !== null && $start !== '' && $end !== null && $end !== '') ? $start . '–' . $end : '–';
            $row = [
                $date,
                $time,
                $entry['projectName'] ?? $this->l->t('Kein Projekt'),
                $entry['customer'] ?? '',
                $entry['employeeName'] ?? '',
                $this->minutesToHours($entry['minutes']),
                $entry['description'] ?? '',
            ];
            $row = array_map($this->singleLine(...), $row);
            foreach ($this->splitToHeight($pdf, $row[6], $descriptionWidth, $maxRowHeight) as $part => $description) {
                $cells = $part === 0 ? $row : array_fill(0, 7, '');
                $cells[6] = $description;
                $this->renderExportRow($pdf, $cols, $cells);
            }
        }

        // Totals
        $this->ensureExportSpace($pdf, $cols, $absenceMinutes > 0 ? 14 : 7);
        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_SMALL);
        $pdf->Cell($labelWidth, 7, $this->l->t('Gesamt'), 1, 0, 'R');
        $pdf->Cell($hoursWidth, 7, $this->minutesToHours($totals['totalMinutes']), 1, 0, 'R');
        $pdf->Cell($descriptionWidth, 7, '', 1, 0, 'L');
        $pdf->Ln();
        if ($absenceMinutes > 0) {
            $pdf->Cell($labelWidth, 7, $this->l->t('Abwesenheit'), 1, 0, 'R');
            $pdf->Cell($hoursWidth, 7, $this->minutesToHours($absenceMinutes), 1, 0, 'R');
            $pdf->Cell($descriptionWidth, 7, '', 1, 0, 'L');
            $pdf->Ln();
        }

        return $pdf->Output('', 'S');
    }

    /** @param list<array{0: string, 1: int, 2: string}> $cols label, width in mm, alignment */
    private function renderExportHeader(ReportPdf $pdf, array $cols): void {
        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_SMALL);
        $pdf->SetFillColor(240, 240, 240);
        foreach ($cols as $col) {
            $pdf->Cell($col[1], self::EXPORT_HEADER_HEIGHT, $col[0], 1, 0, $col[2], true);
        }
        $pdf->Ln();
        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_SMALL);
    }

    /** @param list<array{0: string, 1: int, 2: string}> $cols */
    private function ensureExportSpace(ReportPdf $pdf, array $cols, float $neededMm): void {
        $page = $pdf->getPage();
        $this->ensureSpace($pdf, $neededMm);
        if ($pdf->getPage() !== $page) {
            $this->renderExportHeader($pdf, $cols);
        }
    }

    /**
     * Render one row of the project export; the tallest cell dictates the row height.
     *
     * @param list<array{0: string, 1: int, 2: string}> $cols
     * @param list<string> $cells
     */
    private function renderExportRow(ReportPdf $pdf, array $cols, array $cells): void {
        $height = 0.0;
        foreach ($cols as $i => $col) {
            $height = max($height, $this->exportRowHeight($pdf, $cells[$i], $col[1]));
        }
        $this->ensureExportSpace($pdf, $cols, $height);
        foreach ($cols as $i => $col) {
            if ($cells[$i] === '') {
                $pdf->Cell($col[1], $height, '', 1, 0);
                continue;
            }
            $pdf->MultiCell($col[1], $height, $cells[$i], 1, $col[2], false, 0, '', '', true, 0, false, true, $height, 'M');
        }
        $pdf->Ln($height);
    }

    private function exportRowHeight(ReportPdf $pdf, string $text, float $width): float {
        $single = 6.0;
        $height = $this->calculateRowHeight($pdf, $text, $width, $single);
        return $height > $single ? $height + 1.0 : $height;
    }

    /**
     * Split a text that would be taller than $maxHeight into parts that fit, at a space where possible.
     *
     * @return non-empty-list<string>
     */
    private function splitToHeight(ReportPdf $pdf, string $text, float $width, float $maxHeight): array {
        $parts = [];
        while ($this->exportRowHeight($pdf, $text, $width) > $maxHeight) {
            $fits = 1;
            $tooLong = mb_strlen($text);
            while ($tooLong - $fits > 1) {
                $middle = intdiv($fits + $tooLong, 2);
                if ($this->exportRowHeight($pdf, mb_substr($text, 0, $middle), $width) <= $maxHeight) {
                    $fits = $middle;
                } else {
                    $tooLong = $middle;
                }
            }
            $space = mb_strrpos(mb_substr($text, 0, $fits + 1), ' ');
            $cut = $space !== false && $space > 0 ? $space : $fits;
            $parts[] = mb_substr($text, 0, $cut);
            $text = ltrim(mb_substr($text, $cut));
        }
        if ($text !== '' || $parts === []) {
            $parts[] = $text;
        }
        return $parts;
    }

    /**
     * Generate an aggregated project evaluation PDF (#57): hours per employee
     * over a period, for the current selection. Portrait.
     *
     * @param array<array{name: string, minutes: int}> $rows
     * @return string PDF content
     */
    public function generateProjectAggregate(string $label, array $rows, int $totalMinutes, array $filter = [], ?IL10N $l = null, bool $withAbsence = false): string {
        $this->useLanguage($l);
        $pdf = new ReportPdf('P', 'mm', 'A4', true, 'UTF-8', false);
        $companyName = $this->settingsService->getCompanyName() ?: $this->l->t('Projektauswertung');
        $pdf->SetCreator('WorkTime Nextcloud App');
        $pdf->SetAuthor($companyName);
        $pdf->SetTitle($this->l->t('Projektauswertung'));
        $pdf->setPrintHeader(false);
        $pdf->setPrintFooter(true);
        $pdf->setFooterFont([self::FONT_FAMILY, '', self::FONT_SIZE_SMALL]);
        $pdf->setFooterMargin(10);
        $pdf->SetMargins(15, 15, 15);
        $pdf->SetAutoPageBreak(true, 20);
        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);
        $pdf->AddPage();

        if ($this->settingsService->getCompanyName()) {
            $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_TITLE);
            $pdf->Cell(0, 10, $companyName, 0, 1, 'C');
            $pdf->Ln(1);
        }
        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_HEADER);
        $pdf->Cell(0, 8, $this->l->t('Projektauswertung'), 0, 1, 'C');
        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);
        $pdf->Cell(0, 6, $label, 0, 1, 'C');
        $this->addFilterContext($pdf, $filter);
        $pdf->Ln(4);

        // Portrait A4 content width ~180mm: 110 + 35 + 35 (with absence column 80 + 35 + 30 + 35)
        $nameWidth = $withAbsence ? 80 : 110;
        $shareWidth = $withAbsence ? 30 : 35;
        $total = max(1, $totalMinutes);
        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_SMALL);
        $pdf->SetFillColor(240, 240, 240);
        $pdf->Cell($nameWidth, 7, $this->l->t('Mitarbeiter'), 1, 0, 'L', true);
        $pdf->Cell(35, 7, $this->l->t('Stunden'), 1, 0, 'R', true);
        $pdf->Cell($shareWidth, 7, $this->l->t('Anteil'), 1, 0, 'R', true);
        if ($withAbsence) {
            $pdf->Cell(35, 7, $this->l->t('Abwesenheit'), 1, 0, 'R', true);
        }
        $pdf->Ln();

        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_SMALL);
        $absenceTotal = 0;
        foreach ($rows as $row) {
            $pct = round($row['minutes'] / $total * 100);
            $pdf->Cell($nameWidth, 6, $this->truncate($row['name'], $nameWidth), 1, 0, 'L');
            $pdf->Cell(35, 6, $this->minutesToHours($row['minutes']), 1, 0, 'R');
            $pdf->Cell($shareWidth, 6, $pct . ' %', 1, 0, 'R');
            if ($withAbsence) {
                $absenceTotal += $row['absenceMinutes'] ?? 0;
                $pdf->Cell(35, 6, $this->minutesToHours($row['absenceMinutes'] ?? 0), 1, 0, 'R');
            }
            $pdf->Ln();
        }

        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_SMALL);
        $pdf->Cell($nameWidth, 7, $this->l->t('Gesamt'), 1, 0, 'R');
        $pdf->Cell(35, 7, $this->minutesToHours($totalMinutes), 1, 0, 'R');
        $pdf->Cell($shareWidth, 7, '100 %', 1, 0, 'R');
        if ($withAbsence) {
            $pdf->Cell(35, 7, $this->minutesToHours($absenceTotal), 1, 0, 'R');
        }
        $pdf->Ln();

        return $pdf->Output('', 'S');
    }

    private function minutesToHours(int $minutes): string {
        $h = intdiv($minutes, 60);
        $m = $minutes % 60;
        return sprintf('%d:%02d', $h, $m);
    }

    /**
     * Render the filter context (which projects/employees the report covers)
     * under the title, so an exported PDF is self-documenting.
     *
     * @param array{projects?: string, employees?: string} $filter
     */
    private function addFilterContext(ReportPdf $pdf, array $filter): void {
        if (empty($filter)) {
            return;
        }
        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_SMALL);
        $pdf->SetTextColor(90, 90, 90);
        $pdf->Cell(0, 5, $this->l->t('Projekte: %s', [$filter['projects'] ?? $this->l->t('Alle')]), 0, 1, 'C');
        $pdf->Cell(0, 5, $this->l->t('Mitarbeitende: %s', [$filter['employees'] ?? $this->l->t('Alle')]), 0, 1, 'C');
        $pdf->SetTextColor(0, 0, 0);
    }

    private function singleLine(string $text): string {
        return preg_replace('/\s*[\r\n]+\s*/u', ' ', $text) ?? $text;
    }

    private function truncate(string $text, float $widthMm): string {
        // Rough character budget for the small font at the given column width.
        $max = (int)max(4, $widthMm / 1.7);
        $text = $this->singleLine($text);
        if (mb_strlen($text) <= $max) {
            return $text;
        }
        return mb_substr($text, 0, $max - 1) . '…';
    }

    /**
     * Create and configure the PDF instance
     */
    private function createPdf(): ReportPdf {
        $pdf = new ReportPdf('P', 'mm', 'A4', true, 'UTF-8', false);

        // Set document information
        $companyName = $this->settingsService->getCompanyName() ?: $this->l->t('Arbeitszeitnachweis');
        $pdf->SetCreator('WorkTime Nextcloud App');
        $pdf->SetAuthor($companyName);
        $pdf->SetTitle($this->l->t('Arbeitszeitnachweis'));

        // Remove default header/footer
        $pdf->setPrintHeader(false);
        $pdf->setPrintFooter(true);

        // Set footer
        $pdf->setFooterFont([self::FONT_FAMILY, '', self::FONT_SIZE_SMALL]);
        $pdf->setFooterMargin(10);

        // Set margins
        $pdf->SetMargins(15, 15, 15);
        $pdf->SetAutoPageBreak(true, 25);

        // Set default font
        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);

        // Add page
        $pdf->AddPage();

        return $pdf;
    }

    /**
     * Add header with company name and employee info
     */
    private function addHeader(ReportPdf $pdf, Employee $employee, string $periodLabel, DateTime $periodStart, DateTime $periodEnd): void {
        $companyName = $this->settingsService->getCompanyName();

        // Company name
        if ($companyName) {
            $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_TITLE);
            $pdf->Cell(0, 10, $companyName, 0, 1, 'C');
            $pdf->Ln(2);
        }

        // Title
        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_HEADER);
        $pdf->Cell(0, 8, $this->l->t('Arbeitszeitnachweis'), 0, 1, 'C');

        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);
        $pdf->Cell(0, 6, $periodLabel, 0, 1, 'C');
        $pdf->Ln(5);

        // Employee info
        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_NORMAL);
        $pdf->Cell(40, 6, $this->l->t('Mitarbeiter:'), 0, 0);
        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);
        $pdf->Cell(0, 6, $employee->getFullName(), 0, 1);

        if ($employee->getPersonnelNumber()) {
            $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_NORMAL);
            $pdf->Cell(40, 6, $this->l->t('Personalnummer:'), 0, 0);
            $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);
            $pdf->Cell(0, 6, $employee->getPersonnelNumber(), 0, 1);
        }

        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_NORMAL);
        $pdf->Cell(40, 6, $this->l->t('Wochenstunden:'), 0, 0);
        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);
        // Wochenstunden der im Berichtszeitraum gültigen Arbeitszeitprofile anzeigen,
        // nicht das aktuelle Mitarbeiter-Feld – sonst weicht der Kopf bei mehreren
        // Profilen von der zeitraumgültigen Soll-Berechnung ab (#356).
        $weeklyHours = array_map(
            fn (float $hours): string => $this->fmt->number($hours, round($hours, 1) === $hours ? 1 : 2),
            $this->workScheduleService->getWeeklyHoursForPeriod($employee, $periodStart, $periodEnd),
        );
        $pdf->Cell(0, 6, $weeklyHours === [] ? '–' : $this->l->t('%s Std.', [implode(' → ', $weeklyHours)]), 0, 1);

        $pdf->Ln(5);
    }

    /**
     * Add time entries table
     */
    private function addTimeEntriesTable(ReportPdf $pdf, array $timeEntries, array $absences, array $holidays, DateTime $startDate, DateTime $endDate, array $dayCredits = [], ?array $workingDayValues = null): void {
        // Project id -> name lookup (including inactive projects for historical entries).
        $projectNames = [];
        foreach ($this->projectMapper->findAll() as $project) {
            $projectNames[$project->getId()] = $project->getName();
        }

        $rows = $this->buildDayRowsBetween($timeEntries, $absences, $holidays, $startDate, $endDate, $projectNames, $dayCredits, $workingDayValues);

        // Table header
        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_SMALL);
        $pdf->SetFillColor(230, 230, 230);

        $pdf->Cell(22, 7, $this->l->t('Datum'), 1, 0, 'C', true);
        $pdf->Cell(12, 7, $this->l->t('Tag'), 1, 0, 'C', true);
        $pdf->Cell(17, 7, $this->l->t('Beginn'), 1, 0, 'C', true);
        $pdf->Cell(17, 7, $this->l->t('Ende'), 1, 0, 'C', true);
        $pdf->Cell(17, 7, $this->l->t('Pause'), 1, 0, 'C', true);
        $pdf->Cell(20, 7, $this->l->t('Arbeitszeit'), 1, 0, 'C', true);
        $pdf->Cell(28, 7, $this->l->t('Projekt'), 1, 0, 'C', true);
        $pdf->Cell(0, 7, $this->l->t('Bemerkung'), 1, 1, 'C', true);

        // Table body
        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_SMALL);
        foreach ($rows as $row) {
            if ($row['fill']) {
                $pdf->SetFillColor(245, 245, 245);
            }
            $this->renderTimeEntryRow(
                $pdf, $row['date'], $row['day'], $row['start'], $row['end'],
                $row['break'], $row['work'], $row['project'], $row['note'], $row['fill']
            );
        }

        $pdf->Ln(5);
    }

    /**
     * Build the ordered list of day rows for the monthly overview (#318).
     *
     * Every calendar day of the month produces at least one row so the overview
     * is gap-free:
     *  - days with bookings → one row per booking (plus a marker row for a
     *    genuine half-day absence on the same day);
     *  - full-day absence days → the absence type;
     *  - holidays → "Feiertag: …";
     *  - regular workdays without a booking → blank time cells (a visible gap);
     *  - weekends without anything → dashes and no label.
     *
     * Pure (no PDF/DB side effects) so it can be unit-tested.
     *
     * @param TimeEntry[] $timeEntries
     * @param Absence[] $absences
     * @param Holiday[] $holidays
     * @param array<int, string> $projectNames id => name
     * @return list<array{date: string, day: string, start: string, end: string, break: string, work: string, project: string, note: string, fill: bool}>
     */
    private function buildDayRows(array $timeEntries, array $absences, array $holidays, int $year, int $month, array $projectNames): array {
        $startDate = new DateTime("$year-$month-01");
        $endDate = (clone $startDate)->modify('last day of this month');
        return $this->buildDayRowsBetween($timeEntries, $absences, $holidays, $startDate, $endDate, $projectNames);
    }

    /**
     * Same as buildDayRows() but for an arbitrary inclusive [start, end] range
     * (#102 custom-period timesheet). Pure (no PDF/DB side effects).
     *
     * @param TimeEntry[] $timeEntries
     * @param Absence[] $absences
     * @param Holiday[] $holidays
     * @param array<int, string> $projectNames id => name
     * @param array<string, int> $dayCredits Y-m-d => dem Ist gutgeschriebene Minuten (#833)
     * @param array<string, float>|null $workingDayValues Y-m-d => Arbeitstag-Wert; null = Mo-Fr ohne Feiertag
     * @return list<array{date: string, day: string, start: string, end: string, break: string, work: string, project: string, note: string, fill: bool}>
     */
    private function buildDayRowsBetween(array $timeEntries, array $absences, array $holidays, DateTime $startDate, DateTime $endDate, array $projectNames, array $dayCredits = [], ?array $workingDayValues = null): array {
        // Holiday lookup
        $holidayDates = [];
        foreach ($holidays as $holiday) {
            $holidayDates[$holiday->getDate()->format('Y-m-d')] = $holiday->getName();
        }

        // Only working days carry the absence; rejected/cancelled ones did not happen.
        $absencesByDate = [];
        foreach ($absences as $absence) {
            if (in_array($absence->getStatus(), [Absence::STATUS_REJECTED, Absence::STATUS_CANCELLED], true)) {
                continue;
            }
            $cursor = clone $absence->getStartDate();
            $absenceEnd = $absence->getEndDate();
            while ($cursor <= $absenceEnd) {
                $key = $cursor->format('Y-m-d');
                $isAbsenceDay = $workingDayValues !== null
                    ? ($workingDayValues[$key] ?? 0) > 0
                    : (int)$cursor->format('N') <= 5 && !isset($holidayDates[$key]);
                if ($isAbsenceDay) {
                    $absencesByDate[$key] = $absence;
                }
                $cursor->modify('+1 day');
            }
        }

        // Entries by date
        $entriesByDate = [];
        foreach ($timeEntries as $entry) {
            $entriesByDate[$entry->getDate()->format('Y-m-d')][] = $entry;
        }

        $rows = [];
        $current = clone $startDate;

        while ($current <= $endDate) {
            $dateStr = $current->format('Y-m-d');
            $dayOfWeek = (int)$current->format('N');
            $isWeekend = $dayOfWeek > 5;
            $isHoliday = isset($holidayDates[$dateStr]);
            $fill = $isWeekend || $isHoliday;

            $date = $this->fmt->date($current);
            $day = $this->fmt->weekday($current);

            $absence = $absencesByDate[$dateStr] ?? null;
            $credit = $dayCredits[$dateStr] ?? 0;
            $absenceLabel = '';
            if ($absence !== null) {
                $typeLabel = Absence::typeLabel($this->l, (string)$absence->getType());
                if ($absence->getAbsenceMinutes() !== null) {
                    // #625: stundenweise Krank -> Stundenzahl statt "halber Tag".
                    $absenceLabel = $typeLabel . ' (' . $this->fmt->number($absence->getAbsenceMinutes() / 60, 2) . ' h)';
                } else {
                    $absenceLabel = $absence->isHalfDay() ? $this->l->t('%s (halber Tag)', [$typeLabel]) : $typeLabel;
                }
            }

            if (isset($entriesByDate[$dateStr])) {
                $hasEmergency = false;
                foreach ($entriesByDate[$dateStr] as $entry) {
                    $note = $entry->getDescription() ?? '';
                    if ($entry->isEmergency()) {
                        // #626: Notarbeit klar kennzeichnen; ausstehende Freigabe markieren.
                        $hasEmergency = true;
                        $marker = $entry->isEmergencyApproved() ? $this->l->t('Notarbeit') : $this->l->t('Notarbeit (wartet auf Freigabe)');
                        $note = $note !== '' ? $marker . ': ' . $note : $marker;
                    }
                    $rows[] = [
                        'date' => $date,
                        'day' => $day,
                        'start' => $entry->getStartTime()->format('H:i'),
                        'end' => $entry->getEndTime()->format('H:i'),
                        'break' => $this->formatMinutes($entry->getBreakMinutes()),
                        'work' => $this->formatMinutes($entry->getWorkMinutes()),
                        'project' => $entry->getProjectId() !== null ? ($projectNames[$entry->getProjectId()] ?? '') : '',
                        'note' => $note,
                        'fill' => $fill,
                    ];
                    $date = ''; // Clear for subsequent entries on the same day
                    $day = '';
                }
                // Only a genuine half-day absence is shown alongside a booking
                // (morning work + afternoon off). A full-day absence never
                // coexists with a booking in valid data, so we don't add a
                // marker row there to avoid a confusing "worked + absent" day.
                // #625: stundenweise Krank koexistiert mit gebuchter Arbeit — die
                // Krank-Zeile ergaenzt die Arbeitszeilen (wie beim Halbtag).
                // #626: an einem Notarbeit-Tag ergaenzt die (volle) Urlaubszeile die
                // Arbeitszeilen, damit "Urlaub + Notarbeit" im Report sichtbar bleibt.
                if ($absence !== null && ($absence->isHalfDay() || $absence->getAbsenceMinutes() !== null || $hasEmergency)) {
                    $rows[] = $this->markerRow($date, $day, $absenceLabel, $fill, $credit);
                }
            } elseif ($absence !== null) {
                // Absence day (#318): show the type directly in the day row.
                $rows[] = $this->markerRow($date, $day, $absenceLabel, $fill, $credit);
            } elseif ($isHoliday) {
                $rows[] = $this->markerRow($date, $day, $this->l->t('Feiertag: %s', [$holidayDates[$dateStr]]), $fill);
            } elseif (!$isWeekend) {
                // Regular workday without entry: blank cells signal a gap
                // (a missing booking that may need attention).
                $rows[] = [
                    'date' => $date, 'day' => $day, 'start' => '', 'end' => '',
                    'break' => '', 'work' => '', 'project' => '', 'note' => '', 'fill' => $fill,
                ];
            } else {
                // Weekend without entry/absence: show the day so the overview is
                // gap-free (#318), with dashes and no label — the "Sa"/"So" day
                // and grey shading already mark it as a non-working day.
                $rows[] = $this->markerRow($date, $day, '', $fill);
            }

            $current->modify('+1 day');
        }

        return $rows;
    }

    /**
     * A non-working day row: dashes in the time columns plus an optional note.
     *
     * @return array{date: string, day: string, start: string, end: string, break: string, work: string, project: string, note: string, fill: bool}
     */
    private function markerRow(string $date, string $day, string $note, bool $fill, int $creditMinutes = 0): array {
        return [
            'date' => $date, 'day' => $day, 'start' => '-', 'end' => '-',
            'break' => '-', 'work' => $creditMinutes > 0 ? $this->formatMinutes($creditMinutes) : '-',
            'project' => '', 'note' => $note, 'fill' => $fill,
        ];
    }

    /**
     * Move to the next page if the given block height would not fit in the
     * remaining space on the current page. Keeps a section (heading + content)
     * from being orphaned across a page break (#318).
     */
    private function ensureSpace(ReportPdf $pdf, float $neededMm): void {
        if ($pdf->GetY() + $neededMm > $pdf->getPageHeight() - $pdf->getBreakMargin()) {
            $pdf->AddPage();
        }
    }

    /**
     * Add absences section
     */
    private function addAbsencesSection(ReportPdf $pdf, array $absences, string $heading, DateTime $startDate, DateTime $endDate, ?array $daysInPeriod, bool $isRange): void {
        // Keep heading + table header + at least the first rows together.
        $this->ensureSpace($pdf, 14 + min(count($absences), 3) * 6 + 5);

        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_NORMAL);
        $pdf->Cell(0, 8, $heading, 0, 1);

        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_SMALL);
        $pdf->SetFillColor(230, 230, 230);
        $pdf->Cell(30, 6, $this->l->t('Zeitraum'), 1, 0, 'C', true);
        $pdf->Cell(20, 6, $this->l->t('Tage'), 1, 0, 'C', true);
        $pdf->Cell(30, 6, $this->l->t('Art'), 1, 0, 'C', true);
        $pdf->Cell(25, 6, $this->l->t('Status'), 1, 0, 'C', true);
        $pdf->Cell(0, 6, $this->l->t('Bemerkung'), 1, 1, 'C', true);

        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_SMALL);

        foreach ($absences as $absence) {
            $period = $this->fmt->dayMonth($absence->getStartDate()) . ' - ' . $this->fmt->dayMonth($absence->getEndDate());
            $days = $this->fmt->number((float)$absence->getDays(), 1);
            $note = $absence->getNote() ?? '';

            $inPeriod = $daysInPeriod !== null && $absence->getId() !== null ? ($daysInPeriod[$absence->getId()] ?? 0.0) : null;
            if ($inPeriod !== null) {
                $days = $this->fmt->number((float)$inPeriod, 1);
                $beyond = $absence->getStartDate() < $startDate || $absence->getEndDate() > $endDate;
                if ($beyond) {
                    $total = $this->formatDayCount((float)$absence->getDays());
                    $count = $this->formatDayCount((float)$inPeriod);
                    $totalText = (float)$absence->getDays() === 1.0
                        ? $this->l->t('Gesamt: %s Tag', [$total])
                        : $this->l->t('Gesamt: %s Tage', [$total]);
                    $partText = (float)$inPeriod === 1.0
                        ? ($isRange ? $this->l->t('davon im Zeitraum: %s Tag', [$count]) : $this->l->t('davon im Monat: %s Tag', [$count]))
                        : ($isRange ? $this->l->t('davon im Zeitraum: %s Tage', [$count]) : $this->l->t('davon im Monat: %s Tage', [$count]));
                    $subtotal = $totalText . ', ' . $partText;
                    $note = $note === '' ? $subtotal : $subtotal . "\n" . $note;
                }
            }

            $statusTranslation = [
                Absence::STATUS_PENDING => $this->l->t('Ausstehend'),
                Absence::STATUS_APPROVED => $this->l->t('Genehmigt'),
                Absence::STATUS_REJECTED => $this->l->t('Abgelehnt'),
                Absence::STATUS_CANCELLED => $this->l->t('Storniert'),
            ];
            $status = $statusTranslation[$absence->getStatus()] ?? $absence->getStatus();

            $this->renderAbsenceRow($pdf, $period, $days, Absence::typeLabel($this->l, (string)$absence->getType()), $status, $note);
        }

        $pdf->Ln(5);
    }

    /**
     * Width of the note column = page width minus margins and the sum of the fixed columns.
     */
    private function getNoteCellWidth(ReportPdf $pdf, float $fixedColumnsWidth): float {
        $margins = $pdf->getMargins();
        return $pdf->getPageWidth() - $margins['left'] - $margins['right'] - $fixedColumnsWidth;
    }

    /**
     * Calculate the row height needed so a wrapping note fits, with $minHeight as the floor.
     */
    private function calculateRowHeight(ReportPdf $pdf, string $note, float $noteWidth, float $minHeight = 6.0): float {
        if ($note === '') {
            return $minHeight;
        }
        return max($minHeight, $pdf->getStringHeight($noteWidth, $note));
    }

    // MultiCell() draws no frame or fill without text, so empty notes use Cell().
    private function renderNoteCell(ReportPdf $pdf, float $width, float $height, string $note, bool $fill): void {
        if ($note === '') {
            $pdf->Cell($width, $height, '', 1, 1, 'L', $fill, '', 0, false, 'T', 'M');
            return;
        }
        $pdf->MultiCell($width, $height, $note, 1, 'L', $fill, 1, '', '', true, 0, false, true, 0, 'M');
    }

    /**
     * Render one row of the time entries table; the note column wraps and dictates row height.
     */
    private function renderTimeEntryRow(
        ReportPdf $pdf,
        string $date,
        string $day,
        string $start,
        string $end,
        string $break,
        string $work,
        string $project,
        string $note,
        bool $fill
    ): void {
        $noteWidth = $this->getNoteCellWidth($pdf, 133.0);
        $rowHeight = $this->calculateRowHeight($pdf, $note, $noteWidth);

        $pdf->Cell(22, $rowHeight, $date, 1, 0, 'C', $fill, '', 0, false, 'T', 'M');
        $pdf->Cell(12, $rowHeight, $day, 1, 0, 'C', $fill, '', 0, false, 'T', 'M');
        $pdf->Cell(17, $rowHeight, $start, 1, 0, 'C', $fill, '', 0, false, 'T', 'M');
        $pdf->Cell(17, $rowHeight, $end, 1, 0, 'C', $fill, '', 0, false, 'T', 'M');
        $pdf->Cell(17, $rowHeight, $break, 1, 0, 'C', $fill, '', 0, false, 'T', 'M');
        $pdf->Cell(20, $rowHeight, $work, 1, 0, 'C', $fill, '', 0, false, 'T', 'M');
        $pdf->Cell(28, $rowHeight, $this->truncate($project, 28), 1, 0, 'L', $fill, '', 0, false, 'T', 'M');
        $this->renderNoteCell($pdf, $noteWidth, $rowHeight, $note, $fill);
    }

    /**
     * Render one row of the absences table; the note column wraps and dictates row height.
     */
    private function renderAbsenceRow(
        ReportPdf $pdf,
        string $period,
        string $days,
        string $type,
        string $status,
        string $note,
        bool $fill = false
    ): void {
        $noteWidth = $this->getNoteCellWidth($pdf, 105.0);
        $rowHeight = $this->calculateRowHeight($pdf, $note, $noteWidth);

        $pdf->Cell(30, $rowHeight, $period, 1, 0, 'C', $fill, '', 0, false, 'T', 'M');
        $pdf->Cell(20, $rowHeight, $days, 1, 0, 'C', $fill, '', 0, false, 'T', 'M');
        $pdf->Cell(30, $rowHeight, $type, 1, 0, 'L', $fill, '', 0, false, 'T', 'M');
        $pdf->Cell(25, $rowHeight, $status, 1, 0, 'C', $fill, '', 0, false, 'T', 'M');
        $this->renderNoteCell($pdf, $noteWidth, $rowHeight, $note, $fill);
    }

    /** @return array{0: string, 1: string, 2: string}|null label, hours and explanation when part of the period lies before the time balance start */
    private function beforeTimeBalanceLines(array $statistics): ?array {
        $start = $statistics['timeBalanceStartDate'] ?? null;
        $minutes = (int)($statistics['minutesBeforeTimeBalance'] ?? 0);
        if ($start === null || ($minutes === 0 && empty($statistics['beforeTimeBalance']) && empty($statistics['startsWithinPeriod']))) {
            return null;
        }
        return [
            $this->l->t('Erfasst vor Beginn des Stundenkontos:'),
            $this->formatMinutes($minutes),
            $this->l->t('Das Stundenkonto beginnt am %s. Soll, Ist und Überstunden zählen erst ab diesem Tag.', [$this->fmt->date(new DateTime($start))]),
        ];
    }

    private function surchargeNote(array $statistics): ?string {
        $credited = (int)($statistics['surchargeCreditedMinutes'] ?? 0);
        $startsLater = !empty($statistics['beforeTimeBalance']) || !empty($statistics['startsWithinPeriod']);
        if ($startsLater && $credited < (int)($statistics['surchargeMinutes'] ?? 0)) {
            return $this->l->t('Das Stundenkonto beginnt am %s. Zuschläge davor werden nicht gutgeschrieben.', [$this->fmt->date(new DateTime($statistics['timeBalanceStartDate']))]);
        }
        return $credited > 0 ? null : $this->l->t('Zuschläge nicht gutgeschrieben, nur für die Lohnabrechnung.');
    }

    /**
     * Add summary section
     */
    private function addSummary(ReportPdf $pdf, Employee $employee, array $statistics, string $workingDaysLabel, bool $isRange): void {
        // Keep the whole summary block on one page.
        $included = (int)($statistics['includedOvertimeMinutes'] ?? 0);
        $credited = (int)($statistics['surchargeCreditedMinutes'] ?? 0);
        $beforeBalance = $this->beforeTimeBalanceLines($statistics);
        $this->ensureSpace($pdf, 54 + ($included > 0 ? 14 : 0) + ($credited > 0 ? 6 : 0) + ($beforeBalance !== null ? 14 : 0));

        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_NORMAL);
        $pdf->Cell(0, 8, $this->l->t('Zusammenfassung'), 0, 1);

        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);

        // Left column
        $pdf->Cell(50, 6, $workingDaysLabel, 0, 0);
        $pdf->Cell(30, 6, $this->formatDayCount((float)$statistics['workingDays']), 0, 0);
        $pdf->Cell(50, 6, $this->l->t('Feiertage:'), 0, 0);
        $pdf->Cell(0, 6, $this->formatDayCount((float)$statistics['holidayCount']), 0, 1);

        $pdf->Cell(50, 6, $this->l->t('Abwesenheitstage:'), 0, 0);
        $pdf->Cell(30, 6, $this->fmt->number((float)$statistics['absenceDays'], 1), 0, 0);
        $pdf->Cell(50, 6, $this->l->t('Einträge:'), 0, 0);
        $pdf->Cell(0, 6, $statistics['entryCount'], 0, 1);

        $pdf->Ln(3);

        // Time calculations
        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_NORMAL);
        $pdf->Cell(50, 6, $this->l->t('Soll-Arbeitszeit:'), 0, 0);
        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);
        $pdf->Cell(30, 6, $this->formatMinutes($statistics['adjustedTargetMinutes']), 0, 0);

        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_NORMAL);
        $pdf->Cell(50, 6, $this->l->t('Ist-Arbeitszeit:'), 0, 0);
        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);
        $pdf->Cell(0, 6, $this->formatMinutes($statistics['actualMinutes']), 0, 1);

        if ($beforeBalance !== null) {
            $pdf->Cell(max(50, $pdf->GetStringWidth($beforeBalance[0]) + 3), 6, $beforeBalance[0], 0, 0);
            $pdf->Cell(0, 6, $beforeBalance[1], 0, 1);
            $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_SMALL);
            $pdf->MultiCell(0, 5, $beforeBalance[2], 0, 'L');
            $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);
        }

        $allowance = $this->expenseAllowanceLine($statistics);
        if ($allowance !== null) {
            $pdf->Cell(50, 6, $allowance[0], 0, 0);
            $pdf->Cell(30, 6, $allowance[1], 0, 0);
            $pdf->Cell(50, 6, $allowance[2], 0, 0);
            $pdf->Cell(0, 6, $allowance[3], 0, 1);
        }

        if ($included > 0 || $credited > 0) {
            $before = $this->l->t('Überstunden vor Abgeltung:');
            $covered = $this->l->t('Mit Gehalt abgegolten:');
            $surcharged = $this->l->t('Zeitzuschläge gutgeschrieben:');
            $labelWidth = max(50, $pdf->GetStringWidth($before) + 3, $pdf->GetStringWidth($covered) + 3, $pdf->GetStringWidth($surcharged) + 3);
            $pdf->Ln(2);
            $pdf->Cell($labelWidth, 6, $before, 0, 0);
            $pdf->Cell(30, 6, $this->signedMinutes((int)$statistics['overtimeBeforeRulesMinutes']), 0, 1);
            if ($included > 0) {
                $pdf->Cell($labelWidth, 6, $covered, 0, 0);
                $pdf->Cell(30, 6, '-' . $this->formatMinutes($included), 0, 1);
            }
            if ($credited > 0) {
                $pdf->Cell($labelWidth, 6, $surcharged, 0, 0);
                $pdf->Cell(30, 6, '+' . $this->formatMinutes($credited), 0, 1);
            }
        }

        // Overtime
        $pdf->Ln(2);
        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_HEADER);
        $overtimeMinutes = $statistics['overtimeMinutes'];
        // "(Monat)" or "(Zeitraum)" keeps this value apart from the year balance in the app tile.
        $beforeRules = $isRange && !empty($statistics['monthlyRulesExcluded']);
        if ($beforeRules) {
            $overtimeLabel = $overtimeMinutes >= 0 ? $this->l->t('Überstunden vor Abgeltung (Zeitraum):') : $this->l->t('Minusstunden vor Abgeltung (Zeitraum):');
        } elseif ($isRange) {
            $overtimeLabel = $overtimeMinutes >= 0 ? $this->l->t('Überstunden (Zeitraum):') : $this->l->t('Minusstunden (Zeitraum):');
        } else {
            $overtimeLabel = $overtimeMinutes >= 0 ? $this->l->t('Überstunden (Monat):') : $this->l->t('Minusstunden (Monat):');
        }
        $overtimeFormatted = $this->formatMinutes(abs($overtimeMinutes));

        if ($overtimeMinutes < 0) {
            $overtimeFormatted = '-' . $overtimeFormatted;
        }

        // Translated labels can be longer than the German one.
        $pdf->Cell(max(50, $pdf->GetStringWidth($overtimeLabel) + 3), 8, $overtimeLabel, 0, 0);
        $pdf->Cell(0, 8, $overtimeFormatted, 0, 1);

        if ($beforeRules) {
            $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_SMALL);
            $pdf->MultiCell(0, 5, $this->l->t('Mit Gehalt abgegoltene Überstunden und Zeitzuschläge werden je Kalendermonat verrechnet und stehen nur in der Monatsabrechnung.'), 0, 'L');
            $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);
        }

        // Defensive hint: a zero-hour work schedule makes every working-day and
        // absence-day count collapse to 0. Surface the likely cause instead of
        // silently showing "0,0 Tage" (which looks like a data error to the user).
        if ((float)$statistics['workingDays'] === 0.0) {
            $pdf->Ln(2);
            $pdf->SetTextColor(180, 0, 0);
            $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_SMALL);
            $pdf->MultiCell(0, 5, $this->l->t('Hinweis: Für diesen Monat sind 0 Arbeitstage hinterlegt. Vermutlich fehlt ein gültiges Arbeitszeitprofil mit Wochenstunden größer als 0. Bitte das Arbeitszeitprofil des Mitarbeiters prüfen.'), 0, 'L');
            $pdf->SetTextColor(0, 0, 0);
            $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);
        }

        $pdf->Ln(5);
    }

    /** @param list<array{category: string, workedMinutes: int, surchargeMinutes: int, percent: ?float}> $surcharges */
    private function addSurcharges(ReportPdf $pdf, array $surcharges, ?string $note): void {
        $this->ensureSpace($pdf, 24 + 6 * count($surcharges));
        $labels = [
            'holiday' => $this->l->t('Feiertag'),
            'sunday' => $this->l->t('Sonntag'),
            'special_day' => $this->l->t('Sondertage'),
            'saturday' => $this->l->t('Samstag'),
            'night' => $this->l->t('Nacht'),
        ];
        $pdf->Ln(4);
        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_NORMAL);
        $pdf->Cell(0, 7, $this->l->t('Zeitzuschläge'), 0, 1);
        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_SMALL);
        $pdf->Cell(70, 6, $this->l->t('Kategorie'), 'B', 0);
        $pdf->Cell(40, 6, $this->l->t('Stunden mit Zuschlag'), 'B', 0, 'R');
        $pdf->Cell(25, 6, $this->l->t('Satz'), 'B', 0, 'R');
        $pdf->Cell(30, 6, $this->l->t('Zuschlag'), 'B', 1, 'R');
        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_SMALL);
        $total = 0;
        foreach ($surcharges as $row) {
            $percent = $row['percent'] ?? null;
            $pdf->Cell(70, 6, $labels[$row['category']] ?? $row['category'], 0, 0);
            $pdf->Cell(40, 6, $this->formatMinutes((int)$row['workedMinutes']), 0, 0, 'R');
            $pdf->Cell(25, 6, $percent === null ? $this->l->t('wechselnd') : $this->fmt->number($percent, floor($percent) === $percent ? 0 : 2) . ' %', 0, 0, 'R');
            $pdf->Cell(30, 6, $this->formatMinutes((int)$row['surchargeMinutes']), 0, 1, 'R');
            $total += (int)$row['surchargeMinutes'];
        }
        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_SMALL);
        $pdf->Cell(135, 6, $this->l->t('Summe'), 'T', 0);
        $pdf->Cell(30, 6, $this->formatMinutes($total), 'T', 1, 'R');
        if ($note !== null) {
            $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_SMALL);
            $pdf->Cell(0, 6, $note, 0, 1);
        }
        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);
        $pdf->Ln(4);
    }

    private function signedMinutes(int $minutes): string {
        return ($minutes < 0 ? '-' : '') . $this->formatMinutes(abs($minutes));
    }

    /**
     * Vacation balance as of the period end, so the archived timesheet also shows the administration what is left.
     *
     * @param array{year: int, cutoff: string, entitlement: float, usedBeforeEntry?: float, carryover: float, taken: float, planned: float, remaining: float, specialTaken: float} $balance
     */
    private function addVacationBalance(ReportPdf $pdf, array $balance): void {
        $this->ensureSpace($pdf, 40);

        $year = (int)$balance['year'];
        $cutoff = new DateTime($balance['cutoff']);

        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_NORMAL);
        $pdf->Cell(0, 8, $this->l->t('Urlaub %1$s (Stand %2$s)', [$year, $this->fmt->date($cutoff)]), 0, 1);
        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_NORMAL);

        $rows = [
            [$this->l->t('Anspruch %s:', [$year]), $balance['entitlement'], $this->l->t('Übertrag aus %s:', [$year - 1]), $balance['carryover']],
        ];
        if ((float)($balance['usedBeforeEntry'] ?? 0) > 0) {
            $rows[] = [$this->l->t('Vor Eintritt verbraucht:'), $balance['usedBeforeEntry']];
        }
        $rows[] = [$this->l->t('Genommen bis %s:', [$this->fmt->dayMonth($cutoff)]), $balance['taken'], $this->l->t('Genehmigt, noch nicht genommen:'), $balance['planned']];
        $last = [$this->l->t('Resturlaub:'), $balance['remaining']];
        if ((float)$balance['specialTaken'] > 0) {
            $last[] = $this->l->t('Sonderurlaub genommen:');
            $last[] = $balance['specialTaken'];
        }
        $rows[] = $last;

        foreach ($rows as $row) {
            $pdf->Cell(50, 6, $row[0], 0, 0);
            $pdf->Cell(30, 6, $this->formatDayCount((float)$row[1]), 0, isset($row[2]) ? 0 : 1);
            if (isset($row[2])) {
                $pdf->Cell(65, 6, $row[2], 0, 0);
                $pdf->Cell(0, 6, $this->formatDayCount((float)$row[3]), 0, 1);
            }
        }

        $pdf->Ln(3);
    }

    /**
     * Add signature section
     */
    private function addSignatureSection(ReportPdf $pdf): void {
        // Keep the confirmation text + signature lines together on one page.
        $this->ensureSpace($pdf, 50);

        $pdf->Ln(10);

        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_SMALL);
        $pdf->Cell(0, 5, $this->l->t('Ich bestätige die Richtigkeit der oben aufgeführten Arbeitszeiten.'), 0, 1);

        $pdf->Ln(10);

        $lineWidth = 70;
        $gap = 40;

        // "Ort, Datum" labels above signature lines
        $pdf->Cell($lineWidth, 5, $this->l->t('Ort, Datum'), 0, 0, 'L');
        $pdf->Cell($gap, 5, '', 0, 0);
        $pdf->Cell($lineWidth, 5, $this->l->t('Ort, Datum'), 0, 1, 'L');

        $pdf->Ln(10);

        // Signature lines
        $pdf->Cell($lineWidth, 6, '', 'B', 0);
        $pdf->Cell($gap, 6, '', 0, 0);
        $pdf->Cell($lineWidth, 6, '', 'B', 1);

        // Labels below signature lines
        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_SMALL);
        $pdf->Cell($lineWidth, 5, $this->l->t('Mitarbeiter'), 0, 0, 'C');
        $pdf->Cell($gap, 5, '', 0, 0);
        $pdf->Cell($lineWidth, 5, $this->l->t('Vorgesetzter'), 0, 1, 'C');
    }

    /** @return string[]|null Labels and values of the expense allowance row, null without WerkPlus or off-site days. */
    private function expenseAllowanceLine(array $statistics): ?array {
        $allowance = $statistics['expenseAllowance'] ?? null;
        if (!is_array($allowance) || ($allowance['days'] ?? 0) < 1) {
            return null;
        }
        return [
            $this->l->t('Tage außer Haus:'),
            (string)$allowance['days'],
            $this->l->t('Spesen (Euro):'),
            $this->fmt->number((float)$allowance['amount'], 2),
        ];
    }

    /** Half holidays make day counts fractional; whole days stay without decimals. */
    private function formatDayCount(float $days): string {
        return $this->fmt->number($days, floor($days) === $days ? 0 : 1);
    }

    private function formatMinutes(int $minutes): string {
        return $this->fmt->hours($minutes);
    }

    /**
     * Add approval info section to PDF (two columns: submitted / approved)
     */
    private function addApprovalInfoSection(ReportPdf $pdf, array $approvalInfo): void {
        // Keep the approval info block together on one page.
        $this->ensureSpace($pdf, 45);

        $pdf->Ln(10);

        // Extract data
        $submittedBy = $approvalInfo['submittedBy'] ?? null;
        $submittedAt = $approvalInfo['submittedAt'] ?? null;
        $approvedBy = $approvalInfo['approvedBy'] ?? null;
        $approvedAt = $approvalInfo['approvedAt'] ?? null;

        $unknown = $this->l->t('Unbekannt');
        $submitterName = $submittedBy instanceof Employee ? $submittedBy->getFullName() : $unknown;
        $submissionDate = $submittedAt instanceof DateTime ? $this->fmt->dateTime($submittedAt) : $unknown;
        $approverName = $approvedBy instanceof Employee ? $approvedBy->getFullName() : $unknown;
        $approvalDate = $approvedAt instanceof DateTime ? $this->fmt->dateTime($approvedAt) : $unknown;

        // Header
        $pdf->SetFillColor(240, 248, 255);
        $pdf->SetFont(self::FONT_FAMILY, 'B', self::FONT_SIZE_NORMAL);
        $pdf->Cell(0, 8, $this->l->t('Genehmigungsvermerk'), 1, 1, 'L', true);

        $pdf->SetFont(self::FONT_FAMILY, '', self::FONT_SIZE_SMALL);

        $colWidth = 90;

        // Row 1: Von labels and values
        $pdf->Cell(30, 6, $this->l->t('Eingereicht von:'), 1, 0, 'L');
        $pdf->Cell($colWidth - 30, 6, $submitterName, 1, 0, 'L');
        $pdf->Cell(30, 6, $this->l->t('Genehmigt von:'), 1, 0, 'L');
        $pdf->Cell(0, 6, $approverName, 1, 1, 'L');

        // Row 2: Am labels and values
        $pdf->Cell(30, 6, $this->l->t('Eingereicht am:'), 1, 0, 'L');
        $pdf->Cell($colWidth - 30, 6, $submissionDate, 1, 0, 'L');
        $pdf->Cell(30, 6, $this->l->t('Genehmigt am:'), 1, 0, 'L');
        $pdf->Cell(0, 6, $approvalDate, 1, 1, 'L');
    }

    /**
     * Build the archive folder for one employee and year (#537).
     *
     * Employee names end up as a path segment here, so anything that could
     * escape the archive tree — slashes, "..", control characters — is folded
     * into an underscore. Umlauts stay readable because the folder is meant to
     * be found by a human in the Files app.
     *
     * All three archive operations share this method: writing, deleting and the
     * existence check have to agree on the path, otherwise a report would be
     * archived under one name and looked for under another.
     */
    private function buildArchiveFolderPath(string $archivePath, Employee $employee, int $year): string {
        $lastName = self::sanitizePathSegment($employee->getLastName());
        $firstName = self::sanitizePathSegment($employee->getFirstName());

        return sprintf(
            '%s/%d/%s_%s',
            trim($archivePath, '/'),
            $year,
            $lastName,
            $firstName
        );
    }

    private static function sanitizePathSegment(string $value): string {
        $sanitized = preg_replace('/[^\p{L}\p{N}\- ]/u', '_', $value) ?? '';
        $sanitized = trim($sanitized);

        // An employee whose name consists only of stripped characters must not
        // collapse into an empty segment — that would move the file one level up.
        return $sanitized === '' ? '_' : $sanitized;
    }

    /**
     * Archive monthly report PDF to Nextcloud folder
     *
     * @param string $adminUserId User ID with write access (usually admin or HR)
     * @param Employee $employee The employee whose report is archived
     * @param int $year
     * @param int $month
     * @param string $pdfContent PDF content to save
     * @return string Path where the file was saved
     * @throws \Exception If archive folder cannot be created or file cannot be written
     */
    public function archiveMonthlyReport(
        string $adminUserId,
        Employee $employee,
        int $year,
        int $month,
        string $pdfContent
    ): string {
        $archivePath = $this->settingsService->get(CompanySetting::KEY_PDF_ARCHIVE_PATH);

        // Build folder path: {archivePath}/{Jahr}/{Nachname_Vorname}/
        $folderPath = $this->buildArchiveFolderPath($archivePath, $employee, $year);

        // Build filename: Arbeitszeitnachweis_{YYYY-MM}.pdf
        $filename = sprintf('Arbeitszeitnachweis_%d-%02d.pdf', $year, $month);

        try {
            $userFolder = $this->rootFolder->getUserFolder($adminUserId);

            // Create folder structure if it doesn't exist
            $currentPath = '';
            foreach (explode('/', $folderPath) as $folder) {
                if (empty($folder)) {
                    continue;
                }
                $currentPath .= '/' . $folder;
                $relativePath = ltrim($currentPath, '/');

                try {
                    $userFolder->get($relativePath);
                } catch (FilesNotFoundException) {
                    $userFolder->newFolder($relativePath);
                }
            }

            $fullPath = $folderPath . '/' . $filename;
            $relativePath = ltrim($fullPath, '/');

            // Check if file already exists and delete it
            try {
                $existingFile = $userFolder->get($relativePath);
                $existingFile->delete();
            } catch (FilesNotFoundException) {
                // File doesn't exist, that's fine
            }

            // Write the file
            $userFolder->newFile($relativePath, $pdfContent);

            return $fullPath;
        } catch (\Exception $e) {
            throw new \Exception('Could not archive PDF: ' . $e->getMessage());
        }
    }

    /**
     * Remove an archived monthly report. Called when a month is un-approved (reopened),
     * so the archive never holds a PDF for a month that is no longer approved (#323).
     * No-op if archiving is not configured or the file does not exist.
     */
    public function deleteArchivedReport(
        string $adminUserId,
        Employee $employee,
        int $year,
        int $month
    ): bool {
        $archivePath = $this->settingsService->get(CompanySetting::KEY_PDF_ARCHIVE_PATH);
        if (empty($archivePath)) {
            return false;
        }

        $folderPath = $this->buildArchiveFolderPath($archivePath, $employee, $year);
        $filename = sprintf('Arbeitszeitnachweis_%d-%02d.pdf', $year, $month);
        $relativePath = ltrim($folderPath . '/' . $filename, '/');

        try {
            $userFolder = $this->rootFolder->getUserFolder($adminUserId);
            $file = $userFolder->get($relativePath);
            $file->delete();
            return true;
        } catch (FilesNotFoundException) {
            // Already gone — nothing to delete.
            return false;
        }
        // Other errors (permissions, storage) propagate so the calling
        // controller can log them instead of failing silently.
    }

    /**
     * Whether an archived report already exists for this month (#323),
     * so callers can distinguish a fresh archive from a replacement.
     */
    public function archivedReportExists(
        string $adminUserId,
        Employee $employee,
        int $year,
        int $month
    ): bool {
        $archivePath = $this->settingsService->get(CompanySetting::KEY_PDF_ARCHIVE_PATH);
        if (empty($archivePath)) {
            return false;
        }

        $folderPath = $this->buildArchiveFolderPath($archivePath, $employee, $year);
        $filename = sprintf('Arbeitszeitnachweis_%d-%02d.pdf', $year, $month);
        $relativePath = ltrim($folderPath . '/' . $filename, '/');

        try {
            $this->rootFolder->getUserFolder($adminUserId)->get($relativePath);
            return true;
        } catch (FilesNotFoundException) {
            return false;
        } catch (\Exception) {
            return false;
        }
    }
}
