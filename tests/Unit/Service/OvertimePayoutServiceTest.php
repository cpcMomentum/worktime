<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\OvertimePayout;
use OCA\WorkTime\Db\OvertimePayoutMapper;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\OvertimeCalculationService;
use OCA\WorkTime\Service\OvertimePayoutService;
use OCP\DB\IResult;
use OCP\DB\QueryBuilder\IExpressionBuilder;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCA\WorkTime\Notification\NotificationService;
use OCP\IDBConnection;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;

// Most tests stub the employee lock; the database-specific lock has its own tests.
class OvertimePayoutServiceTest extends TestCase {

    private OvertimePayoutMapper $mapper;
    private AuditLogService $auditLogService;
    private OvertimeCalculationService $overtimeCalc;
    private IDBConnection $db;
    private OvertimePayoutService $service;

    private NotificationService $notifications;

    protected function setUp(): void {
        $this->mapper = $this->createMock(OvertimePayoutMapper::class);
        $this->auditLogService = $this->createMock(AuditLogService::class);
        $this->overtimeCalc = $this->createMock(OvertimeCalculationService::class);
        // By default there is plenty of overtime available, so the balance guard
        // (#426) does not interfere with the other creation-path assertions.
        $this->overtimeCalc->method('getNetOvertimeMinutes')->willReturn(100000);
        $this->db = $this->createMock(IDBConnection::class);
        $this->notifications = $this->createMock(NotificationService::class);
        $this->service = $this->makeService($this->overtimeCalc, $this->db);
    }

    /**
     * Build the service with the employee-row lock stubbed out. The returned
     * instance exposes $lockCalls / $lockedIds for assertions.
     */
    private function makeService(OvertimeCalculationService $calc, IDBConnection $db): OvertimePayoutService {
        return new class($this->mapper, $this->auditLogService, $calc, $this->notifications, $db, $this->l10nStub()) extends OvertimePayoutService {
            public int $lockCalls = 0;
            /** @var int[] */
            public array $lockedIds = [];
            protected function lockEmployeeRow(int $employeeId): void {
                $this->lockCalls++;
                $this->lockedIds[] = $employeeId;
            }
        };
    }

    public function testCreateRejectsZeroMinutes(): void {
        // Input validation happens before the transaction is opened.
        $this->db->expects($this->never())->method('beginTransaction');
        $this->mapper->expects($this->never())->method('insert');
        $this->expectException(\InvalidArgumentException::class);
        $this->service->create(1, new DateTime('2026-06-30'), 0, 'Gültiger Grund hier', 'admin');
    }

    public function testCreateRejectsNegativeMinutes(): void {
        $this->mapper->expects($this->never())->method('insert');
        $this->expectException(\InvalidArgumentException::class);
        $this->service->create(1, new DateTime('2026-06-30'), -60, 'Gültiger Grund hier', 'admin');
    }

    public function testCreateRejectsShortNote(): void {
        $this->mapper->expects($this->never())->method('insert');
        $this->expectException(\InvalidArgumentException::class);
        $this->service->create(1, new DateTime('2026-06-30'), 600, 'zu kurz', 'admin');
    }

    public function testCreateInsertsAndLogsAudit(): void {
        // Happy path is wrapped in a committed transaction and takes the lock.
        $this->db->expects($this->once())->method('beginTransaction');
        $this->db->expects($this->once())->method('commit');
        $this->db->expects($this->never())->method('rollBack');
        $this->mapper->expects($this->once())
            ->method('insert')
            ->willReturnCallback(function (OvertimePayout $p) {
                $p->setId(42);
                return $p;
            });
        $this->auditLogService->expects($this->once())
            ->method('logCreate')
            ->with('admin', 'overtime_payout', 42, $this->anything());

        $result = $this->service->create(1, new DateTime('2026-06-30'), 600, 'Auszahlung mit Juni-Gehalt', 'admin');

        $this->assertSame(42, $result->getId());
        $this->assertSame(600, $result->getMinutes());
        $this->assertSame('Auszahlung mit Juni-Gehalt', $result->getNote());
        $this->assertSame(1, $this->service->lockCalls);
        $this->assertSame([1], $this->service->lockedIds);
    }

    public function testAPayoutBeforeTheTimeBalanceStartIsRejectedUnderTheLock(): void {
        $this->overtimeCalc->method('getTimeBalanceStart')->with(1)->willReturn(new DateTime('2026-09-01'));
        $this->mapper->expects($this->once())->method('insert')->willReturnArgument(0);

        $this->service->create(1, new DateTime('2026-09-01'), 60, 'Auszahlung am ersten Tag', 'admin');
        try {
            $this->service->create(1, new DateTime('2026-08-31'), 60, 'Auszahlung am Vortag', 'admin');
            $this->fail('Eine Auszahlung vor dem Beginn wurde angenommen');
        } catch (\InvalidArgumentException $e) {
            $this->assertStringContainsString('Stundenkonto', $e->getMessage());
        }
        $this->assertSame(2, $this->service->lockCalls);
    }

