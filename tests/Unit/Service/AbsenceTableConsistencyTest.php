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
use OCA\WorkTime\Db\ProjectMapper;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\Db\WorkSchedule;
use OCA\WorkTime\Db\WorkScheduleMapper;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\HolidayService;
use OCA\WorkTime\Service\OvertimeCalculationService;
use OCA\WorkTime\Service\PdfService;
use OCA\WorkTime\Service\TimeEntryService;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\WorkScheduleService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCP\Files\IRootFolder;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;
use Smalot\PdfParser\Parser;

/** Die Abwesenheitstabelle der PDFs zeigt dieselben Tage wie die Zusammenfassung; Offenes steht in eigenem Block. */
class AbsenceTableConsistencyTest extends TestCase {

    private int $nextId = 1;

    private function schedule(): WorkSchedule {
        $s = new WorkSchedule();
        $s->setEmployeeId(1);
        $s->setValidFrom(new DateTime('2020-01-01'));
        foreach (['setMonHours', 'setTueHours', 'setWedHours', 'setThuHours', 'setFriHours'] as $setter) {
            $s->$setter('8.00');
        }
        $s->setSatHours('0.00');
        $s->setSunHours('0.00');
        return $s;
    }

    private function calc(): OvertimeCalculationService {
        $schedule = $this->schedule();
        $mapper = $this->createMock(WorkScheduleMapper::class);
        $mapper->method('findForDate')->willReturn($schedule);
        $mapper->method('findByEmployeeAndDateRange')->willReturn([$schedule]);
        $mapper->method('findByEmployeeId')->willReturn([$schedule]);
        $timeZone = $this->createConfiguredMock(UserTimeZone::class, ['getTimeZone' => new \DateTimeZone('Europe/Berlin')]);

        return new OvertimeCalculationService(
            new WorkScheduleService(
                $mapper,
                $this->createMock(EmployeeMapper::class),
                $this->createMock(TimeEntryMapper::class),
                $this->createMock(CompanySettingsService::class),
                $this->createMock(AuditLogService::class),
                $this->createMock(LoggerInterface::class),
                $this->createMock(IL10N::class),
                $timeZone,
            ),
            $this->createMock(YearlyCarryoverService::class),
            $this->createMock(OvertimePayoutMapper::class),
            $this->createMock(EmployeeService::class),
            $this->createMock(TimeEntryService::class),
            $this->createMock(AbsenceService::class),
            $this->createMock(HolidayService::class),
            $timeZone,
            $this->createMock(\OCA\WorkTime\License\FeatureMonths::class),
            $this->createMock(\OCA\WorkTime\Service\TimeSurchargeService::class),
        );
    }

    private function pdfService(): PdfService {
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnCallback(static fn (string $text, $params = []) => vsprintf($text, (array)$params));
        $l->method('getLanguageCode')->willReturn('de');
        $l->method('getLocaleCode')->willReturn('de_DE');

        return new PdfService(
            $this->createMock(CompanySettingsService::class),
            $this->createMock(IRootFolder::class),
            $this->createMock(ProjectMapper::class),
            $this->createMock(WorkScheduleService::class),
            $l,
        );
    }

    private ?DateTime $entryDate = null;

    private function employee(): Employee {
        $entry = $this->entryDate;
        return new class($entry) extends Employee {
            public function __construct(private ?DateTime $entry) {
            }
            public function getId(): int {
                return 1;
            }
            public function getEntryDate(): ?DateTime {
                return $this->entry;
            }
            public function getExitDate(): ?DateTime {
                return null;
            }
        };
    }

    private function absence(string $from, string $until, string $status = Absence::STATUS_APPROVED, float $scope = 1.0, string $type = Absence::TYPE_VACATION, string $days = '5'): Absence {
        $a = new Absence();
        $a->setId($this->nextId++);
        $a->setType($type);
        $a->setStartDate(new DateTime($from));
        $a->setEndDate(new DateTime($until));
        $a->setStatus($status);
        $a->setScopeValue($scope);
        $a->setDays($days);
        return $a;
    }

    private function holiday(string $date): Holiday {
        $h = new Holiday();
        $h->setDate(new DateTime($date));
        $h->setScopeValue(1.0);
        return $h;
    }

