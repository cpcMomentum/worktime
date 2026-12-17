<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\Db\WorkSchedule;
use OCA\WorkTime\Db\WorkScheduleMapper;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\WorkScheduleService;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

/**
 * Vacation entitlement in entry, exit and profile-change years (§ 4, § 5 BUrlG).
 * 30 days a year, Monday to Friday; entitlement counts scheduled working days, no holidays.
 */
class VacationEntitlementTest extends TestCase {

    /** @var array<string, string> */
    private array $settings = [];
    /** @var list<WorkSchedule> */
    private array $schedules = [];
    private ?DateTime $entry = null;
    private ?DateTime $exit = null;
    private bool $transferred = false;
    private ?bool $exitLegacy = false;
    private WorkScheduleService $service;

    protected function setUp(): void {
        $this->settings = [];
        $this->entry = null;
        $this->exit = null;
        $this->transferred = false;
        $this->exitLegacy = false;
        $this->schedules = [$this->profile('2020-01-01', 30, 5)];

        $mapper = $this->createMock(WorkScheduleMapper::class);
        $mapper->method('findByEmployeeAndDateRange')->willReturnCallback(fn() => $this->schedules);
        $mapper->method('findByEmployeeId')->willReturnCallback(fn() => $this->schedules);

        $employeeMapper = $this->createMock(EmployeeMapper::class);
        $employeeMapper->method('find')->willReturnCallback(function (): Employee {
            $e = new Employee();
            $e->setId(1);
            $e->setVacationTransferred($this->transferred);
            $e->setVacationExitLegacy($this->exitLegacy);
            if ($this->entry !== null) {
                $e->setEntryDate($this->entry);
            }
            if ($this->exit !== null) {
                $e->setExitDate($this->exit);
            }
            return $e;
        });

        $settings = $this->createMock(CompanySettingsService::class);
        $settings->method('get')->willReturnCallback(fn(string $key) => $this->settings[$key] ?? null);

        $tz = $this->createMock(UserTimeZone::class);
        $tz->method('getTimeZone')->willReturn(new \DateTimeZone('UTC'));

        $this->service = new WorkScheduleService(
            $mapper,
            $employeeMapper,
            $this->createMock(TimeEntryMapper::class),
            $settings,
            $this->createMock(AuditLogService::class),
            $this->createMock(LoggerInterface::class),
            $this->createMock(IL10N::class),
            $tz,
        );
    }

    private function profile(string $validFrom, int $vacationDays, int $workingDays): WorkSchedule {
        $s = new WorkSchedule();
        $s->setEmployeeId(1);
        $s->setValidFrom(new DateTime($validFrom));
        $s->setVacationDays($vacationDays);
        foreach (['setMonHours', 'setTueHours', 'setWedHours', 'setThuHours', 'setFriHours'] as $i => $setter) {
            $s->$setter($i < $workingDays ? '8.00' : '0.00');
        }
        $s->setSatHours('0.00');
        $s->setSunHours('0.00');
        return $s;
    }

    private function mode(string $mode): void {
        $this->settings[CompanySetting::KEY_VACATION_ROUNDING] = $mode;
    }

    private function burlg(bool $on): void {
        $this->settings[CompanySetting::KEY_VACATION_BURLG] = $on ? '1' : '0';
    }

    private function entry(string $date): void {
        $this->entry = new DateTime($date);
    }

    private function exit(string $date): void {
        $this->exit = new DateTime($date);
    }

    // ---- exit year ----

    public function testExitInMarchGivesThreeTwelfthsRoundedUp(): void {
        $this->entry('2020-01-01');
        $this->exit('2026-03-31');

        $this->assertSame(8.0, $this->service->getVacationDaysForExitYear(1, 2026));
    }

    public function testExitMidMonthCountsOnlyFullMonths(): void {
        $this->entry('2020-01-01');
        $this->exit('2026-03-15');

        $this->assertSame(5.0, $this->service->getVacationDaysForExitYear(1, 2026));
    }

