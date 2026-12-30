<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Db\OvertimePayoutMapper;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\Db\TimeSurchargeRule;
use OCA\WorkTime\Db\TimeSurchargeRuleMapper;
use OCA\WorkTime\Db\WorkSchedule;
use OCA\WorkTime\Db\WorkScheduleMapper;
use OCA\WorkTime\License\FeatureMonths;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\HolidayService;
use OCA\WorkTime\Service\OvertimeCalculationService;
use OCA\WorkTime\Service\TimeSurchargeService;
use OCA\WorkTime\Service\TimeEntryService;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\WorkScheduleService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

/** Verbindliche Grundregeln der Soll/Ist-Rechnung; ändert sich eine Regel, wird ihr Beispiel im selben PR angepasst. */
class RechenregelnTest extends TestCase {

    // Juni 2026 hat 22 Arbeitstage Mo bis Fr und ist abgeschlossen, die Rechnung hängt also nicht vom Laufdatum ab.
    private const FULL_TIME_DAY = 480;
    private const FULL_TIME_MONTH = 22 * 480;

    public function testVacationIsCreditedToActualAndLeavesTargetUntouched(): void {
        $r = $this->june(
            self::fullTime(),
            [$this->worked('2026-06-01', 480)],
            [$this->absence(Absence::TYPE_VACATION, '2026-06-08', '2026-06-08')],
        );

        $this->assertSame(self::FULL_TIME_MONTH, $r['soll']);
        $this->assertSame(480 + self::FULL_TIME_DAY, $r['ist']);
    }

    public function testSickLeaveIsCreditedToActualAndLeavesTargetUntouched(): void {
        $r = $this->june(
            self::fullTime(),
            [$this->worked('2026-06-01', 480)],
            [$this->absence(Absence::TYPE_SICK, '2026-06-08', '2026-06-08')],
        );

        $this->assertSame(self::FULL_TIME_MONTH, $r['soll']);
        $this->assertSame(480 + self::FULL_TIME_DAY, $r['ist']);
    }

    public function testUnpaidLeaveReducesTargetAndCreditsNothing(): void {
        $r = $this->june(
            self::fullTime(),
            [$this->worked('2026-06-01', 480)],
            [$this->absence(Absence::TYPE_UNPAID, '2026-06-08', '2026-06-08')],
        );

        $this->assertSame(self::FULL_TIME_MONTH - self::FULL_TIME_DAY, $r['soll']);
        $this->assertSame(480, $r['ist']);
    }

    public function testCompensatoryTimeChangesNeitherTargetNorActual(): void {
        $r = $this->june(
            self::fullTime(),
            [$this->worked('2026-06-01', 480)],
            [$this->absence(Absence::TYPE_COMPENSATORY, '2026-06-08', '2026-06-08')],
        );

        $this->assertSame(self::FULL_TIME_MONTH, $r['soll']);
        $this->assertSame(480, $r['ist']);
    }

    public function testPublicHolidayReducesTargetAndCreditsNothing(): void {
        $r = $this->june(
            self::fullTime(),
            [$this->worked('2026-06-01', 480)],
            [],
            [$this->holiday('2026-06-04')],
        );

        $this->assertSame(self::FULL_TIME_MONTH - self::FULL_TIME_DAY, $r['soll']);
        $this->assertSame(480, $r['ist']);
    }

    // 21 h pro Woche gleichmäßig auf Mo bis Fr: der Kranktag zählt 4:12 h, egal an welchen Tagen gearbeitet wird.
    public function testPartTimeSickDayIsCreditedWithTheProfileDayValue(): void {
        $r = $this->june(
            self::evenWeek('4.20'),
            [$this->worked('2026-06-08', 420), $this->worked('2026-06-09', 420)],
            [$this->absence(Absence::TYPE_SICK, '2026-06-10', '2026-06-12')],
        );

        $this->assertSame(22 * 252, $r['soll']);
        $this->assertSame(420 + 420 + 3 * 252, $r['ist']);
        $this->assertSame(['2026-06-10' => 252, '2026-06-11' => 252, '2026-06-12' => 252], $r['tage']);
    }

    // Die Tagesliste zeigt je Tag, was die Monatssumme gutschreibt: Wochenende und Feiertag bekommen nichts.
    public function testDayCreditsSkipWeekendsAndHolidays(): void {
        $r = $this->june(
            self::fullTime(),
            [],
            [$this->absence(Absence::TYPE_VACATION, '2026-06-03', '2026-06-08')],
            [$this->holiday('2026-06-04')],
        );

        $this->assertSame(['2026-06-03' => 480, '2026-06-05' => 480, '2026-06-08' => 480], $r['tage']);
    }

    // Krank im Urlaub: der geteilte Urlaub und die Krankmeldung gutschreiben jeden Tag genau einmal.
    public function testVacationSplitAroundSickCreditsEveryDayOnce(): void {
        $r = $this->june(
            self::fullTime(),
            [],
            [
                $this->absence(Absence::TYPE_VACATION, '2026-06-08', '2026-06-09'),
                $this->absence(Absence::TYPE_SICK, '2026-06-10', '2026-06-11'),
                $this->absence(Absence::TYPE_VACATION, '2026-06-12', '2026-06-12'),
            ],
        );

        $this->assertSame(5 * self::FULL_TIME_DAY, $r['ist']);
        $this->assertSame(self::FULL_TIME_MONTH, $r['soll']);
        $this->assertSame(
            ['2026-06-08' => 480, '2026-06-09' => 480, '2026-06-10' => 480, '2026-06-11' => 480, '2026-06-12' => 480],
            $r['tage']
        );
    }

    public function testHalfDayVacationCreditsHalfTheDayValue(): void {
        $r = $this->june(
            self::fullTime(),
            [$this->worked('2026-06-08', 240)],
            [$this->absence(Absence::TYPE_VACATION, '2026-06-08', '2026-06-08', 0.5)],
        );

        $this->assertSame(['2026-06-08' => 240], $r['tage']);
        $this->assertSame(480, $r['ist']);
    }

    // Stundenweise Krankheit füllt höchstens bis zum Tagessoll auf: 5 h gearbeitet, 4 h krank gemeldet, 3 h Gutschrift.
    public function testHourlySickLeaveIsCappedAtTheRemainingDayTarget(): void {
        $sick = $this->absence(Absence::TYPE_SICK, '2026-06-08', '2026-06-08');
        $sick->setAbsenceMinutes(240);

        $r = $this->june(self::fullTime(), [$this->worked('2026-06-08', 300)], [$sick]);

        $this->assertSame(['2026-06-08' => 180], $r['tage']);
        $this->assertSame(480, $r['ist']);
    }

    // Bezahlte Freistellung: 4:45 h gearbeitet, 2:15 h freigestellt ergibt bei 8 h Tagessoll 7:00 h, Rest 1:00 h bleibt offen.
    public function testPaidReleaseCreditsTheGivenMinutesToActual(): void {
        $release = $this->paidRelease('2026-06-08', 135);

        $r = $this->june(self::fullTime(), [$this->worked('2026-06-08', 285)], [$release]);

        $this->assertSame(['2026-06-08' => 135], $r['tage']);
        $this->assertSame(285 + 135, $r['ist']);
        $this->assertSame(self::FULL_TIME_MONTH, $r['soll']);
    }

    // Wurde schon mehr als das Tagessoll abzüglich der Freistellung gearbeitet, zählt nur der Rest des Tagessolls.
    public function testPaidReleaseIsCappedAtTheRemainingDayTarget(): void {
        $r = $this->june(self::fullTime(), [$this->worked('2026-06-08', 420)], [$this->paidRelease('2026-06-08', 240)]);

        $this->assertSame(['2026-06-08' => 60], $r['tage']);
        $this->assertSame(480, $r['ist']);
    }

    public function testWholeDayPaidReleaseCreditsTheDayTargetWithoutChangingTheTarget(): void {
        $r = $this->june(self::fullTime(), [], [$this->absence(Absence::TYPE_PAID_RELEASE, '2026-06-08', '2026-06-08')]);

        $this->assertSame(self::FULL_TIME_MONTH, $r['soll']);
        $this->assertSame(self::FULL_TIME_DAY, $r['ist']);
        $this->assertSame(['2026-06-08' => self::FULL_TIME_DAY], $r['tage']);
    }

