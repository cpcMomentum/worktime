<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use OCA\WorkTime\Db\CompanySettingMapper;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Db\HolidayMapper;
use OCA\WorkTime\Db\HolidaySkipMapper;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\HolidayService;
use OCP\IDBConnection;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;
use Yasumi\Holiday as ReferenceHoliday;
use Yasumi\Yasumi;

/** Compares the generated holidays of all 16 states with the independent Yasumi library. */
class HolidayReferenceTest extends TestCase {

    private const FROM_YEAR = 2026;
    private const TO_YEAR = 2035;

    private const PROVIDERS = [
        'BW' => 'BadenWurttemberg',
        'BY' => 'Bavaria',
        'BE' => 'Berlin',
        'BB' => 'Brandenburg',
        'HB' => 'Bremen',
        'HH' => 'Hamburg',
        'HE' => 'Hesse',
        'MV' => 'MecklenburgWesternPomerania',
        'NI' => 'LowerSaxony',
        'NW' => 'NorthRhineWestphalia',
        'RP' => 'RhinelandPalatinate',
        'SL' => 'Saarland',
        'SN' => 'Saxony',
        'ST' => 'SaxonyAnhalt',
        'SH' => 'SchleswigHolstein',
        'TH' => 'Thuringia',
    ];

    /** @return array<string, array{string, int}> */
    public static function stateYearProvider(): array {
        $cases = [];
        foreach (array_keys(self::PROVIDERS) as $state) {
            for ($year = self::FROM_YEAR; $year <= self::TO_YEAR; $year++) {
                $cases["$state $year"] = [$state, $year];
            }
        }
        return $cases;
    }

    /** @dataProvider stateYearProvider */
    public function testGeneratedHolidaysMatchTheReference(string $state, int $year): void {
        $own = $this->generatedDates($state, $year);
        $reference = $this->referenceDates($state, $year);

        $this->assertSame([], array_values(array_diff($reference, $own)), "missing in WorkTime: $state $year");
        $this->assertSame(
            $this->datesOnlyInWorkTime($state, $year),
            array_values(array_diff($own, $reference)),
            "only in WorkTime: $state $year"
        );
    }

    public function testEveryStateIsCompared(): void {
        $this->assertEqualsCanonicalizing(
            array_keys(\OCA\WorkTime\Db\Employee::FEDERAL_STATES),
            array_keys(self::PROVIDERS)
        );
    }

    /**
     * Legal holidays the reference does not list as official.
     *
     * @return list<string>
     */
    private function datesOnlyInWorkTime(string $state, int $year): array {
        // Assumption Day: state-wide in Saarland, in Bavaria by municipality (company switch, on by default).
        if ($state === 'SL' || $state === 'BY') {
            return ["$year-08-15"];
        }
        // Berlin, GVBl. 2024 no. 28 p. 460: one-off holiday on 17 June 2028.
        if ($state === 'BE' && $year === 2028) {
            return ['2028-06-17'];
        }
        return [];
    }

    /** @return list<string> */
    private function generatedDates(string $state, int $year): array {
        $holidays = $this->createMock(HolidayMapper::class);
        $holidays->method('insert')->willReturnArgument(0);
        $holidays->method('findOriginDatesByYearAndState')->willReturn([]);
        $skips = $this->createMock(HolidaySkipMapper::class);
        $skips->method('findDatesByYearAndState')->willReturn([]);
        // Christmas Eve and New Year's Eve are company settings, not legal holidays.
        $settings = $this->createMock(CompanySettingMapper::class);
        $settings->method('getValue')->willReturnCallback(
            static fn (string $key, ?string $default = null): ?string => $default === 'half' ? 'none' : $default
        );

        $service = new HolidayService(
            $holidays,
            $settings,
            $this->createMock(AuditLogService::class),
            $this->createMock(LoggerInterface::class),
            $this->createMock(IL10N::class),
            $skips,
            $this->createMock(IDBConnection::class),
        );

        $dates = array_map(
            static fn (Holiday $h): string => $h->getDate()->format('Y-m-d'),
            $service->generateHolidays($year, $state)
        );
        sort($dates);
        return $dates;
    }

    /** @return list<string> */
    private function referenceDates(string $state, int $year): array {
        $dates = [];
        foreach (Yasumi::create('Germany/' . self::PROVIDERS[$state], $year) as $holiday) {
            if ($holiday->getType() === ReferenceHoliday::TYPE_OFFICIAL) {
                $dates[] = $holiday->format('Y-m-d');
            }
        }
        sort($dates);
        return array_values(array_unique($dates));
    }
}