    private function monthStats(int $year, int $month, array $absences, array $holidays = []): array {
        return $this->calc()->getMonthlyStats($this->employee(), $year, $month, [], $absences, $holidays);
    }

    private function rangeStats(string $from, string $until, array $absences, array $holidays = []): array {
        return $this->calc()->getRangeStats($this->employee(), new DateTime($from), new DateTime($until), [], $absences, $holidays);
    }

    private function monthPdf(int $year, int $month, array $absences, array $holidays = []): string {
        $stats = $this->monthStats($year, $month, $absences, $holidays);
        return $this->pdfText($this->pdfService()->generateMonthlyReport($this->employee(), $year, $month, [], $absences, $holidays, $stats));
    }

    private function rangePdf(string $from, string $until, array $absences, array $holidays = []): string {
        $stats = $this->rangeStats($from, $until, $absences, $holidays);
        return $this->pdfText($this->pdfService()->generateRangeReport($this->employee(), new DateTime($from), new DateTime($until), [], $absences, $holidays, $stats));
    }

    /** One line per text cell, in drawing order, as a PDF parser reads them. */
    private function pdfText(string $pdf): string {
        $cells = [];
        foreach ((new Parser())->parseContent($pdf)->getPages() as $page) {
            foreach ($page->getDataTm() as $entry) {
                $cells[] = trim((string)$entry[1]);
            }
        }
        return implode("\n", $cells);
    }

    public function testNovemberPdfShowsFullPeriodAndOneDayInTheMonth(): void {
        $vacation = [$this->absence('2026-11-30', '2026-12-04')];

        $stats = $this->monthStats(2026, 11, $vacation);
        $this->assertSame(1.0, (float)$stats['absenceDays']);
        $this->assertSame([1 => 1.0], $stats['absenceDaysById']);

        $text = $this->monthPdf(2026, 11, $vacation);
        $this->assertStringContainsString('30.11. - 4.12.', $text);
        $this->assertStringContainsString('davon im Monat: 1 Tag', $text);
        $this->assertStringNotContainsString('davon im Monat: 5', $text);
        $this->assertStringNotContainsString('davon im Zeitraum', $text);
    }

    public function testDecemberPdfShowsTheRemainingFourDays(): void {
        $vacation = [$this->absence('2026-11-30', '2026-12-04')];

        $stats = $this->monthStats(2026, 12, $vacation);
        $this->assertSame(4.0, (float)$stats['absenceDays']);
        $this->assertSame(4.0, (float)$stats['absenceDaysById'][1]);
        $this->assertStringContainsString('davon im Monat: 4 Tage', $this->monthPdf(2026, 12, $vacation));
    }

    public function testAbsenceInsideThePeriodHasNoSubtotalAndShowsComputedDays(): void {
        $vacation = [$this->absence('2026-11-10', '2026-11-12', days: '3')];

        $text = $this->monthPdf(2026, 11, $vacation);
        $this->assertStringNotContainsString('davon im', $text);
        $this->assertSame(3.0, (float)$this->monthStats(2026, 11, $vacation)['absenceDaysById'][1]);
    }

    public function testAbsenceWithoutIdShowsItsOwnDaysDespiteANonEmptyMap(): void {
        $absence = new Absence();
        $absence->setType(Absence::TYPE_VACATION);
        $absence->setStartDate(new DateTime('2026-11-10'));
        $absence->setEndDate(new DateTime('2026-11-12'));
        $absence->setStatus(Absence::STATUS_APPROVED);
        $absence->setScopeValue(1.0);
        $absence->setDays('7');
        $stats = $this->monthStats(2026, 11, [$absence]);
        $stats['absenceDaysById'] = [1 => 2.0];

        $pdf = $this->pdfService()->generateMonthlyReport($this->employee(), 2026, 11, [], [$absence], [], $stats);
        $text = $this->pdfText($pdf);

        $this->assertMatchesRegularExpression('/^7[,.]0$/m', $text);
        $this->assertStringNotContainsString('davon im', $text);
    }

    public function testRangePdfSaysInTheRangeAndMatchesTheSummary(): void {
        $vacation = [$this->absence('2026-11-30', '2026-12-04')];

        $stats = $this->rangeStats('2026-11-01', '2026-12-02', $vacation);
        $this->assertSame(3.0, (float)$stats['absenceDays']);
        $this->assertSame(3.0, (float)$stats['absenceDaysById'][1]);

        $text = $this->rangePdf('2026-11-01', '2026-12-02', $vacation);
        $this->assertStringContainsString('davon im Zeitraum: 3 Tage', $text);
        $this->assertStringNotContainsString('davon im Monat', $text);
    }