    // 7 h Tagessoll, 4:45 h gearbeitet nach Pause, 2:15 h Freistellung: Tagessaldo 0.
    public function testPaidReleaseBringsTheDayBalanceToZero(): void {
        $r = $this->june(self::evenWeek('7'), [$this->worked('2026-06-09', 285)], [$this->paidRelease('2026-06-09', 135)]);

        $this->assertSame(['2026-06-09' => 135], $r['tage']);
        $this->assertSame(285 + 135, $r['ist']);
        $this->assertSame(22 * 420, $r['soll']);
    }

    public function testPaidReleaseDoesNotCountAsVacation(): void {
        $this->assertFalse($this->paidRelease('2026-06-08', 60)->countsAsVacation());
    }

    private function paidRelease(string $date, int $minutes): Absence {
        $release = $this->absence(Absence::TYPE_PAID_RELEASE, $date, $date);
        $release->setAbsenceMinutes($minutes);
        return $release;
    }

    // November 2026, 40 h Mo bis Fr: Mi 04.11. ganzer, Do 05.11. halber Feiertag. Das Soll sinkt auf 20 Tage minus 4 h.
    private const NOV_HOLIDAYS = [['2026-11-04', 1.0], ['2026-11-05', 0.5]];
    private const NOV_TARGET = 20 * 480 - 240;

    private function novemberHolidays(): array {
        return array_map(fn (array $h): Holiday => $this->holiday($h[0], $h[1]), self::NOV_HOLIDAYS);
    }

    private function hourlySick(string $date, int $minutes): Absence {
        $sick = $this->absence(Absence::TYPE_SICK, $date, $date);
        $sick->setAbsenceMinutes($minutes);
        return $sick;
    }

    public function testHourlySickOnFullHolidayCreditsNothing(): void {
        $r = $this->month(11, self::fullTime(), [], [$this->hourlySick('2026-11-04', 480)], $this->novemberHolidays());

        $this->assertSame(self::NOV_TARGET, $r['soll']);
        $this->assertSame(0, $r['ist']);
        $this->assertSame([], $r['tage']);
    }

    public function testHourlySickOnHalfHolidayCreditsHalfTheDay(): void {
        $r = $this->month(11, self::fullTime(), [], [$this->hourlySick('2026-11-05', 480)], $this->novemberHolidays());

        $this->assertSame(self::NOV_TARGET, $r['soll']);
        $this->assertSame(240, $r['ist']);
        $this->assertSame(['2026-11-05' => 240], $r['tage']);
    }

    public function testHourlySickOnHalfHolidayIsCappedAtTheRemainingHalfTarget(): void {
        $r = $this->month(
            11,
            self::fullTime(),
            [$this->worked('2026-11-05', 180)],
            [$this->hourlySick('2026-11-05', 480)],
            $this->novemberHolidays(),
        );

        $this->assertSame(180 + 60, $r['ist']);
        $this->assertSame(['2026-11-05' => 60], $r['tage']);
    }

    public function testHourlySickOnHalfHolidayWithHalfTargetWorkedCreditsNothing(): void {
        $r = $this->month(
            11,
            self::fullTime(),
            [$this->worked('2026-11-05', 240)],
            [$this->hourlySick('2026-11-05', 120)],
            $this->novemberHolidays(),
        );

        $this->assertSame(240, $r['ist']);
        $this->assertSame([], $r['tage']);
    }

    public function testHourlySickDaysAreMinutesOverTheProfileDayOnHolidays(): void {
        $service = $this->service(self::fullTime());
        $holidays = $this->novemberHolidays();
        $employee = $this->employee();

        foreach ([['2026-11-05', 480, 0.5], ['2026-11-05', 120, 0.25], ['2026-11-04', 480, 0.0], ['2026-11-06', 480, 1.0]] as [$day, $minutes, $days]) {
            $sick = $this->hourlySick($day, $minutes);
            $monthly = $service->getMonthlyStats($employee, 2026, 11, [], [$sick], $holidays);
            $range = $service->getRangeStats($employee, new DateTime('2026-11-01'), new DateTime('2026-11-30'), [], [$sick], $holidays);

            $this->assertEqualsWithDelta($days, $monthly['paidAbsenceDays'], 0.0001, "monthly $day");
            $this->assertEqualsWithDelta($days, $range['paidAbsenceDays'], 0.0001, "range $day");
        }
    }

    public function testTwoHolidaysOnOneDateCountOnceWithTheLargestScope(): void {
        $holidays = [$this->holiday('2026-11-05', 0.5), $this->holiday('2026-11-05', 1.0)];
        $reversed = array_reverse($holidays);

        foreach ([$holidays, $reversed] as $set) {
            $r = $this->month(11, self::fullTime(), [], [$this->hourlySick('2026-11-05', 480)], $set);
            $this->assertSame(21 * 480 - 480, $r['soll']);
            $this->assertSame([], $r['tage']);

            $vacation = $this->month(11, self::fullTime(), [], [$this->absence(Absence::TYPE_VACATION, '2026-11-05', '2026-11-06')], $set);
            $this->assertSame(['2026-11-06' => 480], $vacation['tage']);

            $range = $this->service(self::fullTime())->getRangeStats($this->employee(), new DateTime('2026-11-01'), new DateTime('2026-11-30'), [], [], $set);
            $this->assertEqualsWithDelta(1.0, $range['holidayCount'], 0.0001);
        }
    }

    public function testHourlySickOnNormalDayNextToHolidaysStillCreditsFully(): void {
        $r = $this->month(11, self::fullTime(), [], [$this->hourlySick('2026-11-06', 480)], $this->novemberHolidays());

        $this->assertSame(480, $r['ist']);
        $this->assertSame(['2026-11-06' => 480], $r['tage']);
    }

    public function testHourlySickOnHalfHolidayIsCappedForPartTimeProfile(): void {
        $r = $this->month(11, self::evenWeek('4.20'), [], [$this->hourlySick('2026-11-05', 300)], $this->novemberHolidays());

        $this->assertSame(['2026-11-05' => 126], $r['tage']);
    }

    public function testUnpaidCompensatoryAndPendingAbsencesHaveNoDayCredit(): void {
        $pending = $this->absence(Absence::TYPE_VACATION, '2026-06-10', '2026-06-10');
        $pending->setStatus(Absence::STATUS_PENDING);

        $r = $this->june(
            self::fullTime(),
            [],
            [
                $this->absence(Absence::TYPE_UNPAID, '2026-06-08', '2026-06-08'),
                $this->absence(Absence::TYPE_COMPENSATORY, '2026-06-09', '2026-06-09'),
                $pending,
            ],
        );

        $this->assertSame([], $r['tage']);
        $this->assertSame(0, $r['ist']);
    }

    // Im laufenden Monat zählt das Ist nur bis heute, also zeigt auch die Tagesliste künftigen Urlaub noch nicht.
    public function testDayCreditsOfTheRunningMonthStopToday(): void {
        $service = $this->service(self::fullTime(), new DateTime('2026-06-10'));

        $stats = $service->getMonthlyStats(
            $this->employee(),
            2026,
            6,
            [],
            [$this->absence(Absence::TYPE_VACATION, '2026-06-09', '2026-06-12')],
            [],
        );

        $this->assertSame(['2026-06-09' => 480, '2026-06-10' => 480], $stats['paidAbsenceByDay']);
        $this->assertSame(960, $stats['paidAbsenceMinutes']);
    }

    // Ruhend hat Vorrang: Juni 2026, Ruhend 10.06. bis 20.06. (8 Arbeitstage), Soll 22 - 8 = 14 Tage.
    private const RESTING_JUNE = ['2026-06-10', '2026-06-20'];
    private const RESTING_TARGET = 14 * 480;

    public function testUnpaidFullyInsideRestingChangesNothing(): void {
        $r = $this->june(self::fullTime(), [], [$this->absence(Absence::TYPE_UNPAID, '2026-06-15', '2026-06-17')], [], self::RESTING_JUNE);

        $this->assertSame(self::RESTING_TARGET, $r['soll']);
        $this->assertSame(0, $r['ist']);
        $this->assertSame(-112 * 60, $r['ist'] - $r['soll']);
        $this->assertSame(0.0, $r['tageAbwesend']);
    }

