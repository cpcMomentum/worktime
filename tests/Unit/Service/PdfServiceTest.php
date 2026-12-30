<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Db\ProjectMapper;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Pdf\ReportPdf;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\PdfService;
use OCA\WorkTime\Service\WorkScheduleService;
use OCP\Files\IRootFolder;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;
use Smalot\PdfParser\Parser;
use ReflectionMethod;

/**
 * Covers the gap-free day overview of the monthly PDF report (#318):
 * absences shown in the day row, holidays, weekends and blank workdays.
 */
class PdfServiceTest extends TestCase {

    private const EXPORT_HEADINGS = 'DatumZeitProjektKundeMitarbeiterStundenTätigkeit';

    private PdfService $service;
    private ReflectionMethod $buildDayRows;
    private ReflectionMethod $buildDayRowsBetween;

    protected function setUp(): void {
        $this->service = new PdfService(
            $this->createMock(CompanySettingsService::class),
            $this->createMock(IRootFolder::class),
            $this->createMock(ProjectMapper::class),
            $this->createMock(WorkScheduleService::class),
            $this->l10n('de', 'de_DE'),
        );
        $this->buildDayRows = new ReflectionMethod(PdfService::class, 'buildDayRows');
        $this->buildDayRows->setAccessible(true);
        $this->buildDayRowsBetween = new ReflectionMethod(PdfService::class, 'buildDayRowsBetween');
        $this->buildDayRowsBetween->setAccessible(true);
    }

    /** IL10N double backed by the shipped catalog; German returns the source strings. */
    private function l10n(string $lang, string $locale): IL10N {
        $catalog = $lang === 'de'
            ? []
            : json_decode((string)file_get_contents(__DIR__ . "/../../../l10n/$lang.json"), true)['translations'];
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnCallback(
            static fn (string $text, $params = []) => vsprintf($catalog[$text] ?? $text, (array)$params)
        );
        $l->method('getLanguageCode')->willReturn($lang);
        $l->method('getLocaleCode')->willReturn($locale);
        return $l;
    }

    /**
     * @return array<string, array<int, array<string, mixed>>> day (d.m.Y) => rows,
     *   with the date carried forward across multi-row days.
     */
    private function rowsByDay(array $timeEntries, array $absences, array $holidays, int $year, int $month, array $projectNames = []): array {
        $rows = $this->buildDayRows->invoke($this->service, $timeEntries, $absences, $holidays, $year, $month, $projectNames);
        $byDay = [];
        $current = null;
        foreach ($rows as $row) {
            if ($row['date'] !== '') {
                $current = $row['date'];
            }
            $byDay[$current][] = $row;
        }
        return $byDay;
    }

    /**
     * Same as rowsByDay() but for an arbitrary [start, end] range (#102).
     */
    private function rowsByDayBetween(array $timeEntries, array $absences, array $holidays, string $start, string $end, array $projectNames = []): array {
        $rows = $this->buildDayRowsBetween->invoke(
            $this->service, $timeEntries, $absences, $holidays, new DateTime($start), new DateTime($end), $projectNames
        );
        $byDay = [];
        $current = null;
        foreach ($rows as $row) {
            if ($row['date'] !== '') {
                $current = $row['date'];
            }
            $byDay[$current][] = $row;
        }
        return $byDay;
    }

    public function testRangeSpanningMonthBoundaryIsGapFree(): void {
        // 30.05.–02.06.2026: a custom period crossing the month boundary must
        // produce exactly one (and only one) day group per calendar day (#102).
        $entries = [$this->entry('2026-06-01', '09:00', '16:45', 30, 435, 7, 'Bugfixing')];

        $byDay = $this->rowsByDayBetween($entries, [], [], '2026-05-30', '2026-06-02', [7 => 'Mobile App']);

        $this->assertSame(['30.05.2026', '31.05.2026', '01.06.2026', '02.06.2026'], array_keys($byDay));
        $row = $byDay['01.06.2026'][0];
        $this->assertSame('09:00', $row['start']);
        $this->assertSame('Mobile App', $row['project']);
    }

    public function testSummaryShowsTheExpenseAllowance(): void {
        $line = new ReflectionMethod(PdfService::class, 'expenseAllowanceLine');
        $line->setAccessible(true);

        $this->assertSame(['Tage außer Haus:', '3', 'Spesen (Euro):', '84,50'], $line->invoke($this->service, ['expenseAllowance' => ['days' => 3, 'amount' => 84.5]]));
        $this->assertSame(['Tage außer Haus:', '1', 'Spesen (Euro):', '0,00'], $line->invoke($this->service, ['expenseAllowance' => ['days' => 1, 'amount' => 0.0]]));
        $this->assertNull($line->invoke($this->service, ['expenseAllowance' => ['days' => 0, 'amount' => 0.0]]));
        $this->assertNull($line->invoke($this->service, ['expenseAllowance' => null]));
        $this->assertNull($line->invoke($this->service, []));
    }

    public function testEmergencyWorkOnVacationDayIsMarkedAndVacationShown(): void {
        // #626: Notarbeit an einem vollen genehmigten Urlaubstag — der Eintrag wird
        // als Notarbeit (ausstehende Freigabe) markiert, und die Urlaubszeile bleibt
        // sichtbar, damit "Urlaub + Notarbeit" im Report unterscheidbar ist.
        $entry = $this->entry('2026-06-01', '18:00', '20:00', 0, 120, null, 'Server-Ausfall');
        $entry->setIsEmergency(1);
        $entry->setEmergencyApproved(0);
        $vacation = $this->absence('vacation', '2026-06-01', '2026-06-01', 'approved', 1.0);

        $rows = $this->rowsByDay([$entry], [$vacation], [], 2026, 6)['01.06.2026'];

        $this->assertStringContainsString('Notarbeit', $rows[0]['note']);
        $this->assertStringContainsString('wartet auf Freigabe', $rows[0]['note']);
        $this->assertStringContainsString('Server-Ausfall', $rows[0]['note']);
        $notes = array_map(static fn ($r) => $r['note'], $rows);
        $this->assertNotEmpty(array_filter($notes, static fn ($n) => str_contains($n, 'Urlaub')));
    }

