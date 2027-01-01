<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\OvertimePayoutMapper;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;
use OCP\IL10N;

/** Never changes carryovers or payouts; the preview only names the ones that need attention. */
class TimeBalanceStartService {

    private const MAX_OPENING_MINUTES = 10000 * 60;
    private const EARLIEST_YEAR = 2000;

    public function __construct(
        private EmployeeMapper $employeeMapper,
        private OvertimeCalculationService $overtimeCalc,
        private YearlyCarryoverService $carryoverService,
        private OvertimePayoutMapper $payoutMapper,
        private TimeEntryMapper $timeEntryMapper,
        private TimeEntryService $timeEntryService,
        private AuditLogService $auditLogService,
        private IDBConnection $db,
        private IL10N $l,
        private UserTimeZone $timeZone,
    ) {
    }

    /**
     * @return array<string, mixed> effects of the change and a token that ties the confirmation to these figures
     * @throws NotFoundException
     * @throws ValidationException
     */
    public function preview(int $employeeId, ?string $startDate, ?int $openingMinutes): array {
        $current = $this->find($employeeId);
        return $this->effects($current, $this->changed($current, $startDate, $openingMinutes));
    }

    /**
     * @throws NotFoundException
     * @throws StalePreviewException when the effects differ from the confirmed preview
     * @throws ValidationException
     */
    public function save(int $employeeId, ?string $startDate, ?int $openingMinutes, string $previewToken, string $currentUserId): Employee {
        $this->db->beginTransaction();
        try {
            $this->lockEmployeeRow($employeeId);
            $employee = $this->find($employeeId);
            $changed = $this->changed($employee, $startDate, $openingMinutes);
            if (!hash_equals($this->effects($employee, $changed)['token'], $previewToken)) {
                throw new StalePreviewException($this->l->t('Die Zahlen haben sich seit der Vorschau geändert. Bitte die Vorschau neu laden und noch einmal prüfen.'));
            }

            $oldValues = $employee->jsonSerialize();
            $employee->setTimeBalanceStartDate($changed->getTimeBalanceStartDate());
            $employee->setTimeBalanceOpeningMinutes($changed->getTimeBalanceOpeningMinutes());
            $employee->setUpdatedAt(new DateTime());
            $employee = $this->employeeMapper->update($employee);
            $this->auditLogService->logUpdate($currentUserId, 'employee', $employeeId, $oldValues, $employee->jsonSerialize());

            $this->db->commit();
        } catch (\Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
        return $employee;
    }

    protected function today(): DateTime {
        return LocalDate::today($this->timeZone->getTimeZone());
    }

    protected function lockEmployeeRow(int $employeeId): void {
        // SQLite rejects FOR UPDATE and has a single writer anyway.
        if ($this->db->getDatabaseProvider() === IDBConnection::PLATFORM_SQLITE) {
            return;
        }
        $qb = $this->db->getQueryBuilder();
        $qb->select('id')
            ->from('wt_employees')
            ->where($qb->expr()->eq('id', $qb->createNamedParameter($employeeId, IQueryBuilder::PARAM_INT)))
            ->forUpdate();
        $qb->executeQuery()->closeCursor();
    }

    private function find(int $employeeId): Employee {
        try {
            return $this->employeeMapper->find($employeeId);
        } catch (DoesNotExistException) {
            throw new NotFoundException($this->l->t('Mitarbeitende Person nicht gefunden.'));
        }
    }

    private function changed(Employee $current, ?string $startDate, ?int $openingMinutes): Employee {
        $changed = clone $current;
        if ($startDate === null || $startDate === '') {
            $changed->setTimeBalanceStartDate(null);
            $changed->setTimeBalanceOpeningMinutes(null);
            return $changed;
        }

        $start = DateParser::parseIsoDate($startDate);
        if ($start === null) {
            throw $this->invalid('startDate', $this->l->t('Ungültiges Datum. Erwartet wird JJJJ-MM-TT.'));
        }
        $entryDate = $current->getEntryDate();
        if ($entryDate !== null && $start < $entryDate) {
            throw $this->invalid('startDate', $this->l->t('Das Stundenkonto kann nicht vor dem Eintrittsdatum beginnen.'));
        }
        $latestYear = (int)$this->today()->format('Y') + 1;
        $year = (int)$start->format('Y');
        if ($year < self::EARLIEST_YEAR || $year > $latestYear) {
            $dates = new ReportFormatter($this->l);
            throw $this->invalid('startDate', $this->l->t('Das Stundenkonto kann frühestens %1$s und spätestens %2$s beginnen.', [$dates->date(new DateTime(self::EARLIEST_YEAR . '-01-01')), $dates->date(new DateTime($latestYear . '-12-31'))]));
        }
        if ($openingMinutes === null) {
            throw $this->invalid('openingMinutes', $this->l->t('Bitte den Anfangsbestand angeben. Gibt es keinen, bitte 0 eintragen.'));
        }
        if (abs($openingMinutes) > self::MAX_OPENING_MINUTES) {
            throw $this->invalid('openingMinutes', $this->l->t('Der Anfangsbestand ist zu groß.'));
        }
        if ($openingMinutes !== 0 && $current->hasLeftBefore($start)) {
            throw $this->invalid('openingMinutes', $this->l->t('Der Beginn liegt nach dem Austritt. Der Anfangsbestand muss dann 0 sein.'));
        }

        $changed->setTimeBalanceStartDate($start);
        $changed->setTimeBalanceOpeningMinutes($openingMinutes);
        return $changed;
    }

    /** The message itself carries the reason, because clients show it as is. */
    private function invalid(string $field, string $message): ValidationException {
        return new ValidationException([$field => [$message]], $message);
    }

    /** @return array<string, mixed> */
    private function effects(Employee $old, Employee $new): array {
        $firstRecorded = $this->firstRecordedDate($old->getId());
        $years = $this->yearChanges($old, $new, $firstRecorded);
        $effects = [
            'employeeId' => $old->getId(),
            'startDate' => $new->getTimeBalanceStartDate()?->format('Y-m-d'),
            'openingMinutes' => $new->getTimeBalanceOpeningMinutes(),
            'oldStartDate' => $old->getTimeBalanceStartDate()?->format('Y-m-d'),
            'oldOpeningMinutes' => $old->getTimeBalanceOpeningMinutes(),
            'startsInFuture' => $new->getTimeBalanceStartDate() > $this->today(),
            'balanceBeforeStart' => $this->balanceBeforeStart($old, $new, $years),
            'years' => $this->yearsToShow($old, $new, $years),
            'carryovers' => $this->carryoverChanges($old, $new, $years),
            'yearsWithoutCarryover' => $this->yearsWithoutCarryover($new),
            'payouts' => $this->payoutChanges($old, $new, array_keys($years)),
            'months' => $this->handedInMonths($old, $new),
        ];
        $effects['token'] = hash('sha256', json_encode($effects, JSON_THROW_ON_ERROR));
        return $effects;
    }

    private function startYear(Employee $employee): ?int {
        $start = $employee->getTimeBalanceStartDate();
        return $start === null ? null : (int)$start->format('Y');
    }

    /** Earlier years only show the computed minus of an unused app, which would bury the years that matter. */
    private function firstRecordedDate(int $employeeId): DateTime {
        $dates = array_filter([$this->timeEntryMapper->findFirstDate($employeeId), $this->payoutMapper->findFirstDate($employeeId)]);
        foreach ($this->carryoverService->findByEmployee($employeeId) as $carryover) {
            $dates[] = new DateTime($carryover->getYear() . '-01-01');
        }
        return max(new DateTime(self::EARLIEST_YEAR . '-01-01'), min([$this->today(), ...$dates]));
    }

    /** @return array<int, array{year: int, old: array<string, mixed>, new: array<string, mixed>}> */
    private function yearChanges(Employee $old, Employee $new, DateTime $firstRecorded): array {
        $currentYear = (int)$this->today()->format('Y');
        $edges = array_filter([$currentYear, (int)$firstRecorded->format('Y'), $this->startYear($old), $this->startYear($new)]);
        $changes = [];
        for ($year = min($edges); $year <= max($edges); $year++) {
            $changes[$year] = [
                'year' => $year,
                'old' => $this->overtimeCalc->calculateYear($old, $year),
                'new' => $this->overtimeCalc->calculateYear($new, $year),
            ];
        }
        return $changes;
    }

    /**
     * @param array<int, array{year: int, old: array<string, mixed>, new: array<string, mixed>}> $years
     * @return list<array{year: int, old: array<string, mixed>, new: array<string, mixed>}> without earlier years that stay as they are
     */
    private function yearsToShow(Employee $old, Employee $new, array $years): array {
        $first = min(array_filter([(int)$this->today()->format('Y'), $this->startYear($old), $this->startYear($new)]));
        return array_values(array_filter($years, static fn (array $change): bool => $change['year'] >= $first || $change['old'] !== $change['new']));
    }

    /**
     * The hours that drop out of the start year are exactly the ones collected before the start.
     *
     * @param array<int, array{year: int, old: array<string, mixed>, new: array<string, mixed>}> $years
     */
    private function balanceBeforeStart(Employee $old, Employee $new, array $years): ?int {
        $year = $this->startYear($new);
        if ($year === null || $new->getTimeBalanceStartDate() < $old->getTimeBalanceStartDate()) {
            return null;
        }
        if ($year > (int)$this->today()->format('Y')) {
            return $years[$year - 1]['old']['totalOvertimeMinutes'];
        }
        ['old' => $before, 'new' => $after] = $years[$year];
        return $before['totalOvertimeMinutes'] - $after['totalOvertimeMinutes'] + $after['carryoverMinutes'];
    }

    private function countsCarryover(Employee $employee, int $year): bool {
        $startYear = $this->startYear($employee);
        return $startYear === null || $year > $startYear;
    }

    /**
     * Stored carryovers whose meaning changes: they stop or start counting, or no longer match the balance they came from.
     *
     * @param array<int, array{year: int, old: array<string, mixed>, new: array<string, mixed>}> $years
     * @return list<array<string, mixed>>
     */
    private function carryoverChanges(Employee $old, Employee $new, array $years): array {
        $rows = [];
        foreach ($this->carryoverService->findByEmployee($old->getId()) as $carryover) {
            if ($carryover->isCancelled()) {
                continue;
            }
            $year = $carryover->getYear();
            $source = $years[$year - 1] ?? null;
            $minutes = $carryover->getOvertimeMinutes();
            $countedBefore = $this->countsCarryover($old, $year);
            $counts = $this->countsCarryover($new, $year);
            $expected = $counts && $source !== null ? $source['new']['totalOvertimeMinutes'] : null;
            $deviates = $expected !== null
                && $source['old']['totalOvertimeMinutes'] !== $expected
                && $minutes !== $expected;
            if (!$deviates && ($countedBefore === $counts || $minutes === 0)) {
                continue;
            }
            $rows[] = [
                'year' => $year,
                'overtimeMinutes' => $minutes,
                'locked' => $carryover->isLocked(),
                'countedBefore' => $countedBefore,
                'counts' => $counts,
                'expectedMinutes' => $expected,
                'deviates' => $deviates,
            ];
        }
        usort($rows, static fn (array $a, array $b): int => $a['year'] <=> $b['year']);
        return $rows;
    }

    /** @return list<int> later years the opening balance does not reach because nothing was carried over */
    private function yearsWithoutCarryover(Employee $new): array {
        $startYear = $this->startYear($new);
        if ($startYear === null) {
            return [];
        }
        $missing = [];
        for ($year = $startYear + 1; $year <= (int)$this->today()->format('Y'); $year++) {
            if ($this->carryoverService->findActiveByEmployeeAndYear($new->getId(), $year) === null) {
                $missing[] = $year;
            }
        }
        return $missing;
    }

    /**
     * Payouts and forfeits that stop or start counting, and year-end bookings that still count but were based on the old balance.
     *
     * @param list<int> $years
     * @return list<array<string, mixed>>
     */
    private function payoutChanges(Employee $old, Employee $new, array $years): array {
        $counts = static fn (Employee $employee, DateTime $date): bool => $employee->getTimeBalanceStartDate() === null
            || $date >= $employee->getTimeBalanceStartDate();

        $rows = [];
        foreach ($years as $year) {
            foreach (array_reverse($this->payoutMapper->findByEmployeeAndYear($old->getId(), $year)) as $payout) {
                $date = $payout->getPayoutDate();
                $countedBefore = $counts($old, $date);
                $countsNow = $counts($new, $date);
                $isYearEnd = $date->format('m-d') === '12-31';
                if ($countedBefore === $countsNow && !($isYearEnd && $countsNow)) {
                    continue;
                }
                $rows[] = [
                    'date' => $date->format('Y-m-d'),
                    'minutes' => $payout->getMinutes(),
                    'kind' => $payout->getKind(),
                    'countedBefore' => $countedBefore,
                    'counts' => $countsNow,
                    'isYearEnd' => $isYearEnd,
                ];
            }
        }
        return $rows;
    }

    /** @return array{locked: list<string>, submitted: list<string>} already handed in months whose hours enter or leave the account */
    private function handedInMonths(Employee $old, Employee $new): array {
        // Months can be closed without a single booking, so the search begins with the employment.
        $earliest = new DateTime(self::EARLIEST_YEAR . '-01-01');
        $employedSince = max($earliest, $old->getEntryDate() ?? $earliest);
        $oldStart = $old->getTimeBalanceStartDate() ?? $employedSince;
        $newStart = $new->getTimeBalanceStartDate() ?? $employedSince;
        $first = max($employedSince, min($oldStart, $newStart));
        $last = min((clone max($oldStart, $newStart))->modify('-1 day'), $this->today());
        if ($last < $first) {
            return ['locked' => [], 'submitted' => []];
        }
        $format = static fn (array $month): string => sprintf('%04d-%02d', $month[0], $month[1]);
        return [
            'locked' => array_map($format, $this->timeEntryService->reopenableLockedMonthsInRange($old->getId(), $first, $last)),
            'submitted' => array_map($format, $this->timeEntryService->submittedMonthsInRange($old->getId(), $first, $last)),
        ];
    }
}