    public function testVacationFullyInsideRestingCreditsNothing(): void {
        $r = $this->june(self::fullTime(), [], [$this->absence(Absence::TYPE_VACATION, '2026-06-10', '2026-06-12')], [], self::RESTING_JUNE);

        $this->assertSame(self::RESTING_TARGET, $r['soll']);
        $this->assertSame(0, $r['ist']);
        $this->assertSame([], $r['tage']);
        $this->assertSame(0.0, $r['tageAbwesend']);
    }

    public function testUnpaidOverlappingRestingEndCountsOnlyDaysAfter(): void {
        // 18.06. bis 24.06.: Do, Fr im Ruhend, Mo bis Mi danach.
        $r = $this->june(self::fullTime(), [], [$this->absence(Absence::TYPE_UNPAID, '2026-06-18', '2026-06-24')], [], self::RESTING_JUNE);

        $this->assertSame(self::RESTING_TARGET - 3 * 480, $r['soll']);
        $this->assertSame(-88 * 60, $r['ist'] - $r['soll']);
        $this->assertSame(3.0, $r['tageAbwesend']);
    }

    public function testVacationOverlappingRestingStartCreditsOnlyDaysBefore(): void {
        // 08.06. bis 11.06.: Mo, Di davor, Mi, Do im Ruhend.
        $r = $this->june(self::fullTime(), [], [$this->absence(Absence::TYPE_VACATION, '2026-06-08', '2026-06-11')], [], self::RESTING_JUNE);

        $this->assertSame(self::RESTING_TARGET, $r['soll']);
        $this->assertSame(2 * 480, $r['ist']);
        $this->assertSame(['2026-06-08' => 480, '2026-06-09' => 480], $r['tage']);
        $this->assertSame(2.0, $r['tageAbwesend']);
    }

    public function testAbsenceSpanningTheWholeRestingSpellCountsBothSides(): void {
        // 08.06. bis 24.06.: 2 Tage davor und 3 danach zaehlen, die 8 im Ruhend nicht.
        $r = $this->june(self::fullTime(), [], [$this->absence(Absence::TYPE_VACATION, '2026-06-08', '2026-06-24')], [], self::RESTING_JUNE);

        $this->assertSame(self::RESTING_TARGET, $r['soll']);
        $this->assertSame(5 * 480, $r['ist']);
        $this->assertSame(5.0, $r['tageAbwesend']);
    }

    public function testRestingSpanningAMonthBoundarySplitsTheAbsenceByMonth(): void {
        // Ruhend 25.06. bis 08.07.; Urlaub 22.06. bis 03.07.
        $resting = ['2026-06-25', '2026-07-08'];
        $vacation = [$this->absence(Absence::TYPE_VACATION, '2026-06-22', '2026-07-03')];

        $june = $this->june(self::fullTime(), [], $vacation, [], $resting);
        $this->assertSame(3 * 480, $june['ist']);
        $this->assertSame(['2026-06-22' => 480, '2026-06-23' => 480, '2026-06-24' => 480], $june['tage']);
        $this->assertSame(18 * 480, $june['soll']);

        $july = $this->month(7, self::fullTime(), [], $vacation, [], $resting);
        $this->assertSame(0, $july['ist']);
        $this->assertSame(0.0, $july['tageAbwesend']);
        $this->assertSame(17 * 480, $july['soll']);
    }

    public function testFutureMonthAbsenceDaysExcludeRestingDays(): void {
        $service = $this->service(self::fullTime(), new DateTime('2026-01-15'));
        $stats = $service->getMonthlyStats(
            $this->employee(self::RESTING_JUNE),
            2026,
            6,
            [],
            [$this->absence(Absence::TYPE_VACATION, '2026-06-08', '2026-06-24')],
            [],
        );

        $this->assertTrue($stats['isFutureMonth']);
        $this->assertSame(5.0, (float)$stats['absenceDays']);
    }

    public function testPartTimeWithHolidayInThePartOutsideResting(): void {
        // Mo bis Do je 8 h; Ruhend 10.06. bis 20.06.; Urlaub 18.06. bis 24.06.; Feiertag Mo 22.06.
        $schedule = self::evenWeek('8.00');
        $schedule->setFriHours('0.00');
        $holidays = [$this->holiday('2026-06-22')];

        $r = $this->june($schedule, [], [$this->absence(Absence::TYPE_VACATION, '2026-06-18', '2026-06-24')], $holidays, self::RESTING_JUNE);

        // Do 18.06. liegt im Ruhend, Fr frei, Mo Feiertag: gutgeschrieben nur Di 23. und Mi 24.
        $this->assertSame(['2026-06-23' => 480, '2026-06-24' => 480], $r['tage']);
        $this->assertSame(960, $r['ist']);
        $this->assertSame(2.0, $r['tageAbwesend']);
        // Juni: 18 Mo-Do-Tage, minus Feiertag = 17, minus 6 Mo-Do-Tage im Ruhend = 11
        $this->assertSame(11 * 480, $r['soll']);
    }

    public function testHourlySickInsideRestingCreditsNothing(): void {
        $r = $this->june(self::fullTime(), [], [$this->hourlySick('2026-06-12', 240)], [], self::RESTING_JUNE);

        $this->assertSame(0, $r['ist']);
        $this->assertSame([], $r['tage']);
        $this->assertSame(0.0, $r['tageAbwesend']);
    }

    public function testHourlySickOutsideRestingStillCredits(): void {
        $r = $this->june(self::fullTime(), [], [$this->hourlySick('2026-06-09', 240)], [], self::RESTING_JUNE);

        $this->assertSame(240, $r['ist']);
    }

    public function testCompensatoryInsideRestingIsNotCountedAsAbsenceDay(): void {
        $r = $this->june(self::fullTime(), [], [$this->absence(Absence::TYPE_COMPENSATORY, '2026-06-15', '2026-06-16')], [], self::RESTING_JUNE);

        $this->assertSame(self::RESTING_TARGET, $r['soll']);
        $this->assertSame(0, $r['ist']);
        $this->assertSame(0.0, $r['tageAbwesend']);
    }

    public function testAbsenceOutsideRestingIsUnchanged(): void {
        $r = $this->june(self::fullTime(), [], [$this->absence(Absence::TYPE_UNPAID, '2026-06-01', '2026-06-02')], [], self::RESTING_JUNE);

        $this->assertSame(self::RESTING_TARGET - 2 * 480, $r['soll']);
        $this->assertSame(2.0, $r['tageAbwesend']);
    }

    public function testAbsenceAfterAClosedRestingSpellIsUnchanged(): void {
        $r = $this->june(self::fullTime(), [], [$this->absence(Absence::TYPE_VACATION, '2026-06-22', '2026-06-23')], [], self::RESTING_JUNE);

        $this->assertSame(2 * 480, $r['ist']);
    }

    public function testOpenRestingSpellSwallowsLaterAbsences(): void {
        $r = $this->june(self::fullTime(), [], [$this->absence(Absence::TYPE_VACATION, '2026-06-22', '2026-06-23')], [], ['2026-06-10', null]);

        $this->assertSame(0, $r['ist']);
        $this->assertSame(0.0, $r['tageAbwesend']);
    }

    // Abgegoltene Überstunden: die Pauschale zieht nur Plusstunden ab und verfällt am Monatsende.
    public function testIncludedOvertimeAbsorbsPlusHoursUpToTheMonthlyCap(): void {
        $r = $this->juneIncluded(minutes: 600, workedExtra: 720);

        $this->assertSame(720, $r['overtimeBeforeRulesMinutes']);
        $this->assertSame(600, $r['includedOvertimeMinutes']);
        $this->assertSame(120, $r['overtimeMinutes']);
    }

    public function testIncludedOvertimeLeavesAMinusMonthUntouched(): void {
        $r = $this->juneIncluded(minutes: 600, workedExtra: -60);

        $this->assertSame(0, $r['includedOvertimeMinutes']);
        $this->assertSame(-60, $r['overtimeMinutes']);
    }

