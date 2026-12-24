<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use DateTimeZone;
use OCA\WorkTime\Db\WorkSchedule;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\Service\IncludedOvertimeGuard;
use OCA\WorkTime\Service\TimeEntryService;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\ValidationException;
use OCA\WorkTime\Service\WorkScheduleService;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;

class IncludedOvertimeGuardTest extends TestCase {

    private bool $licensed = true;
    private bool $surchargesLicensed = false;
    /** @var list<array{0: int, 1: int}> */
    private array $lockedMonths = [];
    /** @var list<array{0: DateTime, 1: DateTime}> */
    private array $checkedRanges = [];
    /** @var list<WorkSchedule> */
    private array $schedules = [];

    protected function setUp(): void {
        $this->licensed = true;
        $this->surchargesLicensed = false;
        $this->lockedMonths = [];
        $this->checkedRanges = [];
        $this->schedules = [
            self::schedule(1, '2026-01-01', 600, 0),
            self::schedule(2, '2026-09-01', 0, 0),
        ];
    }

    private function guard(): IncludedOvertimeGuard {
        $entitlements = $this->createMock(EntitlementService::class);
        $entitlements->method('hasFeature')->willReturnCallback(fn (string $flag): bool => ($this->licensed && $flag === 'wt_overtime_flat') || ($this->surchargesLicensed && $flag === 'wt_time_surcharges'));
        $timeEntries = $this->createMock(TimeEntryService::class);
        $timeEntries->method('reopenableLockedMonthsInRange')->willReturnCallback(function (int $employeeId, DateTime $start, DateTime $end): array {
            $this->checkedRanges[] = [$start, $end];
            return $this->lockedMonths;
        });
        $schedules = $this->createMock(WorkScheduleService::class);
        $schedules->method('findByEmployee')->willReturnCallback(fn (): array => $this->schedules);
        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(fn (string $text, array $params = []): string => vsprintf($text, $params));
        $timeZone = $this->createMock(UserTimeZone::class);
        $timeZone->method('getDefaultTimeZone')->willReturn(new DateTimeZone('Europe/Berlin'));

        return new class($entitlements, $timeEntries, $schedules, $l10n, $timeZone) extends IncludedOvertimeGuard {
            protected function today(): DateTime {
                return new DateTime('2026-12-15');
            }
        };
    }

    private static function schedule(int $id, string $validFrom, int $minutes, int $basisPoints): WorkSchedule {
        $s = new WorkSchedule();
        $s->setId($id);
        $s->setEmployeeId(7);
        $s->setValidFrom(new DateTime($validFrom));
        $s->setIncludedOvertimeMinutes($minutes);
        $s->setIncludedOvertimeBasisPoints($basisPoints);
        return $s;
    }

    public function testTheSurchargeSwitchIsStoredWithItsOwnFlag(): void {
        $this->licensed = false;
        $this->surchargesLicensed = true;

        $this->assertSame(['minutes' => 600, 'basisPoints' => 0, 'surchargesAsTime' => 1], $this->guard()->forUpdate(7, $this->schedules[0], 300, null, true));
    }

    public function testWithoutItsFlagTheSurchargeSwitchKeepsTheStoredValue(): void {
        $this->schedules[0]->setSurchargesAsTime(1);

        $this->assertSame(['minutes' => 300, 'basisPoints' => 0, 'surchargesAsTime' => 1], $this->guard()->forUpdate(7, $this->schedules[0], 300, null, false));
        $this->assertSame(['minutes' => 600, 'basisPoints' => 0, 'surchargesAsTime' => 1], $this->guard()->forCreate(7, new DateTime('2026-05-01'), null, null, false));
    }

    public function testSwitchingSurchargesOnInALockedMonthIsRejected(): void {
        $this->surchargesLicensed = true;
        $this->lockedMonths = [[2026, 10]];

        $this->expectException(ValidationException::class);
        $this->guard()->forUpdate(7, $this->schedules[1], null, null, true);
    }

    public function testDeletingAProfileThatOnlyDiffersInTheSurchargeSwitchIsChecked(): void {
        $this->schedules[1]->setIncludedOvertimeMinutes(600);
        $this->schedules[1]->setSurchargesAsTime(1);
        $this->lockedMonths = [[2026, 10]];

        $this->expectException(ValidationException::class);
        $this->guard()->forDelete(7, $this->schedules[1]);
    }

    public function testNewProfileInheritsThePreviousValuesWhenNothingIsSent(): void {
        $values = $this->guard()->forCreate(7, new DateTime('2026-05-01'), null, null);

        $this->assertSame(['minutes' => 600, 'basisPoints' => 0, 'surchargesAsTime' => 0], $values);
    }

    public function testWithoutWerkPlusSentValuesAreIgnoredAndTheStoredOnesKept(): void {
        $this->licensed = false;

        $this->assertSame(['minutes' => 600, 'basisPoints' => 0, 'surchargesAsTime' => 0], $this->guard()->forCreate(7, new DateTime('2026-05-01'), 300, null));
        $this->assertNull($this->guard()->forUpdate(7, $this->schedules[0], 300, null));
    }

    public function testHoursAndPercentTogetherAreRejected(): void {
        $this->expectException(ValidationException::class);
        $this->guard()->forUpdate(7, $this->schedules[0], 600, 10);
    }

