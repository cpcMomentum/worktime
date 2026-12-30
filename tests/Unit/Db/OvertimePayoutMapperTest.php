<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Db;

use DateTime;
use OCA\WorkTime\Db\OvertimePayoutMapper;
use OCP\DB\IResult;
use OCP\DB\QueryBuilder\IExpressionBuilder;
use OCP\DB\QueryBuilder\IFunctionBuilder;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;
use PHPUnit\Framework\TestCase;

// SQLite stores payout_date as 'Y-m-d 00:00:00' text; comparing against 'Y-12-31' drops 31 Dec.
class OvertimePayoutMapperTest extends TestCase {

    /** @var array<array{0: string, 1: string, 2: mixed}> */
    private array $conditions = [];

    private function mapper(): OvertimePayoutMapper {
        $this->conditions = [];
        $expr = $this->createMock(IExpressionBuilder::class);
        foreach (['eq', 'gte', 'lt', 'lte'] as $op) {
            $expr->method($op)->willReturnCallback(function (string $column, $param) use ($op): string {
                $this->conditions[] = [$op, $column, $param];
                return "$op:$column";
            });
        }

        $qb = $this->createMock(IQueryBuilder::class);
        $qb->method('expr')->willReturn($expr);
        $qb->method('func')->willReturn($this->createMock(IFunctionBuilder::class));
        $qb->method('createNamedParameter')->willReturnCallback(
            static fn ($value, $type = IQueryBuilder::PARAM_STR) => ['value' => $value, 'type' => $type]
        );
        foreach (['select', 'from', 'where', 'andWhere', 'orderBy', 'addOrderBy'] as $method) {
            $qb->method($method)->willReturnSelf();
        }
        $result = $this->createMock(IResult::class);
        $result->method('fetchOne')->willReturn('600');
        $qb->method('executeQuery')->willReturn($result);

        $db = $this->createMock(IDBConnection::class);
        $db->method('getQueryBuilder')->willReturn($qb);
        return new OvertimePayoutMapper($db);
    }

    private function assertYearRange(int $year): void {
        $dates = array_values(array_filter($this->conditions, static fn ($c) => $c[1] === 'payout_date'));
        $this->assertCount(2, $dates);

        [$fromOp, , $from] = $dates[0];
        [$toOp, , $to] = $dates[1];
        $this->assertSame('gte', $fromOp);
        $this->assertSame('lt', $toOp);
        foreach ([[$from, "$year-01-01"], [$to, ($year + 1) . '-01-01']] as [$param, $expected]) {
            $this->assertInstanceOf(DateTime::class, $param['value']);
            $this->assertSame($expected, $param['value']->format('Y-m-d'));
            $this->assertSame(IQueryBuilder::PARAM_DATE, $param['type']);
        }
    }

    public function testSumCoversTheWholeYearIncludingDecember31(): void {
        $this->assertSame(600, $this->mapper()->sumMinutesByEmployeeAndYear(7, 2025));
        $this->assertYearRange(2025);
    }

    public function testForfeitedSumCountsOnlyForfeitsOfTheYear(): void {
        $this->assertSame(600, $this->mapper()->sumForfeitedMinutesByEmployeeAndYear(7, 2025));
        $this->assertYearRange(2025);
        $kinds = array_values(array_filter($this->conditions, static fn ($c) => $c[1] === 'kind'));
        $this->assertCount(1, $kinds);
        $this->assertSame(['eq', 'kind'], [$kinds[0][0], $kinds[0][1]]);
        $this->assertSame('forfeit', $kinds[0][2]['value']);
    }

    /** @dataProvider sinceDates */
    public function testBothSumsCanStartWithinTheYear(string $since, string $expected): void {
        foreach (['sumMinutesByEmployeeAndYear', 'sumForfeitedMinutesByEmployeeAndYear'] as $sum) {
            $this->mapper()->$sum(7, 2025, new DateTime($since));
            $from = array_values(array_filter($this->conditions, static fn ($c) => $c[0] === 'gte'))[0][2]['value'];
            $this->assertSame($expected, $from->format('Y-m-d'));
        }
    }

    public static function sinceDates(): array {
        return ['im Jahr' => ['2025-09-15', '2025-09-15'], 'davor' => ['2024-03-01', '2025-01-01'], 'danach' => ['2026-02-01', '2026-02-01']];
    }

    public function testFindByEmployeeAndYearUsesTheSameRange(): void {
        $this->assertSame([], $this->mapper()->findByEmployeeAndYear(7, 2025));
        $this->assertYearRange(2025);
    }

    public function testFindByYearUsesTheSameRange(): void {
        $this->assertSame([], $this->mapper()->findByYear(2025));
        $this->assertYearRange(2025);
    }
}