    public function testUnusedIncludedOvertimeExpiresAtMonthEnd(): void {
        $r = $this->juneIncluded(minutes: 600, workedExtra: 240);

        $this->assertSame(240, $r['includedOvertimeMinutes']);
        $this->assertSame(0, $r['overtimeMinutes']);
    }

    // 10 % von 22 × 8 h = 17:36 h.
    public function testPercentModeTakesTheShareOfTheMonthTarget(): void {
        $r = $this->juneIncluded(basisPoints: 1000, workedExtra: 1200);

        $this->assertSame(1056, $r['includedOvertimeMinutes']);
        $this->assertSame(144, $r['overtimeMinutes']);
    }

    public function testWithoutMonthMarkNothingIsDeducted(): void {
        $r = $this->juneIncluded(minutes: 600, workedExtra: 720, marked: false);

        $this->assertSame(0, $r['includedOvertimeMinutes']);
        $this->assertSame(720, $r['overtimeMinutes']);
    }

    // 11 von 22 Arbeitstagen unbezahlt: halbes Soll, also halbe Pauschale.
    public function testUnpaidLeaveReducesTheHourCapProportionally(): void {
        $unpaid = [$this->absence(Absence::TYPE_UNPAID, '2026-06-16', '2026-06-30')];
        $r = $this->juneIncluded(minutes: 600, workedExtra: 600, absences: $unpaid, workedDays: 11);

        $this->assertSame(300, $r['includedOvertimeMinutes']);
        $this->assertSame(300, $r['overtimeMinutes']);
    }

    // Ruhend ab 16.06.: 11 von 22 Arbeitstagen ohne Soll.
    public function testRestingReducesTheHourCapProportionally(): void {
        $r = $this->juneIncluded(minutes: 600, workedExtra: 600, resting: ['2026-06-16', null], workedDays: 11);

        $this->assertSame(300, $r['includedOvertimeMinutes']);
    }

    // Urlaub und Krankheit sind bezahlt und kürzen die Pauschale nicht.
    public function testVacationDoesNotReduceTheCap(): void {
        $vacation = [$this->absence(Absence::TYPE_VACATION, '2026-06-16', '2026-06-30')];
        $r = $this->juneIncluded(minutes: 600, workedExtra: 600, absences: $vacation, workedDays: 11);

        $this->assertSame(600, $r['includedOvertimeMinutes']);
    }

    // Laufender Monat bis 10.06. (8 Arbeitstage): die volle Monatspauschale gilt, nicht der Anteil bis heute.
    public function testCurrentMonthUsesTheFullMonthlyCap(): void {
        $r = $this->juneIncluded(minutes: 600, workedExtra: 600, workedDays: 8, today: '2026-06-10');

        $this->assertSame(600, $r['includedOvertimeMinutes']);
        $this->assertSame(0, $r['overtimeMinutes']);
    }

    // Eintritt am 16.06.: 11 von 22 Arbeitstagen.
    public function testEntryMidMonthReducesTheHourCapProportionally(): void {
        $r = $this->juneIncluded(minutes: 600, workedExtra: 600, workedDays: 11, entry: '2026-06-16');

        $this->assertSame(300, $r['includedOvertimeMinutes']);
    }

    // Austritt am 15.06.: 11 von 22 Arbeitstagen.
    public function testExitMidMonthReducesTheHourCapProportionally(): void {
        $r = $this->juneIncluded(minutes: 600, workedExtra: 600, workedDays: 11, exit: '2026-06-15');

        $this->assertSame(300, $r['includedOvertimeMinutes']);
    }

    public function testAMonthWithoutTargetHasNoCap(): void {
        $r = $this->juneIncluded(minutes: 600, workedDays: 1, schedule: self::evenWeek('0.00'));

        $this->assertSame(0, $r['includedOvertimeMinutes']);
        $this->assertSame(480, $r['overtimeMinutes']);
    }

    public function testAStoredPercentageTakesPrecedenceOverStoredHours(): void {
        $r = $this->juneIncluded(minutes: 600, basisPoints: 1000, workedExtra: 1200);

        $this->assertSame(1056, $r['includedOvertimeMinutes']);
    }

    // 11 Tage unbezahlt: 10 % von 11 × 8 h = 8:48 h.
    public function testPercentModeFollowsTheReducedTarget(): void {
        $unpaid = [$this->absence(Absence::TYPE_UNPAID, '2026-06-16', '2026-06-30')];
        $r = $this->juneIncluded(basisPoints: 1000, workedExtra: 1200, absences: $unpaid, workedDays: 11);

        $this->assertSame(528, $r['includedOvertimeMinutes']);
    }

    // Profilwechsel zum 16.06.: es gilt das Profil des letzten Beschäftigungstags im Monat.
    public function testTheProfileOfTheLastEmployedDayDecides(): void {
        $later = self::fullTime();
        $later->setValidFrom(new DateTime('2026-06-16'));
        $later->setIncludedOvertimeMinutes(120);

        $r = $this->juneIncluded(minutes: 600, workedExtra: 720, later: $later);

        $this->assertSame(120, $r['includedOvertimeMinutes']);
    }

    // Zeitzuschläge: Sa 13.06. 8 h zu 50 % ergibt 4 h Zuschlag; die Ist-Zeit bleibt unverändert.
    public function testTimeSurchargesAreShownButNotCreditedByDefault(): void {
        $r = $this->juneSurcharges([$this->workedAt('2026-06-13', '08:00', '16:00')], [self::surchargeRule('saturday', 5000)]);

        $this->assertSame(self::FULL_TIME_MONTH + 480, $r['actualMinutes']);
        $this->assertSame(240, $r['surchargeMinutes']);
        $this->assertSame(0, $r['surchargeCreditedMinutes']);
        $this->assertSame(480, $r['overtimeMinutes']);
        $this->assertSame([['category' => 'saturday', 'workedMinutes' => 480, 'surchargeMinutes' => 240, 'percent' => 50.0]], $r['surcharges']);
    }

    public function testTimeSurchargesAreCreditedWhenTheProfileSaysSo(): void {
        $r = $this->juneSurcharges([$this->workedAt('2026-06-13', '08:00', '16:00')], [self::surchargeRule('saturday', 5000)], credit: true);

        $this->assertSame(240, $r['surchargeCreditedMinutes']);
        $this->assertSame(720, $r['overtimeMinutes']);
    }

    public function testIncludedOvertimeDoesNotConsumeTimeSurcharges(): void {
        $r = $this->juneSurcharges([$this->workedAt('2026-06-13', '08:00', '16:00')], [self::surchargeRule('saturday', 5000)], credit: true, includedMinutes: 600);

        $this->assertSame(480, $r['includedOvertimeMinutes']);
        $this->assertSame(240, $r['surchargeCreditedMinutes']);
        $this->assertSame(240, $r['overtimeMinutes']);
    }

    public function testAMonthWithoutTheMarkHasNoTimeSurcharges(): void {
        $r = $this->juneSurcharges([$this->workedAt('2026-06-13', '08:00', '16:00')], [self::surchargeRule('saturday', 5000)], credit: true, marked: false);

        $this->assertSame(0, $r['surchargeMinutes']);
        $this->assertSame([], $r['surcharges']);
        $this->assertSame(480, $r['overtimeMinutes']);
    }

    public function testUnapprovedEmergencyWorkGetsNoSurcharge(): void {
        $emergency = $this->workedAt('2026-06-14', '08:00', '16:00');
        $emergency->setIsEmergency(1);
        $emergency->setEmergencyApproved(0);
        $r = $this->juneSurcharges([$emergency], [self::surchargeRule('sunday', 5000)], credit: true);

        $this->assertSame(0, $r['surchargeMinutes']);
    }

    public function testAHolidayOfTheEmployeeGetsTheHolidayRate(): void {
        $r = $this->juneSurcharges([$this->workedAt('2026-06-04', '08:00', '16:00')], [self::surchargeRule('holiday', 10000)], holidays: [$this->holiday('2026-06-04')]);

        $this->assertSame(480, $r['surchargeMinutes']);
    }

