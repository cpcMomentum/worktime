<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\Db\WorkSchedule;
use OCA\WorkTime\Db\WorkScheduleMapper;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\ValidationException;
use OCA\WorkTime\Service\WorkScheduleService;
use OCP\AppFramework\Db\DoesNotExistException;
use OCA\WorkTime\Service\UserTimeZone;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

/**
 * Vacation entitlement per year. Superseding #281 (which pinned the value to one
 * reference-date profile), #571 computes it zeitabschnittsweise across the
 * profiles valid in the year, weighted by scheduled working days — the legally
 * required pro-rata at a mid-year pensum change (BAG 19.03.2019 - 9 AZR 406/17).
 */
class WorkScheduleServiceTest extends TestCase {

    private WorkScheduleService $service;
    private WorkScheduleMapper $mapper;
    private EmployeeMapper $employeeMapper;
    private TimeEntryMapper $timeEntryMapper;

    protected function setUp(): void {
        $this->mapper = $this->createMock(WorkScheduleMapper::class);
        $this->employeeMapper = $this->createMock(EmployeeMapper::class);
        $this->timeEntryMapper = $this->createMock(TimeEntryMapper::class);

        $il10n = $this->createMock(IL10N::class);
        $il10n->method('t')->willReturnCallback(
            fn (string $text, array $params = []): string => vsprintf($text, $params)
        );

        $dateTimeZone = $this->createMock(UserTimeZone::class);
        $dateTimeZone->method('getTimeZone')->willReturn(new \DateTimeZone('UTC'));

        $this->service = new WorkScheduleService(
            $this->mapper,
            $this->employeeMapper,
            $this->timeEntryMapper,
            $this->createMock(CompanySettingsService::class),
            $this->createMock(AuditLogService::class),
            $this->createMock(LoggerInterface::class),
            $il10n,
            $dateTimeZone,
        );
    }

    private function employeeWithEntryDate(?string $entryDate): Employee {
        $e = new Employee();
        $e->setId(1);
        if ($entryDate !== null) {
            $e->setEntryDate(new DateTime($entryDate));
        }
        return $e;
    }

    /** @return array<string, float> */
    private function validHours(): array {
        return ['mon' => 8, 'tue' => 8, 'wed' => 8, 'thu' => 8, 'fri' => 8, 'sat' => 0, 'sun' => 0];
    }

    private function schedule(int $vacationDays): WorkSchedule {
        return $this->scheduleAt('2020-01-01', $vacationDays, 5);
    }

    /**
     * Build a profile with a given valid-from, full-year entitlement and number
     * of working days (the first $workingDays of Mon..Fri get 8h, the rest 0).
     */
    private function scheduleAt(string $validFrom, int $vacationDays, int $workingDays): WorkSchedule {
        $s = new WorkSchedule();
        $s->setEmployeeId(1);
        $s->setValidFrom(new DateTime($validFrom));
        $s->setVacationDays($vacationDays);
        $setters = ['setMonHours', 'setTueHours', 'setWedHours', 'setThuHours', 'setFriHours'];
        foreach ($setters as $i => $setter) {
            $s->$setter($i < $workingDays ? '8.00' : '0.00');
        }
        $s->setSatHours('0.00');
        $s->setSunHours('0.00');
        return $s;
    }

    /**
     * #571: a constant profile across the whole year yields exactly its own
     * full-year entitlement (regression guard — the blend must not distort the
     * simple case).
     */
    public function testConstantProfileYieldsItsOwnEntitlement(): void {
        $pastYear = (int)(new DateTime())->format('Y') - 1;
        $this->mapper->method('findByEmployeeAndDateRange')
            ->willReturn([$this->scheduleAt(($pastYear - 5) . '-01-01', 30, 5)]);

        $this->assertSame(30.0, $this->service->getVacationEntitlementForYear(1, $pastYear));
        $this->assertSame(30.0, $this->service->getVacationDaysForYear(1, $pastYear));
    }

