<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\AuditLog;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\OvertimePayout;
use OCA\WorkTime\Db\OvertimePayoutMapper;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\Db\YearlyCarryover;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\OvertimeCalculationService;
use OCA\WorkTime\Service\StalePreviewException;
use OCA\WorkTime\Service\TimeBalanceStartService;
use OCA\WorkTime\Service\TimeEntryService;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\ValidationException;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCP\IDBConnection;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;

/** Prüft über preview() auch yearChanges(). Heute ist der 30.12.2026. Ohne Beginn steht jedes Jahr bei -100 h, ab dem Beginn sammelt sich +1 h an. */
class TimeBalanceStartServiceTest extends TestCase {

    private Employee $stored;
    /** @var YearlyCarryover[] */
    private array $carryovers = [];
    /** @var OvertimePayout[] */
    private array $payouts = [];
    /** @var list<string> */
    private array $calls = [];
    private int $drift = 0;
    private ?string $firstEntry = '2026-02-02';
    /** @var array<int, array{0: string, 1: string}> */
    private array $monthRanges = [];

    protected function setUp(): void {
        $this->stored = new Employee();
        $this->stored->setId(4);
        $this->stored->setEntryDate(new DateTime('2024-02-01'));
    }

    private function service(): TimeBalanceStartService {
        $employees = $this->createMock(EmployeeMapper::class);
        $employees->method('find')->willReturnCallback(function (): Employee {
            $this->calls[] = 'find';
            return clone $this->stored;
        });
        $employees->method('update')->willReturnCallback(function (Employee $employee): Employee {
            $this->calls[] = 'update';
            return $this->stored = $employee;
        });

        $calc = $this->createMock(OvertimeCalculationService::class);
        $calc->method('calculateYear')->willReturnCallback(function (Employee $employee, int $year): array {
            $start = $employee->getTimeBalanceStartDate();
            $startYear = $start === null ? null : (int)$start->format('Y');
            $months = $startYear === null || $year > $startYear ? -6000 : ($year === $startYear ? 60 : 0);
            $carry = $year === $startYear ? $employee->getTimeBalanceOpeningMinutes() : 0;
            return ['monthsOvertimeMinutes' => $months, 'carryoverMinutes' => $carry, 'carryoverIsOpeningBalance' => $year === $startYear,
                'paidOutMinutes' => 0, 'forfeitedMinutes' => 0, 'totalOvertimeMinutes' => $months + $carry + $this->drift];
        });

        $carryovers = $this->createMock(YearlyCarryoverService::class);
        $carryovers->method('findByEmployee')->willReturnCallback(fn (): array => $this->carryovers);
        $carryovers->method('findActiveByEmployeeAndYear')->willReturnCallback(function (int $id, int $year): ?YearlyCarryover {
            foreach ($this->carryovers as $carryover) {
                if ($carryover->getYear() === $year && !$carryover->isCancelled()) {
                    return $carryover;
                }
            }
            return null;
        });

        $payouts = $this->createMock(OvertimePayoutMapper::class);
        $payouts->method('findByEmployeeAndYear')->willReturnCallback(fn (int $id, int $year): array => array_values(array_filter(
            $this->payouts,
            static fn (OvertimePayout $p): bool => (int)$p->getPayoutDate()->format('Y') === $year,
        )));

        $payouts->method('findFirstDate')->willReturnCallback(fn (): ?DateTime => $this->payouts === [] ? null
            : min(array_map(static fn (OvertimePayout $p): DateTime => $p->getPayoutDate(), $this->payouts)));

        $entryMapper = $this->createMock(TimeEntryMapper::class);
        $entryMapper->method('findFirstDate')->willReturnCallback(fn (): ?DateTime => $this->firstEntry === null ? null : new DateTime($this->firstEntry));

        $entries = $this->createMock(TimeEntryService::class);
        $entries->method('reopenableLockedMonthsInRange')->willReturnCallback(function (int $id, DateTime $first, DateTime $last): array {
            $this->monthRanges[] = [$first->format('Y-m-d'), $last->format('Y-m-d')];
            return [[2026, 8]];
        });
        $entries->method('submittedMonthsInRange')->willReturn([[2026, 9]]);

        $audit = $this->createMock(AuditLogService::class);
        $audit->method('logUpdate')->willReturnCallback(function (string $user, string $type, int $id, array $old, array $new): AuditLog {
            $this->calls[] = 'audit:' . ($old['timeBalanceStartDate'] ?? '-') . '>' . ($new['timeBalanceStartDate'] ?? '-');
            return new AuditLog();
        });

        $db = $this->createMock(IDBConnection::class);
        foreach (['beginTransaction', 'commit', 'rollBack'] as $method) {
            $db->method($method)->willReturnCallback(function () use ($method): bool {
                $this->calls[] = $method;
                return true;
            });
        }
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnCallback(static fn (string $text, array $p = []): string => $p === [] ? $text : vsprintf($text, $p));

        $log = function (string $call): void {
            $this->calls[] = $call;
        };
        return new class($log, $employees, $calc, $carryovers, $payouts, $entryMapper, $entries, $audit, $db, $l, $this->createMock(UserTimeZone::class)) extends TimeBalanceStartService {
            public function __construct(private \Closure $log, mixed ...$deps) {
                parent::__construct(...$deps);
            }
            protected function today(): DateTime {
                return new DateTime('2026-12-30');
            }
            protected function lockEmployeeRow(int $employeeId): void {
                ($this->log)('lock');
            }
        };
    }