    // 30.06. 22:00 bis 01.07. 06:00 mit Feiertag am 01.07.: der Feiertag liegt im Folgemonat.
    public function testANightShiftIntoAHolidayOfTheNextMonthGetsTheHolidayRate(): void {
        $r = $this->juneSurcharges(
            [$this->workedAt('2026-06-30', '22:00', '06:00')],
            [self::surchargeRule('holiday', 10000)],
            nextMonthHolidays: [$this->holiday('2026-07-01')],
        );

        $this->assertSame(360, $r['surchargeMinutes']);
    }

    // Dezember 2026: 23 Wochentage minus 25.12. = 22 Tage x 8 h = 176 h Soll. Ist: 8 h Arbeit + 4 Tage Urlaub (28.-31.12.) = 40 h.
    public function testAHandedInMonthIsCalculatedInFullBeforeItEnds(): void {
        $service = $this->service(self::fullTime(), new DateTime('2026-12-10'));
        $data = [
            $this->employee(), 2026, 12,
            [$this->worked('2026-12-01', 480)],
            [$this->absence(Absence::TYPE_VACATION, '2026-12-28', '2026-12-31')],
            [$this->holiday('2026-12-25')],
        ];

        $full = $service->getMonthlyStats(...$data, fullMonth: true);
        $this->assertSame(10560, $full['adjustedTargetMinutes']);
        $this->assertSame(2400, $full['actualMinutes']);
        $this->assertSame(-8160, $full['overtimeMinutes']);

        // Laufend bis 09.12.: 7 Tage x 8 h Soll, der Urlaub zählt noch nicht.
        $running = $service->getMonthlyStats(...$data);
        $this->assertSame(3360, $running['adjustedTargetMinutes']);
        $this->assertSame(480, $running['actualMinutes']);
        $this->assertSame(-2880, $running['overtimeMinutes']);
    }

    // Austritt 18.12.: 14 Wochentage minus 2 Tage unbezahlt (14.-15.12.) = 12 x 8 h = 96 h Soll, 8 h Ist.
    public function testAHandedInMonthStopsAtTheExitAndDropsLaterUnpaidLeave(): void {
        $stats = $this->service(self::fullTime(), new DateTime('2026-12-10'))->getMonthlyStats(
            $this->employee(exit: '2026-12-18'), 2026, 12,
            [$this->worked('2026-12-01', 480)],
            [$this->absence(Absence::TYPE_UNPAID, '2026-12-14', '2026-12-15')],
            [$this->holiday('2026-12-25')],
            fullMonth: true,
        );

        $this->assertSame(5760, $stats['adjustedTargetMinutes']);
        $this->assertSame(480, $stats['actualMinutes']);
        $this->assertSame(-5280, $stats['overtimeMinutes']);
    }

    public function testAMonthHandedInBeforeItStartsHasItsFullTarget(): void {
        $stats = $this->service(self::fullTime(), new DateTime('2026-11-20'))
            ->getMonthlyStats($this->employee(), 2026, 12, [], [], [$this->holiday('2026-12-25')], fullMonth: true);

        $this->assertSame(10560, $stats['adjustedTargetMinutes']);
    }

    public function testTheProfileOfTheLastEmployedDayDecidesAboutTheCredit(): void {
        $later = self::fullTime();
        $later->setValidFrom(new DateTime('2026-06-15'));
        $later->setSurchargesAsTime(1);
        $saturday = [$this->workedAt('2026-06-06', '08:00', '16:00')];
        $rules = [self::surchargeRule('saturday', 5000)];

        $this->assertSame(240, $this->juneSurcharges($saturday, $rules, later: $later)['surchargeCreditedMinutes']);
        $this->assertSame(0, $this->juneSurcharges($saturday, $rules, later: $later, exit: '2026-06-10')['surchargeCreditedMinutes']);
    }

    /**
     * @param TimeEntry[] $extra
     * @param TimeSurchargeRule[] $rules
     * @param Holiday[] $holidays
     * @param Holiday[] $nextMonthHolidays
     * @return array<string, mixed>
     */
    private function juneSurcharges(array $extra, array $rules, bool $credit = false, bool $marked = true, int $includedMinutes = 0, array $holidays = [], array $nextMonthHolidays = [], ?WorkSchedule $later = null, ?string $exit = null): array {
        $schedule = self::fullTime();
        $schedule->setSurchargesAsTime($credit ? 1 : 0);
        $schedule->setIncludedOvertimeMinutes($includedMinutes);

        $entries = $extra;
        $day = new DateTime('2026-06-01');
        while ($day->format('m') === '06') {
            $isHoliday = array_filter($holidays, static fn (Holiday $h): bool => $h->getDate()->format('Y-m-d') === $day->format('Y-m-d')) !== [];
            if ((int)$day->format('N') <= 5 && !$isHoliday) {
                $entries[] = $this->worked($day->format('Y-m-d'), 480);
            }
            $day->modify('+1 day');
        }

        $months = $this->createMock(FeatureMonths::class);
        $months->method('isMarked')->willReturnCallback(
            static fn (string $flag, int $year, int $month): bool => $marked && $year === 2026 && $month === 6,
        );

        return $this->service($schedule, new DateTime('2026-12-15'), $months, $later, $rules, $nextMonthHolidays)
            ->getMonthlyStats($this->employee(null, null, $exit), 2026, 6, $entries, [], $holidays);
    }

    public function testARangeKnowsWhetherItTouchesAWerkPlusMonth(): void {
        $schedule = self::fullTime();
        $months = $this->createMock(FeatureMonths::class);
        $months->method('isMarked')->willReturnCallback(
            static fn (string $flag, int $year, int $month): bool => $flag === 'wt_time_surcharges' && $year === 2026 && $month === 7,
        );

        $service = $this->service($schedule, new DateTime('2026-12-15'), $months);
        $touches = static fn (string $from, string $until): bool => $service->rangeTouchesMarkedMonth(new DateTime($from), new DateTime($until));

        $this->assertTrue($touches('2026-06-15', '2026-07-10'));
        $this->assertTrue($touches('2026-06-15', '2026-07-01'));
        $this->assertTrue($touches('2026-06-15', '2026-08-10'));
        $this->assertFalse($touches('2026-05-01', '2026-06-30'));
        $this->assertFalse($touches('2026-08-01', '2026-07-31'));
    }

    // Stundenkonto ab 15.06.2026 (Montag): 15. bis 30.06. sind 12 Arbeitstage, davor zählt nichts im Konto.
    public function testHoursBeforeTheTimeBalanceStartStayOutOfTheAccount(): void {
        $r = $this->accountFrom('2026-06-15', [$this->worked('2026-06-08', 480), $this->worked('2026-06-15', 540)]);

        $this->assertSame(12 * 480, $r['targetMinutes']);
        $this->assertSame(540, $r['actualMinutes']);
        $this->assertSame(540 - 12 * 480, $r['overtimeMinutes']);
        $this->assertSame(480, $r['minutesBeforeTimeBalance']);
        $this->assertFalse($r['beforeTimeBalance']);
        $this->assertTrue($r['startsWithinPeriod']);
        $this->assertSame(1020, $r['workedMinutes'], 'Die erfassten Zeiten bleiben vollständig sichtbar');
        $this->assertSame(2, $r['entryCount']);
    }

    public function testOnlyTheMonthOfTheStartNamesIt(): void {
        $this->assertFalse($this->accountFrom('2026-06-01', [])['startsWithinPeriod']);
        $this->assertFalse($this->accountFrom('2026-07-01', [])['startsWithinPeriod']);
        $this->assertTrue($this->accountFrom('2026-07-01', [])['beforeTimeBalance']);
    }

    public function testVacationAcrossTheTimeBalanceStartCreditsOnlyTheDaysAfter(): void {
        $r = $this->accountFrom('2026-06-15', [], [$this->absence(Absence::TYPE_VACATION, '2026-06-11', '2026-06-16')]);

        $this->assertSame(12 * 480, $r['targetMinutes']);
        $this->assertSame(2 * 480, $r['actualMinutes']);
        $this->assertSame(2 * 480, $r['minutesBeforeTimeBalance']);
        $this->assertEqualsWithDelta(4.0, $r['absenceDays'], 0.0001);
        $this->assertSame(['2026-06-11' => 480, '2026-06-12' => 480, '2026-06-15' => 480, '2026-06-16' => 480], $r['paidAbsenceByDay']);
    }