    public function testRangeCoveringTheWholeAbsenceHasNoSubtotal(): void {
        $vacation = [$this->absence('2026-11-30', '2026-12-04')];

        $stats = $this->rangeStats('2026-11-01', '2026-12-31', $vacation);
        $this->assertSame(5.0, (float)$stats['absenceDays']);
        $this->assertSame(5.0, (float)$stats['absenceDaysById'][1]);
        $this->assertStringNotContainsString('davon im', $this->rangePdf('2026-11-01', '2026-12-31', $vacation));
    }

    public function testHalfDayAbsenceCountsHalfInTheSubtotal(): void {
        $vacation = [$this->absence('2026-11-30', '2026-12-04', scope: 0.5)];

        $stats = $this->monthStats(2026, 11, $vacation);
        $this->assertSame(0.5, (float)$stats['absenceDays']);
        $this->assertSame(0.5, (float)$stats['absenceDaysById'][1]);
        $this->assertStringContainsString('davon im Monat: 0,5 Tage', $this->monthPdf(2026, 11, $vacation));
    }

    public function testSingleHalfDayInsideThePeriodShowsHalfADay(): void {
        $vacation = [$this->absence('2026-11-10', '2026-11-10', scope: 0.5, days: '0.5')];

        $this->assertSame(0.5, (float)$this->monthStats(2026, 11, $vacation)['absenceDaysById'][1]);
    }

    public function testHolidayInsideTheAbsenceIsNotCounted(): void {
        $vacation = [$this->absence('2026-11-30', '2026-12-04', days: '5')];
        $holidays = [$this->holiday('2026-12-02')];

        $stats = $this->rangeStats('2026-11-01', '2026-12-31', $vacation, $holidays);
        $this->assertSame(4.0, (float)$stats['absenceDays']);
        $this->assertSame(4.0, (float)$stats['absenceDaysById'][1]);

        $monthly = $this->monthStats(2026, 12, $vacation, $holidays);
        $this->assertSame(3.0, (float)$monthly['absenceDays']);
        $this->assertSame(3.0, (float)$monthly['absenceDaysById'][1]);
        $this->assertStringContainsString('davon im Monat: 3 Tage', $this->monthPdf(2026, 12, $vacation, $holidays));
    }

    public function testSubtotalsSumToTheSummaryAcrossSeveralAbsences(): void {
        $absences = [
            $this->absence('2026-11-30', '2026-12-04'),
            $this->absence('2026-11-16', '2026-11-17', type: Absence::TYPE_SICK, days: '2'),
            $this->absence('2026-11-23', '2026-11-23', scope: 0.5, type: Absence::TYPE_UNPAID, days: '0.5'),
            $this->absence('2026-10-26', '2026-11-02', days: '6'),
        ];

        foreach ([$this->monthStats(2026, 11, $absences), $this->rangeStats('2026-11-01', '2026-11-30', $absences)] as $stats) {
            $this->assertSame((float)$stats['absenceDays'], array_sum($stats['absenceDaysById']));
            $this->assertSame(1.0 + 2.0 + 0.5 + 1.0, (float)$stats['absenceDays']);
        }
    }

    public function testUnapprovedAbsencesAreNotPartOfTheSubtotals(): void {
        $absences = [
            $this->absence('2026-11-10', '2026-11-10', Absence::STATUS_PENDING, days: '1'),
            $this->absence('2026-11-11', '2026-11-11', Absence::STATUS_REJECTED, days: '1'),
            $this->absence('2026-11-12', '2026-11-12', Absence::STATUS_CANCELLED, days: '1'),
        ];

        $this->assertSame([], $this->monthStats(2026, 11, $absences)['absenceDaysById']);
        $this->assertSame([], $this->rangeStats('2026-11-01', '2026-11-30', $absences)['absenceDaysById']);
    }