    private function entry(string $date, string $start, string $end, int $break, int $work, ?int $projectId, string $desc): TimeEntry {
        $e = new TimeEntry();
        $e->setDate(new DateTime($date));
        $e->setStartTime(new DateTime("$date $start"));
        $e->setEndTime(new DateTime("$date $end"));
        $e->setBreakMinutes($break);
        $e->setWorkMinutes($work);
        $e->setProjectId($projectId);
        $e->setDescription($desc);
        return $e;
    }

    private function absence(string $type, string $start, string $end, string $status, float $scope = 1.0): Absence {
        $a = new Absence();
        $a->setType($type);
        $a->setStartDate(new DateTime($start));
        $a->setEndDate(new DateTime($end));
        $a->setStatus($status);
        $a->setScopeValue($scope);
        return $a;
    }

    private function holiday(string $date, string $name): Holiday {
        $h = new Holiday();
        $h->setDate(new DateTime($date));
        $h->setName($name);
        return $h;
    }

    public function testOverviewIsGapFreeWithOneEntryPerCalendarDay(): void {
        // June 2026 has 30 days; with no data every day must still produce a row.
        $byDay = $this->rowsByDay([], [], [], 2026, 6);

        $this->assertCount(30, $byDay);
        $this->assertArrayHasKey('01.06.2026', $byDay);
        $this->assertArrayHasKey('30.06.2026', $byDay);
    }

    public function testFullDayAbsenceShowsTypeInTheDayRow(): void {
        // Vacation 08.–10.06. with no bookings on those days.
        $absences = [$this->absence(Absence::TYPE_VACATION, '2026-06-08', '2026-06-10', Absence::STATUS_APPROVED)];

        $byDay = $this->rowsByDay([], $absences, [], 2026, 6);

        foreach (['08.06.2026', '09.06.2026', '10.06.2026'] as $day) {
            $this->assertCount(1, $byDay[$day]);
            $this->assertSame('Urlaub', $byDay[$day][0]['note']);
            $this->assertSame('-', $byDay[$day][0]['start']);
        }
    }

    public function testPaidAbsenceDayShowsTheCreditedHours(): void {
        $vacation = $this->absence('vacation', '2026-06-01', '2026-06-02', 'approved', 1.0);

        $rows = $this->buildDayRowsBetween->invoke(
            $this->service, [], [$vacation], [], new DateTime('2026-06-01'), new DateTime('2026-06-02'), [], ['2026-06-01' => 252]
        );

        $this->assertSame('4:12 Std.', $rows[0]['work']);
        $this->assertSame('-', $rows[0]['start']);
        $this->assertSame('-', $rows[1]['work'], 'Tag ohne Gutschrift behält den Strich');
    }

    public function testHalfDayAbsenceMarkerRowCarriesTheCredit(): void {
        $entries = [$this->entry('2026-06-01', '08:00', '12:00', 0, 240, null, '')];
        $vacation = $this->absence('vacation', '2026-06-01', '2026-06-01', 'approved', 0.5);

        $rows = $this->buildDayRowsBetween->invoke(
            $this->service, $entries, [$vacation], [], new DateTime('2026-06-01'), new DateTime('2026-06-01'), [], ['2026-06-01' => 240]
        );

        $this->assertSame(['4:00 Std.', '4:00 Std.'], array_column($rows, 'work'));
    }

    public function testBookingShowsTimesAndProject(): void {
        $entries = [$this->entry('2026-06-01', '08:00', '16:00', 30, 450, 2, 'Arbeit')];

        $byDay = $this->rowsByDay($entries, [], [], 2026, 6, [2 => 'Projekt X']);

        $row = $byDay['01.06.2026'][0];
        $this->assertSame('08:00', $row['start']);
        $this->assertSame('Projekt X', $row['project']);
        $this->assertSame('Arbeit', $row['note']);
    }

    public function testHalfDayAbsenceAddsMarkerRowAlongsideBooking(): void {
        // Morning work + afternoon compensatory leave on the same day.
        $entries = [$this->entry('2026-06-15', '08:00', '12:00', 0, 240, null, 'Vormittag')];
        $absences = [$this->absence(Absence::TYPE_COMPENSATORY, '2026-06-15', '2026-06-15', Absence::STATUS_APPROVED, 0.5)];

        $byDay = $this->rowsByDay($entries, $absences, [], 2026, 6);

        $this->assertCount(2, $byDay['15.06.2026']);
        $this->assertSame('Vormittag', $byDay['15.06.2026'][0]['note']);
        $this->assertSame('Freizeitausgleich (halber Tag)', $byDay['15.06.2026'][1]['note']);
        $this->assertSame('-', $byDay['15.06.2026'][1]['start']);
    }

    public function testFullDayAbsenceWithBookingDoesNotAddMarkerRow(): void {
        // Contradictory data (full work + full-day vacation): show only the
        // booking, no confusing "worked + absent" marker row.
        $entries = [$this->entry('2026-06-09', '08:00', '17:00', 30, 480, null, 'Projektarbeit')];
        $absences = [$this->absence(Absence::TYPE_VACATION, '2026-06-09', '2026-06-09', Absence::STATUS_APPROVED)];

        $byDay = $this->rowsByDay($entries, $absences, [], 2026, 6);

        $this->assertCount(1, $byDay['09.06.2026']);
        $this->assertSame('Projektarbeit', $byDay['09.06.2026'][0]['note']);
    }

    public function testRejectedAbsenceIsIgnored(): void {
        // 22.06.2026 is a Monday; a rejected absence must not appear, leaving a
        // blank workday row (empty time cells, not dashes).
        $absences = [$this->absence(Absence::TYPE_VACATION, '2026-06-22', '2026-06-22', Absence::STATUS_REJECTED)];

        $byDay = $this->rowsByDay([], $absences, [], 2026, 6);

        $this->assertCount(1, $byDay['22.06.2026']);
        $this->assertSame('', $byDay['22.06.2026'][0]['note']);
        $this->assertSame('', $byDay['22.06.2026'][0]['start']);
    }