    public function testUnpaidLeaveAcrossTheTimeBalanceStartReducesOnlyTheTargetAfter(): void {
        $r = $this->accountFrom('2026-06-15', [], [$this->absence(Absence::TYPE_UNPAID, '2026-06-11', '2026-06-16')]);

        $this->assertSame(10 * 480, $r['targetMinutes']);
        $this->assertSame(0, $r['minutesBeforeTimeBalance']);
        $this->assertTrue($r['startsWithinPeriod'], 'Auch ohne Stunden davor beginnt das Konto in diesem Monat');
        $this->assertEqualsWithDelta(4.0, $r['absenceDays'], 0.0001);
    }

    public function testHourlySickBeforeTheTimeBalanceStartIsNotCredited(): void {
        $r = $this->accountFrom('2026-06-15', [], [$this->hourlySick('2026-06-10', 240)]);

        $this->assertSame(0, $r['actualMinutes']);
        $this->assertSame(240, $r['minutesBeforeTimeBalance']);
        $this->assertEqualsWithDelta(0.5, $r['absenceDays'], 0.0001);
    }

    // Ruhend vom 10. bis 17.06.: im Konto bleiben der 18., 19. und 22. bis 30.06., also 9 Tage.
    public function testRestingAcrossTheTimeBalanceStartIsSubtractedOnce(): void {
        $r = $this->accountFrom('2026-06-15', [], [], ['2026-06-10', '2026-06-17']);

        $this->assertSame(9 * 480, $r['targetMinutes']);
    }

    public function testAMonthBeforeTheTimeBalanceStartIsEmptyInTheAccountButKeepsItsRecords(): void {
        $r = $this->accountFrom('2026-07-01', [$this->worked('2026-06-08', 480)], [$this->absence(Absence::TYPE_SICK, '2026-06-09', '2026-06-09')]);

        $this->assertTrue($r['beforeTimeBalance']);
        $this->assertSame([0, 0, 0], [$r['targetMinutes'], $r['actualMinutes'], $r['overtimeMinutes']]);
        $this->assertSame(960, $r['minutesBeforeTimeBalance']);
        $this->assertSame(480, $r['workedMinutes']);
        $this->assertEqualsWithDelta(1.0, $r['absenceDays'], 0.0001);
        $this->assertFalse($r['isFutureMonth']);
    }

    public function testATimeBalanceStartOnTheFirstDayChangesNothingInThatMonth(): void {
        $entries = [$this->worked('2026-06-08', 500)];
        $with = $this->accountFrom('2026-06-01', $entries);
        $without = $this->accountFrom(null, $entries);

        $this->assertSame(22 * 480, $with['targetMinutes']);
        unset($with['timeBalanceStartDate'], $without['timeBalanceStartDate']);
        $this->assertEquals($without, $with);
    }

    // Eintritt nachträglich auf den 22.06. verschoben, der Beginn 15.06. bleibt gespeichert: 22. bis 30.06. sind 7 Tage.
    public function testALaterEntryDateCutsTheAccountWindow(): void {
        $r = $this->accountFrom('2026-06-15', [], [], null, '2026-06-22');

        $this->assertSame(7 * 480, $r['targetMinutes']);
    }

    public function testATimeBalanceStartAfterTheExitLeavesTheAccountEmpty(): void {
        $r = $this->accountFrom('2026-06-20', [$this->worked('2026-06-08', 480)], [], null, null, '2026-06-12');

        $this->assertSame([0, 0, 0], [$r['targetMinutes'], $r['actualMinutes'], $r['overtimeMinutes']]);
        $this->assertTrue($r['beforeTimeBalance']);
    }

    // Heute ist der 10.06., das Konto beginnt am 15.: Das Monatssoll steht schon da, ein Saldo entsteht noch nicht.
    public function testBeforeTheStartInTheRunningMonthNoBalanceBuildsUp(): void {
        $employee = $this->employee();
        $employee->setTimeBalanceStartDate(new DateTime('2026-06-15'));
        $r = $this->service(self::fullTime(), new DateTime('2026-06-10'))
            ->getMonthlyStats($employee, 2026, 6, [$this->worked('2026-06-08', 480)], [], []);

        $this->assertSame(12 * 480, $r['targetMinutes']);
        $this->assertSame([0, 0], [$r['actualMinutes'], $r['overtimeMinutes']]);
        $this->assertSame(480, $r['minutesBeforeTimeBalance']);
    }

    public function testWithoutATimeBalanceStartAnEntryBeforeTheEntryDateCountsAsBefore(): void {
        $r = $this->accountFrom(null, [$this->worked('2026-06-08', 480)], [], null, '2026-06-22');

        $this->assertSame(7 * 480, $r['targetMinutes']);
        $this->assertSame(480, $r['actualMinutes']);
        $this->assertSame(0, $r['minutesBeforeTimeBalance']);
    }

    // 10 h mit dem Gehalt abgegolten bei 22 Tagen, im Konto liegen 11 Tage (16. bis 30.06.): 5 h.
    public function testTheTimeBalanceStartReducesTheIncludedOvertimeProportionally(): void {
        $schedule = self::fullTime();
        $schedule->setIncludedOvertimeMinutes(600);
        $marked = $this->createMock(FeatureMonths::class);
        $marked->method('isMarked')->willReturn(true);
        $employee = $this->employee();
        $employee->setTimeBalanceStartDate(new DateTime('2026-06-16'));

        $r = $this->service($schedule, new DateTime('2026-12-15'), $marked)
            ->getMonthlyStats($employee, 2026, 6, [$this->worked('2026-06-16', 11 * 480 + 400)], [], []);

        $this->assertSame(400, $r['overtimeBeforeRulesMinutes']);
        $this->assertSame(300, $r['includedOvertimeMinutes']);
        $this->assertSame(100, $r['overtimeMinutes']);
    }

    // Samstag 06.06. und 20.06. je 4 h mit 50 %: beide stehen in der Liste, gutgeschrieben wird nur der zweite.
    public function testSurchargesBeforeTheTimeBalanceStartAreListedButNotCredited(): void {
        $r = $this->surchargesAcrossTheStart(credit: true);

        $this->assertSame(240, $r['surchargeMinutes']);
        $this->assertSame(120, $r['surchargeCreditedMinutes']);
        $this->assertSame(120, $r['surchargeMinutesBeforeTimeBalance']);
        $this->assertSame(240 + 120 - 12 * 480, $r['overtimeMinutes']);
    }

    public function testPayrollOnlySurchargesAreNotAffectedByTheTimeBalanceStart(): void {
        $r = $this->surchargesAcrossTheStart(credit: false);

        $this->assertSame([240, 0, 0], [$r['surchargeMinutes'], $r['surchargeCreditedMinutes'], $r['surchargeMinutesBeforeTimeBalance']]);
    }

    /** @return array<string, mixed> */
    private function surchargesAcrossTheStart(bool $credit): array {
        $schedule = self::fullTime();
        $schedule->setSurchargesAsTime($credit ? 1 : 0);
        $marked = $this->createMock(FeatureMonths::class);
        $marked->method('isMarked')->willReturn(true);
        $employee = $this->employee();
        $employee->setTimeBalanceStartDate(new DateTime('2026-06-15'));

        return $this->service($schedule, new DateTime('2026-12-15'), $marked, null, [self::surchargeRule('saturday', 5000)])
            ->getMonthlyStats($employee, 2026, 6, [$this->workedAt('2026-06-06', '08:00', '12:00'), $this->workedAt('2026-06-20', '08:00', '12:00')], [], []);
    }

    /** @return array<string, array{0: int, 1: int, 2: bool}> */
    public static function openingBalanceYears(): array {
        return [
            'im Startjahr ersetzt der Anfangsbestand den Übertrag' => [2026, 2400, true],
            'davor zählt kein Übertrag' => [2025, 0, false],
            'danach zählt der Übertrag' => [2027, -6000, false],
        ];
    }

