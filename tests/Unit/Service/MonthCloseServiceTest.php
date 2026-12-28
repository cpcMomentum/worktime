<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\ArchiveQueueMapper;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\MonthClose;
use OCA\WorkTime\Db\MonthCloseMapper;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\ForbiddenException;
use OCA\WorkTime\Service\MonthCloseService;
use OCA\WorkTime\Service\PdfService;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\ValidationException;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class MonthCloseServiceTest extends TestCase {

    private MonthCloseMapper $mapper;
    private CompanySettingsService $settings;
    private EntitlementService $entitlement;
    private AuditLogService $audit;
    private PdfService $pdf;
    private EmployeeMapper $employees;
    private bool $licensed = true;
    private bool $enabled = true;
    private string $today = '2026-11-30';

    protected function setUp(): void {
        $this->mapper = $this->createMock(MonthCloseMapper::class);
        $this->settings = $this->createMock(CompanySettingsService::class);
        $this->settings->method('getBool')->willReturnCallback(
            fn(string $key): bool => $key === CompanySetting::KEY_MONTH_SELF_CLOSE && $this->enabled
        );
        $this->entitlement = $this->createMock(EntitlementService::class);
        $this->entitlement->method('hasFeature')->willReturnCallback(
            fn(string $flag): bool => $flag === 'wt_month_close' && $this->licensed
        );
        $this->audit = $this->createMock(AuditLogService::class);
        $this->pdf = $this->createMock(PdfService::class);
        $this->employees = $this->createMock(EmployeeMapper::class);
    }

    private function service(): MonthCloseService {
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnArgument(0);
        $tz = $this->createMock(UserTimeZone::class);
        $tz->method('getTimeZone')->willReturn(new \DateTimeZone('Europe/Berlin'));
        $today = $this->today;
        return new class($this->mapper, $this->settings, $this->entitlement, $this->audit, $this->createMock(ArchiveQueueMapper::class), $this->pdf, $this->employees, $tz, $l, $this->createMock(LoggerInterface::class), $today) extends MonthCloseService {
            public function __construct($m, $s, $e, $a, $q, $p, $emp, $tz, $l, $log, private string $fixedToday) {
                parent::__construct($m, $s, $e, $a, $q, $p, $emp, $tz, $l, $log);
            }

            protected function today(): DateTime {
                return new DateTime($this->fixedToday);
            }
        };
    }

    private function record(): MonthClose {
        $close = new MonthClose();
        $close->setId(7);
        $close->setEmployeeId(1);
        $close->setYear(2026);
        $close->setMonth(11);
        $close->setClosedBy('lea');
        $close->setClosedAt(new DateTime('2026-11-30 17:00'));
        return $close;
    }

    public function testActiveNeedsLicenseAndSetting(): void {
        $this->assertTrue($this->service()->isActive());
        $this->licensed = false;
        $this->assertFalse($this->service()->isActive());
        $this->licensed = true;
        $this->enabled = false;
        $this->assertFalse($this->service()->isActive());
    }

    public function testClosedMonthDoesNotCountWithoutLicense(): void {
        $this->mapper->method('findFor')->willReturn($this->record());
        $this->assertTrue($this->service()->isClosed(1, 2026, 11));
        $this->licensed = false;
        $this->assertFalse($this->service()->isClosed(1, 2026, 11));
    }

    public function testCloseRefusedWhenInactive(): void {
        $this->licensed = false;
        $this->mapper->expects($this->never())->method('insert');
        $this->expectException(ForbiddenException::class);
        $this->service()->close(1, 2026, 11, 'lea');
    }

    public function testCloseRefusedBeforeLastDayOfMonth(): void {
        $this->today = '2026-11-29';
        $this->mapper->expects($this->never())->method('insert');
        $this->expectException(ValidationException::class);
        $this->service()->close(1, 2026, 11, 'lea');
    }

    public function testCloseOnLastDayInsertsAndAudits(): void {
        $this->mapper->method('findFor')->willReturn(null);
        $this->mapper->expects($this->once())->method('insert')->willReturnCallback(function (MonthClose $c): MonthClose {
            $c->setId(9);
            return $c;
        });
        $this->audit->expects($this->once())->method('log')->with('lea', 'close_month', 'employee', 1);

        $close = $this->service()->close(1, 2026, 11, 'lea');

        $this->assertSame(1, $close->getEmployeeId());
        $this->assertSame(2026, $close->getYear());
        $this->assertSame(11, $close->getMonth());
        $this->assertSame('lea', $close->getClosedBy());
    }

    public function testCloseOfClosedMonthKeepsExistingRecord(): void {
        $this->mapper->method('findFor')->willReturn($this->record());
        $this->mapper->expects($this->never())->method('insert');
        $this->assertSame(7, $this->service()->close(1, 2026, 11, 'hr')->getId());
    }

    public function testRemoveCloseDeletesAndAuditsReason(): void {
        $this->mapper->method('findFor')->willReturn($this->record());
        $this->mapper->expects($this->once())->method('delete');
        $this->audit->expects($this->once())->method('log')->with(
            'hr', 'reopen_month', 'employee', 1, $this->anything(),
            $this->callback(static fn(array $v): bool => $v['reason'] === 'Korrektur Urlaub')
        );
        $this->assertTrue($this->service()->removeClose(1, 2026, 11, 'hr', 'Korrektur Urlaub'));
    }

    public function testRemoveCloseWithoutRecordDoesNothing(): void {
        $this->mapper->method('findFor')->willReturn(null);
        $this->mapper->expects($this->never())->method('delete');
        $this->assertFalse($this->service()->removeClose(1, 2026, 11, 'hr', 'x'));
    }
    public function testRemoveCloseKeepsStoredCloseWithoutLicense(): void {
        $this->licensed = false;
        $this->mapper->method('findFor')->willReturn($this->record());
        $this->mapper->expects($this->never())->method('delete');
        $this->assertFalse($this->service()->removeClose(1, 2026, 11, 'hr', 'Korrektur'));
    }

    public function testParallelCloseReturnsStoredRecord(): void {
        $this->mapper->method('findFor')->willReturnOnConsecutiveCalls(null, $this->record());
        $this->mapper->method('insert')->willThrowException(
            new class('duplicate') extends \OCP\DB\Exception {
                public function getReason(): ?int {
                    return self::REASON_UNIQUE_CONSTRAINT_VIOLATION;
                }
            }
        );
        $this->assertSame(7, $this->service()->close(1, 2026, 11, 'lea')->getId());
    }

    public function testInvalidMonthHasNotEnded(): void {
        $this->assertFalse($this->service()->hasMonthEnded(2026, 13));
        $this->assertFalse($this->service()->hasMonthEnded(2026, 0));
        $this->assertTrue($this->service()->hasMonthEnded(2026, 11));
        $this->assertFalse($this->service()->hasMonthEnded(2026, 12));
    }

    public function testClosesForMonthOnlyListsRequestedEmployees(): void {
        $other = $this->record();
        $other->setEmployeeId(5);
        $this->mapper->method('findByMonth')->willReturn([$this->record(), $other]);

        $this->assertSame([1], array_keys($this->service()->closesForMonth([1, 2], 2026, 11)));
    }

    public function testCleanupArchiveDeletesTheReportOfTheEmployee(): void {
        $employee = new Employee();
        $this->settings->method('get')->with(CompanySetting::KEY_PDF_ARCHIVE_USER)->willReturn('archiv');
        $this->employees->method('find')->with(1)->willReturn($employee);
        $this->pdf->expects($this->once())->method('deleteArchivedReport')->with('archiv', $employee, 2026, 11);

        $this->service()->cleanupArchive(1, 2026, 11);
    }

    public function testCleanupArchiveOfAMissingEmployeeDoesNotFail(): void {
        $this->settings->method('get')->willReturn('archiv');
        $this->employees->method('find')->willThrowException(new DoesNotExistException('gone'));
        $this->pdf->expects($this->never())->method('deleteArchivedReport');

        $this->service()->cleanupArchive(1, 2026, 11);
    }
}
