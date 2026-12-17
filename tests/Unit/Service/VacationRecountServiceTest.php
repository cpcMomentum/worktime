<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\AbsenceMapper;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Db\HolidayMapper;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\HolidayService;
use OCA\WorkTime\Service\NotFoundException;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\VacationRecountService;
use OCA\WorkTime\Service\WorkScheduleService;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\IDBConnection;
use OCP\IL10N;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

/** Holidays and the weekly pattern live in memory; days are really counted from them. */
class VacationRecountServiceTest extends TestCase {

    private AbsenceMapper&MockObject $absenceMapper;
    private AbsenceService&MockObject $absenceService;
    private HolidayService&MockObject $holidayService;
    private IDBConnection&MockObject $db;
    private LoggerInterface&MockObject $logger;
    private VacationRecountService $service;

    /** @var array<string, array<string, float>> state => date => scope */
    private array $holidays = ['BW' => [], 'BY' => []];
    /** @var list<int> ISO weekdays worked */
    private array $workdays = [1, 2, 3, 4, 5];
    /** @var list<Absence> */
    private array $absences = [];
    /** @var list<array{string, int, float, float, string}> user, absence, old days, new days, reason */
    private array $audit = [];
    private bool $storeFails = false;

    protected function setUp(): void {
        $this->absenceMapper = $this->createMock(AbsenceMapper::class);
        $this->absenceMapper->method('findByEmployee')->willReturnCallback(
            fn (int $id): array => array_values(array_filter($this->absences, static fn (Absence $a): bool => $a->getEmployeeId() === $id))
        );
        $this->absenceMapper->method('findByEmployeeAndDateRange')->willReturnCallback(
            fn (int $id, DateTime $from, DateTime $to): array => array_values(array_filter(
                $this->absences,
                static fn (Absence $a): bool => $a->getEmployeeId() === $id && $a->getStartDate() <= $to && $a->getEndDate() >= $from
            ))
        );

        $employees = [$this->employee(1, 'BW'), $this->employee(2, 'BY'), $this->employee(3, 'BW', false)];
        $employeeMapper = $this->createMock(EmployeeMapper::class);
        $employeeMapper->method('findAll')->willReturn($employees);
        $employeeMapper->method('find')->willReturnCallback(
            static fn (int $id): Employee => $employees[$id - 1] ?? throw new DoesNotExistException('SELECT * FROM wt_employees')
        );

        $holidayMapper = $this->createMock(HolidayMapper::class);
        $holidayMapper->method('findHolidaysInRange')->willReturnCallback(function (DateTime $from, DateTime $to, string $state): array {
            $found = [];
            foreach ($this->holidays[$state] ?? [] as $date => $scope) {
                if ($date >= $from->format('Y-m-d') && $date <= $to->format('Y-m-d')) {
                    $found[] = $this->holiday($date, $state, $scope);
                }
            }
            return $found;
        });

        $count = function (int $id, DateTime $start, DateTime $end, array $scopes): float {
            $sum = 0.0;
            for ($d = clone $start; $d <= $end; $d->modify('+1 day')) {
                if (in_array((int)$d->format('N'), $this->workdays, true)) {
                    $sum += 1.0 - ($scopes[$d->format('Y-m-d')] ?? 0.0);
                }
            }
            return $sum;
        };
        $this->absenceService = $this->createMock(AbsenceService::class);
        $this->absenceService->method('calculateWorkingDays')->willReturnCallback(
            fn (DateTime $s, DateTime $e, string $state, int $id): float => $count($id, $s, $e, $this->holidays[$state])
        );
        $schedules = $this->createMock(WorkScheduleService::class);
        $schedules->method('countWorkingDays')->willReturnCallback(
            static fn (int $id, DateTime $s, DateTime $e, array $h): float => $count($id, $s, $e, WorkScheduleService::holidayScopes($h))
        );

        $this->absenceService->method('storeRecountedDays')->willReturnCallback(
            function (Absence $absence, float $days, string $user, string $reason): bool {
                if ($this->storeFails) {
                    throw new \RuntimeException('db down');
                }
                if (abs($days - (float)$absence->getDays()) < 0.0001) {
                    return false;
                }
                $this->audit[] = [$user, $absence->getId(), (float)$absence->getDays(), $days, $reason];
                $absence->setDays(number_format($days, 2, '.', ''));
                return true;
            }
        );
        $this->holidayService = $this->createMock(HolidayService::class);
        $this->holidayService->method('getFederalStates')->willReturn(['BW' => 'Baden-Württemberg', 'BY' => 'Bayern']);
        $this->db = $this->createMock(IDBConnection::class);
        $this->logger = $this->createMock(LoggerInterface::class);
        $timeZone = $this->createMock(UserTimeZone::class);
        $timeZone->method('getTimeZone')->willReturn(new \DateTimeZone('Europe/Berlin'));

        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnArgument(0);

        $this->service = new VacationRecountService(
            $this->absenceMapper,
            $employeeMapper,
            $holidayMapper,
            $this->absenceService,
            $this->holidayService,
            $schedules,
            $this->db,
            $timeZone,
            $this->logger,
            $l,
        );
    }