    /** @dataProvider openingBalanceYears */
    public function testTheOpeningBalanceReplacesTheCarryoverOfTheStartYear(int $year, int $carryover, bool $isOpening): void {
        $payouts = $this->createMock(OvertimePayoutMapper::class);
        $from = null;
        $payouts->method('sumMinutesByEmployeeAndYear')->willReturnCallback(function (int $id, int $year, ?DateTime $since) use (&$from): int {
            $from = $since?->format('Y-m-d');
            return 0;
        });
        $carryovers = $this->createMock(YearlyCarryoverService::class);
        $carryovers->method('getOvertimeCarryoverMinutes')->willReturn(-6000);
        $employee = $this->employee();
        $employee->setTimeBalanceStartDate(new DateTime('2026-09-15'));
        $employee->setTimeBalanceOpeningMinutes(2400);

        $balance = $this->balanceService($payouts, $carryovers)->getYearOvertimeBalance($employee, $year, 100);

        $this->assertSame($carryover, $balance['carryoverMinutes']);
        $this->assertSame($isOpening, $balance['carryoverIsOpeningBalance']);
        $this->assertSame(100 + $carryover, $balance['totalOvertimeMinutes']);
        $this->assertSame('2026-09-15', $from, 'Auszahlungen vor dem Beginn dürfen nicht zählen');
    }

    /**
     * Juni 2026, Monat und Zeitraum müssen übereinstimmen.
     *
     * @param TimeEntry[] $entries
     * @param Absence[] $absences
     * @param array{0: string, 1: ?string}|null $resting
     * @return array<string, mixed>
     */
    private function accountFrom(?string $start, array $entries, array $absences = [], ?array $resting = null, ?string $entry = null, ?string $exit = null): array {
        $employee = $this->employee($resting, $entry, $exit);
        $employee->setTimeBalanceStartDate($start === null ? null : new DateTime($start));
        $service = $this->service(self::fullTime(), new DateTime('2026-12-15'));
        $monthly = $service->getMonthlyStats($employee, 2026, 6, $entries, $absences, []);
        $range = $service->getRangeStats($employee, new DateTime('2026-06-01'), new DateTime('2026-06-30'), $entries, $absences, []);

        $this->assertSame($monthly['targetMinutes'], $range['adjustedTargetMinutes'], 'Soll: Monat und Zeitraum weichen ab');
        foreach (['actualMinutes', 'overtimeMinutes', 'minutesBeforeTimeBalance', 'beforeTimeBalance', 'paidAbsenceByDay'] as $key) {
            $this->assertSame($monthly[$key], $range[$key], "$key: Monat und Zeitraum weichen ab");
        }
        $this->assertSame($monthly['actualMinutes'] - $monthly['targetMinutes'], $monthly['overtimeMinutes'], 'Saldo ist nicht Ist minus Soll');
        $this->assertSame($monthly['workedMinutes'] + $monthly['paidAbsenceMinutes'], $monthly['actualMinutes'] + $monthly['minutesBeforeTimeBalance'], 'Stunden gehen verloren');
        return $monthly;
    }

    private function balanceService(OvertimePayoutMapper $payouts, YearlyCarryoverService $carryovers): OvertimeCalculationService {
        return new OvertimeCalculationService(
            $this->createMock(WorkScheduleService::class),
            $carryovers,
            $payouts,
            $this->createMock(EmployeeService::class),
            $this->createMock(TimeEntryService::class),
            $this->createMock(AbsenceService::class),
            $this->createMock(HolidayService::class),
            $this->createMock(UserTimeZone::class),
            $this->createMock(FeatureMonths::class),
            $this->createMock(TimeSurchargeService::class),
        );
    }

    // Ausgebuchte Stunden mindern den Jahressaldo wie eine Auszahlung, stehen aber als eigene Zeile da.
    public function testForfeitedHoursReduceTheYearBalanceButAreNotPaidOut(): void {
        $payouts = $this->createMock(OvertimePayoutMapper::class);
        $payouts->method('sumMinutesByEmployeeAndYear')->with(7, 2026)->willReturn(300);
        $payouts->method('sumForfeitedMinutesByEmployeeAndYear')->with(7, 2026)->willReturn(120);
        $carryovers = $this->createMock(YearlyCarryoverService::class);
        $carryovers->method('getOvertimeCarryoverMinutes')->willReturn(60);
        $service = $this->balanceService($payouts, $carryovers);
        $employee = new Employee();
        $employee->setId(7);

        $balance = $service->getYearOvertimeBalance($employee, 2026, 1000);

        $this->assertSame(180, $balance['paidOutMinutes']);
        $this->assertSame(120, $balance['forfeitedMinutes']);
        $this->assertSame(1000 + 60 - 180 - 120, $balance['totalOvertimeMinutes']);
    }

    private static function surchargeRule(string $category, int $basisPoints): TimeSurchargeRule {
        $rule = new TimeSurchargeRule();
        $rule->setCategory($category);
        $rule->setBasisPoints($basisPoints);
        $rule->setValidFrom(new DateTime('2026-01-01'));
        return $rule;
    }

    /**
     * Full-time June 2026 from the entry date; $workedDays working days at 8 h, $workedExtra on the first.
     *
     * @param Absence[] $absences
     * @param array{0: string, 1: ?string}|null $resting
     * @return array<string, mixed>
     */
    private function juneIncluded(
        int $minutes = 0,
        int $basisPoints = 0,
        int $workedExtra = 0,
        array $absences = [],
        ?array $resting = null,
        int $workedDays = 22,
        bool $marked = true,
        string $today = '2026-12-15',
        ?WorkSchedule $later = null,
        ?string $entry = null,
        ?string $exit = null,
        ?WorkSchedule $schedule = null,
    ): array {
        $schedule ??= self::fullTime();
        $schedule->setIncludedOvertimeMinutes($minutes);
        $schedule->setIncludedOvertimeBasisPoints($basisPoints);

        $entries = [];
        $day = new DateTime($entry ?? '2026-06-01');
        while (count($entries) < $workedDays) {
            if ((int)$day->format('N') <= 5) {
                $entries[] = $this->worked($day->format('Y-m-d'), 480 + ($entries === [] ? $workedExtra : 0));
            }
            $day->modify('+1 day');
        }

        $months = $this->createMock(FeatureMonths::class);
        $months->method('isMarked')->willReturnCallback(
            fn (string $flag, int $year, int $month): bool => $marked && $flag === 'wt_overtime_flat' && $year === 2026 && $month === 6,
        );

        return $this->service($schedule, new DateTime($today), $months, $later)
            ->getMonthlyStats($this->employee($resting, $entry, $exit), 2026, 6, $entries, $absences, []);
    }

    /**
     * @param TimeEntry[] $entries
     * @param Absence[] $absences
     * @param Holiday[] $holidays
     * @param array{0: string, 1: ?string}|null $resting
     * @return array{soll:int, ist:int, tage:array<string,int>, tageAbwesend:float}
     */
    private function june(WorkSchedule $schedule, array $entries, array $absences, array $holidays = [], ?array $resting = null): array {
        return $this->month(6, $schedule, $entries, $absences, $holidays, $resting);
    }

