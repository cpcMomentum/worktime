<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Architecture;

use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Db\OvertimePayout;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Db\TimeSurchargeRule;
use OCA\WorkTime\Db\WorkSchedule;
use OCA\WorkTime\Db\YearlyCarryover;
use PHPUnit\Framework\TestCase;
use ReflectionClass;

/**
 * Hält die Musterfirma aktuell: Was neu in die Rechnung eingeht oder ihre Zahlen ausgibt,
 * muss in tests/musterfirma/abdeckung.json einem Fall, einem anderen Test oder einem Grund zugeordnet sein.
 */
class MusterfirmaAbdeckungTest extends TestCase {

    private const ENTITIES = [
        Employee::class, WorkSchedule::class, Absence::class, Holiday::class,
        TimeEntry::class, YearlyCarryover::class, OvertimePayout::class, TimeSurchargeRule::class,
    ];

    /** Methoden, die fertig gerechnete Stunden, Salden oder Urlaubskonten liefern. */
    private const RESULTS = 'getMonthlyStats|getRangeStats|getNetOvertimeMinutes|getYearOvertimeBalance|getMonthWorkSummary|getVacationStats|vacationBalanceAt|getTodayTargetMinutes|previewDays|calculateYear';

    public function testJedeAbwesenheitsartIstZugeordnet(): void {
        $this->assertZugeordnet('abwesenheitsarten', array_keys(Absence::TYPES));
    }

    public function testJedeFirmeneinstellungIstZugeordnet(): void {
        $keys = array_filter(
            (new ReflectionClass(CompanySetting::class))->getConstants(),
            static fn (string $name): bool => str_starts_with($name, 'KEY_'),
            ARRAY_FILTER_USE_KEY,
        );
        $this->assertZugeordnet('einstellungen', array_values($keys));
    }

    public function testJedesDatenfeldIstZugeordnet(): void {
        $fields = [];
        foreach (self::ENTITIES as $entity) {
            $class = new ReflectionClass($entity);
            foreach ($class->getProperties() as $property) {
                if ($property->getDeclaringClass()->getName() === $entity && !$property->isStatic()) {
                    $fields[] = $class->getShortName() . '.' . $property->getName();
                }
            }
        }
        $this->assertZugeordnet('felder', $fields);
    }

    public function testJedeAusgabeGerechneterWerteIstZugeordnet(): void {
        $this->assertZugeordnet('ausgaben', $this->ausgaben());

        $test = $this->lies('tests/e2e/musterfirma.spec.ts');
        foreach (self::abdeckung()['ausgaben']['geprueft'] as $ausgabe => $aufruf) {
            $this->assertStringContainsString($aufruf, $test, "$ausgabe: Der Durchlauf ruft $aufruf nicht auf");
        }
    }

    public function testZuordnungenZeigenAufVorhandeneFaelleUndTests(): void {
        $faelle = array_column(self::faelle(), null, 'kennung');
        foreach (self::abdeckung() as $bereich => $zuordnung) {
            if ($bereich !== 'ausgaben') {
                foreach ($zuordnung['geprueft'] as $punkt => $kennungen) {
                    $this->assertNotEmpty($kennungen, "$punkt: kein Fall genannt");
                    foreach ($kennungen as $kennung) {
                        $this->assertArrayHasKey($kennung, $faelle, "$punkt: Fall $kennung gibt es nicht");
                    }
                }
            }
            foreach ($zuordnung['andereTests'] ?? [] as $datei => $punkte) {
                $this->assertFileExists(self::wurzel() . $datei);
                foreach ($punkte as $punkt) {
                    $name = preg_replace('/^.*(?:\.|::)/', '', $punkt);
                    $this->assertNotFalse(stripos($this->lies($datei), $name), "$datei prüft $punkt nicht, $name kommt darin nicht vor");
                }
            }
            foreach (array_keys(($zuordnung['ohneEinfluss'] ?? []) + ($zuordnung['offen'] ?? [])) as $grund) {
                $this->assertGreaterThan(15, mb_strlen($grund), 'Bitte einen verständlichen Grund angeben');
            }
        }

        foreach (self::abdeckung()['abwesenheitsarten']['geprueft'] as $art => $kennungen) {
            foreach ($kennungen as $kennung) {
                $arten = array_merge(
                    array_column($faelle[$kennung]['schritte'], 'art'),
                    array_map(
                        static fn (array $s): string => ['closure' => 'company_closure'][$s['rest'] ?? ''] ?? '',
                        $faelle[$kennung]['schritte'],
                    ),
                );
                $this->assertContains($art, $arten, "Fall $kennung enthält die Abwesenheitsart $art nicht");
            }
        }
    }