    public function testCancelledAbsenceIsIgnored(): void {
        // Like a rejected absence, a cancelled one must not appear in the day row.
        $absences = [$this->absence(Absence::TYPE_VACATION, '2026-06-22', '2026-06-22', Absence::STATUS_CANCELLED)];

        $byDay = $this->rowsByDay([], $absences, [], 2026, 6);

        $this->assertCount(1, $byDay['22.06.2026']);
        $this->assertSame('', $byDay['22.06.2026'][0]['note']);
        $this->assertSame('', $byDay['22.06.2026'][0]['start']);
    }

    public function testPendingAbsenceIsShown(): void {
        // A still-pending (planned) absence is intentionally visible in the
        // overview — only rejected/cancelled ones are filtered out.
        $absences = [$this->absence(Absence::TYPE_VACATION, '2026-06-22', '2026-06-22', Absence::STATUS_PENDING)];

        $byDay = $this->rowsByDay([], $absences, [], 2026, 6);

        $this->assertSame('Urlaub', $byDay['22.06.2026'][0]['note']);
        $this->assertSame('-', $byDay['22.06.2026'][0]['start']);
    }

    /**
     * @param array<string, float>|null $workingDayValues
     * @return array<string, string> d.m.Y => note of the first row
     */
    private function notesForRange(array $absences, array $holidays, string $start, string $end, ?array $workingDayValues): array {
        $rows = $this->buildDayRowsBetween->invoke(
            $this->service, [], $absences, $holidays, new DateTime($start), new DateTime($end), [], [], $workingDayValues
        );
        return array_column($rows, 'note', 'date');
    }

    /** @return array<string, float> Mo 15.06. bis So 21.06.2026, Mittwoch ganzer und Donnerstag halber Feiertag */
    private function weekValues(float $friday = 1.0): array {
        return [
            '2026-06-15' => 1.0, '2026-06-16' => 1.0, '2026-06-17' => 0.0, '2026-06-18' => 0.5,
            '2026-06-19' => $friday, '2026-06-20' => 0.0, '2026-06-21' => 0.0,
        ];
    }

    public function testVacationOverWeekendSkipsWeekendAndFullHoliday(): void {
        $vacation = [$this->absence(Absence::TYPE_VACATION, '2026-06-15', '2026-06-21', Absence::STATUS_APPROVED)];
        $holidays = [$this->holiday('2026-06-17', 'Testfeiertag')];

        $notes = $this->notesForRange($vacation, $holidays, '2026-06-15', '2026-06-21', $this->weekValues());

        $this->assertSame('Urlaub', $notes['15.06.2026']);
        $this->assertSame('Urlaub', $notes['16.06.2026']);
        $this->assertSame('Feiertag: Testfeiertag', $notes['17.06.2026']);
        $this->assertSame('Urlaub', $notes['19.06.2026']);
        $this->assertSame('', $notes['20.06.2026']);
        $this->assertSame('', $notes['21.06.2026']);
    }

    public function testVacationOnHalfHolidayStaysMarked(): void {
        $vacation = [$this->absence(Absence::TYPE_VACATION, '2026-06-15', '2026-06-21', Absence::STATUS_APPROVED)];
        $holidays = [$this->holiday('2026-06-18', 'Heiligabend')];

        $notes = $this->notesForRange($vacation, $holidays, '2026-06-15', '2026-06-21', $this->weekValues());

        $this->assertSame('Urlaub', $notes['18.06.2026']);
    }

    public function testVacationSkipsScheduleFreeWeekday(): void {
        $vacation = [$this->absence(Absence::TYPE_VACATION, '2026-06-15', '2026-06-21', Absence::STATUS_APPROVED)];

        $notes = $this->notesForRange($vacation, [], '2026-06-15', '2026-06-21', $this->weekValues(0.0));

        $this->assertSame('Urlaub', $notes['16.06.2026']);
        $this->assertSame('', $notes['19.06.2026']);
    }

    public function testSickLeaveFollowsTheSameRule(): void {
        $sick = [$this->absence(Absence::TYPE_SICK, '2026-06-19', '2026-06-21', Absence::STATUS_APPROVED)];

        $notes = $this->notesForRange($sick, [], '2026-06-15', '2026-06-21', $this->weekValues());

        $this->assertNotSame('', $notes['19.06.2026']);
        $this->assertSame('', $notes['20.06.2026']);
        $this->assertSame('', $notes['21.06.2026']);
    }

    public function testWithoutWorkingDayMapAbsenceFallsBackToWeekdaysWithoutHolidays(): void {
        $vacation = [$this->absence(Absence::TYPE_VACATION, '2026-06-15', '2026-06-21', Absence::STATUS_APPROVED)];
        $holidays = [$this->holiday('2026-06-17', 'Testfeiertag')];

        $notes = $this->notesForRange($vacation, $holidays, '2026-06-15', '2026-06-21', null);

        $this->assertSame('Urlaub', $notes['16.06.2026']);
        $this->assertSame('Feiertag: Testfeiertag', $notes['17.06.2026']);
        $this->assertSame('Urlaub', $notes['19.06.2026']);
        $this->assertSame('', $notes['20.06.2026']);
        $this->assertSame('', $notes['21.06.2026']);
    }

    public function testHolidayShowsLabel(): void {
        $holidays = [$this->holiday('2026-06-18', 'Testfeiertag')];

        $byDay = $this->rowsByDay([], [], $holidays, 2026, 6);

        $this->assertSame('Feiertag: Testfeiertag', $byDay['18.06.2026'][0]['note']);
        $this->assertSame('-', $byDay['18.06.2026'][0]['start']);
    }

    public function testWeekendRowHasDashesAndNoLabel(): void {
        // 06.06.2026 is a Saturday: dashes, empty note, grey fill.
        $byDay = $this->rowsByDay([], [], [], 2026, 6);

        $row = $byDay['06.06.2026'][0];
        $this->assertSame('-', $row['start']);
        $this->assertSame('', $row['note']);
        $this->assertTrue($row['fill']);
    }