    /**
     * @param TimeEntry[] $entries
     * @param Absence[] $absences
     * @param Holiday[] $holidays
     * @param array{0: string, 1: ?string}|null $resting
     * @return array{soll:int, ist:int, tage:array<string,int>, tageAbwesend:float}
     */
    private function month(int $month, WorkSchedule $schedule, array $entries, array $absences, array $holidays = [], ?array $resting = null): array {
        $service = $this->service($schedule, new DateTime('2026-12-15'));
        $employee = $this->employee($resting);
        $first = new DateTime(sprintf('2026-%02d-01', $month));

        $monthly = $service->getMonthlyStats($employee, 2026, $month, $entries, $absences, $holidays);
        $range = $service->getRangeStats(
            $employee,
            $first,
            new DateTime($first->format('Y-m-t')),
            $entries,
            $absences,
            $holidays,
        );

        $this->assertSame($monthly['targetMinutes'], $range['adjustedTargetMinutes'], 'Soll: Monat und Zeitraum weichen ab');
        $this->assertSame($monthly['actualMinutes'], $range['actualMinutes'], 'Ist: Monat und Zeitraum weichen ab');
        $this->assertSame(
            $monthly['actualMinutes'] - $monthly['targetMinutes'],
            $monthly['overtimeMinutes'],
            'Saldo ist nicht Ist minus Soll',
        );

        $this->assertSame(
            $monthly['paidAbsenceMinutes'],
            array_sum($monthly['paidAbsenceByDay']),
            'Tageswerte ergeben nicht die Monatssumme der bezahlten Abwesenheiten',
        );
        $this->assertSame($monthly['paidAbsenceByDay'], $range['paidAbsenceByDay'], 'Tageswerte: Monat und Zeitraum weichen ab');
        $this->assertEqualsWithDelta($monthly['absenceDays'], $range['absenceDays'], 0.0001, 'Abwesenheitstage: Monat und Zeitraum weichen ab');

        return [
            'soll' => $monthly['targetMinutes'],
            'ist' => $monthly['actualMinutes'],
            'tage' => $monthly['paidAbsenceByDay'],
            'tageAbwesend' => (float)$monthly['absenceDays'],
        ];
    }

    // 30 days Mo-Fr: partial years round up by default, exit and entry count full months.
    public function testExitInMarchGivesThreeTwelfthsRoundedUp(): void {
        $this->assertSame(8.0, $this->vacationService('2020-01-01', '2026-03-31')->getVacationDaysForExitYear(1, 2026));
    }

    public function testEntryInAugustGivesFiveTwelfthsRoundedUp(): void {
        $this->assertSame(13.0, $this->vacationService('2024-08-01', null)->getVacationDaysForEntryYear(1, 2024));
    }

    public function testEntryUpToFirstOfJulyGivesFullEntitlement(): void {
        $this->assertSame(30.0, $this->vacationService('2026-07-01', null)->getVacationDaysForEntryYear(1, 2026));
    }

    private function vacationService(string $entry, ?string $exit): WorkScheduleService {
        $schedule = self::fullTime();
        $schedule->setVacationDays(30);
        $mapper = $this->createMock(WorkScheduleMapper::class);
        $mapper->method('findByEmployeeAndDateRange')->willReturn([$schedule]);

        $employee = new Employee();
        $employee->setId(1);
        $employee->setEntryDate(new DateTime($entry));
        if ($exit !== null) {
            $employee->setExitDate(new DateTime($exit));
        }
        $employeeMapper = $this->createMock(EmployeeMapper::class);
        $employeeMapper->method('find')->willReturn($employee);

        return new WorkScheduleService(
            $mapper,
            $employeeMapper,
            $this->createMock(TimeEntryMapper::class),
            $this->createMock(CompanySettingsService::class),
            $this->createMock(AuditLogService::class),
            $this->createMock(LoggerInterface::class),
            $this->createMock(IL10N::class),
            $this->createConfiguredMock(UserTimeZone::class, ['getTimeZone' => new \DateTimeZone('Europe/Berlin')]),
        );
    }

    private static function fullTime(): WorkSchedule {
        return self::evenWeek('8.00');
    }

    private static function evenWeek(string $hoursPerDay): WorkSchedule {
        $s = new WorkSchedule();
        $s->setEmployeeId(1);
        $s->setValidFrom(new DateTime('2020-01-01'));
        foreach (['setMonHours', 'setTueHours', 'setWedHours', 'setThuHours', 'setFriHours'] as $setter) {
            $s->$setter($hoursPerDay);
        }
        $s->setSatHours('0.00');
        $s->setSunHours('0.00');
        return $s;
    }

    private function service(WorkSchedule $schedule, ?DateTime $today = null, ?FeatureMonths $featureMonths = null, ?WorkSchedule $later = null, array $surchargeRules = [], array $nextMonthHolidays = []): OvertimeCalculationService {
        $schedules = $later === null ? [$schedule] : [$schedule, $later];
        $mapper = $this->createMock(WorkScheduleMapper::class);
        $mapper->method('findForDate')->willReturnCallback(
            static fn (int $employeeId, DateTime $date): WorkSchedule => $later !== null && $date >= $later->getValidFrom() ? $later : $schedule,
        );
        $mapper->method('findByEmployeeAndDateRange')->willReturn($schedules);
        $mapper->method('findByEmployeeId')->willReturn($schedules);

        $timeZone = $this->createConfiguredMock(UserTimeZone::class, ['getTimeZone' => new \DateTimeZone('Europe/Berlin')]);

        $scheduleService = new WorkScheduleService(
            $mapper,
            $this->createMock(EmployeeMapper::class),
            $this->createMock(TimeEntryMapper::class),
            $this->createMock(CompanySettingsService::class),
            $this->createMock(AuditLogService::class),
            $this->createMock(LoggerInterface::class),
            $this->createMock(IL10N::class),
            $timeZone,
        );

        $holidayService = $this->createMock(HolidayService::class);
        $holidayService->method('findByMonth')->willReturn($nextMonthHolidays);
        $featureMonths ??= $this->createMock(FeatureMonths::class);

        $deps = [
            $scheduleService,
            $this->createMock(YearlyCarryoverService::class),
            $this->createMock(OvertimePayoutMapper::class),
            $this->createMock(EmployeeService::class),
            $this->createMock(TimeEntryService::class),
            $this->createMock(AbsenceService::class),
            $holidayService,
            $timeZone,
            $featureMonths,
            new TimeSurchargeService($this->createConfiguredMock(TimeSurchargeRuleMapper::class, ['findAll' => $surchargeRules]), $holidayService, $featureMonths),
        ];

        if ($today === null) {
            return new OvertimeCalculationService(...$deps);
        }

        return new class($today, ...$deps) extends OvertimeCalculationService {
            public function __construct(private DateTime $pinnedToday, mixed ...$deps) {
                parent::__construct(...$deps);
            }
            protected function currentDate(): DateTime {
                return clone $this->pinnedToday;
            }
        };
    }

    /**
     * @param array{0: string, 1: ?string}|null $resting
     */
    private function employee(?array $resting = null, ?string $entry = null, ?string $exit = null): Employee {
        return new class($resting, $entry, $exit) extends Employee {
            public function __construct(private ?array $resting, private ?string $entry, private ?string $exit) {
            }
            public function getRestingFrom(): ?DateTime {
                return $this->resting === null ? null : new DateTime($this->resting[0]);
            }
            public function getRestingUntil(): ?DateTime {
                return $this->resting === null || $this->resting[1] === null ? null : new DateTime($this->resting[1]);
            }
            public function getId(): int {
                return 1;
            }
            public function getEntryDate(): ?DateTime {
                return $this->entry === null ? null : new DateTime($this->entry);
            }
            public function getExitDate(): ?DateTime {
                return $this->exit === null ? null : new DateTime($this->exit);
            }
        };
    }

    private function workedAt(string $date, string $start, string $end): TimeEntry {
        $minutes = (int)((strtotime("2026-01-01 $end") - strtotime("2026-01-01 $start")) / 60);
        $entry = $this->worked($date, $minutes < 0 ? $minutes + 1440 : $minutes);
        $entry->setStartTime(new DateTime('1970-01-01 ' . $start));
        $entry->setEndTime(new DateTime('1970-01-01 ' . $end));
        return $entry;
    }

    private function worked(string $date, int $minutes): TimeEntry {
        $entry = new TimeEntry();
        $entry->setDate(new DateTime($date));
        $entry->setWorkMinutes($minutes);
        return $entry;
    }

    private function absence(string $type, string $from, string $until, float $scope = 1.0): Absence {
        $absence = new Absence();
        $absence->setStatus(Absence::STATUS_APPROVED);
        $absence->setType($type);
        $absence->setStartDate(new DateTime($from));
        $absence->setEndDate(new DateTime($until));
        $absence->setScopeValue($scope);
        return $absence;
    }

    private function holiday(string $date, float $scope = 1.0): Holiday {
        $holiday = new Holiday();
        $holiday->setDate(new DateTime($date));
        $holiday->setScopeValue($scope);
        return $holiday;
    }
}