    public function testCreateRecordsAPayoutUnlessAForfeitIsAsked(): void {
        $this->mapper->method('insert')->willReturnArgument(0);

        $payout = $this->service->create(1, new DateTime('2026-12-31'), 60, 'Auszahlung mit Dezember-Gehalt', 'admin');
        $forfeit = $this->service->create(1, new DateTime('2026-12-31'), 60, 'Überhang über der Höchstgrenze', 'admin', OvertimePayout::KIND_FORFEIT);

        $this->assertSame(OvertimePayout::KIND_PAYOUT, $payout->getKind());
        $this->assertSame(OvertimePayout::KIND_FORFEIT, $forfeit->getKind());
        $this->assertSame('forfeit', $forfeit->jsonSerialize()['kind']);
    }

    public function testOnlyAStoredPayoutIsAnnouncedToTheEmployee(): void {
        $this->mapper->method('insert')->willReturnArgument(0);
        $announced = [];
        $this->notifications->method('notifyOvertimePayout')->willReturnCallback(
            static function (OvertimePayout $payout) use (&$announced): void {
                $announced[] = $payout->getMinutes();
            }
        );

        $this->service->create(1, new DateTime('2026-12-31'), 60, 'Auszahlung mit Dezember-Gehalt', 'admin');
        $this->service->create(1, new DateTime('2026-12-31'), 90, 'Überhang über der Höchstgrenze', 'admin', OvertimePayout::KIND_FORFEIT);
        $this->service->create(1, new DateTime('2026-12-31'), 120, 'Überhang wird später gemeldet', 'admin', OvertimePayout::KIND_PAYOUT, false);
        try {
            $this->service->create(1, new DateTime('2026-12-31'), 200000, 'Mehr als der Saldo hergibt', 'admin');
        } catch (\InvalidArgumentException) {
        }

        $this->assertSame([60], $announced);
    }

    public function testDeletingAPayoutWithdrawsItsMessage(): void {
        $payout = new OvertimePayout();
        $payout->setId(5);
        $this->mapper->method('find')->willReturn($payout);
        $this->notifications->expects($this->once())->method('withdrawOvertimePayout')->with(5);

        $this->service->delete(5, 'admin');
    }

    public function testCreateRejectsAnUnknownKind(): void {
        $this->mapper->expects($this->never())->method('insert');
        $this->expectException(\InvalidArgumentException::class);
        $this->service->create(1, new DateTime('2026-12-31'), 60, 'Gültiger Grund hier', 'admin', 'gift');
    }

    public function testAStoredRowWithoutKindIsAPayout(): void {
        $this->assertSame(OvertimePayout::KIND_PAYOUT, (new OvertimePayout())->getKind());
        $legacy = OvertimePayout::fromRow(['id' => 1, 'employee_id' => 1, 'minutes' => 60, 'kind' => null]);
        $this->assertSame('payout', $legacy->jsonSerialize()['kind']);
    }

    public function testCreateRejectsPayoutExceedingAvailableBalance(): void {
        // #426: available balance is 300 min; a 600 min payout must be rejected
        // server-side even though the frontend cap could be bypassed via direct POST.
        // #428: the transaction is rolled back and nothing is inserted.
        $overtimeCalc = $this->createMock(OvertimeCalculationService::class);
        $overtimeCalc->expects($this->once())
            ->method('getNetOvertimeMinutes')
            ->with(1, 2026)
            ->willReturn(300);
        $db = $this->createMock(IDBConnection::class);
        $db->expects($this->once())->method('beginTransaction');
        $db->expects($this->once())->method('rollBack');
        $db->expects($this->never())->method('commit');
        $service = $this->makeService($overtimeCalc, $db);

        $this->mapper->expects($this->never())->method('insert');
        $this->expectException(\InvalidArgumentException::class);
        $service->create(1, new DateTime('2026-06-30'), 600, 'Auszahlung mit Juni-Gehalt', 'admin');
    }