    private function carryover(int $year, int $minutes, bool $locked = true): void {
        $carryover = new YearlyCarryover();
        $carryover->setEmployeeId(4);
        $carryover->setYear($year);
        $carryover->setOvertimeMinutes($minutes);
        $carryover->setLockedAt($locked ? new DateTime('2026-01-05') : null);
        $this->carryovers[] = $carryover;
    }

    private function payout(string $date, string $kind = OvertimePayout::KIND_PAYOUT): void {
        $payout = new OvertimePayout();
        $payout->setPayoutDate(new DateTime($date));
        $payout->setMinutes(600);
        $payout->setKind($kind);
        $this->payouts[] = $payout;
    }

    private function startsOn(string $date, int $opening): void {
        $this->stored->setTimeBalanceStartDate(new DateTime($date));
        $this->stored->setTimeBalanceOpeningMinutes($opening);
    }

    public function testThePreviewShowsTheYearBeforeAndAfter(): void {
        $preview = $this->service()->preview(4, '2026-09-01', 2400);

        $this->assertSame([2026], array_column($preview['years'], 'year'));
        $this->assertSame(-6000, $preview['years'][0]['old']['totalOvertimeMinutes']);
        $this->assertSame(2460, $preview['years'][0]['new']['totalOvertimeMinutes']);
        // Der bisherige Stand am Vortag: -100 h minus die Stunde, die danach noch dazukam.
        $this->assertSame(-6060, $preview['balanceBeforeStart']);
        $this->assertFalse($preview['startsInFuture']);
        $this->assertSame(['locked' => ['2026-08'], 'submitted' => ['2026-09']], $preview['months']);
        $this->assertSame([['2024-02-01', '2026-08-31']], $this->monthRanges);
        $this->assertNotContains('update', $this->calls);
    }

    public function testAWrongMinusAlreadyCarriedOverIsReported(): void {
        $this->carryover(2025, -500);
        $this->carryover(2026, -6000);

        $preview = $this->service()->preview(4, '2025-09-01', 0);

        $this->assertSame([2025, 2026], array_column($preview['carryovers'], 'year'));
        [$replaced, $wrong] = $preview['carryovers'];
        $this->assertSame([true, false, false], [$replaced['countedBefore'], $replaced['counts'], $replaced['deviates']]);
        $this->assertSame([true, true, true, 60], [$wrong['counts'], $wrong['deviates'], $wrong['locked'], $wrong['expectedMinutes']]);
    }

    public function testACorrectCarryoverIsNotReported(): void {
        $this->carryover(2026, 60);

        $this->assertSame([], $this->service()->preview(4, '2025-09-01', 0)['carryovers']);
    }