    public function testPercentIsStoredAsBasisPoints(): void {
        $this->assertSame(['minutes' => 0, 'basisPoints' => 1250, 'surchargesAsTime' => 0], $this->guard()->forUpdate(7, $this->schedules[0], 0, 12.5));
    }

    /** @return array<string, array{0: mixed, 1: mixed}> */
    public static function invalidValues(): array {
        return [
            'negative hours' => [-60, null],
            'more than 200 hours' => [12001, null],
            'hours as text' => ['zehn', null],
            'negative percent' => [null, -1],
            'more than 100 percent' => [null, 100.5],
            'percent with three decimals' => [null, 10.125],
        ];
    }

    /** @dataProvider invalidValues */
    public function testInvalidValuesAreRejected(mixed $minutes, mixed $percent): void {
        try {
            $this->guard()->forUpdate(7, $this->schedules[0], $minutes, $percent);
            $this->fail('accepted');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('includedOvertime'));
        }
    }

    public function testAChangeReachingIntoALockedMonthIsRejectedWithTheMonth(): void {
        $this->lockedMonths = [[2026, 3]];

        try {
            $this->guard()->forUpdate(7, $this->schedules[0], 300, null);
            $this->fail('accepted');
        } catch (ValidationException $e) {
            $this->assertStringContainsString('03/2026', $e->getFieldErrors('includedOvertime')[0]);
        }
        $this->assertSame(['2026-01-01', '2026-08-31'], [$this->checkedRanges[0][0]->format('Y-m-d'), $this->checkedRanges[0][1]->format('Y-m-d')]);
    }

    public function testTheLastProfileIsCheckedUpToToday(): void {
        $this->guard()->forUpdate(7, $this->schedules[1], 300, null);

        $this->assertSame(['2026-09-01', '2026-12-15'], [$this->checkedRanges[0][0]->format('Y-m-d'), $this->checkedRanges[0][1]->format('Y-m-d')]);
    }

    public function testUnchangedValuesNeedNoLockCheck(): void {
        $this->lockedMonths = [[2026, 3]];

        $this->assertSame(['minutes' => 600, 'basisPoints' => 0, 'surchargesAsTime' => 0], $this->guard()->forUpdate(7, $this->schedules[0], 600, 0));
        $this->assertSame(['minutes' => 600, 'basisPoints' => 0, 'surchargesAsTime' => 0], $this->guard()->forCreate(7, new DateTime('2026-05-01'), 600, null));
        $this->assertSame([], $this->checkedRanges);
    }

    public function testANewProfileWithOtherValuesChecksItsOwnRange(): void {
        $this->guard()->forCreate(7, new DateTime('2026-05-01'), 300, null);

        $this->assertSame(['2026-05-01', '2026-08-31'], [$this->checkedRanges[0][0]->format('Y-m-d'), $this->checkedRanges[0][1]->format('Y-m-d')]);
    }

    public function testNothingSentOnUpdateKeepsTheStoredValues(): void {
        $this->assertNull($this->guard()->forUpdate(7, $this->schedules[0], null, null));
    }

    public function testDeletingAProfileWhoseValuesWouldChangeLockedMonthsIsRejected(): void {
        $this->schedules[1]->setIncludedOvertimeMinutes(300);
        $this->lockedMonths = [[2026, 10]];

        try {
            $this->guard()->forDelete(7, $this->schedules[1]);
            $this->fail('accepted');
        } catch (ValidationException $e) {
            $this->assertStringContainsString('10/2026', $e->getFieldErrors('includedOvertime')[0]);
        }
        $this->assertSame(['2026-09-01', '2026-12-15'], [$this->checkedRanges[0][0]->format('Y-m-d'), $this->checkedRanges[0][1]->format('Y-m-d')]);
    }

    public function testDeletingIsCheckedEvenWithoutWerkPlus(): void {
        $this->licensed = false;
        $this->lockedMonths = [[2026, 10]];

        $this->expectException(ValidationException::class);
        $this->guard()->forDelete(7, $this->schedules[1]);
    }

    public function testDeletingAProfileWithTheSameValuesAsItsPredecessorNeedsNoLockCheck(): void {
        $this->schedules[1]->setIncludedOvertimeMinutes(600);
        $this->lockedMonths = [[2026, 10]];

        $this->guard()->forDelete(7, $this->schedules[1]);

        $this->assertSame([], $this->checkedRanges);
    }

    public function testAFirstProfileHasNoValuesToInherit(): void {
        $this->assertSame(['minutes' => 0, 'basisPoints' => 0, 'surchargesAsTime' => 0], $this->guard()->forCreate(7, new DateTime('2025-01-01'), null, null));
    }

    public function testASentValueReplacesThePairSoTheOtherModeIsCleared(): void {
        $percent = self::schedule(3, '2026-01-01', 0, 1000);

        $this->assertSame(['minutes' => 600, 'basisPoints' => 0, 'surchargesAsTime' => 0], $this->guard()->forUpdate(7, $percent, 600, null));
        $this->assertSame(['minutes' => 0, 'basisPoints' => 500, 'surchargesAsTime' => 0], $this->guard()->forUpdate(7, $this->schedules[0], null, 5));
    }

    public function testTheLockCheckDoesNotWalkBackBefore1970(): void {
        $this->guard()->forCreate(7, new DateTime('0001-01-01'), 300, null);

        $this->assertSame('1970-01-01', $this->checkedRanges[0][0]->format('Y-m-d'));
    }
}