    public function testJederFallIstVollstaendig(): void {
        $kennungen = [];
        foreach (self::faelle() as $fall) {
            $kennung = $fall['kennung'];
            $kennungen[] = $kennung;
            foreach (['soll', 'ist', 'fehltage'] as $reihe) {
                $this->assertCount(12, $fall['erwartet'][$reihe], "$kennung: $reihe braucht zwölf Monatswerte");
            }
            $this->assertNotSame('', trim($fall['rechenweg']), "$kennung: Rechenweg fehlt");
        }
        $this->assertSame(array_unique($kennungen), $kennungen, 'Kennung doppelt vergeben');
    }

    /** @param list<string> $vorhanden */
    private function assertZugeordnet(string $bereich, array $vorhanden): void {
        $zuordnung = self::abdeckung()[$bereich];
        $zugeordnet = array_merge(
            array_keys($zuordnung['geprueft']),
            ...array_values($zuordnung['andereTests'] ?? []),
            ...array_values($zuordnung['ohneEinfluss'] ?? []),
            ...array_values($zuordnung['offen'] ?? []),
        );

        $hinweis = 'siehe tests/musterfirma/README.md';
        $this->assertSame([], array_values(array_diff($vorhanden, $zugeordnet)), "Neu, aber in abdeckung.json unter \"$bereich\" nicht zugeordnet, $hinweis");
        $this->assertSame([], array_values(array_diff($zugeordnet, $vorhanden)), "In abdeckung.json unter \"$bereich\" zugeordnet, im Code aber nicht vorhanden, $hinweis");
        $this->assertSame(array_values(array_unique($zugeordnet)), $zugeordnet, "In \"$bereich\" doppelt zugeordnet");
    }

    /** @return list<string> Klasse::Methode jeder Stelle, die gerechnete Werte abruft, dazu alle Auswertungsrouten */
    private function ausgaben(): array {
        $found = [];
        $paths = [];
        foreach (['Controller', 'Service', 'BackgroundJob', 'Notification'] as $folder) {
            $paths = array_merge($paths, glob(self::wurzel() . "lib/$folder/*.php") ?: []);
        }
        foreach ($paths as $path) {
            $method = '';
            foreach (file($path) ?: [] as $line) {
                if (preg_match('/^\s*(?:(?:final|abstract|public|protected|private|static) )+function (\w+)/', $line, $m)) {
                    $method = $m[1];
                } elseif (preg_match('/(?:->|::)(?:' . self::RESULTS . ')\(/', $line) && !preg_match('#^\s*(?://|\*)#', $line) && !str_contains($line, '$this->getMonthlyStats(')) {
                    $found[] = basename($path, '.php') . '::' . $method;
                }
            }
        }
        foreach (require self::wurzel() . 'appinfo/routes.php' as $routes) {
            foreach ($routes as $route) {
                if (!isset($route['name'])) {
                    continue;
                }
                [$controller, $action] = explode('#', $route['name']);
                if ($controller === 'report') {
                    $found[] = 'ReportController::' . lcfirst(str_replace('_', '', ucwords($action, '_')));
                }
            }
        }
        return array_values(array_unique($found));
    }

    private static function wurzel(): string {
        return dirname(__DIR__, 3) . '/';
    }

    private function lies(string $datei): string {
        return (string)file_get_contents(self::wurzel() . $datei);
    }

    /** @return array<string, array<string, array<string, mixed>>> */
    private static function abdeckung(): array {
        return json_decode((string)file_get_contents(self::wurzel() . 'tests/musterfirma/abdeckung.json'), true, 512, JSON_THROW_ON_ERROR);
    }

    /** @return list<array<string, mixed>> */
    private static function faelle(): array {
        return json_decode((string)file_get_contents(self::wurzel() . 'tests/musterfirma/faelle.json'), true, 512, JSON_THROW_ON_ERROR);
    }
}