    public function testEnglishDayRowsAreTranslated(): void {
        $english = $this->l10n('en', 'en_US');
        $absences = [$this->absence(Absence::TYPE_COMPENSATORY, '2026-06-15', '2026-06-15', Absence::STATUS_APPROVED, 0.5)];
        $entries = [$this->entry('2026-06-15', '08:00', '12:00', 0, 240, null, 'Morning')];
        $holidays = [$this->holiday('2026-06-18', 'Test holiday')];

        // The language is chosen per report; generating once switches the service to English.
        $this->service->generateMonthlyReport($this->employee(), 2026, 6, [], [], [], $this->stats(), null, $english);
        $byDay = $this->rowsByDay($entries, $absences, $holidays, 2026, 6);

        $this->assertArrayHasKey('Jun 18, 2026', $byDay);
        $this->assertSame('Thu', $byDay['Jun 18, 2026'][0]['day']);
        $this->assertSame('Public holiday: Test holiday', $byDay['Jun 18, 2026'][0]['note']);
        $this->assertStringEndsWith('(half day)', $byDay['Jun 15, 2026'][1]['note']);
        $this->assertStringNotContainsString('Freizeitausgleich', $byDay['Jun 15, 2026'][1]['note']);
    }

    public function testEnglishMonthlyPdfContainsNoGermanFixedText(): void {
        $employee = $this->employee();
        $employee->setFirstName('Lea');
        $employee->setLastName('Test');
        $absences = [$this->absence(Absence::TYPE_VACATION, '2026-06-08', '2026-06-09', Absence::STATUS_APPROVED)];
        $absences[0]->setDays('2.00');
        $approval = ['submittedBy' => $employee, 'submittedAt' => new DateTime('2026-07-01 09:00'), 'approvedBy' => $employee, 'approvedAt' => new DateTime('2026-07-02 10:30')];

        $text = $this->pdfText($this->service->generateMonthlyReport(
            $employee, 2026, 6, [], $absences, [], $this->stats(), $approval, $this->l10n('en', 'en_US')
        ));

        foreach (['Timesheet', 'June 2026', 'Summary', 'Working days in month:', 'Approval record', 'Vacation', 'Place, date'] as $english) {
            $this->assertStringContainsString($english, $text);
        }
        foreach (['Arbeitszeitnachweis', 'Zusammenfassung', 'Arbeitstage', 'Mitarbeiter', 'Bemerkung', 'Urlaub', 'Genehmigt', 'Std.', 'Tage', 'Uhr'] as $german) {
            $this->assertStringNotContainsString($german, $text);
        }
    }

    public function testMonthlyReportUsesTheWorkingDayValuesOfTheStatistics(): void {
        $vacation = [$this->absence(Absence::TYPE_VACATION, '2026-06-15', '2026-06-15', Absence::STATUS_APPROVED)];
        $generate = fn (array $stats): int => substr_count($this->pdfText($this->service->generateMonthlyReport(
            $this->employee(), 2026, 6, [], $vacation, [], $stats
        )), 'Urlaub');

        $empty = $generate($this->stats() + ['workingDayValues' => []]);
        $marked = $generate($this->stats() + ['workingDayValues' => ['2026-06-15' => 1.0]]);
        $fallback = $generate($this->stats());

        $this->assertSame($empty + 1, $marked, 'Karte mit Wert für den Tag markiert die Tageszeile');
        $this->assertSame($marked, $fallback, 'Ohne Karte gilt Mo-Fr, der Montag bleibt markiert');
    }

    public function testGermanStaysTheDefaultLanguage(): void {
        $this->service->generateMonthlyReport($this->employee(), 2026, 6, [], [], [], $this->stats(), null, $this->l10n('en', 'en_US'));

        // A report without an explicit language falls back to the request language again.
        $text = $this->pdfText($this->service->generateMonthlyReport($this->employee(), 2026, 6, [], [], [], $this->stats()));

        $this->assertStringContainsString('Arbeitszeitnachweis', $text);
        $this->assertStringNotContainsString('Timesheet', $text);
    }

    private function vacationBalance(float $specialTaken = 0.0): array {
        return [
            'year' => 2026, 'cutoff' => '2026-06-30', 'entitlement' => 30.0, 'carryover' => 3.0,
            'taken' => 7.5, 'planned' => 10.0, 'remaining' => 15.5, 'specialTaken' => $specialTaken,
        ];
    }

    public function testMonthlyPdfShowsTheVacationBalance(): void {
        $text = $this->pdfText($this->service->generateMonthlyReport(
            $this->employee(), 2026, 6, [], [], [], $this->stats() + ['vacationBalance' => $this->vacationBalance(2.0)]
        ));

        foreach (['Urlaub 2026', 'Stand 30.06.2026', 'Anspruch 2026:', 'aus 2025:', 'Genommen bis 30.6.:', 'Genehmigt, noch nicht genommen:', 'Resturlaub:', 'Sonderurlaub genommen:', '7,5', '15,5'] as $expected) {
            $this->assertStringContainsString($expected, $text);
        }
    }

    public function testVacationBalanceOmitsSpecialLeaveWhenNoneTaken(): void {
        $text = $this->pdfText($this->service->generateMonthlyReport(
            $this->employee(), 2026, 6, [], [], [], $this->stats() + ['vacationBalance' => $this->vacationBalance()]
        ));

        $this->assertStringContainsString('Resturlaub:', $text);
        $this->assertStringNotContainsString('Sonderurlaub', $text);
    }

    public function testVacationBalanceShowsDaysUsedBeforeEntryOnlyWhenSet(): void {
        $generate = fn (array $balance): string => $this->pdfText($this->service->generateMonthlyReport(
            $this->employee(), 2026, 6, [], [], [], $this->stats() + ['vacationBalance' => $balance]
        ));

        $this->assertStringContainsString('Vor Eintritt verbraucht:', $generate($this->vacationBalance() + ['usedBeforeEntry' => 4.5]));
        $this->assertStringNotContainsString('Vor Eintritt', $generate($this->vacationBalance() + ['usedBeforeEntry' => 0.0]));
    }

    public function testPdfWithoutVacationBalanceHasNoVacationBlock(): void {
        $text = $this->pdfText($this->service->generateMonthlyReport($this->employee(), 2026, 6, [], [], [], $this->stats()));

        $this->assertStringNotContainsString('Resturlaub', $text);
    }