    public function testExitOnThirtiethOfJuneStaysPartial(): void {
        $this->entry('2020-01-01');
        $this->exit('2026-06-30');

        $this->assertSame(15.0, $this->service->getVacationDaysForExitYear(1, 2026));
    }

    public function testExitOnFirstOfJulyGivesFullEntitlement(): void {
        $this->entry('2020-01-01');
        $this->exit('2026-07-01');

        $this->assertSame(30.0, $this->service->getVacationDaysForExitYear(1, 2026));
    }

    public function testExitBeforeWaitingPeriodUsesFullMonthsEvenAfterJuly(): void {
        $this->entry('2026-05-01');
        $this->exit('2026-09-30');

        $this->assertSame(13.0, $this->service->getVacationDaysForExitYear(1, 2026));
    }

    public function testExitBeforeWaitingPeriodInFirstHalf(): void {
        $this->entry('2026-02-01');
        $this->exit('2026-04-30');

        $this->assertSame(8.0, $this->service->getVacationDaysForExitYear(1, 2026));
    }

    public function testExitExactlyAfterWaitingPeriodInSecondHalfIsFull(): void {
        $this->entry('2026-02-01');
        $this->exit('2026-07-31');

        $this->assertSame(30.0, $this->service->getVacationDaysForExitYear(1, 2026));
    }

    public function testExitInYearAfterHireWithShortWaitingPeriodUsesMonthsInExitYear(): void {
        $this->entry('2025-12-01');
        $this->exit('2026-03-31');

        $this->assertSame(8.0, $this->service->getVacationDaysForExitYear(1, 2026));
    }

    public function testNoExitDateOrOtherYearIsNotAnExitYear(): void {
        $this->assertNull($this->service->getVacationDaysForExitYear(1, 2026));

        $this->exit('2026-03-31');
        $this->assertNull($this->service->getVacationDaysForExitYear(1, 2025));
        $this->assertNull($this->service->getVacationDaysForExitYear(1, 2027));
    }

    public function testExitRoundingModes(): void {
        $this->entry('2020-01-01');
        $this->exit('2026-03-31');

        $this->mode('half');
        $this->assertSame(8.0, $this->service->getVacationDaysForExitYear(1, 2026));
        $this->mode('none');
        $this->assertSame(7.5, $this->service->getVacationDaysForExitYear(1, 2026));
        $this->mode('up');
        $this->assertSame(8.0, $this->service->getVacationDaysForExitYear(1, 2026));
    }

    public function testExitHalfModeRoundsDownBelowHalf(): void {
        $this->entry('2020-01-01');
        $this->exit('2026-01-31');
        $this->mode('half');

        $this->assertSame(3.0, $this->service->getVacationDaysForExitYear(1, 2026));
        $this->mode('up');
        $this->assertSame(3.0, $this->service->getVacationDaysForExitYear(1, 2026));
        $this->mode('none');
        $this->assertSame(2.5, $this->service->getVacationDaysForExitYear(1, 2026));
    }

    public function testExitWithSwitchOffCountsWorkingDaysUpToExit(): void {
        $this->burlg(false);
        $this->mode('none');
        $this->entry('2020-01-01');
        $this->exit('2026-03-31');

        // 64 of 261 working days (Jan to Mar 2026) * 30
        $this->assertEqualsWithDelta(30 * 64 / 261, $this->service->getVacationDaysForExitYear(1, 2026), 0.01);
    }

    public function testExitWithSwitchOffAfterJulyIsNotFullYear(): void {
        $this->burlg(false);
        $this->mode('none');
        $this->entry('2020-01-01');
        $this->exit('2026-09-30');

        $result = $this->service->getVacationDaysForExitYear(1, 2026);
        $this->assertGreaterThan(20.0, $result);
        $this->assertLessThan(24.0, $result);
    }

    public function testExitInEntryYearWithSwitchOffCountsFromEntry(): void {
        $this->burlg(false);
        $this->mode('none');
        $this->entry('2026-02-02');
        $this->exit('2026-03-31');

        // 42 working days between 02.02. and 31.03.2026
        $this->assertEqualsWithDelta(30 * 42 / 261, $this->service->getVacationDaysForExitYear(1, 2026), 0.01);
    }