    private function employee(int $id, string $state, bool $active = true): Employee {
        $e = new Employee();
        $e->setId($id);
        $e->setFederalState($state);
        $e->setIsActive($active);
        return $e;
    }

    private function holiday(string $date, string $state, float $scope): Holiday {
        $h = new Holiday();
        $h->setDate(new DateTime($date));
        $h->setFederalState($state);
        $h->setScopeValue($scope);
        return $h;
    }

    private function vacation(
        string $start,
        string $end,
        string $days,
        int $employeeId = 1,
        string $type = Absence::TYPE_VACATION,
        string $status = Absence::STATUS_APPROVED,
        float $scope = 1.0,
    ): Absence {
        $a = new Absence();
        $a->setId(100 + count($this->absences));
        $a->setEmployeeId($employeeId);
        $a->setType($type);
        $a->setStatus($status);
        $a->setStartDate(new DateTime($start));
        $a->setEndDate(new DateTime($end));
        $a->setDays($days);
        $a->setScopeValue($scope);
        $this->absences[] = $a;
        return $a;
    }

    private function changeHolidays(callable $change, array $states = ['BW'], string $from = '2026-10-01', string $to = '2026-10-31'): mixed {
        return $this->service->aroundHolidayChange($states, new DateTime($from), new DateTime($to), 'hr', $change);
    }

    public function testAddedHolidayLowersPastApprovedVacationAndIsAudited(): void {
        $vacation = $this->vacation('2026-10-05', '2026-10-09', '5.00');

        $result = $this->changeHolidays(function (): string {
            $this->holidays['BW']['2026-10-07'] = 1.0;
            return 'created';
        });

        $this->assertSame('created', $result);
        $this->assertSame('4.00', $vacation->getDays());
        $this->assertSame([['hr', 100, 5.0, 4.0, 'Feiertag geändert (07.10.2026)']], $this->audit);
    }

    public function testRemovedHolidayRaisesTheDays(): void {
        $this->holidays['BW']['2026-10-07'] = 1.0;
        $vacation = $this->vacation('2026-10-05', '2026-10-09', '4.00');

        $this->changeHolidays(function (): void {
            $this->holidays['BW'] = [];
        });

        $this->assertSame('5.00', $vacation->getDays());
    }

    public function testMovedHolidayRecountsBothVacations(): void {
        $this->holidays['BW']['2026-10-07'] = 1.0;
        $old = $this->vacation('2026-10-05', '2026-10-09', '4.00');
        $new = $this->vacation('2026-10-12', '2026-10-16', '5.00');

        $this->changeHolidays(function (): void {
            $this->holidays['BW'] = ['2026-10-14' => 1.0];
        });

        $this->assertSame(['5.00', '4.00'], [$old->getDays(), $new->getDays()]);
    }

