<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\CompanySettingMapper;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Db\HolidayMapper;
use OCA\WorkTime\Db\HolidaySkipMapper;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\HolidayService;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\DB\Exception as DbException;
use OCP\IDBConnection;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class HolidayServiceOwnChangesTest extends TestCase {

    private HolidayService $service;
    private AuditLogService $auditLog;
    /** @var array<int, Holiday> */
    private array $rows = [];
    /** @var array<string, true> 'state|Y-m-d' */
    private array $skips = [];
    /** @var array<string, string> */
    private array $settings = [];
    private int $nextId = 1;

    protected function setUp(): void {
        $this->rows = [];
        $this->skips = [];
        $this->settings = [];
        $this->nextId = 1;

        $holidays = $this->createMock(HolidayMapper::class);
        $holidays->method('insert')->willReturnCallback(function (Holiday $h): Holiday {
            foreach ($this->rows as $row) {
                if ($row->getFederalState() === $h->getFederalState() && $row->getDate()->format('Y-m-d') === $h->getDate()->format('Y-m-d')) {
                    throw new class ('duplicate') extends DbException {
                        public function getReason(): ?int {
                            return DbException::REASON_UNIQUE_CONSTRAINT_VIOLATION;
                        }
                    };
                }
            }
            $h->setId($this->nextId++);
            $this->rows[$h->getId()] = $h;
            return $h;
        });
        $holidays->method('find')->willReturnCallback(fn (int $id): Holiday => $this->rows[$id] ?? throw new DoesNotExistException(''));
        $holidays->method('update')->willReturnArgument(0);
        $holidays->method('delete')->willReturnCallback(function (Holiday $h): Holiday {
            unset($this->rows[$h->getId()]);
            return $h;
        });
        $holidays->method('findByDateAndState')->willReturnCallback(function (DateTime $d, string $state): Holiday {
            foreach ($this->rows as $row) {
                if ($row->getFederalState() === $state && $row->getDate()->format('Y-m-d') === $d->format('Y-m-d')) {
                    return $row;
                }
            }
            throw new DoesNotExistException('');
        });
        $holidays->method('isHoliday')->willReturnCallback(fn (DateTime $d, string $state): bool => $this->rowOn($d->format('Y-m-d'), $state) !== null);
        $holidays->method('hasAutoForYearAndState')->willReturnCallback(function (int $y, string $state): bool {
            foreach ($this->rows as $row) {
                if ($row->getYear() === $y && $row->getFederalState() === $state && !$row->getIsManual()) {
                    return true;
                }
            }
            return false;
        });
        $holidays->method('deleteAutoByYearAndState')->willReturnCallback(function (int $y, string $state): int {
            return $this->deleteWhere(fn (Holiday $r): bool => $r->getYear() === $y && $r->getFederalState() === $state && !$r->getIsManual());
        });
        $holidays->method('deleteEditedByYearAndState')->willReturnCallback(function (int $y, string $state): int {
            return $this->deleteWhere(fn (Holiday $r): bool => $r->getFederalState() === $state
                && $r->getAutoOriginDate() !== null && (int)$r->getAutoOriginDate()->format('Y') === $y);
        });
        $holidays->method('findOriginDatesByYearAndState')->willReturnCallback(function (int $y, string $state): array {
            $dates = [];
            foreach ($this->rows as $row) {
                if ($row->getFederalState() === $state && $row->getAutoOriginDate() !== null && (int)$row->getAutoOriginDate()->format('Y') === $y) {
                    $dates[] = $row->getAutoOriginDate()->format('Y-m-d');
                }
            }
            return $dates;
        });
        $holidays->method('hasOriginOnDate')->willReturnCallback(function (DateTime $d, string $state): bool {
            foreach ($this->rows as $row) {
                if ($row->getFederalState() === $state && $row->getAutoOriginDate()?->format('Y-m-d') === $d->format('Y-m-d')) {
                    return true;
                }
            }
            return false;
        });
        $holidays->method('findAutoYearStatesFrom')->willReturnCallback(function (int $from): array {
            $pairs = [];
            foreach ($this->rows as $row) {
                if ($row->getYear() >= $from && !$row->getIsManual()) {
                    $pairs[$row->getYear() . $row->getFederalState()] = ['year' => $row->getYear(), 'federalState' => $row->getFederalState()];
                }
            }
            return array_values($pairs);
        });
        $holidays->method('replaceAutoOnDate')->willReturnCallback(function (DateTime $d, string $state, ?Holiday $replacement, bool $override = false): void {
            $day = $d->format('Y-m-d');
            $this->deleteWhere(fn (Holiday $r): bool => $r->getFederalState() === $state && (
                ($r->getDate()->format('Y-m-d') === $day && !$r->getIsManual())
                || ($override && $r->getAutoOriginDate()?->format('Y-m-d') === $day)
            ));
            if ($replacement !== null && $this->rowOn($day, $state) === null) {
                $replacement->setId($this->nextId++);
                $this->rows[$replacement->getId()] = $replacement;
            }
        });

        $skips = $this->createMock(HolidaySkipMapper::class);
        $skips->method('remember')->willReturnCallback(function (DateTime $d, string $state): void {
            $this->skips[$state . '|' . $d->format('Y-m-d')] = true;
        });
        $skips->method('exists')->willReturnCallback(fn (DateTime $d, string $state): bool => isset($this->skips[$state . '|' . $d->format('Y-m-d')]));
        $skips->method('forget')->willReturnCallback(function (DateTime $d, string $state): void {
            unset($this->skips[$state . '|' . $d->format('Y-m-d')]);
        });
        $skips->method('forgetByYearAndState')->willReturnCallback(function (int $y, string $state): void {
            foreach (array_keys($this->skips) as $key) {
                if (str_starts_with($key, $state . '|' . $y . '-')) {
                    unset($this->skips[$key]);
                }
            }
        });
        $skips->method('findDatesByYearAndState')->willReturnCallback(function (int $y, string $state): array {
            $dates = [];
            foreach (array_keys($this->skips) as $key) {
                if (str_starts_with($key, $state . '|' . $y . '-')) {
                    $dates[] = substr($key, 3);
                }
            }
            return $dates;
        });

        $settings = $this->createMock(CompanySettingMapper::class);
        $settings->method('getValue')->willReturnCallback(fn (string $key, ?string $default = null): ?string => $this->settings[$key] ?? $default);

        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnCallback(static fn (string $text): string => $text);

        $this->auditLog = $this->createMock(AuditLogService::class);
        $this->service = new HolidayService(
            $holidays,
            $settings,
            $this->auditLog,
            $this->createMock(LoggerInterface::class),
            $l,
            $skips,
            $this->createMock(IDBConnection::class),
        );
    }

    private function deleteWhere(callable $predicate): int {
        $count = 0;
        foreach ($this->rows as $id => $row) {
            if ($predicate($row)) {
                unset($this->rows[$id]);
                $count++;
            }
        }
        return $count;
    }

    private function rowOn(string $day, string $state): ?Holiday {
        foreach ($this->rows as $row) {
            if ($row->getFederalState() === $state && $row->getDate()->format('Y-m-d') === $day) {
                return $row;
            }
        }
        return null;
    }

    /** @return list<string> sorted dates of all rows for a state */
    private function dates(string $state): array {
        $dates = [];
        foreach ($this->rows as $row) {
            if ($row->getFederalState() === $state) {
                $dates[] = $row->getDate()->format('Y-m-d');
            }
        }
        sort($dates);
        return $dates;
    }

    private function rowCount(string $day, string $state): int {
        return count(array_filter($this->dates($state), static fn (string $d): bool => $d === $day));
    }

    public function testEditedAutoHolidayKeepsItsChangeAfterRegenerate(): void {
        $this->service->generateHolidays(2026, 'BW');
        $karfreitag = $this->rowOn('2026-04-03', 'BW');
        $this->service->update($karfreitag->getId(), '2026-04-03', 'Karfreitag', 0.5, 'admin');

        $this->service->generateHolidays(2026, 'BW');

        $this->assertSame(0.5, $this->rowOn('2026-04-03', 'BW')->getScopeValue());
        $this->assertSame(1, $this->rowCount('2026-04-03', 'BW'));
    }

    public function testEditedAutoHolidayIsFlaggedAsOwnDecision(): void {
        $this->service->generateHolidays(2026, 'BW');
        $row = $this->rowOn('2026-01-01', 'BW');

        $this->service->update($row->getId(), '2026-01-01', 'Neujahr', 0.5, 'admin');

        $this->assertSame(1, $row->getIsManual());
        $this->assertSame('2026-01-01', $row->getAutoOriginDate()->format('Y-m-d'));
    }

    public function testEditingAManualHolidayDoesNotGiveItAnOrigin(): void {
        $manual = $this->service->createManual('2026-06-17', 'Betriebsfest', ['BW'], 1.0, 'admin')[0];

        $updated = $this->service->update($manual->getId(), '2026-06-18', 'Betriebsfest', 1.0, 'admin');

        $this->assertNull($updated->getAutoOriginDate());
    }

    public function testMovedAutoHolidayIsNotCreatedAgainOnItsOriginalDate(): void {
        $this->service->generateHolidays(2026, 'BW');
        $this->service->update($this->rowOn('2026-10-03', 'BW')->getId(), '2026-10-05', 'Tag der Deutschen Einheit', 1.0, 'admin');

        $this->service->generateHolidays(2026, 'BW');

        $this->assertSame(0, $this->rowCount('2026-10-03', 'BW'));
        $this->assertSame(1, $this->rowCount('2026-10-05', 'BW'));
    }

    public function testMovedAutoHolidayStaysAfterEnsureOfAYearWithoutAutoRows(): void {
        $this->service->generateHolidays(2026, 'BW');
        foreach ($this->rows as $row) {
            $this->service->update($row->getId(), $row->getDate()->format('Y-m-d'), $row->getName(), 0.5, 'admin');
        }

        $this->service->ensureHolidaysForYear(2026, 'BW');

        $this->assertCount(count(array_unique($this->dates('BW'))), $this->dates('BW'));
        $this->assertSame(0.5, $this->rowOn('2026-01-01', 'BW')->getScopeValue());
    }

    public function testDeletedAutoHolidayStaysDeletedAfterRegenerateAndEnsure(): void {
        $this->service->generateHolidays(2026, 'BW');
        $this->service->delete($this->rowOn('2026-01-06', 'BW')->getId(), 'admin');
        $this->assertSame(0, $this->rowCount('2026-01-06', 'BW'));

        $this->service->generateHolidays(2026, 'BW');
        $this->assertSame(0, $this->rowCount('2026-01-06', 'BW'));

        $this->service->ensureHolidaysForYear(2026, 'BW');
        $this->assertSame(0, $this->rowCount('2026-01-06', 'BW'));
        $this->assertSame(1, $this->rowCount('2026-01-01', 'BW'));
    }

    public function testDeletedAutoHolidayIsRememberedOnlyForItsYearAndState(): void {
        $this->service->generateHolidays(2026, 'BW');
        $this->service->delete($this->rowOn('2026-01-06', 'BW')->getId(), 'admin');

        $this->service->generateHolidays(2027, 'BW');
        $this->service->generateHolidays(2026, 'BY');

        $this->assertSame(1, $this->rowCount('2027-01-06', 'BW'));
        $this->assertSame(1, $this->rowCount('2026-01-06', 'BY'));
    }

    public function testDeletingAMovedAutoHolidayRemembersTheOriginalDate(): void {
        $this->service->generateHolidays(2026, 'BW');
        $row = $this->rowOn('2026-10-03', 'BW');
        $this->service->update($row->getId(), '2026-10-05', 'Tag der Deutschen Einheit', 1.0, 'admin');
        $this->service->delete($row->getId(), 'admin');

        $this->service->generateHolidays(2026, 'BW');

        $this->assertSame(0, $this->rowCount('2026-10-03', 'BW'));
        $this->assertSame(0, $this->rowCount('2026-10-05', 'BW'));
    }

    public function testDeletionIsRememberedBeforeTheRowIsRemoved(): void {
        $order = [];
        $holidays = $this->createMock(HolidayMapper::class);
        $holidays->method('find')->willReturn($this->autoHoliday());
        $holidays->method('delete')->willReturnCallback(function (Holiday $h) use (&$order): Holiday {
            $order[] = 'delete';
            return $h;
        });
        $skips = $this->createMock(HolidaySkipMapper::class);
        $skips->method('remember')->willReturnCallback(function () use (&$order): void {
            $order[] = 'remember';
        });
        $service = new HolidayService($holidays, $this->createMock(CompanySettingMapper::class), $this->createMock(AuditLogService::class), $this->createMock(LoggerInterface::class), $this->createMock(IL10N::class), $skips, $this->createMock(IDBConnection::class));

        $service->delete(1, 'admin');

        $this->assertSame(['remember', 'delete'], $order);
    }

    public function testFailedRememberLeavesTheRowInPlace(): void {
        $holidays = $this->createMock(HolidayMapper::class);
        $holidays->method('find')->willReturn($this->autoHoliday());
        $holidays->expects($this->never())->method('delete');
        $skips = $this->createMock(HolidaySkipMapper::class);
        $skips->method('remember')->willThrowException(new \RuntimeException('db down'));
        $service = new HolidayService($holidays, $this->createMock(CompanySettingMapper::class), $this->createMock(AuditLogService::class), $this->createMock(LoggerInterface::class), $this->createMock(IL10N::class), $skips, $this->createMock(IDBConnection::class));

        $this->expectException(\RuntimeException::class);
        $service->delete(1, 'admin');
    }

    public function testFailedDeleteRollsBackAndRemembersNoSkip(): void {
        $holidays = $this->createMock(HolidayMapper::class);
        $holidays->method('find')->willReturn($this->autoHoliday());
        $holidays->method('delete')->willThrowException(new \RuntimeException('db down'));
        $skips = $this->createMock(HolidaySkipMapper::class);
        $db = $this->createMock(IDBConnection::class);
        $db->expects($this->once())->method('beginTransaction');
        $db->expects($this->once())->method('rollBack');
        $db->expects($this->never())->method('commit');
        $audit = $this->createMock(AuditLogService::class);
        $audit->expects($this->never())->method('logDelete');
        $service = new HolidayService($holidays, $this->createMock(CompanySettingMapper::class), $audit, $this->createMock(LoggerInterface::class), $this->createMock(IL10N::class), $skips, $db);

        try {
            $service->delete(1, 'admin');
            $this->fail('expected the delete failure to surface');
        } catch (\RuntimeException $e) {
            $this->assertSame('db down', $e->getMessage());
        }
    }

    public function testSuccessfulDeleteCommitsOnce(): void {
        $holidays = $this->createMock(HolidayMapper::class);
        $holidays->method('find')->willReturn($this->autoHoliday());
        $db = $this->createMock(IDBConnection::class);
        $db->expects($this->once())->method('beginTransaction');
        $db->expects($this->once())->method('commit');
        $db->expects($this->never())->method('rollBack');
        $service = new HolidayService($holidays, $this->createMock(CompanySettingMapper::class), $this->createMock(AuditLogService::class), $this->createMock(LoggerInterface::class), $this->createMock(IL10N::class), $this->createMock(HolidaySkipMapper::class), $db);

        $service->delete(1, 'admin');
    }

    private function autoHoliday(): Holiday {
        $h = new Holiday();
        $h->setId(1);
        $h->setDate(new DateTime('2026-01-06'));
        $h->setName('Heilige Drei Könige');
        $h->setFederalState('BW');
        $h->setYear(2026);
        $h->setIsManual(false);
        return $h;
    }

    public function testDeletingAManualHolidayRemembersNothing(): void {
        $manual = $this->service->createManual('2026-06-17', 'Betriebsfest', ['BW'], 1.0, 'admin')[0];
        $this->service->delete($manual->getId(), 'admin');

        $this->assertSame([], $this->skips);
    }

    public function testManualHolidaysSurviveRegenerate(): void {
        $this->service->createManual('2026-06-17', 'Betriebsfest', ['BW'], 1.0, 'admin');

        $this->service->generateHolidays(2026, 'BW');

        $this->assertSame(1, $this->rowCount('2026-06-17', 'BW'));
    }

    public function testResetRestoresTheAutomaticState(): void {
        $this->service->generateHolidays(2026, 'BW');
        $this->service->update($this->rowOn('2026-04-03', 'BW')->getId(), '2026-04-03', 'Karfreitag', 0.5, 'admin');
        $this->service->update($this->rowOn('2026-10-03', 'BW')->getId(), '2026-10-05', 'Tag der Deutschen Einheit', 1.0, 'admin');
        $this->service->delete($this->rowOn('2026-01-06', 'BW')->getId(), 'admin');
        $manual = $this->service->createManual('2026-06-17', 'Betriebsfest', ['BW'], 1.0, 'admin');

        $this->service->generateHolidays(2026, 'BW', 'admin', true);

        $this->assertSame(1.0, $this->rowOn('2026-04-03', 'BW')->getScopeValue());
        $this->assertSame(1, $this->rowCount('2026-10-03', 'BW'));
        $this->assertSame(0, $this->rowCount('2026-10-05', 'BW'));
        $this->assertSame(1, $this->rowCount('2026-01-06', 'BW'));
        $this->assertSame(1, $this->rowCount('2026-06-17', 'BW'));
        $this->assertSame([], $this->skips);
        $this->assertSame(count($this->dates('BW')), count(array_unique($this->dates('BW'))));
    }

    public function testResetOfOneYearLeavesOtherYearsOwnChangesAlone(): void {
        $this->service->generateHolidays(2026, 'BW');
        $this->service->generateHolidays(2027, 'BW');
        $this->service->delete($this->rowOn('2027-01-06', 'BW')->getId(), 'admin');

        $this->service->generateHolidays(2026, 'BW', 'admin', true);
        $this->service->generateHolidays(2027, 'BW');

        $this->assertSame(0, $this->rowCount('2027-01-06', 'BW'));
    }

    private function editChristmasEve(): void {
        $this->service->generateHolidays(2099, 'BW');
        $row = $this->rowOn('2099-12-24', 'BW');
        $this->service->update($row->getId(), '2099-12-24', 'Heiligabend', 1.0, 'admin');
    }

    public function testSavingASpecialDayWithoutChangeKeepsTheEditedRow(): void {
        $this->editChristmasEve();

        $this->service->refreshSpecialDays(new DateTime('2026-12-12'), []);

        $this->assertSame(1.0, $this->rowOn('2099-12-24', 'BW')->getScopeValue());
        $this->assertSame(1, $this->rowCount('2099-12-24', 'BW'));
    }

    public function testChangingASpecialDayOverridesTheEditedRow(): void {
        $this->editChristmasEve();
        $this->settings['christmas_eve_half_day'] = 'none';

        $this->service->refreshSpecialDays(new DateTime('2026-12-12'), ['christmas_eve_half_day']);

        $this->assertSame(0, $this->rowCount('2099-12-24', 'BW'));
        $this->assertSame(1, $this->rowCount('2099-12-31', 'BW'));
    }

    public function testChangingASpecialDayToHalfReplacesAnEditedFullRow(): void {
        $this->editChristmasEve();
        $this->settings['christmas_eve_half_day'] = 'half';

        $this->service->refreshSpecialDays(new DateTime('2026-12-12'), ['christmas_eve_half_day']);

        $this->assertSame(0.5, $this->rowOn('2099-12-24', 'BW')->getScopeValue());
        $this->assertNull($this->rowOn('2099-12-24', 'BW')->getAutoOriginDate());
    }

    public function testChangingAnotherSpecialDayLeavesTheEditedOneAlone(): void {
        $this->editChristmasEve();
        $this->settings['new_years_eve_half_day'] = 'none';

        $this->service->refreshSpecialDays(new DateTime('2026-12-12'), ['new_years_eve_half_day']);

        $this->assertSame(1.0, $this->rowOn('2099-12-24', 'BW')->getScopeValue());
        $this->assertSame(0, $this->rowCount('2099-12-31', 'BW'));
    }

    public function testChangedSpecialDayAlsoBringsBackADeletedOne(): void {
        $this->service->generateHolidays(2099, 'BW');
        $this->service->delete($this->rowOn('2099-12-24', 'BW')->getId(), 'admin');
        $this->service->refreshSpecialDays(new DateTime('2026-12-12'), []);
        $this->assertSame(0, $this->rowCount('2099-12-24', 'BW'));

        $this->service->refreshSpecialDays(new DateTime('2026-12-12'), ['christmas_eve_half_day']);

        $this->assertSame(1, $this->rowCount('2099-12-24', 'BW'));
    }

    public function testPlainSaveStillRepairsAMissingAutoRow(): void {
        $this->service->generateHolidays(2099, 'BW');
        unset($this->rows[$this->rowOn('2099-12-24', 'BW')->getId()]);

        $this->service->refreshSpecialDays(new DateTime('2026-12-12'), []);

        $this->assertSame(1, $this->rowCount('2099-12-24', 'BW'));
    }

    public function testSpecialDayRefreshDoesNotDuplicateAMovedEditedRow(): void {
        $this->service->generateHolidays(2099, 'BW');
        $this->service->update($this->rowOn('2099-12-24', 'BW')->getId(), '2099-12-23', 'Heiligabend', 1.0, 'admin');

        $this->service->refreshSpecialDays(new DateTime('2026-12-12'), []);

        $this->assertSame(0, $this->rowCount('2099-12-24', 'BW'));
        $this->assertSame(1, $this->rowCount('2099-12-23', 'BW'));
    }

    public function testBavariaHasAssumptionDayByDefault(): void {
        $this->service->generateHolidays(2026, 'BY');

        $this->assertSame(1, $this->rowCount('2026-08-15', 'BY'));
    }

    public function testBavariaWithSwitchOffHasNoAssumptionDay(): void {
        $this->settings['bavaria_assumption_day'] = '0';

        $this->service->generateHolidays(2026, 'BY');

        $this->assertSame(0, $this->rowCount('2026-08-15', 'BY'));
        $this->assertSame(1, $this->rowCount('2026-11-01', 'BY'));
    }

    public function testSaarlandAlwaysHasAssumptionDay(): void {
        $this->settings['bavaria_assumption_day'] = '0';

        $this->service->generateHolidays(2026, 'SL');

        $this->assertSame(1, $this->rowCount('2026-08-15', 'SL'));
    }

    public function testSwitchOffAffectsNoOtherState(): void {
        $this->settings['bavaria_assumption_day'] = '0';

        $this->service->generateHolidays(2026, 'BW');

        $this->assertSame(0, $this->rowCount('2026-08-15', 'BW'));
        $this->assertSame(1, $this->rowCount('2026-01-06', 'BW'));
    }

    public function testSwitchingOffThenOnRestoresTheAssumptionDayFromTodayOn(): void {
        $this->service->generateHolidays(2099, 'BY');
        $this->service->generateHolidays(2020, 'BY');

        $this->settings['bavaria_assumption_day'] = '0';
        $this->service->refreshSpecialDays(new DateTime('2026-12-12'), ['bavaria_assumption_day']);
        $this->assertSame(0, $this->rowCount('2099-08-15', 'BY'));
        $this->assertSame(1, $this->rowCount('2020-08-15', 'BY'));

        $this->settings['bavaria_assumption_day'] = '1';
        $this->service->refreshSpecialDays(new DateTime('2026-12-12'), ['bavaria_assumption_day']);
        $this->assertSame(1, $this->rowCount('2099-08-15', 'BY'));
        $this->assertSame(1, $this->rowCount('2020-08-15', 'BY'));
    }

    public function testSwitchRefreshLeavesOtherStatesAlone(): void {
        $this->service->generateHolidays(2099, 'SL');
        $this->settings['bavaria_assumption_day'] = '0';

        $this->service->refreshSpecialDays(new DateTime('2026-12-12'), ['bavaria_assumption_day']);

        $this->assertSame(1, $this->rowCount('2099-08-15', 'SL'));
    }

    /** @return array<string, array{int, string, bool}> */
    public static function oneOffProvider(): array {
        return [
            'Berlin 2020' => [2020, 'BE', true],
            'Berlin 2025' => [2025, 'BE', true],
            'Berlin 2019' => [2019, 'BE', false],
            'Berlin 2021' => [2021, 'BE', false],
            'Berlin 2026' => [2026, 'BE', false],
            'Brandenburg 2020' => [2020, 'BB', false],
            'Bayern 2025' => [2025, 'BY', false],
            'Hamburg 2025' => [2025, 'HH', false],
        ];
    }

    /** @dataProvider oneOffProvider */
    public function testEightMayOnlyInBerlin2020And2025(int $year, string $state, bool $expected): void {
        $this->service->generateHolidays($year, $state);

        $this->assertSame($expected ? 1 : 0, $this->rowCount($year . '-05-08', $state));
    }

    public function testBerlinGenerationKeepsTheOtherHolidays(): void {
        $this->service->generateHolidays(2025, 'BE');

        $this->assertSame(1, $this->rowCount('2025-05-01', 'BE'));
        $this->assertSame(1, $this->rowCount('2025-04-18', 'BE'));
    }

    public function testMigrationAddsTheOneOffsToGeneratedBerlinYears(): void {
        $this->service->generateHolidays(2022, 'BE');
        $this->service->generateHolidays(2020, 'BE');
        unset($this->rows[$this->rowOn('2020-05-08', 'BE')->getId()]);
        $this->service->generateHolidays(2025, 'BE');
        unset($this->rows[$this->rowOn('2025-05-08', 'BE')->getId()]);

        $added = $this->service->addOneOffHolidaysToGeneratedYears();

        $this->assertSame(2, $added);
        $this->assertSame(1, $this->rowCount('2020-05-08', 'BE'));
        $this->assertSame(1, $this->rowCount('2025-05-08', 'BE'));
        $this->assertSame(0, $this->rowCount('2022-05-08', 'BE'));
    }

    public function testMigrationSkipsYearsThatWereNeverGenerated(): void {
        $this->service->generateHolidays(2022, 'BE');

        $this->assertSame(0, $this->service->addOneOffHolidaysToGeneratedYears());
        $this->assertSame(0, $this->rowCount('2025-05-08', 'BE'));
    }

    public function testMigrationIgnoresYearsWithOnlyManualHolidays(): void {
        $this->service->createManual('2025-06-17', 'Betriebsfest', ['BE'], 1.0, 'admin');

        $this->assertSame(0, $this->service->addOneOffHolidaysToGeneratedYears());
    }

    public function testMigrationIsIdempotent(): void {
        $this->service->generateHolidays(2025, 'BE');
        unset($this->rows[$this->rowOn('2025-05-08', 'BE')->getId()]);

        $this->assertSame(1, $this->service->addOneOffHolidaysToGeneratedYears());
        $this->assertSame(0, $this->service->addOneOffHolidaysToGeneratedYears());
        $this->assertSame(1, $this->rowCount('2025-05-08', 'BE'));
    }

    public function testMigrationRespectsARememberedDeletion(): void {
        $this->service->generateHolidays(2025, 'BE');
        $this->service->delete($this->rowOn('2025-05-08', 'BE')->getId(), 'admin');

        $this->assertSame(0, $this->service->addOneOffHolidaysToGeneratedYears());
        $this->assertSame(0, $this->rowCount('2025-05-08', 'BE'));
    }

    public function testMigrationKeepsAManualHolidayOnTheSameDate(): void {
        $this->service->generateHolidays(2025, 'BE');
        unset($this->rows[$this->rowOn('2025-05-08', 'BE')->getId()]);
        $this->service->createManual('2025-05-08', 'Eigener Tag', ['BE'], 0.5, 'admin');

        $this->assertSame(0, $this->service->addOneOffHolidaysToGeneratedYears());
        $this->assertSame('Eigener Tag', $this->rowOn('2025-05-08', 'BE')->getName());
    }

    /** @return array<string, array{string, int, string}> */
    public static function addedHolidayProvider(): array {
        return [
            'Saxony 2026' => ['SN', 2026, '2026-11-18'],
            'Saxony 2027' => ['SN', 2027, '2027-11-17'],
            'Saxony, 23 November is a Wednesday' => ['SN', 2033, '2033-11-16'],
            'Berlin Women\'s Day' => ['BE', 2027, '2027-03-08'],
            'Mecklenburg Women\'s Day' => ['MV', 2027, '2027-03-08'],
            'Thuringia Children\'s Day' => ['TH', 2027, '2027-09-20'],
            'Berlin one-off' => ['BE', 2028, '2028-06-17'],
        ];
    }

    /** Puts the year into the state an installation had before the holiday was added. */
    private function generateWithout(string $state, int $year, string $day): void {
        $this->service->generateHolidays($year, $state);
        $row = $this->rowOn($day, $state);
        $this->assertNotNull($row, "$day is generated for $state");
        unset($this->rows[$row->getId()]);
    }

    /** @dataProvider addedHolidayProvider */
    public function testBackfillAddsTheHolidayToAGeneratedYear(string $state, int $year, string $day): void {
        $this->generateWithout($state, $year, $day);

        $result = $this->service->backfillLegalHolidays();

        $this->assertSame(1, $result['added']);
        $this->assertSame(1, $this->rowCount($day, $state));
        $this->assertFalse((bool)$this->rowOn($day, $state)->getIsManual());
        $this->assertContains($day, array_map(static fn (Holiday $h): string => $h->getDate()->format('Y-m-d'), $result['holidays']));
    }

    public function testBackfillAuditsEachAddedHolidayOnce(): void {
        $this->generateWithout('SN', 2026, '2026-11-18');
        $this->auditLog->expects($this->once())->method('logCreate')->with(
            'system', 'holiday', $this->greaterThan(0),
            $this->callback(static fn (array $new): bool => $new['date'] === '2026-11-18' && $new['federalState'] === 'SN'),
        );

        $this->service->backfillLegalHolidays();
        $this->service->backfillLegalHolidays();
    }

    public function testBackfillLeavesYearsBefore2026Alone(): void {
        $this->generateWithout('SN', 2025, '2025-11-19');

        $this->assertSame(['added' => 0, 'holidays' => []], $this->service->backfillLegalHolidays());
        $this->assertSame(0, $this->rowCount('2025-11-19', 'SN'));
    }

    public function testBackfillIsIdempotent(): void {
        $this->generateWithout('SN', 2026, '2026-11-18');

        $this->assertSame(1, $this->service->backfillLegalHolidays()['added']);
        $this->assertSame(0, $this->service->backfillLegalHolidays()['added']);
        $this->assertSame(1, $this->rowCount('2026-11-18', 'SN'));
    }

    public function testBackfillKeepsAManualHolidayAndReportsItForTheRecount(): void {
        $this->generateWithout('SN', 2026, '2026-11-18');
        $this->service->createManual('2026-11-18', 'Eigener Tag', ['SN'], 0.5, 'admin');

        $result = $this->service->backfillLegalHolidays();

        $this->assertSame(0, $result['added']);
        $this->assertSame('Eigener Tag', $this->rowOn('2026-11-18', 'SN')->getName());
        $this->assertCount(1, $result['holidays']);
    }

    public function testBackfillRespectsADeletedAndAMovedHoliday(): void {
        $this->service->generateHolidays(2026, 'SN');
        $this->service->delete($this->rowOn('2026-11-18', 'SN')->getId(), 'admin');
        $this->service->generateHolidays(2027, 'TH');
        $this->service->update($this->rowOn('2027-09-20', 'TH')->getId(), '2027-09-21', 'Verschoben', 1.0, 'admin');

        $this->assertSame(['added' => 0, 'holidays' => []], $this->service->backfillLegalHolidays());
        $this->assertSame(0, $this->rowCount('2026-11-18', 'SN'));
        $this->assertSame(0, $this->rowCount('2027-09-20', 'TH'));
    }

    public function testBackfillDoesNotRestoreOtherHolidays(): void {
        $this->generateWithout('SN', 2026, '2026-10-31');

        $this->assertSame(0, $this->service->backfillLegalHolidays()['added']);
        $this->assertSame(0, $this->rowCount('2026-10-31', 'SN'));
    }
}