    public function testTakeoverStillGetsExitProrationFromJanuary(): void {
        $this->transferred = true;
        $this->entry('2026-02-01');
        $this->exit('2026-03-31');

        $this->assertSame(8.0, $this->service->getVacationDaysForExitYear(1, 2026));
    }

    public function testExitPartTimeFourDayWeek(): void {
        $this->schedules = [$this->profile('2020-01-01', 24, 4)];
        $this->entry('2020-01-01');
        $this->exit('2026-03-31');

        $this->assertSame(6.0, $this->service->getVacationDaysForExitYear(1, 2026));
    }

    // ---- entry year ----

    public function testEntryAugustFirst2024RoundsUpToThirteen(): void {
        $this->entry('2024-08-01');

        $this->assertSame(13.0, $this->service->getVacationDaysForEntryYear(1, 2024));
    }

    public function testEntryDecemberFirst2023RoundsUpToThree(): void {
        $this->entry('2023-12-01');

        $this->assertSame(3.0, $this->service->getVacationDaysForEntryYear(1, 2023));
    }

    public function testEntryJulyFirstIsFullEntitlement(): void {
        $this->entry('2026-07-01');

        $this->assertSame(30.0, $this->service->getVacationDaysForEntryYear(1, 2026));
    }

    public function testEntryJulySecondIsPartial(): void {
        $this->entry('2026-07-02');

        $this->assertLessThan(30.0, $this->service->getVacationDaysForEntryYear(1, 2026));
    }

    public function testMidMonthEntryTakesTheHigherOfFloorAndWorkingDays(): void {
        // 15.08.2026: four full months -> floor 10; working days 31.. give 11.38 and win.
        $this->entry('2026-08-15');
        $this->mode('none');

        $this->assertEqualsWithDelta(11.38, $this->service->getVacationDaysForEntryYear(1, 2026), 0.01);
    }

    /** @return array<string, array{string, string, int}> */
    public static function fullMonthCases(): array {
        return [
            'first of month entry' => ['2026-08-01', '2026-12-31', 5],
            'mid-month entry, last month incomplete' => ['2026-08-15', '2026-12-31', 4],
            'mid-month exact end' => ['2026-08-15', '2026-12-14', 4],
            'one day short' => ['2026-08-15', '2026-12-13', 3],
            'january to march end' => ['2026-01-01', '2026-03-31', 3],
            'january to mid march' => ['2026-01-01', '2026-03-15', 2],
            'entry on the 31st' => ['2026-01-31', '2026-03-29', 1],
            'entry on the 31st, end of february' => ['2026-01-31', '2026-02-28', 1],
            'year boundary' => ['2025-11-15', '2026-02-14', 3],
            'less than a month' => ['2026-05-10', '2026-05-20', 0],
        ];
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('fullMonthCases')]
    public function testFullMonthsAreCountedFromTheStartDay(string $start, string $end, int $expected): void {
        $method = new \ReflectionMethod(WorkScheduleService::class, 'fullMonthsBetween');

        $this->assertSame($expected, $method->invoke($this->service, new DateTime($start), new DateTime($end)));
    }

    public function testEntryFloorBeatsWorkingDaysMethod(): void {
        // Entry 01.08.2024: working days 12.48, 5 full months -> 12.5.
        $this->entry('2024-08-01');
        $this->mode('none');

        $this->assertSame(12.5, $this->service->getVacationDaysForEntryYear(1, 2024));
    }

    public function testEntryRoundingModes(): void {
        $this->entry('2024-08-01');

        $this->mode('half');
        $this->assertSame(13.0, $this->service->getVacationDaysForEntryYear(1, 2024));
        $this->mode('none');
        $this->assertSame(12.5, $this->service->getVacationDaysForEntryYear(1, 2024));
    }

