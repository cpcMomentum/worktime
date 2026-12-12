<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\VacationRulesProtectionService;
use OCP\DB\IResult;
use OCP\DB\QueryBuilder\IExpressionBuilder;
use OCP\DB\QueryBuilder\IFunctionBuilder;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\DB\QueryBuilder\IQueryFunction;
use OCP\IDBConnection;
use PHPUnit\Framework\TestCase;

class VacationRulesProtectionServiceTest extends TestCase {

    /** @var array<string, string> */
    private array $stored = [];
    private int $updates = 0;
    private int $updateSets = 0;
    private int $cursorsClosed = 0;

    private function service(int $employeeCount, ?string $existingFromYear = null): VacationRulesProtectionService {
        $this->stored = $existingFromYear === null ? [] : [CompanySetting::KEY_VACATION_RULES_FROM_YEAR => $existingFromYear];
        $this->updates = 0;

        $result = $this->createMock(IResult::class);
        $result->method('fetchOne')->willReturn((string)$employeeCount);
        $this->cursorsClosed = 0;
        $result->method('closeCursor')->willReturnCallback(function (): bool {
            $this->cursorsClosed++;
            return true;
        });
        $function = $this->createMock(IFunctionBuilder::class);
        $function->method('count')->willReturn($this->createMock(IQueryFunction::class));

        $qb = $this->createMock(IQueryBuilder::class);
        $qb->method('func')->willReturn($function);
        $qb->method('expr')->willReturn($this->createMock(IExpressionBuilder::class));
        foreach (['select', 'from', 'update', 'where'] as $method) {
            $qb->method($method)->willReturnSelf();
        }
        $qb->method('set')->willReturnCallback(function (string $column) use ($qb) {
            if ($column === 'vacation_exit_legacy') {
                $this->updateSets++;
            }
            return $qb;
        });
        $qb->method('executeQuery')->willReturn($result);
        $qb->method('executeStatement')->willReturnCallback(function (): int {
            $this->updates++;
            return 2;
        });
        $db = $this->createMock(IDBConnection::class);
        $db->method('getQueryBuilder')->willReturn($qb);

        $settings = $this->createMock(CompanySettingsService::class);
        $settings->method('get')->willReturnCallback(fn (string $key): ?string => $this->stored[$key] ?? null);
        $settings->method('set')->willReturnCallback(function (string $key, ?string $value): CompanySetting {
            $this->stored[$key] = (string)$value;
            return new CompanySetting();
        });

        return new VacationRulesProtectionService($db, $settings);
    }

    public function testExistingInstallationGetsStartYearAndProtectedExits(): void {
        $result = $this->service(5)->apply(2026);

        $this->assertSame(['fromYear' => 2026, 'protectedExits' => 2], $result);
        $this->assertSame('2026', $this->stored[CompanySetting::KEY_VACATION_RULES_FROM_YEAR]);
        $this->assertSame(1, $this->updates);
        $this->assertSame(1, $this->updateSets);
    }

    public function testFreshInstallationStaysUnset(): void {
        $result = $this->service(0)->apply(2026);

        $this->assertSame(['fromYear' => 0, 'protectedExits' => 0], $result);
        $this->assertArrayNotHasKey(CompanySetting::KEY_VACATION_RULES_FROM_YEAR, $this->stored);
        $this->assertSame(0, $this->updates);
    }

    public function testRunsOnlyOnce(): void {
        $result = $this->service(5, '2026')->apply(2028);

        $this->assertSame(['fromYear' => 2026, 'protectedExits' => 0], $result);
        $this->assertSame('2026', $this->stored[CompanySetting::KEY_VACATION_RULES_FROM_YEAR]);
        $this->assertSame(0, $this->updates);
    }

    public function testCountCursorIsClosed(): void {
        $this->service(2)->apply(2026);

        $this->assertSame(1, $this->cursorsClosed);
    }
}