    public function testEnglishVacationBalanceIsTranslated(): void {
        $text = $this->pdfText($this->service->generateMonthlyReport(
            $this->employee(), 2026, 6, [], [], [], $this->stats() + ['vacationBalance' => $this->vacationBalance(2.0)], null, $this->l10n('en', 'en_US')
        ));

        foreach (['Vacation 2026', 'as of', 'Entitlement 2026:', 'Carried over from 2025:', 'Taken until', 'Approved, not yet taken:', 'Remaining vacation:', 'Special leave taken:'] as $english) {
            $this->assertStringContainsString($english, $text);
        }
        foreach (['Urlaub', 'Anspruch', 'Genommen', 'Resturlaub', 'Sonderurlaub'] as $german) {
            $this->assertStringNotContainsString($german, $text);
        }
    }

    public function testMonthlyPdfShowsTheIncludedOvertimeSeparately(): void {
        $text = $this->pdfText($this->service->generateMonthlyReport(
            $this->employee(), 2026, 6, [], [], [], ['overtimeBeforeRulesMinutes' => 720, 'includedOvertimeMinutes' => 600, 'overtimeMinutes' => 120] + $this->stats()
        ));

        $this->assertStringContainsString('Überstunden vor Abgeltung:', $text);
        $this->assertStringContainsString('Mit Gehalt abgegolten:', $text);
        $this->assertStringContainsString('-10:00', $text);
        $this->assertStringContainsString('Überstunden (Monat):', $text);
    }

    public function testMonthlyPdfListsCreditedSurchargesByCategory(): void {
        $text = $this->pdfText($this->service->generateMonthlyReport(
            $this->employee(), 2026, 6, [], [], [], [
                'overtimeBeforeRulesMinutes' => 480, 'includedOvertimeMinutes' => 0, 'surchargeMinutes' => 240, 'surchargeCreditedMinutes' => 240, 'overtimeMinutes' => 720,
                'surcharges' => [['category' => 'saturday', 'workedMinutes' => 480, 'surchargeMinutes' => 240, 'percent' => 50.0]],
            ] + $this->stats()
        ));

        $this->assertStringContainsString('Zeitzuschläge gutgeschrieben:', $text);
        $this->assertStringContainsString('Samstag', $text);
        $this->assertStringContainsString('50 %', $text);
        $this->assertStringContainsString('+4:00', $text);
    }

    public function testMonthlyPdfMarksSurchargesThatAreOnlyShown(): void {
        $text = $this->pdfText($this->service->generateMonthlyReport(
            $this->employee(), 2026, 6, [], [], [], [
                'overtimeBeforeRulesMinutes' => 480, 'includedOvertimeMinutes' => 0, 'surchargeMinutes' => 90, 'surchargeCreditedMinutes' => 0, 'overtimeMinutes' => 480,
                'surcharges' => [['category' => 'night', 'workedMinutes' => 360, 'surchargeMinutes' => 90, 'percent' => null]],
            ] + $this->stats()
        ));

        $this->assertStringContainsString('Nacht', $text);
        $this->assertStringContainsString('nicht gutgeschrieben', $text);
        $this->assertStringNotContainsString('Zeitzuschläge gutgeschrieben:', $text);
    }

    public function testMonthlyPdfWithoutIncludedOvertimeHasNoExtraLines(): void {
        $text = $this->pdfText($this->service->generateMonthlyReport($this->employee(), 2026, 6, [], [], [], $this->stats() + ['includedOvertimeMinutes' => 0]));

        $this->assertStringNotContainsString('abgegolten', $text);
        $this->assertStringNotContainsString('Zeitzuschl', $text);
    }

    public function testMonthlyPdfShowsTheHoursBeforeTheTimeBalanceStart(): void {
        $text = $this->pdfText($this->service->generateMonthlyReport(
            $this->employee(), 2026, 6, [], [], [], ['timeBalanceStartDate' => '2026-06-15', 'beforeTimeBalance' => false, 'minutesBeforeTimeBalance' => 4530] + $this->stats()
        ));

        $this->assertStringContainsString('Erfasst vor Beginn des Stundenkontos:', $text);
        $this->assertStringContainsString('75:30', $text);
        $this->assertStringContainsString('beginnt am 15.06.2026', $text);
    }

    public function testMonthlyPdfNamesTheStartEvenWithoutHoursBeforeIt(): void {
        $text = $this->pdfText($this->service->generateMonthlyReport(
            $this->employee(), 2026, 6, [], [], [], ['timeBalanceStartDate' => '2026-06-15', 'beforeTimeBalance' => false, 'startsWithinPeriod' => true, 'minutesBeforeTimeBalance' => 0] + $this->stats()
        ));

        $this->assertStringContainsString('beginnt am 15.06.2026', $text);
    }

    public function testSurchargeNoteDistinguishesPayrollOnlyFromHoursBeforeTheStart(): void {
        $start = ['timeBalanceStartDate' => '2026-06-15', 'startsWithinPeriod' => true, 'minutesBeforeTimeBalance' => 0, 'surchargeMinutes' => 240, 'surchargeCreditedMinutes' => 0,
            'surcharges' => [['category' => 'saturday', 'workedMinutes' => 480, 'surchargeMinutes' => 240, 'percent' => 50.0]]];
        $pdf = fn (int $before): string => $this->pdfText($this->service->generateMonthlyReport(
            $this->employee(), 2026, 6, [], [], [], ['surchargeMinutesBeforeTimeBalance' => $before] + $start + $this->stats()
        ));

        $this->assertStringContainsString('nur für die Lohnabrechnung', $pdf(0));
        $this->assertStringNotContainsString('davor werden nicht gutgeschrieben', $pdf(0));
        $this->assertStringContainsString('davor werden nicht gutgeschrieben', $pdf(240));
    }