    /**
     * #571: the core fix. A mid-year pensum change (4-day/24 in H1 -> full-time
     * 5-day/30 in H2) must produce the time-weighted blend (~27), NOT the
     * year-end profile's value (30) that the old reference-date logic returned.
     * BAG 19.03.2019 - 9 AZR 406/17.
     */
    public function testBlendsAcrossMidYearPensumChange(): void {
        $pastYear = (int)(new DateTime())->format('Y') - 1;
        $this->mapper->method('findByEmployeeAndDateRange')->willReturn([
            $this->scheduleAt($pastYear . '-01-01', 24, 4), // H1: 4-day week
            $this->scheduleAt($pastYear . '-07-01', 30, 5), // H2: full time
        ]);

        $entitlement = $this->service->getVacationEntitlementForYear(1, $pastYear);

        // Strictly between the two full-year values -> it is a blend, not a pick.
        $this->assertGreaterThan(24.0, $entitlement);
        $this->assertLessThan(30.0, $entitlement);
        // Half/half split lands at ~27; certainly not the old stichtag value 30.
        $this->assertEqualsWithDelta(27.0, $entitlement, 0.6);
        $this->assertSame(28.0, $this->service->getVacationDaysForYear(1, $pastYear));
    }

    /**
     * With no persisted schedule, buildSegments falls back to the default
     * profile (30 days, 5-day week), so the entitlement is the default.
     */
    public function testFallsBackToDefaultWhenNoScheduleExists(): void {
        $pastYear = (int)(new DateTime())->format('Y') - 1;

        $this->mapper->method('findByEmployeeAndDateRange')->willReturn([]);
        $this->mapper->method('findForDate')
            ->willThrowException(new DoesNotExistException('none'));

        $this->assertSame(30.0, $this->service->getVacationDaysForYear(1, $pastYear));
    }

    /**
     * #629: a single profile that starts mid-year (e.g. a new hire on 1 May with
     * a 28-day profile). The months before it have no profile; buildSegments must
     * extend that same profile back over the gap, NOT the synthetic 30-day
     * default. Otherwise the pro-rata sum (30 in the gap, 28 for the rest) lands
     * around 28.66 and rounds the entitlement up to a wrong 29. The uniform
     * profile must yield exactly its own full-year value.
     */
    public function testMidYearSingleProfileNotInflatedByGapDefault(): void {
        $pastYear = (int)(new DateTime())->format('Y') - 1;
        // No profile exists before valid_from, mirroring reality — so the old code
        // fell through to the synthetic 30-day default here.
        $this->mapper->method('findForDate')
            ->willThrowException(new DoesNotExistException('before first profile'));
        $this->mapper->method('findByEmployeeAndDateRange')
            ->willReturn([$this->scheduleAt($pastYear . '-05-01', 28, 5)]);

        $this->assertSame(28.0, $this->service->getVacationEntitlementForYear(1, $pastYear));
        $this->assertSame(28.0, $this->service->getVacationDaysForYear(1, $pastYear));
    }

    // ---------------------------------------------------------------------
    // #581: Anzeige-Profil bei zukünftigem Eintrittsdatum
    // ---------------------------------------------------------------------

    /**
     * #581: when a profile is active today it is used as-is for the display.
     */
    public function testGetDisplayScheduleReturnsActiveToday(): void {
        $this->mapper->method('findForDate')->willReturn($this->scheduleAt('2020-01-01', 25, 5));

        $this->assertSame(25, $this->service->getDisplaySchedule(1)->getVacationDays());
    }

    /**
     * #581: a not-yet-started employee (only future-dated profiles, e.g. entry
     * date ahead) must show their EARLIEST profile, not the synthetic 40h/30
     * default. This is the reported bug: the overview showed 30 until the entry
     * date was reached.
     */
    public function testGetDisplayScheduleFallsBackToEarliestFutureProfile(): void {
        $this->mapper->method('findForDate')
            ->willThrowException(new DoesNotExistException('no active profile today'));
        $this->mapper->method('findByEmployeeId')->willReturn([
            $this->scheduleAt('2099-06-01', 20, 4), // later
            $this->scheduleAt('2099-01-01', 12, 2), // earliest -> must win
        ]);

        $result = $this->service->getDisplaySchedule(1);

        $this->assertSame(12, $result->getVacationDays(), 'earliest profile must win, not the default 30');
        $this->assertSame('2099-01-01', $result->getValidFrom()->format('Y-m-d'));
    }