    public function testHolidayMovedInsideOneVacationChangesNothing(): void {
        $this->holidays['BW']['2026-10-06'] = 1.0;
        $this->vacation('2026-10-05', '2026-10-09', '4.00');

        $this->changeHolidays(function (): void {
            $this->holidays['BW'] = ['2026-10-07' => 1.0];
        });

        $this->assertSame([], $this->audit);
    }

    public function testHolidayTurnedIntoAHalfDay(): void {
        $this->holidays['BW']['2026-10-07'] = 1.0;
        $vacation = $this->vacation('2026-10-05', '2026-10-09', '4.00');

        $this->changeHolidays(function (): void {
            $this->holidays['BW']['2026-10-07'] = 0.5;
        });

        $this->assertSame('4.50', $vacation->getDays());
    }

    public function testHalfDayVacationOnANewHolidayCostsNothing(): void {
        $vacation = $this->vacation('2026-10-07', '2026-10-07', '0.50', 1, Absence::TYPE_VACATION, Absence::STATUS_PENDING, 0.5);

        $this->changeHolidays(function (): void {
            $this->holidays['BW']['2026-10-07'] = 1.0;
        });

        $this->assertSame('0.00', $vacation->getDays());
    }

    public function testRestingEmployeesAreRecountedToo(): void {
        $vacation = $this->vacation('2026-10-05', '2026-10-09', '5.00', 3);

        $this->changeHolidays(function (): void {
            $this->holidays['BW']['2026-10-07'] = 1.0;
        });

        $this->assertSame('4.00', $vacation->getDays());
    }

    /** @return array<string, array{int, string, string}> */
    public static function untouched(): array {
        return [
            'other state' => [2, Absence::TYPE_VACATION, Absence::STATUS_APPROVED],
            'sick leave' => [1, Absence::TYPE_SICK, Absence::STATUS_APPROVED],
            'rejected' => [1, Absence::TYPE_VACATION, Absence::STATUS_REJECTED],
            'cancelled' => [1, Absence::TYPE_VACATION, Absence::STATUS_CANCELLED],
        ];
    }

    /** @dataProvider untouched */
    public function testOtherAbsencesStayAsTheyAre(int $employeeId, string $type, string $status): void {
        $absence = $this->vacation('2026-10-05', '2026-10-09', '5.00', $employeeId, $type, $status);

        $this->changeHolidays(function (): void {
            $this->holidays['BW']['2026-10-07'] = 1.0;
        });

        $this->assertSame('5.00', $absence->getDays());
    }

    public function testHolidayOnAFreeDayLeavesADifferingStoredValueAlone(): void {
        $vacation = $this->vacation('2026-10-05', '2026-10-11', '3.00');

        $this->changeHolidays(function (): void {
            $this->holidays['BW']['2026-10-10'] = 1.0;
        });

        $this->assertSame('3.00', $vacation->getDays());
    }

    public function testRenamingAHolidayLeavesADifferingStoredValueAlone(): void {
        $this->holidays['BW']['2026-10-07'] = 1.0;
        $vacation = $this->vacation('2026-10-05', '2026-10-09', '5.00');

        $this->changeHolidays(static fn (): string => 'renamed');

        $this->assertSame('5.00', $vacation->getDays());
    }

    public function testAVacationOverTwoChangedHolidaysIsWrittenOnce(): void {
        $vacation = $this->vacation('2026-10-05', '2026-10-09', '5.00');

        $this->changeHolidays(function (): void {
            $this->holidays['BW'] = ['2026-10-06' => 1.0, '2026-10-07' => 1.0];
        });

        $this->assertSame('3.00', $vacation->getDays());
        $this->assertSame([['hr', 100, 5.0, 3.0, 'Feiertag geändert (06.10.2026, 07.10.2026)']], $this->audit);
    }