    public function testMonthlyPdfAfterTheStartHasNoExtraLine(): void {
        $text = $this->pdfText($this->service->generateMonthlyReport(
            $this->employee(), 2026, 7, [], [], [], ['timeBalanceStartDate' => '2026-06-15', 'beforeTimeBalance' => false, 'minutesBeforeTimeBalance' => 0] + $this->stats()
        ));

        $this->assertStringNotContainsString('Stundenkonto', $text);
    }

    public function testRangePdfNamesTheValueBeforeMonthlyRules(): void {
        $text = $this->pdfText($this->service->generateRangeReport(
            $this->employee(), new DateTime('2026-06-15'), new DateTime('2026-07-10'), [], [], [], ['monthlyRulesExcluded' => true] + $this->stats()
        ));

        $this->assertStringContainsString('Minusstunden vor Abgeltung (Zeitraum):', $text);
        $this->assertStringContainsString('nur in der Monatsabrechnung', $text);
        $this->assertStringNotContainsString('(Monat)', $text);
    }

    public function testRangePdfWithPositiveBalanceAndTheMonthlyPdfStayUnchanged(): void {
        $range = $this->pdfText($this->service->generateRangeReport(
            $this->employee(), new DateTime('2026-06-15'), new DateTime('2026-07-10'), [], [], [], ['monthlyRulesExcluded' => true, 'overtimeMinutes' => 120] + $this->stats()
        ));
        $month = $this->pdfText($this->service->generateMonthlyReport(
            $this->employee(), 2026, 6, [], [], [], ['monthlyRulesExcluded' => true, 'overtimeMinutes' => 120] + $this->stats()
        ));

        $this->assertStringContainsString('Überstunden vor Abgeltung (Zeitraum):', $range);
        $this->assertStringContainsString('Überstunden (Monat):', $month);
        $this->assertStringNotContainsString('Kalendermonat', $month);
    }

    public function testRangePdfWithoutWerkPlusMonthsSaysPeriodNotMonth(): void {
        $text = $this->pdfText($this->service->generateRangeReport(
            $this->employee(), new DateTime('2026-06-15'), new DateTime('2026-07-10'), [], [], [], ['monthlyRulesExcluded' => false] + $this->stats()
        ));

        $this->assertStringContainsString('Minusstunden (Zeitraum):', $text);
        $this->assertStringNotContainsString('Abgeltung', $text);
        $this->assertStringNotContainsString('(Monat)', $text);
    }

    private function employee(): Employee {
        $employee = new Employee();
        $employee->setId(1);
        return $employee;
    }

    private function stats(): array {
        return [
            'workingDays' => 22, 'holidayCount' => 0, 'absenceDays' => 2.0, 'entryCount' => 0,
            'adjustedTargetMinutes' => 9600, 'actualMinutes' => 0, 'overtimeMinutes' => -9600,
        ];
    }

    /** Text as a reader sees it, extracted with a PDF parser (all pages, in page order). */
    private function pdfText(string $pdf): string {
        return (new Parser())->parseContent($pdf)->getText();
    }

    /**
     * Frames are rectangles (filled cells) or four lines (plain cells), so both are matched.
     *
     * @return list<float>
     */
    private function cellFrameTops(string $pdf, float $xMm, float $widthMm): array {
        $left = round($xMm * 72 / 25.4, 1);
        $right = round(($xMm + $widthMm) * 72 / 25.4, 1);
        $number = '(-?[\d.]+)';
        preg_match_all('/stream\r?\n(.*?)\r?\nendstream/s', $pdf, $streams);
        $tops = [];
        $edges = [];
        foreach ($streams[1] as $stream) {
            $content = @gzuncompress($stream) ?: $stream;
            preg_match_all("/$number $number $number $number re\\b/", $content, $rects, PREG_SET_ORDER);
            foreach ($rects as $rect) {
                if (round((float)$rect[1], 1) === $left && round((float)$rect[1] + (float)$rect[3], 1) === $right) {
                    $tops[(string)round((float)$rect[2], 1)] = (float)$rect[2];
                }
            }
            preg_match_all("/$number $number m\\s+$number $number l\\b/", $content, $lines, PREG_SET_ORDER);
            foreach ($lines as $line) {
                if ($line[1] === $line[3] && abs((float)$line[2] - (float)$line[4]) > 1) {
                    $edges[round((float)$line[1], 1) . '|' . round(max((float)$line[2], (float)$line[4]), 1)] = max((float)$line[2], (float)$line[4]);
                }
            }
        }
        foreach ($edges as $key => $top) {
            [$edgeX, $edgeTop] = explode('|', $key);
            if ((float)$edgeX === $left && isset($edges[$right . '|' . $edgeTop])) {
                $tops[$edgeTop] = $top;
            }
        }
        return array_values($tops);
    }

    // --- Archive path sanitising (#537) -----------------------------------

    private function archiveFolderPath(string $lastName, string $firstName, int $year = 2026): string {
        $employee = new Employee();
        $employee->setLastName($lastName);
        $employee->setFirstName($firstName);

        $method = new ReflectionMethod(PdfService::class, 'buildArchiveFolderPath');
        $method->setAccessible(true);

        return $method->invoke($this->service, '/WorkTime/Archiv', $employee, $year);
    }

    public function testArchivePathKeepsOrdinaryNames(): void {
        $this->assertSame(
            'WorkTime/Archiv/2026/Testfall_Lea',
            $this->archiveFolderPath('Testfall', 'Lea')
        );
    }

    public function testArchivePathKeepsUmlautsReadable(): void {
        // The folder is meant to be found by a human in the Files app.
        $this->assertSame(
            'WorkTime/Archiv/2026/Müller-Lüdenscheidt_Jörg',
            $this->archiveFolderPath('Müller-Lüdenscheidt', 'Jörg')
        );
    }

    public function testArchivePathStripsTraversalSequences(): void {
        $path = $this->archiveFolderPath('../../etc', 'passwd');

        $this->assertStringNotContainsString('..', $path);
        $this->assertSame('WorkTime/Archiv/2026/______etc_passwd', $path);
    }

    public function testArchivePathStripsSlashes(): void {
        $path = $this->archiveFolderPath('Fremd/Ordner', 'Lea');

        // Exactly two slashes after the archive root: year and employee folder.
        $this->assertSame('WorkTime/Archiv/2026/Fremd_Ordner_Lea', $path);
    }