    /**
     * #581: an employee with no profile at all still falls back to the synthetic
     * default (40h / 30).
     */
    public function testGetDisplayScheduleFallsBackToDefaultWhenNoProfiles(): void {
        $this->mapper->method('findForDate')
            ->willThrowException(new DoesNotExistException('none'));
        $this->mapper->method('findByEmployeeId')->willReturn([]);

        $result = $this->service->getDisplaySchedule(1);

        $this->assertSame(30, $result->getVacationDays());
        $this->assertSame(40.0, (float)$result->getWeeklyHours());
    }

    // ---------------------------------------------------------------------
    // #590: Teilurlaub im Eintrittsjahr (nur Eintritt geklippt, nicht Austritt)
    // ---------------------------------------------------------------------

    // Entry mid-year: only the months from entry count.
    public function testEntryYearIsProrated(): void {
        $pastYear = (int)(new DateTime())->format('Y') - 1;
        $this->employeeMapper->method('find')
            ->willReturn($this->employeeWithEntryDate($pastYear . '-08-01'));
        $this->mapper->method('findByEmployeeAndDateRange')
            ->willReturn([$this->scheduleAt($pastYear . '-08-01', 30, 5)]);

        $result = $this->service->getVacationDaysForEntryYear(1, $pastYear);

        $this->assertGreaterThan(0, $result);
        $this->assertLessThan(30, $result);
        $this->assertEqualsWithDelta(13, $result, 1);
    }

    /**
     * #590: Eintritt am 1.1. -> voller Jahresanspruch (kein Klippen).
     */
    public function testJanuaryEntryYieldsFullYear(): void {
        $pastYear = (int)(new DateTime())->format('Y') - 1;
        $this->employeeMapper->method('find')
            ->willReturn($this->employeeWithEntryDate($pastYear . '-01-01'));
        $this->mapper->method('findByEmployeeAndDateRange')
            ->willReturn([$this->scheduleAt($pastYear . '-01-01', 30, 5)]);

        $this->assertSame(30.0, $this->service->getVacationDaysForEntryYear(1, $pastYear));
    }

    /**
     * #590: kein Eintrittsdatum -> kein Klippen -> voller Jahresanspruch.
     */
    public function testNoEntryDateYieldsFullYear(): void {
        $pastYear = (int)(new DateTime())->format('Y') - 1;
        $this->employeeMapper->method('find')
            ->willReturn($this->employeeWithEntryDate(null));
        $this->mapper->method('findByEmployeeAndDateRange')
            ->willReturn([$this->scheduleAt(($pastYear - 5) . '-01-01', 30, 5)]);

        $this->assertSame(30.0, $this->service->getVacationDaysForEntryYear(1, $pastYear));
    }

    // ---------------------------------------------------------------------
    // #453: Rückdatierung von Arbeitszeitprofilen
    // ---------------------------------------------------------------------

    /**
     * With no entry date and nothing approved, a far-past valid_from is allowed –
     * the old "first of current month" block is gone.
     */
    public function testCreateAllowsBackDatingWhenUnbounded(): void {
        $this->employeeMapper->method('find')->willReturn($this->employeeWithEntryDate(null));
        $this->timeEntryMapper->method('findLatestApprovedDate')->willReturn(null);
        $this->mapper->method('findByEmployeeId')->willReturn([]);
        // Post-insert sync reads the active schedule; fall back to the in-memory
        // default so the mock does not feed nulls into the Employee entity.
        $this->mapper->method('findForDate')->willThrowException(new DoesNotExistException('none'));
        $this->mapper->method('insert')->willReturnArgument(0);

        $result = $this->service->create(1, '2020-01-01', $this->validHours(), 30, 'admin');

        $this->assertSame('2020-01-01', $result->getValidFrom()->format('Y-m-d'));
    }