    public function testFailedRecountRollsTheHolidayChangeBack(): void {
        $this->vacation('2026-10-05', '2026-10-09', '5.00');
        $this->storeFails = true;
        $this->db->expects($this->once())->method('beginTransaction');
        $this->db->expects($this->once())->method('rollBack');
        $this->db->expects($this->never())->method('commit');

        $this->expectException(\RuntimeException::class);
        $this->changeHolidays(function (): void {
            $this->holidays['BW']['2026-10-07'] = 1.0;
        });
    }

    public function testRemovedHolidayThatOverdrawsTheYearIsLogged(): void {
        $this->holidays['BW']['2026-10-07'] = 1.0;
        $this->vacation('2026-10-05', '2026-10-09', '4.00');
        $this->absenceService->method('vacationQuotaWarnings')->with(1, [2026])->willReturn([['year' => 2026, 'over' => 1.0]]);
        $this->logger->expects($this->once())->method('warning');

        $this->changeHolidays(function (): void {
            $this->holidays['BW'] = [];
        });
    }

    public function testCorrectedProfileRecountsPastAndRunningVacation(): void {
        $past = $this->vacation('2026-10-05', '2026-10-09', '5.00');
        $running = $this->vacation('2026-11-30', '2099-01-04', '99.00');
        $this->absenceService->method('recomputeFutureVacationDays')->willReturn(['updated' => 0, 'quotaWarnings' => []]);

        [$result] = $this->service->aroundScheduleChange(1, 'hr', function (): string {
            $this->workdays = [1, 2, 3, 4];
            return 'saved';
        });

        $this->assertSame('saved', $result);
        $this->assertSame('4.00', $past->getDays());
        $this->assertNotSame('99.00', $running->getDays());
        $this->assertSame(['hr', 100, 5.0, 4.0, 'Arbeitszeitprofil geändert'], $this->audit[0]);
    }

    public function testProfileChangeWithoutOtherWorkdaysLeavesADifferingStoredValueAlone(): void {
        $vacation = $this->vacation('2026-10-05', '2026-10-09', '3.00');
        $this->absenceService->method('recomputeFutureVacationDays')->willReturn(['updated' => 0, 'quotaWarnings' => []]);

        $this->service->aroundScheduleChange(1, 'hr', static fn (): string => 'only vacation days changed');

        $this->assertSame('3.00', $vacation->getDays());
        $this->assertSame([], $this->audit);
    }

    public function testProfileChangeReportsOverdrawnYearsOnceIncludingFutureOnes(): void {
        $this->workdays = [1, 2, 3, 4];
        $this->vacation('2026-10-05', '2026-10-09', '4.00');
        $this->absenceService->expects($this->once())->method('recomputeFutureVacationDays')->with(1, 'hr')
            ->willReturn(['updated' => 1, 'quotaWarnings' => [['year' => 2026, 'over' => 2.0], ['year' => 2027, 'over' => 1.0]]]);
        $this->absenceService->method('vacationQuotaWarnings')->with(1, [2026])->willReturn([['year' => 2026, 'over' => 2.0]]);

        [, $warnings] = $this->service->aroundScheduleChange(1, 'hr', function (): void {
            $this->workdays = [1, 2, 3, 4, 5];
        });

        $this->assertSame([['year' => 2026, 'over' => 2.0], ['year' => 2027, 'over' => 1.0]], $warnings);
    }

    public function testRejectedProfileChangeIsRolledBack(): void {
        $this->db->expects($this->once())->method('rollBack');
        $this->expectExceptionMessage('invalid');

        $this->service->aroundScheduleChange(1, 'hr', static fn () => throw new \RuntimeException('invalid'));
    }