    public function testEntryWithSwitchOffIsWorkingDaysOnlyAndJulyIsNotFull(): void {
        $this->burlg(false);
        $this->mode('none');
        $this->entry('2026-07-01');

        $result = $this->service->getVacationDaysForEntryYear(1, 2026);
        $this->assertGreaterThan(14.0, $result);
        $this->assertLessThan(16.0, $result);
    }

    public function testEntryWithSwitchOffHasNoMonthFloor(): void {
        $this->burlg(false);
        $this->mode('none');
        $this->entry('2024-08-01');

        $this->assertEqualsWithDelta(12.48, $this->service->getVacationDaysForEntryYear(1, 2024), 0.01);
    }

    // ---- profile change ----

    private function profileChange(string $from): void {
        $this->schedules = [
            $this->profile('2020-01-01', 30, 5),
            $this->profile($from, 24, 4),
        ];
    }

    public function testProfileChangeApril(): void {
        $this->profileChange('2026-04-01');

        $this->assertSame(26.0, $this->service->getVacationDaysForYear(1, 2026));
        $this->mode('half');
        $this->assertSame(25.0, $this->service->getVacationDaysForYear(1, 2026));
        $this->mode('none');
        $this->assertEqualsWithDelta(25.5, $this->service->getVacationDaysForYear(1, 2026), 0.01);
    }

    public function testProfileChangeOctober(): void {
        $this->profileChange('2026-10-01');

        $this->assertSame(29.0, $this->service->getVacationDaysForYear(1, 2026));
        $this->mode('half');
        $this->assertSame(28.0, $this->service->getVacationDaysForYear(1, 2026));
        $this->mode('none');
        $this->assertEqualsWithDelta(28.5, $this->service->getVacationDaysForYear(1, 2026), 0.01);
    }

    public function testExitWithProfileChangeSumsEachMonthAtItsOwnEntitlement(): void {
        $this->profileChange('2026-04-01');
        $this->entry('2020-01-01');
        $this->exit('2026-06-30');

        $this->assertSame(14.0, $this->service->getVacationDaysForExitYear(1, 2026));
        $this->mode('half');
        $this->assertSame(14.0, $this->service->getVacationDaysForExitYear(1, 2026));
        $this->mode('none');
        $this->assertSame(13.5, $this->service->getVacationDaysForExitYear(1, 2026));
    }

    public function testEntryFloorWithProfileChangeSumsEachMonthAtItsOwnEntitlement(): void {
        // 01.08.2024: Aug and Sep at 30/12, Oct to Dec at 24/12 -> floor 11 beats the working days.
        $this->schedules = [$this->profile('2020-01-01', 30, 5), $this->profile('2024-10-01', 24, 4)];
        $this->entry('2024-08-01');
        $this->mode('none');

        $this->assertSame(11.0, $this->service->getVacationDaysForEntryYear(1, 2024));
    }

    public function testTakeoverExitInSecondHalfGetsFullEntitlementWithoutWaitingPeriod(): void {
        $this->transferred = true;
        $this->entry('2026-04-01');
        $this->exit('2026-08-31');

        $this->assertSame(30.0, $this->service->getVacationDaysForExitYear(1, 2026));
    }

    public function testTakeoverWithSixMonthsExitInSecondHalfIsFull(): void {
        $this->transferred = true;
        $this->entry('2026-03-01');
        $this->exit('2026-08-31');

        $this->assertSame(30.0, $this->service->getVacationDaysForExitYear(1, 2026));
    }

    public function testEmployeeIsResolvedOncePerCall(): void {
        $employee = new Employee();
        $employee->setId(1);
        $employee->setExitDate(new DateTime('2026-06-30'));
        $employee->setVacationExitLegacy(false);
        $employeeMapper = $this->createMock(EmployeeMapper::class);
        $employeeMapper->expects($this->once())->method('find')->willReturn($employee);
        $mapper = $this->createMock(WorkScheduleMapper::class);
        $mapper->method('findByEmployeeAndDateRange')->willReturn([$this->profile('2020-01-01', 30, 5)]);
        $service = new WorkScheduleService(
            $mapper,
            $employeeMapper,
            $this->createMock(TimeEntryMapper::class),
            $this->createMock(CompanySettingsService::class),
            $this->createMock(AuditLogService::class),
            $this->createMock(LoggerInterface::class),
            $this->createMock(IL10N::class),
            $this->createMock(UserTimeZone::class),
        );

        $this->assertSame(15.0, $service->getVacationDaysForExitYear(1, 2026));
    }

