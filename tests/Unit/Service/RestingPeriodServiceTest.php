<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\RestingPeriodService;
use OCA\WorkTime\Service\TimeEntryService;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\ValidationException;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;

// A past resting spell kept removing target hours and HR had no way to correct it.
class RestingPeriodServiceTest extends TestCase {

    private EmployeeMapper $mapper;
    private TimeEntryService $timeEntryService;
    private AuditLogService $audit;
    /** @var list<array{0: string, 1: string}> */
    private array $lockChecks = [];
    /** @var list<string> */
    private array $lockedMonths = [];

    protected function setUp(): void {
        $this->mapper = $this->createMock(EmployeeMapper::class);
        $this->mapper->method('update')->willReturnArgument(0);
        $this->audit = $this->createMock(AuditLogService::class);
        $this->timeEntryService = $this->createMock(TimeEntryService::class);
        $this->timeEntryService->method('reopenableLockedMonthsInRange')->willReturnCallback(
            function (int $id, DateTime $start, DateTime $end): array {
                $this->lockChecks[] = [$start->format('Y-m-d'), $end->format('Y-m-d')];
                $hits = [];
                foreach ($this->lockedMonths as $month) {
                    if ($start->format('Y-m') <= $month && $end->format('Y-m') >= $month) {
                        [$y, $m] = explode('-', $month);
                        $hits[] = [(int)$y, (int)$m];
                    }
                }
                return $hits;
            }
        );
    }

    private function service(): RestingPeriodService {
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnCallback(fn (string $t, array $p = []): string => $p === [] ? $t : vsprintf($t, $p));
        $timeZone = $this->createMock(UserTimeZone::class);
        $timeZone->method('getTimeZone')->willReturn(new \DateTimeZone('Europe/Berlin'));
        return new RestingPeriodService($this->mapper, $this->timeEntryService, $this->audit, $l, $timeZone);
    }

    private function employee(?string $from, ?string $until, bool $active = true): Employee {
        $employee = new Employee();
        $employee->setId(28);
        $employee->setIsActive($active ? 1 : 0);
        $employee->setRestingFrom($from !== null ? new DateTime($from) : null);
        $employee->setRestingUntil($until !== null ? new DateTime($until) : null);
        $this->mapper->method('find')->with(28)->willReturn($employee);
        return $employee;
    }

    public function testRemovesAClosedSpellAndLogsIt(): void {
        $employee = $this->employee('2026-11-03', '2026-11-06');
        $this->audit->expects($this->once())->method('logUpdate')
            ->with('hr', 'employee', 28, $this->anything(), $this->anything());

        $this->service()->update(28, null, null, 'hr');

        $this->assertNull($employee->getRestingFrom());
        $this->assertNull($employee->getRestingUntil());
        $this->assertSame([['2026-11-03', '2026-11-06']], $this->lockChecks);
    }

    public function testRemovalIntoALockedMonthIsRefused(): void {
        $employee = $this->employee('2026-11-03', '2026-11-06');
        $this->lockedMonths = ['2026-11'];
        $this->mapper->expects($this->never())->method('update');

        try {
            $this->service()->update(28, null, null, 'hr');
            $this->fail('expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertStringContainsString('11/2026', json_encode($e->getErrors(), JSON_UNESCAPED_SLASHES));
        }
        $this->assertNotNull($employee->getRestingFrom());
    }

    public function testMovingTheEndChecksOnlyTheDaysThatChange(): void {
        $employee = $this->employee('2026-11-03', '2026-12-04');
        $this->lockedMonths = ['2026-11'];

        $this->service()->update(28, '2026-11-03', '2026-12-10', 'hr');

        $this->assertSame('2026-12-10', $employee->getRestingUntil()->format('Y-m-d'));
        $this->assertSame([['2026-12-05', '2026-12-10']], $this->lockChecks);
    }

    public function testMovingTheStartChecksOnlyTheDaysThatChange(): void {
        $this->employee('2026-11-10', '2026-11-20');

        $this->service()->update(28, '2026-11-03', '2026-11-20', 'hr');

        $this->assertSame([['2026-11-03', '2026-11-09']], $this->lockChecks);
    }

    public function testMovingASpellElsewhereChecksBothSpells(): void {
        $this->employee('2026-11-03', '2026-11-06');

        $this->service()->update(28, '2026-12-01', '2026-12-04', 'hr');

        $this->assertSame([['2026-11-03', '2026-11-06'], ['2026-12-01', '2026-12-04']], $this->lockChecks);
    }

    public function testAnOpenSpellCountsUpToTodayOnly(): void {
        $berlin = new \DateTimeZone('Europe/Berlin');
        $today = new DateTime('today', $berlin);
        $this->employee((clone $today)->modify('-5 days')->format('Y-m-d'), null, false);

        $this->service()->update(28, (clone $today)->modify('+10 days')->format('Y-m-d'), null, 'hr');

        $this->assertSame([[(clone $today)->modify('-5 days')->format('Y-m-d'), $today->format('Y-m-d')]], $this->lockChecks);
    }

    public function testUnchangedSpellChecksNothing(): void {
        $this->employee('2026-11-03', '2026-11-06');

        $this->service()->update(28, '2026-11-03', '2026-11-06', 'hr');

        $this->assertSame([], $this->lockChecks);
    }

    public function testExtendingIntoALockedMonthIsRefused(): void {
        $this->employee('2026-11-03', '2026-11-06');
        $this->lockedMonths = ['2026-11'];

        $this->expectException(ValidationException::class);
        $this->service()->update(28, '2026-11-03', '2026-12-10', 'hr');
    }

    public function testRemovalWhileStillRestingIsRefused(): void {
        $this->employee('2026-11-03', null, false);

        $this->expectException(ValidationException::class);
        $this->service()->update(28, null, null, 'hr');
    }

    public function testAnActiveEmployeeNeedsAnEnd(): void {
        $this->employee('2026-11-03', '2026-11-06');

        $this->expectException(ValidationException::class);
        $this->service()->update(28, '2026-11-03', null, 'hr');
    }

    public function testARestingEmployeeKeepsAnOpenEnd(): void {
        $employee = $this->employee('2026-11-03', null, false);

        $this->service()->update(28, '2026-11-10', null, 'hr');

        $this->assertSame('2026-11-10', $employee->getRestingFrom()->format('Y-m-d'));
        $this->assertNull($employee->getRestingUntil());
    }

    public function testARestingEmployeeCannotGetAnEnd(): void {
        $this->employee('2026-11-03', null, false);

        $this->expectException(ValidationException::class);
        $this->service()->update(28, '2026-11-03', '2026-11-20', 'hr');
    }

    public function testStartAfterEndIsRefused(): void {
        $this->employee('2026-11-03', '2026-11-06');

        $this->expectException(ValidationException::class);
        $this->service()->update(28, '2026-11-10', '2026-11-06', 'hr');
    }

    public function testInvalidDateIsRefused(): void {
        $this->employee('2026-11-03', '2026-11-06');

        $this->expectException(ValidationException::class);
        $this->service()->update(28, '2026-02-30', '2026-11-06', 'hr');
    }
}
