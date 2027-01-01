<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Controller;

use DateTime;
use OCA\WorkTime\Db\AbsenceMapper;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\CsvCell;
use OCA\WorkTime\Service\DateParser;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\ExpenseAllowanceService;
use OCA\WorkTime\Service\HolidayService;
use OCA\WorkTime\Service\LocalDate;
use OCA\WorkTime\Service\OvertimeCalculationService;
use OCA\WorkTime\Service\PdfService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\ProjectService;
use OCA\WorkTime\Service\ReportFormatter;
use OCA\WorkTime\Service\TimeEntryService;
use OCA\WorkTime\Service\WorkScheduleService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\DataDownloadResponse;
use OCP\AppFramework\Http\JSONResponse;
use OCA\WorkTime\Service\UserTimeZone;
use OCP\IL10N;
use OCP\IRequest;

class ReportController extends BaseController {

    /** @var array<string, array> Holiday cache by "state-year-month" */
    private array $holidayCache = [];

    public function __construct(
        IRequest $request,
        ?string $userId,
        private TimeEntryService $timeEntryService,
        private TimeEntryMapper $timeEntryMapper,
        private AbsenceMapper $absenceMapper,
        private AbsenceService $absenceService,
        private EmployeeService $employeeService,
        private HolidayService $holidayService,
        private PermissionService $permissionService,
        private PdfService $pdfService,
        private WorkScheduleService $workScheduleService,
        private YearlyCarryoverService $carryoverService,
        private OvertimeCalculationService $overtimeCalc,
        private ProjectService $projectService,
        private IL10N $l,
        private UserTimeZone $dateTimeZone,
        private EntitlementService $entitlementService,
        private ExpenseAllowanceService $expenseAllowanceService,
    ) {
        parent::__construct($request, $userId);
    }

    /**
     * Today's calendar date in the user's timezone (#716) — for the
     * "future month" guards, so they do not shift at the UTC day boundary.
     */
    private function today(): DateTime {
        return LocalDate::today($this->dateTimeZone->getTimeZone());
    }

    /**
     * Reject out-of-range periods before they reach the report generation (#537).
     *
     * Used on the PDF endpoint, where the frontend always sends a concrete year
     * and month. The project reports deliberately keep their `0` defaults and
     * clamp instead, so they are not covered here.
     */
    private function validatePeriod(int $year, int $month): ?JSONResponse {
        if ($month < 1 || $month > 12 || $year < 2000 || $year > 2100) {
            return $this->successResponse(
                ['error' => $this->l->t('Ungültiger Zeitraum. Monat muss zwischen 1 und 12 liegen, Jahr zwischen 2000 und 2100.')],
                Http::STATUS_BAD_REQUEST
            );
        }

        return null;
    }

    private function getHolidaysCached(int $year, int $month, string $federalState): array {
        $key = "$federalState-$year-$month";
        if (!isset($this->holidayCache[$key])) {
            $this->holidayCache[$key] = $this->holidayService->findByMonth($year, $month, $federalState);
        }
        return $this->holidayCache[$key];
    }