    private function fullMonthsEntitlement(string $entry, int $months): float {
        $method = new \ReflectionMethod(WorkScheduleService::class, 'entitlementForFullMonths');
        $start = new DateTime($entry);

        return $method->invoke($this->service, 1, (int)$start->format('Y'), $start, $months);
    }

    public function testMonthPeriodsFromThe31stStartTheDayAfterAShortPeriod(): void {
        $this->schedules = [$this->profile('2020-01-01', 30, 5), $this->profile('2026-10-01', 24, 4)];

        // Starts 31.07, 31.08, 01.10, 31.10, 01.12.
        $this->assertSame(11.0, $this->fullMonthsEntitlement('2026-07-31', 5));
    }

    public function testMonthPeriodsFromThe30thKeepTheirStartDay(): void {
        $this->schedules = [$this->profile('2020-01-01', 30, 5), $this->profile('2026-10-01', 24, 4)];

        // Starts 30.07, 30.08, 30.09, 30.10, 30.11.
        $this->assertSame(11.5, $this->fullMonthsEntitlement('2026-07-30', 5));
    }

    public function testMonthPeriodsFromJanuary31InALeapYear(): void {
        $this->schedules = [$this->profile('2020-01-01', 30, 5), $this->profile('2024-03-01', 24, 4)];

        // Starts 31.01 and 01.03 (the first period ends 29.02.).
        $this->assertSame(4.5, $this->fullMonthsEntitlement('2024-01-31', 2));
    }

    public function testMonthTakesTheEntitlementValidOnItsFirstDay(): void {
        $this->schedules = [$this->profile('2020-01-01', 30, 5), $this->profile('2024-10-01', 24, 4)];

        // Starts 15.08, 15.09, 15.10, 15.11: the period 15.09. to 14.10. still counts 30.
        $this->assertSame(9.0, $this->fullMonthsEntitlement('2024-08-15', 4));
    }

    public function testEmployeeOfAnotherIdIsRejected(): void {
        $other = new Employee();
        $other->setId(2);

        $this->expectException(\InvalidArgumentException::class);
        $this->service->getVacationDaysForYear(1, 2026, $other);
    }

    public function testFloatNoiseDoesNotRoundUp(): void {
        $this->assertSame(25.0, $this->service->roundVacationDays(25.0000001));
        $this->assertSame(26.0, $this->service->roundVacationDays(25.0001));
    }

    public function testUnknownRoundingValueFallsBackToUp(): void {
        $this->mode('banana');

        $this->assertSame(8.0, $this->service->roundVacationDays(7.2));
    }

    public function testConstantProfileStaysWhole(): void {
        $this->assertSame(30.0, $this->service->getVacationDaysForYear(1, 2026));
    }

    // ---- Bestandsschutz: years before vacation_rules_from_year keep the old calculation ----

    private function rulesFrom(int $year): void {
        $this->settings[CompanySetting::KEY_VACATION_RULES_FROM_YEAR] = (string)$year;
    }

    public function testProtectedYearEntryAugust2024StaysTwelve(): void {
        $this->rulesFrom(2026);
        $this->entry('2024-08-01');

        $this->assertSame(12.0, $this->service->getVacationDaysForEntryYear(1, 2024));
    }

    public function testProtectedYearEntryDecember2023StaysTwo(): void {
        $this->rulesFrom(2026);
        $this->entry('2023-12-01');

        $this->assertSame(2.0, $this->service->getVacationDaysForEntryYear(1, 2023));
    }