    public function testSpecialDaySettingRecountsARunningVacation(): void {
        $today = new DateTime('today', new \DateTimeZone('Europe/Berlin'));
        $christmas = new DateTime(((int)$today->format('Y') + 1) . '-12-24');
        while ((int)$christmas->format('N') > 5) {
            $christmas->modify('+1 year');
        }
        $vacation = $this->vacation((clone $today)->modify('-1 day')->format('Y-m-d'), $christmas->format('Y-m-d'), '1.00');
        $this->holidayService->expects($this->once())->method('refreshSpecialDays')
            ->with($this->anything(), ['christmas_eve_half_day'])
            ->willReturnCallback(function () use ($christmas): void {
                $this->holidays['BW'][$christmas->format('Y-m-d')] = 1.0;
            });
        $this->absenceService->expects($this->once())->method('recomputeFutureVacationDaysForAll')->with('hr');

        $this->service->applySpecialDaySettings(['christmas_eve_half_day'], 'hr');

        $this->assertNotSame('1.00', $vacation->getDays());
        $this->assertCount(1, $this->audit);
    }

    public function testUnknownEmployeeIsReportedWithoutDatabaseDetails(): void {
        $this->expectException(NotFoundException::class);
        $this->expectExceptionMessage('Mitarbeitende Person nicht gefunden');

        $this->service->aroundScheduleChange(99, 'hr', fn () => $this->fail('must not run'));
    }

    public function testVacationMovedWhileTheProfileChangesIsCountedFromItsNewDates(): void {
        $stale = $this->vacation('2026-10-05', '2026-10-09', '5.00');
        $this->absenceService->method('recomputeFutureVacationDays')->willReturn(['updated' => 0, 'quotaWarnings' => []]);

        $this->service->aroundScheduleChange(1, 'hr', function () use ($stale): void {
            $this->workdays = [1, 2, 3, 4];
            $moved = clone $stale;
            $moved->setEndDate(new DateTime('2026-10-06'));
            $this->absences = [$moved];
        });

        $this->assertSame('2.00', $this->absences[0]->getDays());
        $this->assertSame('5.00', $stale->getDays());
    }

    public function testVacationCancelledWhileTheProfileChangesIsLeftAlone(): void {
        $vacation = $this->vacation('2026-10-05', '2026-10-09', '5.00');
        $this->absenceService->method('recomputeFutureVacationDays')->willReturn(['updated' => 0, 'quotaWarnings' => []]);

        $this->service->aroundScheduleChange(1, 'hr', function () use ($vacation): void {
            $this->workdays = [1, 2, 3, 4];
            $vacation->setStatus(Absence::STATUS_CANCELLED);
        });

        $this->assertSame([], $this->audit);
    }

    public function testVacationBetweenTwoChangedHolidaysIsLeftAlone(): void {
        $vacation = $this->vacation('2026-10-12', '2026-10-16', '3.00');

        $this->changeHolidays(function (): void {
            $this->holidays['BW'] = ['2026-10-07' => 1.0, '2026-10-21' => 1.0];
        });

        $this->assertSame('3.00', $vacation->getDays());
    }

    public function testVacationAcrossNewYearReportsBothYears(): void {
        $this->vacation('2026-12-28', '2027-01-08', '10.00');
        $this->absenceService->expects($this->once())->method('vacationQuotaWarnings')->with(1, [2026, 2027])->willReturn([]);

        $this->changeHolidays(function (): void {
            $this->holidays['BW']['2027-01-01'] = 1.0;
        }, ['BW'], '2027-01-01', '2027-12-31');

        $this->assertSame([['hr', 100, 10.0, 9.0, 'Feiertag geändert (01.01.2027)']], $this->audit);
    }

    public function testAFailingRollbackDoesNotHideTheCause(): void {
        $this->db->method('rollBack')->willThrowException(new \RuntimeException('connection lost'));
        $this->logger->expects($this->once())->method('error');

        $this->expectExceptionMessage('the cause');
        $this->service->aroundScheduleChange(1, 'hr', static fn () => throw new \RuntimeException('the cause'));
    }
}
