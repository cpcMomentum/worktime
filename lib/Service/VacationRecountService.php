<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\AbsenceMapper;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\HolidayMapper;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\IDBConnection;
use OCP\IL10N;
use Psr\Log\LoggerInterface;

/** Recounts only vacation whose working days a change moved; stored days that differ for another reason stay. */
class VacationRecountService {

    private const LAST_DAY = '9999-12-31';

    public function __construct(
        private AbsenceMapper $absenceMapper,
        private EmployeeMapper $employeeMapper,
        private HolidayMapper $holidayMapper,
        private AbsenceService $absenceService,
        private HolidayService $holidayService,
        private WorkScheduleService $workScheduleService,
        private IDBConnection $db,
        private UserTimeZone $dateTimeZone,
        private LoggerInterface $logger,
        private IL10N $l,
    ) {
    }

    /**
     * All or nothing: a failed recount also takes the holiday change back.
     *
     * @template T
     * @param list<string> $federalStates
     * @param callable(): T $change
     * @return T
     */
    public function aroundHolidayChange(array $federalStates, DateTime $from, DateTime $to, string $userId, callable $change): mixed {
        return $this->inTransaction(function () use ($federalStates, $from, $to, $userId, $change): mixed {
            $before = $this->holidayScopes($federalStates, $from, $to);
            $result = $change();
            $after = $this->holidayScopes($federalStates, $from, $to);

            $changedDates = [];
            foreach ($federalStates as $state) {
                foreach (array_keys($before[$state] + $after[$state]) as $date) {
                    if (($before[$state][$date] ?? 0.0) !== ($after[$state][$date] ?? 0.0)) {
                        $changedDates[$state][] = $date;
                    }
                }
            }
            $this->recountOverHolidays($changedDates, $userId);
            return $result;
        });
    }

    /**
     * @template T
     * @param callable(): T $change
     * @return array{T, list<array{year: int, over: float}>} result of the change, years it pushed over the quota
     * @throws NotFoundException
     */
    public function aroundScheduleChange(int $employeeId, string $userId, callable $change): array {
        return $this->inTransaction(function () use ($employeeId, $userId, $change): array {
            try {
                $federalState = $this->employeeMapper->find($employeeId)->getFederalState();
            } catch (DoesNotExistException) {
                throw new NotFoundException($this->l->t('Mitarbeitende Person nicht gefunden.'));
            }
            $before = [];
            foreach ($this->countedVacations($this->absenceMapper->findByEmployee($employeeId)) as $vacation) {
                $before[$vacation->getId()] = $this->countDays($vacation, $federalState);
            }

            $result = $change();

            $years = [];
            foreach ($this->countedVacations($this->absenceMapper->findByEmployee($employeeId)) as $vacation) {
                $days = $this->countDays($vacation, $federalState);
                if ($days !== ($before[$vacation->getId()] ?? $days)
                    && $this->absenceService->storeRecountedDays($vacation, $days, $userId, 'Arbeitszeitprofil geändert')) {
                    $years += $this->yearsOf($vacation);
                }
            }

            $warnings = array_merge(
                $this->absenceService->vacationQuotaWarnings($employeeId, array_keys($years)),
                $this->absenceService->recomputeFutureVacationDays($employeeId, $userId)['quotaWarnings'],
            );
            $byYear = array_column($warnings, null, 'year');
            ksort($byYear);
            return [$result, array_values($byYear)];
        });
    }

    /**
     * After a special-day setting changed: re-apply it to generated holidays from today on.
     *
     * @param list<string> $changedKeys special-day setting keys whose value changed
     */
    public function applySpecialDaySettings(array $changedKeys, string $userId): void {
        $today = LocalDate::today($this->dateTimeZone->getTimeZone());
        $states = array_keys($this->holidayService->getFederalStates());
        $this->aroundHolidayChange($states, $today, new DateTime(self::LAST_DAY), $userId, function () use ($today, $changedKeys, $userId): void {
            $this->holidayService->refreshSpecialDays($today, $changedKeys);
            $this->absenceService->recomputeFutureVacationDaysForAll($userId);
        });
    }

