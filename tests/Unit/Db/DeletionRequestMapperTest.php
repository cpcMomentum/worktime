<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Db;

use OCA\WorkTime\Db\DeletionRequestMapper;
use OCP\DB\QueryBuilder\IExpressionBuilder;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;
use PHPUnit\Framework\TestCase;

// Confirming, withdrawing and the job race for the row; the conditions decide who wins.
class DeletionRequestMapperTest extends TestCase {

    /** @var list<string> */
    private array $where = [];

    private function mapper(): DeletionRequestMapper {
        $expr = $this->createMock(IExpressionBuilder::class);
        $expr->method('eq')->willReturnCallback(static fn (string $column, $value): string => "$column=$value");
        $expr->method('isNull')->willReturnCallback(static fn (string $column): string => "$column IS NULL");
        $qb = $this->createMock(IQueryBuilder::class);
        $qb->method('expr')->willReturn($expr);
        $qb->method('createNamedParameter')->willReturnCallback(static fn ($value): string => (string)$value);
        foreach (['delete', 'update', 'set'] as $method) {
            $qb->method($method)->willReturnSelf();
        }
        foreach (['where', 'andWhere'] as $method) {
            $qb->method($method)->willReturnCallback(function (string $condition) use ($qb) {
                $this->where[] = $condition;
                return $qb;
            });
        }
        $qb->method('executeStatement')->willReturn(1);
        $db = $this->createMock(IDBConnection::class);
        $db->method('getQueryBuilder')->willReturn($qb);
        return new DeletionRequestMapper($db);
    }

    public function testTakesExactlyTheOneRequest(): void {
        $this->assertSame(1, $this->mapper()->deleteById(3));
        $this->assertSame(['id=3'], $this->where);
    }

    public function testRemindsOnlyOnce(): void {
        $this->assertSame(1, $this->mapper()->markReminded(3, 10, 20));
        $this->assertSame(['id=3', 'reminded_at IS NULL'], $this->where);
    }
}