    public function testProtectedYearEntryUpToJulyFirstIsFullAndLaterIsPartial(): void {
        $this->rulesFrom(2027);
        $this->entry('2026-07-01');
        $this->assertSame(30.0, $this->service->getVacationDaysForEntryYear(1, 2026));

        $this->entry('2026-07-02');
        $this->assertSame(15.0, $this->service->getVacationDaysForEntryYear(1, 2026));
    }

    public function testProtectedYearIgnoresRoundingSettingAndSwitch(): void {
        $this->rulesFrom(2026);
        $this->mode('up');
        $this->burlg(false);
        $this->entry('2024-08-01');

        $this->assertSame(12.0, $this->service->getVacationDaysForEntryYear(1, 2024));
        $this->mode('none');
        $this->assertSame(12.0, $this->service->getVacationDaysForEntryYear(1, 2024));
    }

    public function testProtectedYearHasNoExitProration(): void {
        $this->rulesFrom(2027);
        $this->entry('2020-01-01');
        $this->exit('2026-03-31');

        $this->assertNull($this->service->getVacationDaysForExitYear(1, 2026));
    }

    public function testProtectedYearProfileChangeRoundsToNearestWholeDay(): void {
        $this->rulesFrom(2027);
        $this->profileChange('2026-04-01');
        $this->assertSame(25.0, $this->service->getVacationDaysForYear(1, 2026));

        $this->profileChange('2026-10-01');
        $this->assertSame(28.0, $this->service->getVacationDaysForYear(1, 2026));
    }

    public function testProtectedYearRoundHalfUpLikeBefore(): void {
        $this->rulesFrom(2027);
        $this->schedules = [
            $this->profile('2020-01-01', 30, 5),
            $this->profile('2026-07-01', 24, 4),
        ];

        $this->assertSame((float)(int)round($this->service->getVacationEntitlementForYear(1, 2026)), $this->service->getVacationDaysForYear(1, 2026));
    }

    public function testFromYearItselfUsesNewRules(): void {
        $this->rulesFrom(2026);
        $this->profileChange('2026-04-01');

        $this->assertSame(26.0, $this->service->getVacationDaysForYear(1, 2026));
    }

    public function testUnsetFromYearAppliesNewRulesToEveryYear(): void {
        $this->entry('2024-08-01');

        $this->assertSame(13.0, $this->service->getVacationDaysForEntryYear(1, 2024));
    }

    public function testProtectedExitKeepsFullEntitlementInTheExitYear(): void {
        $this->exitLegacy = true;
        $this->entry('2020-01-01');
        $this->exit('2026-03-31');

        $this->assertNull($this->service->getVacationDaysForExitYear(1, 2026));
        $this->assertSame(30.0, $this->service->getVacationDaysForYear(1, 2026));
    }

    public function testProtectedExitKeepsOldWholeDayRoundingInItsYear(): void {
        $this->exitLegacy = true;
        $this->entry('2020-01-01');
        $this->exit('2026-12-31');
        $this->profileChange('2026-04-01');

        $this->assertSame(25.0, $this->service->getVacationDaysForYear(1, 2026));
    }

    public function testExitProtectionOnlyAppliesToTheExitYear(): void {
        $this->exitLegacy = true;
        $this->entry('2020-01-01');
        $this->exit('2026-03-31');
        $this->profileChange('2025-04-01');

        $this->assertSame(26.0, $this->service->getVacationDaysForYear(1, 2025));
    }

    public function testClearedExitProtectionAppliesTheNewExitRules(): void {
        $this->exitLegacy = false;
        $this->entry('2020-01-01');
        $this->exit('2026-03-31');

        $this->assertSame(8.0, $this->service->getVacationDaysForExitYear(1, 2026));
    }

    public function testNullExitProtectionColumnCountsAsNotProtected(): void {
        $this->exitLegacy = null;
        $this->entry('2020-01-01');
        $this->exit('2026-03-31');

        $this->assertSame(8.0, $this->service->getVacationDaysForExitYear(1, 2026));
    }
}