    #[NoAdminRequired]
    public function monthly(?int $employeeId = null, int $year = 0, int $month = 0): JSONResponse {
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
            $employee = $this->employeeService->find($employeeId);
            $timeEntries = $this->timeEntryService->findByEmployeeAndMonth($employeeId, $year, $month);
            $absences = $this->absenceService->findByEmployeeAndMonth($employeeId, $year, $month);
            $holidays = $this->holidayService->findByMonth($year, $month, $employee->getFederalState());

            // Calculate statistics
            $stats = $this->overtimeCalc->getMonthlyStats($employee, $year, $month, $timeEntries, $absences, $holidays);
            $stats['expenseAllowance'] = $this->expenseAllowanceService->summarize($timeEntries);
            $monthStart = new DateTime(sprintf('%04d-%02d-01', $year, $month));
            $stats['weeklyHours'] = $this->workScheduleService->getWeeklyHoursForPeriod(
                $employee, $monthStart, (clone $monthStart)->modify('last day of this month')
            );
            unset($stats['absenceDaysById']);

            // Per-day labor-law warnings (#338): minimum break (§4 ArbZG) and max
            // daily hours, evaluated across all entries of each day.
            $dayWarnings = $this->buildDayWarnings($timeEntries, $absences);

            return $this->successResponse([
                'employee' => $employee,
                'year' => $year,
                'month' => $month,
                'timeEntries' => $timeEntries,
                'absences' => $absences,
                'holidays' => $holidays,
                'statistics' => $stats,
                'dayWarnings' => $dayWarnings,
            ]);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /**
     * Group the month's time entries by date and evaluate the day-level
     * labor-law warnings (#338). Only days that actually have a warning are
     * included, keyed by their 'Y-m-d' date.
     *
     * @param \OCA\WorkTime\Db\TimeEntry[] $timeEntries
     * @param Absence[] $absences
     * @return array<string, string[]>
     */
    private function buildDayWarnings(array $timeEntries, array $absences = []): array {
        $entriesByDate = [];
        foreach ($timeEntries as $entry) {
            $date = $entry->getDate();
            if (!$date) {
                continue;
            }
            $entriesByDate[$date->format('Y-m-d')][] = $entry;
        }

        $dayWarnings = [];
        foreach ($entriesByDate as $date => $entries) {
            $warnings = $this->timeEntryService->dayWarnings($entries);

            // #360: a half-day absence may coexist with time entries (it is not
            // hard-blocked like a full-day absence), but the combination is worth
            // flagging. Surfaced symmetrically here regardless of which side was
            // created first.
            $halfDayAbsence = $this->halfDayAbsenceOnDate($absences, $date);
            if ($halfDayAbsence !== null) {
                $warnings[] = $this->l->t(
                    'Halbtägige Abwesenheit (%s) und Zeiteintrag am selben Tag.',
                    [Absence::typeLabel($this->l, (string)$halfDayAbsence->getType())]
                );
            }

            if (!empty($warnings)) {
                $dayWarnings[$date] = $warnings;
            }
        }

        return $dayWarnings;
    }

    /**
     * #360: find a non-cancelled half-day absence that covers the given date, if
     * any. Used to flag days that have both a half-day absence and time entries.
     *
     * @param Absence[] $absences
     */
    private function halfDayAbsenceOnDate(array $absences, string $date): ?Absence {
        $dateObj = new DateTime($date);
        foreach ($absences as $absence) {
            if ($absence->getStatus() === Absence::STATUS_CANCELLED) {
                continue;
            }
            if (!$absence->isHalfDay()) {
                continue;
            }
            if ($absence->getStartDate() <= $dateObj && $absence->getEndDate() >= $dateObj) {
                return $absence;
            }
        }

        return null;
    }

    /**
     * Project evaluation (#57): work minutes grouped by project and employee
     * over a month/quarter/year, for Admin/HR.
     */
    #[NoAdminRequired]
    public function projects(int $year = 0, int $month = 0, string $period = 'month', bool $billableOnly = false): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        try {
            [$start, $end, $label] = $this->resolvePeriod($year, $month, $period);

            $aggregates = $this->timeEntryMapper->sumWorkMinutesGroupedByProjectAndEmployee($start, $end);

            // Lookup maps for project metadata and employee names.
            $projects = [];
            foreach ($this->projectService->findAll() as $p) {
                $projects[$p->getId()] = $p;
            }
            $employees = [];
            foreach ($this->employeeService->findAll() as $e) {
                $employees[$e->getId()] = $e;
            }

            $rows = [];
            $totalMinutes = 0;
            $billableMinutes = 0;
            $projectIds = [];
            $employeeIds = [];

            foreach ($aggregates as $agg) {
                $projectId = $agg['projectId'];
                $project = $projects[$projectId] ?? null;
                $isBillable = $project !== null && (bool)$project->getIsBillable();

                if ($billableOnly && !$isBillable) {
                    continue;
                }

                $employee = $employees[$agg['employeeId']] ?? null;
                $minutes = $agg['minutes'];

                $rows[] = [
                    'projectId' => $projectId,
                    'projectName' => $project?->getName(),
                    'projectCode' => $project?->getCode(),
                    'customer' => $project?->getCustomer(),
                    'color' => $project?->getColor(),
                    'isBillable' => $isBillable,
                    'employeeId' => $agg['employeeId'],
                    'employeeName' => $employee?->getFullName(),
                    'minutes' => $minutes,
                ];

                $totalMinutes += $minutes;
                if ($isBillable) {
                    $billableMinutes += $minutes;
                }
                if ($projectId > 0) {
                    $projectIds[$projectId] = true;
                }
                $employeeIds[$agg['employeeId']] = true;
            }

            return $this->successResponse([
                'period' => [
                    'year' => $year,
                    'month' => $month,
                    'type' => $period,
                    'label' => $label,
                    'start' => $start->format('Y-m-d'),
                    'end' => $end->format('Y-m-d'),
                ],
                'totals' => [
                    'totalMinutes' => $totalMinutes,
                    'billableMinutes' => $billableMinutes,
                    'projectCount' => count($projectIds),
                    'employeeCount' => count($employeeIds),
                ],
                'rows' => $rows,
            ]);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /**
     * Individual bookings for the period (#57 detail / customer proof).
     */
    #[NoAdminRequired]
    public function projectEntries(int $year = 0, int $month = 0, string $period = 'month', bool $billableOnly = false): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }
        try {
            [, , $label, $entries, $totals] = $this->collectProjectEntries($year, $month, $period, $billableOnly);
            return $this->successResponse([
                'period' => ['label' => $label],
                'totals' => $totals,
                'entries' => $entries,
            ]);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    #[NoCSRFRequired]
    public function projectsCsv(int $year = 0, int $month = 0, string $period = 'month', bool $billableOnly = false, string $projectIds = '', string $employeeIds = '', string $mode = 'detail', bool $includeAbsences = false): DataDownloadResponse|JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }
        try {
            $eIds = $this->parseIds($employeeIds);
            [$start, $end, $label, $entries, $totals, , $employees] = $this->collectProjectEntries($year, $month, $period, $billableOnly, $this->parseIds($projectIds), $eIds);
            $absenceRows = $this->absenceExportRows($includeAbsences, $start, $end, $eIds, $employees);

            if ($mode === 'agg') {
                $total = max(1, $totals['totalMinutes']);
                $header = [$this->l->t('Mitarbeiter'), $this->l->t('Stunden'), $this->l->t('Anteil')];
                if ($absenceRows !== null) {
                    $header[] = $this->l->t('Abwesenheit');
                }
                $lines = [implode(';', array_map(CsvCell::quote(...), $header))];
                foreach ($this->aggregateByEmployee($entries, $absenceRows) as $row) {
                    $cells = [
                        $row['name'],
                        $this->minutesToDecimal($row['minutes']),
                        round($row['minutes'] / $total * 100) . ' %',
                    ];
                    if ($absenceRows !== null) {
                        $cells[] = $this->minutesToDecimal($row['absenceMinutes']);
                    }
                    $lines[] = implode(';', array_map(CsvCell::quote(...), $cells));
                }
            } else {
                $headers = [
                    $this->l->t('Datum'), $this->l->t('Zeit'), $this->l->t('Projekt'), $this->l->t('Projektcode'),
                    $this->l->t('Kunde'), $this->l->t('Mitarbeiter'), $this->l->t('Stunden'), $this->l->t('Tätigkeit'),
                ];
                $lines = [implode(';', array_map(CsvCell::quote(...), $headers))];
                $fmt = new ReportFormatter($this->l);
                foreach ($this->withAbsenceEntries($entries, $absenceRows) as $entry) {
                    $lines[] = implode(';', array_map(CsvCell::quote(...), [
                        $fmt->date(new DateTime($entry['date'])),
                        $this->formatTimeRange($entry['startTime'] ?? null, $entry['endTime'] ?? null, ''),
                        $entry['projectName'] ?? $this->l->t('Kein Projekt'),
                        $entry['projectCode'] ?? '',
                        $entry['customer'] ?? '',
                        $entry['employeeName'] ?? '',
                        $this->minutesToDecimal($entry['minutes']),
                        $entry['description'] ?? '',
                    ]));
                }
            }
            // UTF-8 BOM so Excel detects the encoding.
            $csv = "\xEF\xBB\xBF" . implode("\r\n", $lines) . "\r\n";

            return new DataDownloadResponse($csv, $this->exportFilename($label) . '.csv', 'text/csv; charset=UTF-8');
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    #[NoCSRFRequired]
    public function projectsPdf(int $year = 0, int $month = 0, string $period = 'month', bool $billableOnly = false, string $projectIds = '', string $employeeIds = '', string $mode = 'detail', bool $includeAbsences = false): DataDownloadResponse|JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }
        try {
            $pIds = $this->parseIds($projectIds);
            $eIds = $this->parseIds($employeeIds);
            [$start, $end, $label, $entries, $totals, $projects, $employees] = $this->collectProjectEntries($year, $month, $period, $billableOnly, $pIds, $eIds);
            $filter = $this->selectionLabels($pIds, $eIds, $projects, $employees);
            $absenceRows = $this->absenceExportRows($includeAbsences, $start, $end, $eIds, $employees);
            if ($mode === 'agg') {
                $pdf = $this->pdfService->generateProjectAggregate($label, $this->aggregateByEmployee($entries, $absenceRows), $totals['totalMinutes'], $filter, null, $absenceRows !== null);
            } elseif ($absenceRows !== null) {
                $pdf = $this->pdfService->generateProjectEvaluation($label, $this->withAbsenceEntries($entries, $absenceRows), $totals, $filter, null, array_sum(array_column($absenceRows, 'minutes')));
            } else {
                $pdf = $this->pdfService->generateProjectEvaluation($label, $entries, $totals, $filter);
            }
            return new DataDownloadResponse($pdf, $this->exportFilename($label) . '.pdf', 'application/pdf');
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /**
     * Collect individual bookings for the period, enriched with project and
     * employee metadata. Shared by the JSON, CSV and PDF endpoints.
     *
     * @param int[] $projectIds optional filter (empty = all)
     * @param int[] $employeeIds optional filter (empty = all)
     * @return array{0: DateTime, 1: DateTime, 2: string, 3: array, 4: array{totalMinutes: int, billableMinutes: int}, 5: array<int, \OCA\WorkTime\Db\Project>, 6: array<int, \OCA\WorkTime\Db\Employee>}
     */
    private function collectProjectEntries(int $year, int $month, string $period, bool $billableOnly, array $projectIds = [], array $employeeIds = []): array {
        [$start, $end, $label] = $this->resolvePeriod($year, $month, $period);

        $projectFilter = array_flip($projectIds);
        $employeeFilter = array_flip($employeeIds);

        $projects = [];
        foreach ($this->projectService->findAll() as $p) {
            $projects[$p->getId()] = $p;
        }
        $employees = [];
        foreach ($this->employeeService->findAll() as $e) {
            $employees[$e->getId()] = $e;
        }

        $entries = [];
        $totalMinutes = 0;
        $billableMinutes = 0;
        foreach ($this->timeEntryMapper->findByDateRange($start, $end) as $te) {
            $projectId = (int)($te->getProjectId() ?? 0);
            $project = $projects[$projectId] ?? null;
            $isBillable = $project !== null && (bool)$project->getIsBillable();
            if ($billableOnly && !$isBillable) {
                continue;
            }
            if (!empty($projectFilter) && !isset($projectFilter[$projectId])) {
                continue;
            }
            if (!empty($employeeFilter) && !isset($employeeFilter[$te->getEmployeeId()])) {
                continue;
            }
            $employee = $employees[$te->getEmployeeId()] ?? null;
            $minutes = (int)$te->getWorkMinutes();
            $entries[] = [
                'id' => $te->getId(),
                'date' => $te->getDate()->format('Y-m-d'),
                'startTime' => $te->getStartTime()?->format('H:i'),
                'endTime' => $te->getEndTime()?->format('H:i'),
                'projectId' => $projectId,
                'projectName' => $project?->getName(),
                'projectCode' => $project?->getCode(),
                'customer' => $project?->getCustomer(),
                'color' => $project?->getColor(),
                'isBillable' => $isBillable,
                'employeeId' => $te->getEmployeeId(),
                'employeeName' => $employee?->getFullName(),
                'minutes' => $minutes,
                'description' => $te->getDescription(),
            ];
            $totalMinutes += $minutes;
            if ($isBillable) {
                $billableMinutes += $minutes;
            }
        }

        return [$start, $end, $label, $entries, ['totalMinutes' => $totalMinutes, 'billableMinutes' => $billableMinutes], $projects, $employees];
    }

    /**
     * Format a start/end time pair as "HH:MM–HH:MM". Returns $empty when either
     * side is missing (e.g. manual duration-only entries without punch times).
     */
    private function formatTimeRange(?string $start, ?string $end, string $empty = '–'): string {
        if ($start === null || $start === '' || $end === null || $end === '') {
            return $empty;
        }
        return $start . '–' . $end;
    }

    /**
     * Parse a comma-separated list of positive integer IDs from a query param.
     *
     * @return int[]
     */
    private function parseIds(string $raw): array {
        if ($raw === '') {
            return [];
        }
        return array_values(array_filter(array_map('intval', explode(',', $raw)), static fn (int $id) => $id > 0));
    }

    /**
     * Aggregate enriched entries to hours per employee, sorted by hours desc.
     *
     * @param array $entries
     * @param array<int, array{date: string, employeeId: int, employeeName: ?string, type: string, minutes: int}>|null $absenceRows
     * @return array<array{name: string, minutes: int, absenceMinutes?: int}>
     */
    private function aggregateByEmployee(array $entries, ?array $absenceRows = null): array {
        $byEmp = [];
        foreach ($entries as $e) {
            $id = $e['employeeId'];
            if (!isset($byEmp[$id])) {
                $byEmp[$id] = ['name' => $e['employeeName'] ?? $this->l->t('Unbekannt'), 'minutes' => 0];
            }
            $byEmp[$id]['minutes'] += $e['minutes'];
        }
        if ($absenceRows !== null) {
            foreach ($byEmp as $id => $row) {
                $byEmp[$id]['absenceMinutes'] = 0;
            }
            foreach ($absenceRows as $a) {
                $id = $a['employeeId'];
                $byEmp[$id] ??= ['name' => $a['employeeName'] ?? $this->l->t('Unbekannt'), 'minutes' => 0, 'absenceMinutes' => 0];
                $byEmp[$id]['absenceMinutes'] += $a['minutes'];
            }
        }
        $rows = array_values($byEmp);
        usort($rows, static fn ($a, $b) => $b['minutes'] - $a['minutes']);
        return $rows;
    }

    /**
     * Absence days for the export (null = option off or no flag), from getRangeStats like the monthly PDF.
     *
     * @param int[] $employeeIds filter (empty = all)
     * @param array<int, Employee> $employees id-keyed map
     * @return array<int, array{date: string, employeeId: int, employeeName: ?string, type: string, minutes: int}>|null
     */
    private function absenceExportRows(bool $include, DateTime $start, DateTime $end, array $employeeIds, array $employees): ?array {
        if (!$include || !$this->entitlementService->hasFeature('wt_export_absences')) {
            return null;
        }
        $filter = array_flip($employeeIds);
        $rows = [];
        $entriesByEmployee = null;
        $holidaysByState = [];
        foreach ($employees as $employee) {
            if (!empty($filter) && !isset($filter[$employee->getId()])) {
                continue;
            }
            $absences = array_filter(
                $this->absenceService->findByEmployeeAndDateRange($employee->getId(), $start, $end),
                static fn (Absence $a) => $a->isApproved(),
            );
            if ($absences === []) {
                continue;
            }
            if ($entriesByEmployee === null) {
                $entriesByEmployee = [];
                foreach ($this->timeEntryMapper->findByDateRange($start, $end) as $te) {
                    $entriesByEmployee[$te->getEmployeeId()][] = $te;
                }
            }
            $timeEntries = $entriesByEmployee[$employee->getId()] ?? [];
            $state = $employee->getFederalState();
            $holidays = $holidaysByState[$state] ??= $this->holidayService->findHolidaysInRange($start, $end, $state);
            $stats = $this->overtimeCalc->getRangeStats($employee, $start, $end, $timeEntries, $absences, $holidays);
            $credits = $stats['paidAbsenceByDay'] ?? [];
            $workingDays = $stats['workingDayValues'] ?? [];

            $byDate = [];
            foreach ($absences as $absence) {
                $cursor = clone max($absence->getStartDate(), $start);
                $last = min($absence->getEndDate(), $end);
                while ($cursor <= $last) {
                    $key = $cursor->format('Y-m-d');
                    if (($workingDays[$key] ?? 0) > 0) {
                        $byDate[$key] = $absence;
                    }
                    $cursor->modify('+1 day');
                }
            }
            foreach ($byDate as $date => $absence) {
                $rows[] = [
                    'date' => $date,
                    'employeeId' => $employee->getId(),
                    'employeeName' => $employee->getFullName(),
                    'type' => Absence::typeLabel($this->l, (string)$absence->getType()),
                    'minutes' => (int)($credits[$date] ?? 0),
                ];
            }
        }
        return $rows;
    }

    /**
     * Booking rows plus absence rows by date; unchanged without absences.
     *
     * @param array $entries
     * @param array<int, array{date: string, employeeId: int, employeeName: ?string, type: string, minutes: int}>|null $absenceRows
     */
    private function withAbsenceEntries(array $entries, ?array $absenceRows): array {
        if ($absenceRows === null) {
            return $entries;
        }
        foreach ($absenceRows as $a) {
            $entries[] = [
                'date' => $a['date'],
                'projectName' => $this->l->t('Abwesenheit'),
                'employeeId' => $a['employeeId'],
                'employeeName' => $a['employeeName'],
                'minutes' => $a['minutes'],
                'description' => $a['type'],
            ];
        }
        usort($entries, static fn (array $x, array $y) => strcmp($x['date'], $y['date']));
        return $entries;
    }

    /**
     * Human-readable labels for the current selection, for the export header.
     * Empty id list => "Alle". The project/employee maps are reused from
     * collectProjectEntries() to avoid a second findAll() round-trip (#311).
     *
     * @param int[] $projectIds
     * @param int[] $employeeIds
     * @param array<int, \OCA\WorkTime\Db\Project> $projects id-keyed map
     * @param array<int, \OCA\WorkTime\Db\Employee> $employees id-keyed map
     * @return array{projects: string, employees: string}
     */
    private function selectionLabels(array $projectIds, array $employeeIds, array $projects, array $employees): array {
        $projectsLabel = $this->l->t('Alle');
        if (!empty($projectIds)) {
            $names = [];
            foreach ($projectIds as $id) {
                if (isset($projects[$id])) {
                    $names[] = $projects[$id]->getName();
                }
            }
            $projectsLabel = implode(', ', $names);
        }

        $employeesLabel = $this->l->t('Alle');
        if (!empty($employeeIds)) {
            $names = [];
            foreach ($employeeIds as $id) {
                if (isset($employees[$id])) {
                    $names[] = $employees[$id]->getFullName();
                }
            }
            $employeesLabel = implode(', ', $names);
        }

        return ['projects' => $projectsLabel, 'employees' => $employeesLabel];
    }

    private function minutesToDecimal(int $minutes): string {
        return (new ReportFormatter($this->l))->number($minutes / 60, 2, false);
    }

    private function exportFilename(string $label): string {
        return $this->filePrefix($this->l->t('Projektauswertung')) . '_' . preg_replace('/[^\p{L}\p{N}_-]+/u', '-', $label);
    }

    /** Spaces in a translated file name prefix would break shell use of the download. */
    private function filePrefix(string $translated): string {
        return str_replace(' ', '_', $translated);
    }

    /**
     * Resolve the date range and a human label for a period selection.
     *
     * @return array{0: DateTime, 1: DateTime, 2: string}
     */
    private function resolvePeriod(int $year, int $month, string $period): array {
        if ($period === 'year') {
            $start = new DateTime("$year-01-01");
            $end = new DateTime("$year-12-31");
            return [$start, $end, (string)$year];
        }

        if ($period === 'quarter') {
            $quarter = intdiv(max(1, min(12, $month)) - 1, 3); // 0..3
            $startMonth = $quarter * 3 + 1;
            $start = new DateTime(sprintf('%d-%02d-01', $year, $startMonth));
            $end = (clone $start)->modify('+2 months')->modify('last day of this month');
            return [$start, $end, sprintf('Q%d %d', $quarter + 1, $year)];
        }

        // default: month
        $m = max(1, min(12, $month));
        $start = new DateTime(sprintf('%d-%02d-01', $year, $m));
        $end = (clone $start)->modify('last day of this month');
        return [$start, $end, (new ReportFormatter($this->l))->monthYear($year, $m)];
    }

    #[NoAdminRequired]
    #[NoCSRFRequired]
    public function pdf(?int $employeeId = null, int $year = 0, int $month = 0): DataDownloadResponse|JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if ($error = $this->requireEmployeeId($employeeId)) {
            return $error;
        }

        if (!$this->permissionService->canViewEmployee($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        if ($error = $this->validatePeriod($year, $month)) {
            return $error;
        }

        try {
            $employee = $this->employeeService->find($employeeId);
            $timeEntries = $this->timeEntryService->findByEmployeeAndMonth($employeeId, $year, $month);
            $absences = $this->absenceService->findByEmployeeAndMonth($employeeId, $year, $month);
            $holidays = $this->holidayService->findByMonth($year, $month, $employee->getFederalState());

            $handedIn = $this->timeEntryService->isMonthHandedIn($employeeId, $year, $month);
            $stats = $this->overtimeCalc->getMonthlyStats($employee, $year, $month, $timeEntries, $absences, $holidays, $handedIn);
            $stats['expenseAllowance'] = $this->expenseAllowanceService->summarize($timeEntries);
            $stats['vacationBalance'] = $this->absenceService->vacationBalanceAt($employeeId, (new DateTime(sprintf('%d-%02d-01', $year, $month)))->modify('last day of this month'));

            $pdfContent = $this->pdfService->generateMonthlyReport(
                $employee,
                $year,
                $month,
                $timeEntries,
                $absences,
                $holidays,
                $stats
            );

            $filename = sprintf(
                '%s_%s_%s_%d-%02d.pdf',
                $this->filePrefix($this->l->t('Arbeitszeitnachweis')),
                $employee->getLastName(),
                $employee->getFirstName(),
                $year,
                $month
            );

            return new DataDownloadResponse($pdfContent, $filename, 'application/pdf');
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    /**
     * Arbeitszeitnachweis-PDF over a custom inclusive [startDate, endDate] range
     * (#102), e.g. the 20th of one month to the 20th of the next.
     */
    #[NoAdminRequired]
    #[NoCSRFRequired]
    public function pdfRange(?int $employeeId = null, string $startDate = '', string $endDate = ''): DataDownloadResponse|JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if ($error = $this->requireEmployeeId($employeeId)) {
            return $error;
        }

        if (!$this->permissionService->canViewEmployee($this->userId, $employeeId)) {
            return $this->forbiddenResponse();
        }

        if ($startDate === '' || $endDate === '') {
            return $this->successResponse(
                ['error' => $this->l->t('Start- und Enddatum sind erforderlich')],
                Http::STATUS_BAD_REQUEST
            );
        }

        $start = DateParser::parseIsoDate($startDate);
        $end = DateParser::parseIsoDate($endDate);
        if ($start === null || $end === null) {
            return $this->successResponse(
                ['error' => $this->l->t('Ungültiges Datum. Erwartet wird das Format JJJJ-MM-TT.')],
                Http::STATUS_BAD_REQUEST
            );
        }

        // Tolerate a reversed range by normalising the order.
        if ($start > $end) {
            [$start, $end] = [$end, $start];
        }

        try {

            $employee = $this->employeeService->find($employeeId);
            $timeEntries = $this->timeEntryService->findByEmployeeAndDateRange($employeeId, $start, $end);
            $absences = $this->absenceService->findByEmployeeAndDateRange($employeeId, $start, $end);
            $holidays = $this->holidayService->findHolidaysInRange($start, $end, $employee->getFederalState());

            $stats = $this->overtimeCalc->getRangeStats($employee, $start, $end, $timeEntries, $absences, $holidays);
            $stats['expenseAllowance'] = $this->expenseAllowanceService->summarize($timeEntries);
            $stats['vacationBalance'] = $this->absenceService->vacationBalanceAt($employeeId, $end);
            $stats['monthlyRulesExcluded'] = $this->overtimeCalc->rangeTouchesMarkedMonth($start, $end);

            $pdfContent = $this->pdfService->generateRangeReport(
                $employee,
                $start,
                $end,
                $timeEntries,
                $absences,
                $holidays,
                $stats
            );

            $filename = sprintf(
                '%s_%s_%s_%s_%s_%s.pdf',
                $this->filePrefix($this->l->t('Arbeitszeitnachweis')),
                $employee->getLastName(),
                $employee->getFirstName(),
                $start->format('Y-m-d'),
                $this->l->t('bis'),
                $end->format('Y-m-d')
            );

            return new DataDownloadResponse($pdfContent, $filename, 'application/pdf');
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function team(int $year, int $month): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        $teamMembers = $this->permissionService->getTeamMembers($this->userId);

        if (empty($teamMembers)) {
            return $this->successResponse([]);
        }

        // Batch-load all data in 3 queries instead of 4×N
        $employeeIds = array_map(fn(Employee $e) => $e->getId(), $teamMembers);
        $allTimeEntries = $this->timeEntryMapper->findByEmployeeIdsAndMonth($employeeIds, $year, $month);
        $allAbsences = $this->absenceMapper->findByEmployeeIdsAndMonth($employeeIds, $year, $month);
        $allStatusSummaries = $this->timeEntryMapper->getMonthlyStatusSummaryBatch($employeeIds, $year, $month);

        $report = [];

        foreach ($teamMembers as $employee) {
            $empId = $employee->getId();
            $timeEntries = $allTimeEntries[$empId] ?? [];
            $absences = $allAbsences[$empId] ?? [];
            $holidays = $this->getHolidaysCached($year, $month, $employee->getFederalState());

            $stats = $this->overtimeCalc->getMonthlyStats($employee, $year, $month, $timeEntries, $absences, $holidays);
            unset($stats['absenceDaysById']);
            $statusSummary = $allStatusSummaries[$empId] ?? ['draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 0];

            $report[] = [
                'employee' => $employee,
                'statistics' => $stats,
                'monthStatus' => [
                    'draft' => $statusSummary['draft'],
                    'submitted' => $statusSummary['submitted'],
                    'approved' => $statusSummary['approved'],
                    'rejected' => $statusSummary['rejected'],
                    'canApprove' => $statusSummary['submitted'] > 0,
                ],
            ];
        }

        return $this->successResponse($report);
    }

    #[NoAdminRequired]
    public function teamYear(int $year): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        // Sicht (#347): rekursiv ueber den ganzen Unterbaum. Genehmigen bleibt
        // direkt (siehe Genehmigungen/pendingMonths).
        $teamMembers = $this->permissionService->getVisibleTeamMembers($this->userId);

        if (empty($teamMembers)) {
            return $this->successResponse([]);
        }

        // Batch-load all year data: 2 queries for all employees
        $employeeIds = array_map(fn(Employee $e) => $e->getId(), $teamMembers);
        $allTimeEntries = $this->timeEntryMapper->findByEmployeeIdsAndYear($employeeIds, $year);
        $allAbsences = $this->absenceMapper->findByEmployeeIdsAndYear($employeeIds, $year);

        // Batch-load status summaries for all months (12 queries total, not 12×N)
        $allStatusByMonth = [];
        for ($m = 1; $m <= 12; $m++) {
            $allStatusByMonth[$m] = $this->timeEntryMapper->getMonthlyStatusSummaryBatch($employeeIds, $year, $m);
        }

        $report = [];

        foreach ($teamMembers as $employee) {
            $empId = $employee->getId();
            $empTimeEntries = $allTimeEntries[$empId] ?? [];
            $empAbsences = $allAbsences[$empId] ?? [];

            // Split time entries by month in-memory
            $entriesByMonth = [];
            foreach ($empTimeEntries as $entry) {
                $entryMonth = (int)$entry->getDate()->format('n');
                $entriesByMonth[$entryMonth][] = $entry;
            }

            // Split absences by month in-memory (an absence can span multiple months)
            $absencesByMonth = [];
            for ($month = 1; $month <= 12; $month++) {
                $monthStart = new DateTime("$year-$month-01");
                $monthEnd = (clone $monthStart)->modify('last day of this month');
                $absencesByMonth[$month] = [];
                foreach ($empAbsences as $absence) {
                    if ($absence->getStartDate() <= $monthEnd && $absence->getEndDate() >= $monthStart) {
                        $absencesByMonth[$month][] = $absence;
                    }
                }
            }

            $months = [];
            $totalOvertimeMinutes = 0;

            for ($month = 1; $month <= 12; $month++) {
                $startDate = new DateTime("$year-$month-01");

                // Future months: only load vacation, skip time entries
                if ($startDate > $this->today()) {
                    $futureAbsences = $absencesByMonth[$month];
                    $futureVacationDays = 0;
                    foreach ($futureAbsences as $absence) {
                        if ($absence->countsAsVacation() && $absence->getStatus() === Absence::STATUS_APPROVED) {
                            $futureVacationDays += $this->countWorkingDaysInMonth($absence, $year, $month, $employee->getFederalState());
                        }
                    }
                    $months[] = [
                        'month' => $month,
                        'overtimeMinutes' => null,
                        'vacationDays' => $futureVacationDays > 0 ? $futureVacationDays : null,
                        'status' => null,
                        'canApprove' => false,
                    ];
                    continue;
                }

                $timeEntries = $entriesByMonth[$month] ?? [];
                $absences = $absencesByMonth[$month];
                $holidays = $this->getHolidaysCached($year, $month, $employee->getFederalState());

                $stats = $this->overtimeCalc->getMonthlyStats($employee, $year, $month, $timeEntries, $absences, $holidays);
                $statusSummary = $allStatusByMonth[$month][$empId] ?? ['draft' => 0, 'submitted' => 0, 'approved' => 0, 'rejected' => 0];

                // Determine dominant status
                $status = 'draft';
                if ($statusSummary['approved'] > 0 && $statusSummary['submitted'] === 0 && $statusSummary['draft'] === 0 && $statusSummary['rejected'] === 0) {
                    $status = 'approved';
                } elseif ($statusSummary['submitted'] > 0) {
                    $status = 'submitted';
                } elseif ($statusSummary['rejected'] > 0) {
                    $status = 'rejected';
                }

                // Count vacation days in this month
                $vacationDays = 0;
                foreach ($absences as $absence) {
                    if ($absence->countsAsVacation() && $absence->getStatus() === Absence::STATUS_APPROVED) {
                        $vacationDays += $this->countWorkingDaysInMonth($absence, $year, $month, $employee->getFederalState());
                    }
                }

                $months[] = [
                    'month' => $month,
                    'overtimeBeforeRulesMinutes' => $stats['overtimeBeforeRulesMinutes'],
                    'includedOvertimeMinutes' => $stats['includedOvertimeMinutes'],
                    'surchargeMinutes' => $stats['surchargeMinutes'],
                    'surchargeCreditedMinutes' => $stats['surchargeCreditedMinutes'],
                    'overtimeMinutes' => $stats['overtimeMinutes'],
                    'beforeTimeBalance' => $stats['beforeTimeBalance'],
                    'startsWithinPeriod' => $stats['startsWithinPeriod'],
                    'minutesBeforeTimeBalance' => $stats['minutesBeforeTimeBalance'],
                    'vacationDays' => $vacationDays,
                    'status' => $status,
                    'canApprove' => $statusSummary['submitted'] > 0,
                ];

                $totalOvertimeMinutes += $stats['overtimeMinutes'];
            }

            // Vacation stats — same combined quota as overview and quota check
            // (#500, #501, #522), assembled in AbsenceService.
            $vacationCarryover = $this->carryoverService->getVacationCarryoverDays($empId, $year);
            $vacationStats = $this->absenceService->getVacationStats(
                $empId,
                $year,
                $this->absenceService->effectiveVacationDays($empId, $year)
            );
            $vacationStats['carryover'] = $vacationCarryover;
            $vacationStats['usedBeforeEntry'] = $this->absenceService->vacationDaysUsedInYear($empId, $year);
            $vacationStats['baseEntitlement'] = $this->absenceService->baseVacationEntitlement($empId, $year);

            $balance = $this->overtimeCalc->getYearOvertimeBalance($employee, $year, $totalOvertimeMinutes);

            $report[] = [
                'employee' => [
                    'id' => $empId,
                    'userId' => $employee->getUserId(),
                    'fullName' => $employee->getFullName(),
                    'weeklyHours' => $employee->getWeeklyHours(),
                    // #570 P2: department backs the client-side filter in the
                    // employee evaluation. The set stays permission-scoped
                    // (getVisibleTeamMembers) — the filter only narrows it.
                    'departmentId' => $employee->getDepartmentId(),
                ],
                'vacationStats' => $vacationStats,
                'months' => $months,
                'monthsOvertimeMinutes' => $balance['monthsOvertimeMinutes'],
                'carryoverMinutes' => $balance['carryoverMinutes'],
                'carryoverIsOpeningBalance' => $balance['carryoverIsOpeningBalance'],
                'timeBalanceStartDate' => $employee->getTimeBalanceStartDate()?->format('Y-m-d'),
                'paidOutMinutes' => $balance['paidOutMinutes'],
                'forfeitedMinutes' => $balance['forfeitedMinutes'],
                'totalOvertimeMinutes' => $balance['totalOvertimeMinutes'],
            ];
        }

        return $this->successResponse($report);
    }

    #[NoAdminRequired]
    public function overtime(?int $employeeId = null, int $year = 0): JSONResponse {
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
            $employee = $this->employeeService->find($employeeId);
            $monthlyData = [];
            $totalOvertime = 0;

            for ($month = 1; $month <= 12; $month++) {
                $startDate = new DateTime("$year-$month-01");

                // Skip future months
                if ($startDate > $this->today()) {
                    break;
                }

                $timeEntries = $this->timeEntryService->findByEmployeeAndMonth($employeeId, $year, $month);
                $absences = $this->absenceService->findByEmployeeAndMonth($employeeId, $year, $month);
                $holidays = $this->holidayService->findByMonth($year, $month, $employee->getFederalState());

                $stats = $this->overtimeCalc->getMonthlyStats($employee, $year, $month, $timeEntries, $absences, $holidays);

                $monthlyData[] = [
                    'month' => $month,
                    'targetMinutes' => $stats['targetMinutes'],
                    'actualMinutes' => $stats['actualMinutes'],
                    'overtimeBeforeRulesMinutes' => $stats['overtimeBeforeRulesMinutes'],
                    'includedOvertimeMinutes' => $stats['includedOvertimeMinutes'],
                    'surchargeMinutes' => $stats['surchargeMinutes'],
                    'surchargeCreditedMinutes' => $stats['surchargeCreditedMinutes'],
                    'overtimeMinutes' => $stats['overtimeMinutes'],
                    'beforeTimeBalance' => $stats['beforeTimeBalance'],
                    'startsWithinPeriod' => $stats['startsWithinPeriod'],
                    'minutesBeforeTimeBalance' => $stats['minutesBeforeTimeBalance'],
                ];

                $totalOvertime += $stats['overtimeMinutes'];
            }

            $balance = $this->overtimeCalc->getYearOvertimeBalance($employee, $year, $totalOvertime);
            $netOvertime = $balance['totalOvertimeMinutes'];

            return $this->successResponse([
                'employee' => $employee,
                'year' => $year,
                'monthly' => $monthlyData,
                'monthsOvertimeMinutes' => $balance['monthsOvertimeMinutes'],
                'carryoverMinutes' => $balance['carryoverMinutes'],
                'carryoverIsOpeningBalance' => $balance['carryoverIsOpeningBalance'],
                'timeBalanceStartDate' => $employee->getTimeBalanceStartDate()?->format('Y-m-d'),
                'paidOutMinutes' => $balance['paidOutMinutes'],
                'forfeitedMinutes' => $balance['forfeitedMinutes'],
                'deductions' => $this->overtimeCalc->listDeductions($employee, $year),
                'totalOvertimeMinutes' => $netOvertime,
                'totalOvertimeHours' => round($netOvertime / 60, 2),
                // Average daily target (weekly hours / working days per week),
                // used for the Freizeitausgleich ≈ hours hint. Respects a
                // non-5-day week (e.g. 32h/4 days → 480, not 384). See #443 H.
                'dailyMinutes' => (int)round($employee->getWeeklyHours() / max(1, $employee->getWorkingDaysPerWeek()) * 60),
            ]);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function allEmployeesStatus(int $year, int $month): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        // Only Admin and HR Manager can see all employees
        if (!$this->permissionService->isAdmin($this->userId) && !$this->permissionService->isHrManager($this->userId)) {
            return $this->forbiddenResponse();
        }

        $allEmployees = $this->employeeService->findAllActive();

        $report = [];

        foreach ($allEmployees as $employee) {
            $statusSummary = $this->timeEntryMapper->getMonthlyStatusSummary($employee->getId(), $year, $month);
            $totalEntries = $statusSummary['draft'] + $statusSummary['submitted'] + $statusSummary['approved'] + $statusSummary['rejected'];

            $report[] = [
                'employee' => $employee,
                'monthStatus' => [
                    'draft' => $statusSummary['draft'],
                    'submitted' => $statusSummary['submitted'],
                    'approved' => $statusSummary['approved'],
                    'rejected' => $statusSummary['rejected'],
                    'total' => $totalEntries,
                    'canApprove' => $statusSummary['submitted'] > 0,
                    'isFullyApproved' => $totalEntries > 0 && $statusSummary['approved'] === $totalEntries,
                ],
            ];
        }

        return $this->successResponse($report);
    }

    /**
     * Calculate monthly statistics
     *
     * Logic:
     * - Display values (workingDays, absenceDays, targetMinutes) = full month
     * - Actual (Ist) = worked hours + credited absence hours up to today
     * - Overtime = Actual - proportional target (based on working days up to today)
     *
     * Absence types:
     * - Paid (vacation, sick, child_sick, special, training):
     *   Credited as work time (added to Ist)
     * - Unpaid: Reduces target (Soll), not credited as work time
     * - Compensatory (Freizeitausgleich): keeps the target and is NOT credited to Ist,
     *   so the overtime balance decreases by one daily target per FZA day
     */

    /**
     * Count working days of an absence that fall within a specific month.
     * Uses schedule-aware logic (only counts days where the employee has >0 hours).
     */
    private function countWorkingDaysInMonth(Absence $absence, int $year, int $month, string $federalState): float {
        $monthStart = new DateTime("$year-$month-01");
        $monthEnd = (clone $monthStart)->modify('last day of this month');

        $absStart = $absence->getStartDate();
        $absEnd = $absence->getEndDate();

        // Clamp to month boundaries
        $start = $absStart > $monthStart ? $absStart : $monthStart;
        $end = $absEnd < $monthEnd ? $absEnd : $monthEnd;

        if ($start > $end) {
            return 0;
        }

        // #443: use the real holidays for the range (public holidays do not
        // consume vacation) and apply the absence scope (a half-day vacation is
        // 0.5). Previously an empty holiday array counted weekday holidays as full
        // vacation days and every half-day vacation as a whole day, so the
        // per-month column disagreed with the holiday-/scope-aware stored days
        // and the annual vacation balance shown on the same screen.
        $holidays = $this->holidayService->findHolidaysInRange($start, $end, $federalState);
        return $this->workScheduleService->countWorkingDays($absence->getEmployeeId(), $start, $end, $holidays)
            * $absence->getScopeValue();
    }

}