    public function testArchivePathNeverCollapsesToEmptySegment(): void {
        // A name made only of stripped characters would otherwise move the file
        // one directory level up.
        // "..." becomes three underscores, "/" becomes one, plus the separator.
        $path = $this->archiveFolderPath('...', '/');

        $this->assertSame('WorkTime/Archiv/2026/_____', $path);
        $this->assertStringNotContainsString('//', $path);
    }

    public function testEmptyNoteCellsKeepTheirFrame(): void {
        $pdf = $this->service->generateMonthlyReport($this->employee(), 2026, 6, [], [], [], $this->stats());

        $tops = $this->cellFrameTops($pdf, 15 + 133, 210 - 30 - 133);

        $this->assertGreaterThanOrEqual(31, count($tops));
    }

    public function testEmptyNoteCellOfAnAbsenceRowKeepsItsFrame(): void {
        $absence = $this->absence(Absence::TYPE_VACATION, '2026-06-08', '2026-06-09', Absence::STATUS_APPROVED);
        $absence->setDays('2.00');
        $absence->setNote('');

        $with = $this->service->generateMonthlyReport($this->employee(), 2026, 6, [], [$absence], [], $this->stats());
        $without = $this->service->generateMonthlyReport($this->employee(), 2026, 6, [], [], [], $this->stats());

        $added = array_diff($this->cellFrameTops($with, 15 + 105, 210 - 30 - 105), $this->cellFrameTops($without, 15 + 105, 210 - 30 - 105));
        $this->assertCount(2, $added);
    }

    /** @param list<float> $hours */
    #[\PHPUnit\Framework\Attributes\DataProvider('weeklyHours')]
    public function testHeaderShowsTheWeeklyHoursOfThePeriod(array $hours, string $expected): void {
        $schedules = $this->createMock(WorkScheduleService::class);
        $schedules->method('getWeeklyHoursForPeriod')->with($this->anything(), new DateTime('2026-06-01'), new DateTime('2026-06-30'))->willReturn($hours);
        $service = new PdfService(
            $this->createMock(CompanySettingsService::class),
            $this->createMock(IRootFolder::class),
            $this->createMock(ProjectMapper::class),
            $schedules,
            $this->l10n('de', 'de_DE'),
        );

        $text = $this->pdfText($service->generateMonthlyReport($this->employee(), 2026, 6, [], [], [], $this->stats()));

        $this->assertMatchesRegularExpression('/Wochenstunden:\s*' . preg_quote($expected, '/') . '/u', $text);
    }

    public static function weeklyHours(): array {
        return [
            'unchanged' => [[40.0], '40,0 Std.'],
            'change within the month' => [[40.0, 32.0], '40,0 → 32,0 Std.'],
            'quarter hours' => [[38.25], '38,25 Std.'],
            'outside the employment' => [[], '–'],
        ];
    }

    public function testFooterShowsPlainPageNumbers(): void {
        $document = (new Parser())->parseContent(
            $this->service->generateMonthlyReport($this->employee(), 2026, 6, [], [], [], $this->stats())
        );
        $pages = $document->getPages();
        $this->assertCount(2, $pages);

        $this->assertMatchesRegularExpression('/(^|\s)1 \/ 2\s*$/', rtrim($pages[0]->getText()));
        $this->assertMatchesRegularExpression('/(^|\s)2 \/ 2\s*$/', rtrim($pages[1]->getText()));
        $this->assertDoesNotMatchRegularExpression('/\bpage\b/i', $document->getText());
    }

    public function testProjectExportFootersShowPlainPageNumbers(): void {
        $totals = ['totalMinutes' => 60, 'billableMinutes' => 0];
        $detail = $this->pdfText($this->service->generateProjectEvaluation('Juni 2026', [], $totals));
        $aggregate = $this->pdfText($this->service->generateProjectAggregate('Juni 2026', [], 0));

        foreach ([$detail, $aggregate] as $text) {
            $this->assertMatchesRegularExpression('/(^|\s)1 \/ 1\s*$/', rtrim($text));
            $this->assertDoesNotMatchRegularExpression('/\bpage\b/i', $text);
        }
    }

    public function testLineBreaksInASingleLineCellAreFlattened(): void {
        $entries = [['date' => '2026-06-10', 'projectName' => 'Projekt', 'employeeName' => 'Test', 'minutes' => 60, 'description' => "Zeile eins\nZeile zwei"]];

        $text = $this->pdfText($this->service->generateProjectEvaluation('Juni 2026', $entries, ['totalMinutes' => 60, 'billableMinutes' => 0]));

        $this->assertStringContainsString('Zeile eins Zeile zwei', $text);
    }

    /** @return array<string, mixed> */
    private function exportRow(int $number, string $description): array {
        return [
            'date' => '2026-06-10',
            'startTime' => '08:00',
            'endTime' => '09:00',
            'projectName' => 'Einführung Zeiterfassung Landesverwaltung',
            'customer' => 'Ministerium für Inneres und Sport',
            'employeeName' => "Person $number",
            'minutes' => 60,
            'description' => $description,
        ];
    }

    /** @return list<string> text per page, line breaks and spacing collapsed */
    private function pageTexts(string $pdf): array {
        return array_map(
            static fn ($page): string => (string)preg_replace('/\s+/u', ' ', $page->getText()),
            (new Parser())->parseContent($pdf)->getPages(),
        );
    }

    public function testProjectExportShowsLongTextsInFull(): void {
        $description = 'Abstimmung mit dem Fachbereich zur Einführung der neuen Zeiterfassung, Protokoll geschrieben und offene Punkte an das Projektteam verteilt';

        $text = implode(' ', $this->pageTexts($this->service->generateProjectEvaluation(
            'Juni 2026', [$this->exportRow(1, $description)], ['totalMinutes' => 60, 'billableMinutes' => 0]
        )));

        $this->assertStringContainsString($description, $text);
        $this->assertStringContainsString('Einführung Zeiterfassung Landesverwaltung', $text);
        $this->assertStringContainsString('Ministerium für Inneres und Sport', $text);
        $this->assertStringNotContainsString('…', $text);
    }