    public function testPendingAbsenceAppearsOnlyInTheOpenRequestsBlock(): void {
        $absences = [
            $this->absence('2026-11-30', '2026-12-04'),
            $this->absence('2026-11-17', '2026-11-18', Absence::STATUS_PENDING, type: Absence::TYPE_SPECIAL, days: '2'),
        ];

        $text = $this->monthPdf(2026, 11, $absences);
        $block = 'Offene Anträge, zählen noch nicht';
        $this->assertSame(1, substr_count($text, $block));
        $this->assertSame(1, substr_count($text, 'Ausstehend'));
        $this->assertSame(1, substr_count($text, 'Genehmigt'));
        $this->assertGreaterThan(strpos($text, 'Genehmigt'), strpos($text, $block));
        $this->assertGreaterThan(strpos($text, $block), strpos($text, 'Ausstehend'));
        $this->assertGreaterThan(strpos($text, 'davon im Monat'), strpos($text, $block));
    }

    public function testRejectedAndCancelledAbsencesAreOmittedFromTheTables(): void {
        $absences = [
            $this->absence('2026-11-11', '2026-11-11', Absence::STATUS_REJECTED, type: Absence::TYPE_SICK, days: '1'),
            $this->absence('2026-11-12', '2026-11-12', Absence::STATUS_CANCELLED, type: Absence::TYPE_SICK, days: '1'),
        ];

        $text = $this->monthPdf(2026, 11, $absences);
        foreach (['Abgelehnt', 'Storniert', 'Krank', 'Offene Antr'] as $absent) {
            $this->assertStringNotContainsString($absent, $text);
        }
        $this->assertStringNotContainsString('Abwesenheiten', $text);
    }

    public function testOnlyPendingAbsencesShowNoApprovedTable(): void {
        $text = $this->monthPdf(2026, 11, [$this->absence('2026-11-17', '2026-11-18', Absence::STATUS_PENDING, days: '2')]);

        $this->assertStringContainsString('Offene Anträge, zählen noch nicht', $text);
        $this->assertStringNotContainsString('Genehmigt', $text);
        $this->assertStringNotContainsString('Abwesenheiten', $text);
    }

    public function testStatisticsWithoutPerAbsenceDaysFallBackToTheStoredDays(): void {
        $stats = $this->monthStats(2026, 11, []);
        unset($stats['absenceDaysById']);
        $vacation = [$this->absence('2026-11-30', '2026-12-04')];

        $text = $this->pdfText($this->pdfService()->generateMonthlyReport($this->employee(), 2026, 11, [], $vacation, [], $stats));
        $this->assertStringContainsString('30.11. - 4.12.', $text);
        $this->assertStringNotContainsString('davon im', $text);
    }

    /** @return string[] */
    private function cells(string $text): array {
        return explode("\n", $text);
    }

    private function tageColumnSum(string $text): float {
        $cells = $this->cells($text);
        $start = array_search('Abwesenheiten', $cells, true);
        $this->assertNotFalse($start, 'Abwesenheitstabelle fehlt');
        $sum = 0.0;
        $rows = 0;
        for ($i = $start + 1; $i < count($cells); $i++) {
            if ($cells[$i] === 'Zusammenfassung' || str_starts_with($cells[$i], 'Offene Antr')) {
                break;
            }
            if (preg_match('/^\d+\.\d+\. - \d+\.\d+\.$/', $cells[$i]) === 1) {
                $sum += (float)str_replace(',', '.', $cells[$i + 1]);
                $rows++;
            }
        }
        $this->assertGreaterThan(0, $rows);
        return $sum;
    }

    private function summaryAbsenceDays(string $text): float {
        $cells = $this->cells($text);
        $i = array_search('Abwesenheitstage:', $cells, true);
        $this->assertNotFalse($i);
        return (float)str_replace(',', '.', $cells[$i + 1]);
    }

    public function testTageColumnSumsToTheSummaryInMonthAndRange(): void {
        $absences = [
            $this->absence('2026-11-30', '2026-12-04'),
            $this->absence('2026-11-16', '2026-11-17', type: Absence::TYPE_SICK, days: '2'),
            $this->absence('2026-11-23', '2026-11-23', scope: 0.5, type: Absence::TYPE_UNPAID, days: '0.5'),
        ];
        $holidays = [$this->holiday('2026-12-02')];

        foreach ([[2026, 11], [2026, 12]] as [$y, $m]) {
            $text = $this->monthPdf($y, $m, $absences, $holidays);
            $this->assertSame($this->summaryAbsenceDays($text), $this->tageColumnSum($text), "Monat $m");
        }
        $text = $this->rangePdf('2026-11-01', '2026-12-02', $absences, $holidays);
        $this->assertSame($this->summaryAbsenceDays($text), $this->tageColumnSum($text), 'Zeitraum');
    }