    public function testClearingShowsTheCarryoverThatCountsAgain(): void {
        $this->startsOn('2026-01-01', 0);
        $this->carryover(2026, 900);

        $preview = $this->service()->preview(4, null, null);

        $this->assertNull($preview['startDate']);
        $this->assertNull($preview['balanceBeforeStart']);
        $this->assertSame([false, true], [$preview['carryovers'][0]['countedBefore'], $preview['carryovers'][0]['counts']]);
    }

    public function testACancelledCarryoverIsIgnored(): void {
        $this->carryover(2026, 900);
        $this->carryovers[0]->setCancelledAt(new DateTime('2026-02-01'));

        $this->assertSame([], $this->service()->preview(4, '2026-05-01', 0)['carryovers']);
    }

    public function testLaterYearsWithoutACarryoverAreNamed(): void {
        $this->carryover(2025, 0);

        $this->assertSame([2026], $this->service()->preview(4, '2024-09-01', 0)['yearsWithoutCarryover']);
    }

    public function testPayoutsBeforeTheStartAndYearEndBookingsAreListed(): void {
        $this->payout('2026-06-30');
        $this->payout('2026-10-15');
        $this->payout('2026-12-31', OvertimePayout::KIND_FORFEIT);

        $payouts = $this->service()->preview(4, '2026-09-01', 0)['payouts'];

        $this->assertSame(['2026-12-31', '2026-06-30'], array_column($payouts, 'date'));
        $this->assertSame([true, 'forfeit', true], [$payouts[0]['counts'], $payouts[0]['kind'], $payouts[0]['isYearEnd']]);
        $this->assertSame([true, false], [$payouts[1]['countedBefore'], $payouts[1]['counts']]);
    }

    public function testBookingsAndBalancesOfYearsBeforeTheStartYearAreShown(): void {
        $this->payout('2025-12-31', OvertimePayout::KIND_FORFEIT);

        $preview = $this->service()->preview(4, '2026-01-01', 0);

        $this->assertSame([2025, 2026], array_column($preview['years'], 'year'));
        $this->assertSame([-6000, 0], [$preview['years'][0]['old']['totalOvertimeMinutes'], $preview['years'][0]['new']['totalOvertimeMinutes']]);
        $this->assertSame(['2025-12-31'], array_column($preview['payouts'], 'date'));
        $this->assertSame([true, false], [$preview['payouts'][0]['countedBefore'], $preview['payouts'][0]['counts']]);
    }

    public function testEarlierYearsThatStayTheSameAreLeftOut(): void {
        $this->firstEntry = '2024-02-01';
        $this->startsOn('2026-03-01', 0);

        $this->assertSame([2026], array_column($this->service()->preview(4, '2026-05-01', 0)['years'], 'year'));
    }

    public function testAnEntryDateFarInThePastIsCutAtTheEarliestYear(): void {
        $this->stored->setEntryDate(new DateTime('0001-01-01'));

        $this->service()->preview(4, '2026-09-01', 0);

        $this->assertSame([['2000-01-01', '2026-08-31']], $this->monthRanges);
    }

    public function testHandedInMonthsAreNamedEvenWithoutAnyBooking(): void {
        $this->firstEntry = null;

        $this->assertSame(['2026-08'], $this->service()->preview(4, '2026-09-01', 0)['months']['locked']);
        $this->assertSame([['2024-02-01', '2026-08-31']], $this->monthRanges);
    }

    public function testMovingTheStartEarlierNamesTheMonthsThatComeIn(): void {
        $this->startsOn('2026-09-01', 0);
        $this->firstEntry = '2026-09-01';

        $this->service()->preview(4, '2026-03-01', 0);

        $this->assertSame([['2026-03-01', '2026-08-31']], $this->monthRanges);
    }

    public function testTheSuggestionForNextYearIsTheBalanceNotAnOldCarryover(): void {
        $this->carryover(2027, 900, locked: false);

        $this->assertSame(-6000, $this->service()->preview(4, '2027-01-01', 0)['balanceBeforeStart']);
    }