    /** @param array<string, list<string>> $changedDates state => dates (Y-m-d) */
    private function recountOverHolidays(array $changedDates, string $userId): void {
        if ($changedDates === []) {
            return;
        }
        foreach ($this->employeeMapper->findAll() as $employee) {
            $employeeId = $employee->getId();
            $federalState = $employee->getFederalState();
            $dates = $changedDates[$federalState] ?? [];
            if ($dates === []) {
                continue;
            }
            $vacations = [];
            $datesByVacation = [];
            $found = $this->absenceMapper->findByEmployeeAndDateRange($employeeId, new DateTime(min($dates)), new DateTime(max($dates)));
            foreach ($this->countedVacations($found) as $vacation) {
                $start = $vacation->getStartDate()->format('Y-m-d');
                $end = $vacation->getEndDate()->format('Y-m-d');
                foreach ($dates as $date) {
                    $day = new DateTime($date);
                    if ($date >= $start && $date <= $end
                        && $this->workScheduleService->countWorkingDays($employeeId, $day, $day, []) > 0.0) {
                        $vacations[$vacation->getId()] = $vacation;
                        $datesByVacation[$vacation->getId()][] = $day->format('d.m.Y');
                    }
                }
            }

            $years = [];
            foreach ($vacations as $id => $vacation) {
                $reason = 'Feiertag geändert (' . implode(', ', $datesByVacation[$id]) . ')';
                if ($this->absenceService->storeRecountedDays($vacation, $this->countDays($vacation, $federalState), $userId, $reason)) {
                    $years += $this->yearsOf($vacation);
                }
            }
            if ($years === []) {
                continue;
            }
            foreach ($this->absenceService->vacationQuotaWarnings($employeeId, array_keys($years)) as $warning) {
                $this->logger->warning('Vacation quota exceeded after holiday change', ['employeeId' => $employeeId] + $warning);
            }
        }
    }

    /**
     * @param Absence[] $absences
     * @return Absence[]
     */
    private function countedVacations(array $absences): array {
        return array_filter($absences, static fn (Absence $absence): bool => $absence->getType() === Absence::TYPE_VACATION
            && in_array($absence->getStatus(), [Absence::STATUS_APPROVED, Absence::STATUS_PENDING], true));
    }

    private function countDays(Absence $vacation, string $federalState): float {
        return $this->absenceService->calculateWorkingDays(
            $vacation->getStartDate(),
            $vacation->getEndDate(),
            $federalState,
            $vacation->getEmployeeId(),
        ) * $vacation->getScopeValue();
    }

    /** @return array<int, true> */
    private function yearsOf(Absence $vacation): array {
        return array_fill_keys(range((int)$vacation->getStartDate()->format('Y'), (int)$vacation->getEndDate()->format('Y')), true);
    }

    /**
     * @param list<string> $federalStates
     * @return array<string, array<string, float>> state => date => scope
     */
    private function holidayScopes(array $federalStates, DateTime $from, DateTime $to): array {
        $scopes = [];
        foreach ($federalStates as $state) {
            $scopes[$state] = WorkScheduleService::holidayScopes($this->holidayMapper->findHolidaysInRange($from, $to, $state));
        }
        return $scopes;
    }

    /**
     * @template T
     * @param callable(): T $work
     * @return T
     */
    private function inTransaction(callable $work): mixed {
        $this->db->beginTransaction();
        try {
            $result = $work();
            $this->db->commit();
            return $result;
        } catch (\Throwable $e) {
            try {
                $this->db->rollBack();
            } catch (\Throwable $rollbackError) {
                $this->logger->error('Rollback failed', ['exception' => $rollbackError]);
            }
            throw $e;
        }
    }
}