    public function testNovemberTageColumnShowsOneDayAndTotalInTheNote(): void {
        $text = $this->monthPdf(2026, 11, [$this->absence('2026-11-30', '2026-12-04')]);

        $this->assertSame(1.0, $this->tageColumnSum($text));
        $this->assertStringContainsString('Gesamt: 5 Tage, davon im Monat: 1 Tag', $text);
    }

    public function testRangeNoteShowsTotalAndSubtotal(): void {
        $text = $this->rangePdf('2026-11-01', '2026-12-02', [$this->absence('2026-11-30', '2026-12-04')]);

        $this->assertStringContainsString('Gesamt: 5 Tage, davon im Zeitraum: 3 Tage', $text);
    }

    public function testAbsenceOutsideTheEmploymentWindowShowsZeroDaysAndStillMatchesTheSummary(): void {
        $this->entryDate = new DateTime('2026-11-20');
        $absences = [
            $this->absence('2026-11-10', '2026-11-12', days: '3'),
            $this->absence('2026-11-23', '2026-11-24', days: '2'),
        ];

        $range = $this->rangePdf('2026-11-01', '2026-11-30', $absences);
        $this->assertSame(2.0, $this->summaryAbsenceDays($range));
        $this->assertSame(2.0, $this->tageColumnSum($range));

        $month = $this->monthPdf(2026, 11, $absences);
        $this->assertSame($this->summaryAbsenceDays($month), $this->tageColumnSum($month));
    }

    public function testFutureMonthMapEqualsAbsenceDays(): void {
        $absences = [
            $this->absence('2030-03-28', '2030-04-03', days: '5'),
            $this->absence('2030-03-12', '2030-03-12', scope: 0.5, type: Absence::TYPE_SICK, days: '0.5'),
        ];

        $stats = $this->monthStats(2030, 3, $absences);
        $this->assertTrue($stats['isFutureMonth']);
        $this->assertSame([1 => 2.0, 2 => 0.5], $stats['absenceDaysById']);
        $this->assertSame((float)$stats['absenceDays'], array_sum($stats['absenceDaysById']));
    }

    public function testHourlySickAndCompensatoryMapsSumToAbsenceDays(): void {
        $hourly = $this->absence('2026-11-10', '2026-11-10', type: Absence::TYPE_SICK, days: '1');
        $hourly->setAbsenceMinutes(120);
        $absences = [
            $hourly,
            $this->absence('2026-11-17', '2026-11-18', type: Absence::TYPE_COMPENSATORY, days: '2'),
            $this->absence('2026-11-19', '2026-11-19', type: Absence::TYPE_VACATION, days: '1'),
        ];

        foreach ([$this->monthStats(2026, 11, $absences), $this->rangeStats('2026-11-01', '2026-11-30', $absences)] as $stats) {
            $this->assertSame(0.25, (float)$stats['absenceDaysById'][1]);
            $this->assertSame((float)$stats['absenceDays'], array_sum($stats['absenceDaysById']));
            $this->assertSame(3.25, (float)$stats['absenceDays']);
        }
    }

    public function testYearSpanningAbsenceInDecemberAndJanuaryPdfs(): void {
        $vacation = [$this->absence('2026-12-28', '2027-01-05', days: '7')];

        $december = $this->monthPdf(2026, 12, $vacation);
        $this->assertStringContainsString('Gesamt: 7 Tage, davon im Monat: 4 Tage', $december);
        $this->assertSame(4.0, $this->summaryAbsenceDays($december));
        $this->assertSame(4.0, $this->tageColumnSum($december));

        $january = $this->monthPdf(2027, 1, $vacation);
        $this->assertStringContainsString('Gesamt: 7 Tage, davon im Monat: 3 Tage', $january);
        $this->assertSame(3.0, $this->summaryAbsenceDays($january));
        $this->assertSame(3.0, $this->tageColumnSum($january));
    }
}