    public function testAStartNextYearEmptiesTheRunningAccountAtOnce(): void {
        $preview = $this->service()->preview(4, '2027-01-01', 0);

        $this->assertTrue($preview['startsInFuture']);
        $this->assertSame([2026, 2027], array_column($preview['years'], 'year'));
        $this->assertSame(0, $preview['years'][0]['new']['totalOvertimeMinutes']);
        $this->assertSame(-6000, $preview['balanceBeforeStart']);
    }

    public function testSavingStoresBothValuesUnderTheLockAndLogsIt(): void {
        $service = $this->service();
        $token = $service->preview(4, '2026-09-15', -600)['token'];
        $this->calls = [];

        $employee = $service->save(4, '2026-09-15', -600, $token, 'hr');

        $this->assertSame(['beginTransaction', 'lock', 'find', 'update', 'audit:->2026-09-15', 'commit'], $this->calls);
        $this->assertSame('2026-09-15', $employee->getTimeBalanceStartDate()->format('Y-m-d'));
        $this->assertSame(-600, $employee->getTimeBalanceOpeningMinutes());
    }

    public function testClearingRemovesTheOpeningBalanceToo(): void {
        $this->startsOn('2026-09-15', 600);
        $service = $this->service();

        $employee = $service->save(4, null, 600, $service->preview(4, null, null)['token'], 'hr');

        $this->assertNull($employee->getTimeBalanceStartDate());
        $this->assertNull($employee->getTimeBalanceOpeningMinutes());
    }

    public function testAnOutdatedPreviewIsRejected(): void {
        $service = $this->service();
        $token = $service->preview(4, '2026-09-15', 0)['token'];
        $this->drift = 30;

        try {
            $service->save(4, '2026-09-15', 0, $token, 'hr');
            $this->fail('Die veraltete Vorschau wurde angenommen');
        } catch (StalePreviewException) {
        }
        $this->assertNotContains('update', $this->calls);
        $this->assertSame('rollBack', end($this->calls));
    }

    public function testATokenIsOnlyValidForTheConfirmedValues(): void {
        $service = $this->service();
        $token = $service->preview(4, '2026-09-15', 0)['token'];

        $this->expectException(StalePreviewException::class);
        $service->save(4, '2026-09-15', 6000, $token, 'hr');
    }

    /** @return array<string, array{0: string, 1: ?int, 2: string}> */
    public static function invalidInput(): array {
        return [
            'kein Datum' => ['2026-02-30', 0, 'startDate'],
            'vor dem Eintritt' => ['2024-01-31', 0, 'startDate'],
            'nach dem Folgejahr' => ['2028-01-01', 0, 'startDate'],
            'ohne Anfangsbestand' => ['2026-09-01', null, 'openingMinutes'],
            'Anfangsbestand zu groß' => ['2026-09-01', 600001, 'openingMinutes'],
            'Bestand nach dem Austritt' => ['2026-12-01', 60, 'openingMinutes'],
        ];
    }

    /** @dataProvider invalidInput */
    public function testInvalidInputIsRejectedWithAReason(string $date, ?int $opening, string $field): void {
        $this->stored->setExitDate(new DateTime('2026-11-30'));

        try {
            $this->service()->preview(4, $date, $opening);
            $this->fail('Ungültige Eingabe angenommen');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError($field));
            $this->assertSame($e->getFieldErrors($field)[0], $e->getMessage());
        }
    }

    public function testTheLimitsThemselvesAreAllowed(): void {
        $this->assertSame('2024-02-01', $this->service()->preview(4, '2024-02-01', 0)['startDate']);
        $this->assertSame('2027-12-31', $this->service()->preview(4, '2027-12-31', 600000)['startDate']);
        $this->stored->setExitDate(new DateTime('2026-11-30'));
        $this->assertSame('2026-12-01', $this->service()->preview(4, '2026-12-01', 0)['startDate']);
        $this->assertSame('2026-11-30', $this->service()->preview(4, '2026-11-30', 60)['startDate']);
    }

    public function testClearingWithoutAStoredStartWorks(): void {
        $this->assertSame([2026], array_column($this->service()->preview(4, null, null)['years'], 'year'));
    }
}
