<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Db;

use OCA\WorkTime\Db\TimeEntryMapper;
use OCP\DB\IResult;
use OCP\DB\QueryBuilder\IExpressionBuilder;
use OCP\DB\QueryBuilder\IFunctionBuilder;
use OCP\DB\QueryBuilder\IQueryFunction;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;
use PHPUnit\Framework\TestCase;

class TimeEntryMapperFirstBookingTest extends TestCase {

    /** @var array<string, list<array>> */
    private array $calls = [];
    private IQueryFunction $minFunction;

    /** @param list<array<string, string>> $rows */
    private function mapper(array $rows): TimeEntryMapper {
        $this->calls = [];
        $expr = $this->createMock(IExpressionBuilder::class);
        $expr->method('eq')->willReturnCallback(function (string $column, $param): string {
            $this->calls['eq'][] = [$column, $param];
            return 'eq';
        });
        $func = $this->createMock(IFunctionBuilder::class);
        $this->minFunction = $this->createMock(IQueryFunction::class);
        $func->method('min')->willReturnCallback(function (string $column): IQueryFunction {
            $this->calls['min'][] = [$column];
            return $this->minFunction;
        });

        $qb = $this->createMock(IQueryBuilder::class);
        $qb->method('expr')->willReturn($expr);
        $qb->method('func')->willReturn($func);
        $qb->method('createNamedParameter')->willReturnCallback(
            static fn ($value, $type = IQueryBuilder::PARAM_STR) => ['value' => $value, 'type' => $type]
        );
        foreach (['select', 'selectAlias', 'from', 'where', 'groupBy'] as $method) {
            $qb->method($method)->willReturnCallback(function (...$args) use ($method, $qb) {
                $this->calls[$method][] = $args;
                return $qb;
            });
        }
        $result = $this->createMock(IResult::class);
        $result->method('fetch')->willReturnOnConsecutiveCalls(...$rows, ...[false]);
        $qb->method('executeQuery')->willReturn($result);

        $db = $this->createMock(IDBConnection::class);
        $db->method('getQueryBuilder')->willReturn($qb);
        return new TimeEntryMapper($db);
    }

    public function testBuildsMinDateQueryPerEmployeeForTheProject(): void {
        $this->mapper([])->firstBookingDatesForProject(5);

        $this->assertSame([[$this->minFunction, 'first_date']], $this->calls['selectAlias']);
        $this->assertSame([['date']], $this->calls['min']);
        $this->assertSame([['employee_id']], $this->calls['groupBy']);
        $this->assertSame([['wt_time_entries']], array_map(static fn ($a) => [$a[0]], $this->calls['from']));
        $this->assertSame([['project_id', ['value' => 5, 'type' => IQueryBuilder::PARAM_INT]]], $this->calls['eq']);
    }

    public function testMapsRowsToIntKeysAndDayStrings(): void {
        $dates = $this->mapper([
            ['employee_id' => '3', 'first_date' => '2026-03-02 00:00:00'],
            ['employee_id' => '8', 'first_date' => '2026-05-11'],
        ])->firstBookingDatesForProject(5);

        $this->assertSame([3 => '2026-03-02', 8 => '2026-05-11'], $dates);
    }
}