    public function testCreateAllowsPayoutExactlyAtAvailableBalance(): void {
        // #426: a payout equal to the available balance is permitted (drives it to 0).
        $overtimeCalc = $this->createMock(OvertimeCalculationService::class);
        $overtimeCalc->method('getNetOvertimeMinutes')->willReturn(600);
        $db = $this->createMock(IDBConnection::class);
        $db->expects($this->once())->method('commit');
        $service = $this->makeService($overtimeCalc, $db);

        $this->mapper->expects($this->once())
            ->method('insert')
            ->willReturnCallback(function (OvertimePayout $p) {
                $p->setId(1);
                return $p;
            });

        $result = $service->create(1, new DateTime('2026-06-30'), 600, 'Auszahlung mit Juni-Gehalt', 'admin');
        $this->assertSame(600, $result->getMinutes());
    }

    public function testCreateTakesEmployeeLockInsideTransaction(): void {
        // #428: create() must take the per-employee lock (inside the transaction)
        // so concurrent creations serialize.
        $overtimeCalc = $this->createMock(OvertimeCalculationService::class);
        $overtimeCalc->method('getNetOvertimeMinutes')->willReturn(100000);
        $db = $this->createMock(IDBConnection::class);
        $db->expects($this->once())->method('beginTransaction');
        $db->expects($this->once())->method('commit');
        $service = $this->makeService($overtimeCalc, $db);
        $this->mapper->method('insert')->willReturnCallback(function (OvertimePayout $p) {
            $p->setId(9);
            return $p;
        });

        $service->create(7, new DateTime('2026-06-30'), 60, 'Auszahlung mit Juni-Gehalt', 'admin');

        $this->assertSame([7], $service->lockedIds);
    }

    public function testCreateOnSqliteSkipsRowLock(): void {
        $db = $this->createMock(IDBConnection::class);
        $db->method('getDatabaseProvider')->willReturn(IDBConnection::PLATFORM_SQLITE);
        $db->expects($this->never())->method('getQueryBuilder');
        $db->expects($this->once())->method('beginTransaction');
        $db->expects($this->once())->method('commit');
        $db->expects($this->never())->method('rollBack');
        $this->mapper->expects($this->once())->method('insert')->willReturnArgument(0);

        $service = new OvertimePayoutService($this->mapper, $this->auditLogService, $this->overtimeCalc, $this->notifications, $db, $this->l10nStub());
        $service->create(7, new DateTime('2025-12-31'), 600, 'Auszahlung zum Jahresende', 'admin');
    }

    /**
     * @dataProvider rowLockingProviders
     */
    public function testCreateLocksEmployeeRowOnServerDatabases(string $provider): void {
        $expr = $this->createMock(IExpressionBuilder::class);
        $qb = $this->createMock(IQueryBuilder::class);
        $qb->method('expr')->willReturn($expr);
        $qb->method('select')->willReturnSelf();
        $qb->method('from')->willReturnSelf();
        $qb->method('where')->willReturnSelf();
        $qb->expects($this->once())->method('forUpdate')->willReturnSelf();
        $qb->method('executeQuery')->willReturn($this->createMock(IResult::class));

        $db = $this->createMock(IDBConnection::class);
        $db->method('getDatabaseProvider')->willReturn($provider);
        $db->expects($this->once())->method('getQueryBuilder')->willReturn($qb);
        $this->mapper->method('insert')->willReturnArgument(0);

        $service = new OvertimePayoutService($this->mapper, $this->auditLogService, $this->overtimeCalc, $this->notifications, $db, $this->l10nStub());
        $service->create(7, new DateTime('2025-12-31'), 600, 'Auszahlung zum Jahresende', 'admin');
    }

    public static function rowLockingProviders(): array {
        return [
            'mysql' => [IDBConnection::PLATFORM_MYSQL],
            'mariadb' => [IDBConnection::PLATFORM_MARIADB],
            'postgres' => [IDBConnection::PLATFORM_POSTGRES],
            'oracle' => [IDBConnection::PLATFORM_ORACLE],
        ];
    }

    public function testGetPaidOutMinutesDelegatesToMapper(): void {
        $this->mapper->expects($this->once())
            ->method('sumMinutesByEmployeeAndYear')
            ->with(7, 2026)
            ->willReturn(900);

        $this->assertSame(900, $this->service->getPaidOutMinutes(7, 2026));
    }

    public function testDeleteLogsAudit(): void {
        $payout = new OvertimePayout();
        $payout->setId(5);
        $payout->setEmployeeId(1);
        $payout->setMinutes(120);
        $this->mapper->method('find')->with(5)->willReturn($payout);
        $this->mapper->expects($this->once())->method('delete')->with($payout);
        $this->auditLogService->expects($this->once())
            ->method('logDelete')
            ->with('admin', 'overtime_payout', 5, $this->anything());

        $this->service->delete(5, 'admin');
    }

    private function l10nStub(): IL10N {
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnCallback(static fn(string $text, array $params = []): string => $text);
        return $l;
    }
}