    /**
     * valid_from before the employee's entry date is rejected.
     */
    public function testCreateRejectsValidFromBeforeEntryDate(): void {
        $this->employeeMapper->method('find')->willReturn($this->employeeWithEntryDate('2026-01-01'));
        $this->timeEntryMapper->method('findLatestApprovedDate')->willReturn(null);
        $this->mapper->method('findByEmployeeId')->willReturn([]);
        $this->mapper->expects($this->never())->method('insert');

        try {
            $this->service->create(1, '2025-06-01', $this->validHours(), 30, 'admin');
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('validFrom'));
        }
    }

    /**
     * valid_from inside an already-approved period is rejected (its Soll would
     * change retroactively).
     */
    public function testCreateRejectsValidFromInsideApprovedPeriod(): void {
        $this->employeeMapper->method('find')->willReturn($this->employeeWithEntryDate(null));
        $this->timeEntryMapper->method('findLatestApprovedDate')->willReturn(new DateTime('2026-06-30'));
        $this->mapper->method('findByEmployeeId')->willReturn([]);
        $this->mapper->expects($this->never())->method('insert');

        try {
            $this->service->create(1, '2026-06-15', $this->validHours(), 30, 'admin');
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('validFrom'));
        }
    }

    /**
     * valid_from on the day after the last approved entry is allowed – approved
     * months stay untouched.
     */
    public function testCreateAllowsValidFromDayAfterLastApproved(): void {
        $this->employeeMapper->method('find')->willReturn($this->employeeWithEntryDate(null));
        $this->timeEntryMapper->method('findLatestApprovedDate')->willReturn(new DateTime('2026-06-30'));
        $this->mapper->method('findByEmployeeId')->willReturn([]);
        $this->mapper->method('findForDate')->willThrowException(new DoesNotExistException('none'));
        $this->mapper->method('insert')->willReturnArgument(0);

        $result = $this->service->create(1, '2026-07-01', $this->validHours(), 30, 'admin');

        $this->assertSame('2026-07-01', $result->getValidFrom()->format('Y-m-d'));
    }

    /**
     * #716: the "active today" schedule lookup (getDisplaySchedule) must ask for
     * the local calendar day, not the UTC one. Pin today via the seam and assert
     * findForDate is queried with exactly that date.
     */
    public function testDisplayScheduleUsesLocalToday(): void {
        $mapper = $this->createMock(WorkScheduleMapper::class);
        $il10n = $this->createMock(IL10N::class);
        $dtz = $this->createMock(UserTimeZone::class);
        $dtz->method('getTimeZone')->willReturn(new \DateTimeZone('UTC'));

        $service = new class(
            $mapper,
            $this->createMock(EmployeeMapper::class),
            $this->createMock(TimeEntryMapper::class),
            $this->createMock(CompanySettingsService::class),
            $this->createMock(AuditLogService::class),
            $this->createMock(LoggerInterface::class),
            $il10n,
            $dtz,
        ) extends WorkScheduleService {
            protected function today(): DateTime {
                return new DateTime('2026-09-20');
            }
        };

        $expected = new WorkSchedule();
        $expected->setEmployeeId(1);
        $mapper->expects($this->once())
            ->method('findForDate')
            ->with(1, $this->callback(
                static fn (DateTime $d): bool => $d->format('Y-m-d') === '2026-09-20'
            ))
            ->willReturn($expected);

        $this->assertSame($expected, $service->getDisplaySchedule(1));
    }

    /**
     * #739: today's target must come from the day-specific schedule value, not
     * a flat weekly average. A 30h/4-day part-timer has 0h on a scheduled
     * Wednesday — averaging weeklyHours / workingDaysPerWeek would wrongly
     * yield 7:30 for that day.
     */
    public function testGetTodayTargetMinutesUsesPerDayScheduleNotAverage(): void {
        $mapper = $this->createMock(WorkScheduleMapper::class);
        $il10n = $this->createMock(IL10N::class);
        $dtz = $this->createMock(UserTimeZone::class);
        $dtz->method('getTimeZone')->willReturn(new \DateTimeZone('UTC'));

        $service = new class(
            $mapper,
            $this->createMock(EmployeeMapper::class),
            $this->createMock(TimeEntryMapper::class),
            $this->createMock(CompanySettingsService::class),
            $this->createMock(AuditLogService::class),
            $this->createMock(LoggerInterface::class),
            $il10n,
            $dtz,
        ) extends WorkScheduleService {
            protected function today(): DateTime {
                return new DateTime('2026-09-23'); // Wednesday
            }
        };

        $schedule = new WorkSchedule();
        $schedule->setEmployeeId(1);
        $schedule->setMonHours('8.00');
        $schedule->setTueHours('8.00');
        $schedule->setWedHours('0.00');
        $schedule->setThuHours('8.00');
        $schedule->setFriHours('6.00');
        $schedule->setSatHours('0.00');
        $schedule->setSunHours('0.00');
        $mapper->method('findForDate')->willReturn($schedule);

        $this->assertSame(0, $service->getTodayTargetMinutes(1));

        $schedule->setWedHours('8.00');
        $this->assertSame(480, $service->getTodayTargetMinutes(1, new DateTime('2026-09-23')));
        $this->assertSame(0, $service->getTodayTargetMinutes(1, new DateTime('2026-09-24')));
    }

    // ---------------------------------------------------------------------
    // #579: normalizeDayHours() - strict Mon-Sun pattern for a new profile
    // ---------------------------------------------------------------------

    private function l10n(): IL10N {
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnCallback(
            fn (string $text, array $params = []): string => vsprintf($text, $params)
        );
        return $l;
    }

    /** @param array<mixed> $dayHours */
    private function assertDayHoursRejected(array $dayHours, float $max = 10.0): void {
        try {
            WorkScheduleService::normalizeDayHours($dayHours, $max, $this->l10n());
            $this->fail('ValidationException expected for ' . json_encode($dayHours));
        } catch (ValidationException $e) {
            $this->assertTrue($e->hasError('dayHours'));
        }
    }

    public function testNormalizeDayHoursRoundsToStoredPrecision(): void {
        $result = WorkScheduleService::normalizeDayHours(
            ['mon' => 7.333, 'tue' => '7.5', 'wed' => 0, 'thu' => 0.004, 'fri' => '10.004', 'sat' => '0', 'sun' => 0],
            10.0,
            $this->l10n(),
        );

        $this->assertSame(
            ['mon' => '7.33', 'tue' => '7.50', 'wed' => '0.00', 'thu' => '0.00', 'fri' => '10.00', 'sat' => '0.00', 'sun' => '0.00'],
            $result,
        );
    }

    public function testNormalizeDayHoursRejectsMissingDay(): void {
        $hours = $this->validHours();
        unset($hours['sun']);
        $this->assertDayHoursRejected($hours);
    }

    /** @return array<string, array{mixed}> */
    public static function nonNumericValues(): array {
        return [
            'empty string' => [''],
            'text' => ['abc'],
            'null' => [null],
            'bool' => [true],
            'array' => [[8]],
        ];
    }

    /** @dataProvider nonNumericValues */
    public function testNormalizeDayHoursRejectsNonNumericValue(mixed $value): void {
        $hours = $this->validHours();
        $hours['wed'] = $value;
        $this->assertDayHoursRejected($hours);
    }

    public function testNormalizeDayHoursRejectsNegativeValue(): void {
        $hours = $this->validHours();
        $hours['sat'] = -0.001;
        $this->assertDayHoursRejected($hours);
    }

    public function testNormalizeDayHoursRejectsValueAboveMax(): void {
        $hours = $this->validHours();
        $hours['mon'] = 10.01;
        $this->assertDayHoursRejected($hours, 10.0);
    }

    public function testNormalizeDayHoursRejectsZeroSum(): void {
        $this->assertDayHoursRejected(['mon' => 0, 'tue' => 0, 'wed' => 0, 'thu' => 0, 'fri' => 0, 'sat' => 0, 'sun' => 0]);
    }

    /** Values that round to 0 must not pass the sum check either. */
    public function testNormalizeDayHoursRejectsSumThatRoundsToZero(): void {
        $this->assertDayHoursRejected(['mon' => 0.004, 'tue' => 0.004, 'wed' => 0, 'thu' => 0, 'fri' => 0, 'sat' => 0, 'sun' => 0]);
    }

    public function testEffectiveMaxDailyHoursFallsBackToDefault(): void {
        $settings = $this->createMock(CompanySettingsService::class);
        $settings->method('getMaxDailyHours')->willReturn(0.0);
        $service = new WorkScheduleService(
            $this->mapper,
            $this->employeeMapper,
            $this->timeEntryMapper,
            $settings,
            $this->createMock(AuditLogService::class),
            $this->createMock(LoggerInterface::class),
            $this->l10n(),
            $this->createMock(UserTimeZone::class),
        );

        $this->assertSame(10.0, $service->getEffectiveMaxDailyHours());
    }

    private function holiday(string $date, float $scope): \OCA\WorkTime\Db\Holiday {
        $h = new \OCA\WorkTime\Db\Holiday();
        $h->setDate(new DateTime($date));
        $h->setScopeValue($scope);
        return $h;
    }

    /** @return \OCA\WorkTime\Db\Holiday[] */
    private function christmas2026(float $specialDayScope): array {
        return [
            $this->holiday('2026-12-24', $specialDayScope),
            $this->holiday('2026-12-25', 1.0),
            $this->holiday('2026-12-26', 1.0),
            $this->holiday('2026-12-31', $specialDayScope),
        ];
    }

    /** Der gemeldete Fall: Heiligabend und Silvester ganz frei, 22.–31.12. sind 5 Tage. */
    public function testCountWorkingDaysSkipsHolidaysAndFullSpecialDays(): void {
        $this->mapper->method('findByEmployeeAndDateRange')->willReturn([$this->scheduleAt('2020-01-01', 30, 5)]);

        $days = $this->service->countWorkingDays(1, new DateTime('2026-12-22'), new DateTime('2026-12-31'), $this->christmas2026(1.0));

        $this->assertEqualsWithDelta(5.0, $days, 0.0001);
    }

    public function testCountWorkingDaysCountsHalfSpecialDaysAsHalf(): void {
        $this->mapper->method('findByEmployeeAndDateRange')->willReturn([$this->scheduleAt('2020-01-01', 30, 5)]);

        $days = $this->service->countWorkingDays(1, new DateTime('2026-12-22'), new DateTime('2026-12-31'), $this->christmas2026(0.5));

        $this->assertEqualsWithDelta(6.0, $days, 0.0001);
    }

    /** Teilzeit Mo–Do: der Freitag zählt nicht. */
    public function testCountWorkingDaysFollowsPartTimeSchedule(): void {
        $this->mapper->method('findByEmployeeAndDateRange')->willReturn([$this->scheduleAt('2020-01-01', 24, 4)]);

        $days = $this->service->countWorkingDays(1, new DateTime('2026-11-02'), new DateTime('2026-11-06'), []);

        $this->assertEqualsWithDelta(4.0, $days, 0.0001);
    }

    /** 24.12. und 31.12. halb, 25.12. Freitag ganz, 26.12. Samstag gar nicht. */
    public function testCountHolidayDaysOnlyCountsScheduledDays(): void {
        $this->mapper->method('findByEmployeeAndDateRange')->willReturn([$this->scheduleAt('2020-01-01', 30, 5)]);

        $days = $this->service->countHolidayDays(1, new DateTime('2026-12-01'), new DateTime('2026-12-31'), $this->christmas2026(0.5));

        $this->assertEqualsWithDelta(2.0, $days, 0.0001);
    }

    /** Der gemeldete Fall: Ostersonntag senkt das Soll nicht und zählt deshalb nicht mit. */
    public function testCountHolidayDaysIgnoresSunday(): void {
        $this->mapper->method('findByEmployeeAndDateRange')->willReturn([$this->scheduleAt('2020-01-01', 30, 5)]);
        $easter = [$this->holiday('2026-04-03', 1.0), $this->holiday('2026-04-05', 1.0), $this->holiday('2026-04-06', 1.0)];

        $days = $this->service->countHolidayDays(1, new DateTime('2026-04-01'), new DateTime('2026-04-30'), $easter);

        $this->assertEqualsWithDelta(2.0, $days, 0.0001);
    }

    /** Teilzeit Mo–Do: ein Feiertag am Freitag senkt das Soll nicht. */
    public function testCountHolidayDaysFollowsPartTimeSchedule(): void {
        $this->mapper->method('findByEmployeeAndDateRange')->willReturn([$this->scheduleAt('2020-01-01', 24, 4)]);

        $days = $this->service->countHolidayDays(1, new DateTime('2026-11-02'), new DateTime('2026-11-06'), [$this->holiday('2026-11-06', 1.0)]);

        $this->assertEqualsWithDelta(0.0, $days, 0.0001);
    }

    /** Mo–Do-Profil: freier Freitag, ganzer Feiertag (Fr 25.12.) und halber Feiertag (Do 24.12.). */
    public function testGetWorkingDayValuesPerDate(): void {
        $this->mapper->method('findByEmployeeAndDateRange')->willReturn([$this->scheduleAt('2020-01-01', 24, 4)]);

        $values = $this->service->getWorkingDayValues(1, new DateTime('2026-12-21'), new DateTime('2026-12-28'), $this->christmas2026(0.5));

        $this->assertEqualsWithDelta(1.0, $values['2026-12-21'], 0.0001);
        $this->assertEqualsWithDelta(1.0, $values['2026-12-23'], 0.0001);
        $this->assertEqualsWithDelta(0.5, $values['2026-12-24'], 0.0001);
        $this->assertArrayNotHasKey('2026-12-25', $values);
        $this->assertArrayNotHasKey('2026-12-26', $values);
        $this->assertArrayNotHasKey('2026-12-27', $values);
        $this->assertEqualsWithDelta(1.0, $values['2026-12-28'], 0.0001);
    }

    public function testGetWorkingDayValuesDropsFreeWeekday(): void {
        $this->mapper->method('findByEmployeeAndDateRange')->willReturn([$this->scheduleAt('2020-01-01', 24, 4)]);

        $values = $this->service->getWorkingDayValues(1, new DateTime('2026-11-02'), new DateTime('2026-11-08'), []);

        $this->assertSame(['2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05'], array_keys($values));
    }

    public function testWorkingDayValuesSumEqualsCountWorkingDays(): void {
        $this->mapper->method('findByEmployeeAndDateRange')->willReturn([$this->scheduleAt('2020-01-01', 30, 5)]);
        $start = new DateTime('2026-12-01');
        $end = new DateTime('2026-12-31');
        $holidays = $this->christmas2026(0.5);

        $values = $this->service->getWorkingDayValues(1, $start, $end, $holidays);

        $this->assertEqualsWithDelta($this->service->countWorkingDays(1, $start, $end, $holidays), array_sum($values), 0.0001);
    }

    public function testGetWorkingDayValuesFollowsProfileChangeMidRange(): void {
        $this->mapper->method('findByEmployeeAndDateRange')->willReturn([
            $this->scheduleAt('2020-01-01', 30, 5),
            $this->scheduleAt('2026-11-09', 24, 4),
        ]);

        $values = $this->service->getWorkingDayValues(1, new DateTime('2026-11-02'), new DateTime('2026-11-15'), []);

        $this->assertSame([
            '2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05', '2026-11-06',
            '2026-11-09', '2026-11-10', '2026-11-11', '2026-11-12',
        ], array_keys($values));
        $this->assertSame(9.0, $this->service->countWorkingDays(1, new DateTime('2026-11-02'), new DateTime('2026-11-15'), []));
    }

    public function testGetWorkingDayValuesExtendsEarliestProfileOverLeadingGap(): void {
        $this->mapper->method('findByEmployeeAndDateRange')->willReturn([$this->scheduleAt('2026-11-09', 24, 4)]);

        $values = $this->service->getWorkingDayValues(1, new DateTime('2026-11-02'), new DateTime('2026-11-15'), []);

        $this->assertSame([
            '2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05',
            '2026-11-09', '2026-11-10', '2026-11-11', '2026-11-12',
        ], array_keys($values));
    }

    private function holidayOn(string $date, float $scope): \OCA\WorkTime\Db\Holiday {
        $holiday = new \OCA\WorkTime\Db\Holiday();
        $holiday->setDate(new DateTime($date));
        $holiday->setScopeValue($scope);
        return $holiday;
    }

    public function testApplyHolidaysLeavesNormalDayUntouched(): void {
        $this->assertSame(480, WorkScheduleService::applyHolidays(480, new DateTime('2026-11-06'), [$this->holidayOn('2026-11-04', 1.0)]));
    }

    public function testApplyHolidaysFullHolidayIsZero(): void {
        $this->assertSame(0, WorkScheduleService::applyHolidays(480, new DateTime('2026-11-04'), [$this->holidayOn('2026-11-04', 1.0)]));
    }

    public function testApplyHolidaysHalfHolidayIsHalf(): void {
        $this->assertSame(240, WorkScheduleService::applyHolidays(480, new DateTime('2026-11-05'), [$this->holidayOn('2026-11-05', 0.5)]));
        $this->assertSame(263, WorkScheduleService::applyHolidays(525, new DateTime('2026-11-05'), [$this->holidayOn('2026-11-05', 0.5)]));
    }

    public function testApplyHolidaysUsesLargestScopeWhenTwoHolidaysShareADate(): void {
        $date = new DateTime('2026-11-05');
        $this->assertSame(0, WorkScheduleService::applyHolidays(480, $date, [$this->holidayOn('2026-11-05', 1.0), $this->holidayOn('2026-11-05', 0.5)]));
        $this->assertSame(0, WorkScheduleService::applyHolidays(480, $date, [$this->holidayOn('2026-11-05', 0.5), $this->holidayOn('2026-11-05', 1.0)]));
    }

    public function testApplyHolidaysKeepsZeroScheduledDayAtZero(): void {
        $this->assertSame(0, WorkScheduleService::applyHolidays(0, new DateTime('2026-11-07'), [$this->holidayOn('2026-11-07', 0.5)]));
    }

    /** @return list<float> */
    private function weeklyHoursInMarch(WorkSchedule ...$schedules): array {
        return $this->weeklyHoursInMarchFor(new Employee(), ...$schedules);
    }

    /** @return list<float> */
    private function weeklyHoursInMarchFor(Employee $employee, WorkSchedule ...$schedules): array {
        $employee->setId(1);
        $this->mapper->method('findForDate')->willThrowException(new DoesNotExistException('none'));
        $this->mapper->method('findByEmployeeAndDateRange')->willReturnCallback(
            static fn (int $id, DateTime $start, DateTime $end): array => array_values(array_filter($schedules, static fn (WorkSchedule $s): bool => $s->getValidFrom() <= $end))
        );
        return $this->service->getWeeklyHoursForPeriod($employee, new DateTime('2026-03-01'), new DateTime('2026-03-31'));
    }

    public function testWeeklyHoursOfAnUnchangedProfile(): void {
        $this->assertSame([32.0], $this->weeklyHoursInMarch($this->scheduleAt('2025-01-01', 30, 4)));
    }

    public function testWeeklyHoursShowAChangeWithinTheMonth(): void {
        $this->assertSame([40.0, 32.0, 40.0], $this->weeklyHoursInMarch(
            $this->scheduleAt('2025-01-01', 30, 5), $this->scheduleAt('2026-03-10', 30, 4), $this->scheduleAt('2026-03-20', 30, 5)
        ));
    }

    public function testWeeklyHoursIgnoreAProfileThatOnlyChangesTheVacationDays(): void {
        $this->assertSame([40.0], $this->weeklyHoursInMarch($this->scheduleAt('2025-01-01', 30, 5), $this->scheduleAt('2026-03-10', 28, 5)));
    }

    public function testWeeklyHoursOfAMidMonthStartAreNotTheFallbackProfile(): void {
        $this->assertSame([16.0], $this->weeklyHoursInMarch($this->scheduleAt('2026-03-15', 30, 2)));
    }

    public function testNoWeeklyHoursOutsideTheEmployment(): void {
        $later = new Employee();
        $later->setEntryDate(new DateTime('2026-04-01'));
        $this->assertSame([], $this->weeklyHoursInMarchFor($later, $this->scheduleAt('2026-04-01', 30, 2)));

        $gone = new Employee();
        $gone->setExitDate(new DateTime('2026-02-28'));
        $this->assertSame([], $this->weeklyHoursInMarchFor($gone, $this->scheduleAt('2025-01-01', 30, 5)));
    }

    public function testWeeklyHoursIgnoreAProfileAfterTheExitDate(): void {
        $employee = new Employee();
        $employee->setExitDate(new DateTime('2026-03-10'));

        $this->assertSame([40.0], $this->weeklyHoursInMarchFor($employee, $this->scheduleAt('2025-01-01', 30, 5), $this->scheduleAt('2026-03-20', 30, 4)));
    }

    public function testWeeklyHoursCarryNoFloatNoise(): void {
        $schedule = $this->scheduleAt('2025-01-01', 30, 5);
        foreach (['setMonHours', 'setTueHours', 'setWedHours', 'setThuHours', 'setFriHours'] as $setter) {
            $schedule->$setter('7.70');
        }
        $this->assertSame([38.5], $this->weeklyHoursInMarch($schedule));
    }
}