    public function testProjectExportRepeatsTheColumnHeadingsOnEveryPage(): void {
        $entries = array_map(fn (int $i): array => $this->exportRow($i, 'Telefonat'), range(1, 60));

        $pages = $this->pageTexts($this->service->generateProjectEvaluation('Juni 2026', $entries, ['totalMinutes' => 3600, 'billableMinutes' => 0]));

        $this->assertGreaterThan(2, count($pages));
        foreach ($pages as $page) {
            $this->assertSame(1, substr_count($page, 'Tätigkeit'));
            $this->assertStringContainsString(self::EXPORT_HEADINGS, str_replace(' ', '', $page));
        }
        $this->assertSame(60, substr_count(implode(' ', $pages), 'Telefonat'));
    }

    public function testProjectExportKeepsARowTogetherOnOnePage(): void {
        $description = implode(' ', array_fill(0, 40, 'Abstimmung'));
        $entries = array_map(fn (int $i): array => $this->exportRow($i, "$description Ende$i."), range(1, 30));

        $pages = $this->pageTexts($this->service->generateProjectEvaluation('Juni 2026', $entries, ['totalMinutes' => 1800, 'billableMinutes' => 0]));

        foreach (range(1, 30) as $i) {
            $with = array_filter($pages, static fn (string $page): bool => str_contains($page, "Person $i ") && str_contains($page, "Ende$i."));
            $this->assertCount(1, $with, "row $i");
        }
    }

    public function testProjectExportContinuesATextTallerThanAPage(): void {
        $words = array_map(static fn (int $i): string => "Wort$i", range(1, 1500));

        $pages = $this->pageTexts($this->service->generateProjectEvaluation(
            'Juni 2026', [$this->exportRow(1, implode(' ', $words))], ['totalMinutes' => 60, 'billableMinutes' => 0]
        ));

        preg_match_all('/Wort\d+/', implode(' ', $pages), $found);
        $this->assertSame($words, $found[0]);
        $this->assertSame(1, substr_count(implode(' ', $pages), 'Person 1'));
        foreach ($pages as $page) {
            $this->assertStringContainsString('Tätigkeit', $page);
        }
    }

    public function testProjectExportAddsNoEmptyRowForTrailingSpaces(): void {
        $split = new ReflectionMethod(PdfService::class, 'splitToHeight');
        $split->setAccessible(true);
        $pdf = new ReportPdf('L', 'mm', 'A4', true, 'UTF-8', false);
        $pdf->AddPage();
        $pdf->SetFont('freesans', '', 8);

        $parts = $split->invoke($this->service, $pdf, 'Prüfung' . str_repeat(' ', 20000), 87.0, 20.0);

        $this->assertNotSame('', end($parts));
        $this->assertSame([''], $split->invoke($this->service, $pdf, '', 87.0, 20.0));
    }

    public function testProjectExportRendersRowsWithMissingValues(): void {
        $entry = ['date' => '2026-06-10', 'projectName' => null, 'customer' => null, 'employeeName' => null, 'minutes' => 60, 'description' => null];

        $pages = $this->pageTexts($this->service->generateProjectEvaluation('Juni 2026', [$entry], ['totalMinutes' => 60, 'billableMinutes' => 0]));

        $this->assertStringContainsString('Kein Projekt', $pages[0]);
    }

    public function testProjectExportTotalsNeverStandOnAPageWithoutHeadings(): void {
        foreach (range(20, 30) as $count) {
            $entries = array_fill(0, $count, ['projectName' => 'P', 'customer' => ''] + $this->exportRow(1, 'Telefonat'));
            $pages = $this->pageTexts($this->service->generateProjectEvaluation('Juni 2026', $entries, ['totalMinutes' => 60 * $count, 'billableMinutes' => 0], [], null, 480));

            $last = str_replace(' ', '', end($pages));
            $this->assertStringContainsString(self::EXPORT_HEADINGS, $last, "$count rows");
            $this->assertStringContainsString('Gesamt', $last, "$count rows");
            $this->assertStringContainsString('Abwesenheit', $last, "$count rows");
        }
    }

    public function testProjectExportBreaksALongTextWithoutSpaces(): void {
        $link = 'https://example.org/' . str_repeat('abcdefghij', 400) . 'ENDE';

        $pages = $this->pageTexts($this->service->generateProjectEvaluation(
            'Juni 2026', [$this->exportRow(1, $link)], ['totalMinutes' => 60, 'billableMinutes' => 0]
        ));

        $this->assertGreaterThan(1, count($pages));
        $text = preg_replace('#\\d+/\\d+' . self::EXPORT_HEADINGS . '#u', '', str_replace(' ', '', implode('', $pages)));
        $this->assertStringContainsString($link, $text);
    }

    public function testNonAsciiTextIsExtractable(): void {
        $employee = $this->employee();
        $employee->setFirstName('Jörg');
        $employee->setLastName('Šebesta-Řehořová');

        $text = $this->pdfText($this->service->generateMonthlyReport($employee, 2026, 6, [], [], [], $this->stats()));

        $this->assertStringContainsString('Jörg Šebesta-Řehořová', $text);
    }

    public function testProjectExportPdfsRenderWithAbsenceData(): void {
        $totals = ['totalMinutes' => 120, 'billableMinutes' => 0];
        $entries = [
            ['date' => '2026-06-10', 'projectName' => null, 'employeeName' => 'Test User', 'minutes' => 120, 'description' => 'Arbeit'],
            ['date' => '2026-06-15', 'projectName' => 'Abwesenheit', 'employeeName' => 'Test User', 'minutes' => 480, 'description' => 'Urlaub'],
        ];

        $detail = $this->service->generateProjectEvaluation('Juni 2026', $entries, $totals, [], null, 480);
        $agg = $this->service->generateProjectAggregate('Juni 2026', [['name' => 'Test User', 'minutes' => 120, 'absenceMinutes' => 480]], 120, [], null, true);

        $this->assertStringStartsWith('%PDF', $detail);
        $this->assertStringStartsWith('%PDF', $agg);
    }
}
