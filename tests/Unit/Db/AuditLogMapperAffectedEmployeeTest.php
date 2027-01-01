<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Db;

use OCA\WorkTime\Db\AuditLogMapper;
use OCP\DB\IResult;
use OCP\DB\QueryBuilder\ICompositeExpression;
use OCP\DB\QueryBuilder\IExpressionBuilder;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;
use PHPUnit\Framework\TestCase;

// Filtering by author alone hid HR edits about a person.
class AuditLogMapperAffectedEmployeeTest extends TestCase {

    /** @var list<string> */
    private array $where = [];

    /** @var list<string> */
    private array $likePatterns = [];

    /** @var list<array{string, string}> */
    private array $order = [];

    private function mapper(): AuditLogMapper {
        $this->where = [];
        $this->order = [];
        $this->likePatterns = [];
        $expr = $this->createMock(IExpressionBuilder::class);
        foreach (['eq', 'neq', 'gte', 'lte'] as $op) {
            $expr->method($op)->willReturnCallback(
                static fn (string $column, $param): string => "$op($column," . json_encode($param['value'] ?? $param) . ')'
            );
        }
        $compose = function (string $kind): callable {
            return static fn (...$parts): ICompositeExpression => new class($kind, $parts) implements ICompositeExpression {
                public function __construct(private string $kind, private array $parts) {
                }
                public function addMultiple(array $parts = []): ICompositeExpression {
                    return $this;
                }
                public function add($part): ICompositeExpression {
                    return $this;
                }
                public function count(): int {
                    return count($this->parts);
                }
                public function getType(): string {
                    return $this->kind;
                }
                public function __toString(): string {
                    return $this->kind . '[' . implode(' ; ', array_map('strval', $this->parts)) . ']';
                }
            };
        };
        $expr->method('like')->willReturnCallback(function (string $column, $param): string {
            $this->likePatterns[] = $param['value'];
            return "like($column," . json_encode($param['value']) . ')';
        });
        $expr->method('orX')->willReturnCallback($compose('or'));
        $expr->method('andX')->willReturnCallback($compose('and'));

        $qb = $this->createMock(IQueryBuilder::class);
        $qb->method('expr')->willReturn($expr);
        $qb->method('createNamedParameter')->willReturnCallback(
            static fn ($value, $type = IQueryBuilder::PARAM_STR) => ['value' => $value, 'type' => $type]
        );
        foreach (['select', 'from', 'delete', 'setMaxResults', 'setFirstResult'] as $method) {
            $qb->method($method)->willReturnSelf();
        }
        foreach (['where', 'andWhere'] as $method) {
            $qb->method($method)->willReturnCallback(function ($condition) use ($qb) {
                $this->where[] = (string)$condition;
                return $qb;
            });
        }
        $qb->method('func')->willReturn($this->createMock(\OCP\DB\QueryBuilder\IFunctionBuilder::class));
        foreach (['orderBy', 'addOrderBy'] as $method) {
            $qb->method($method)->willReturnCallback(function (string $column, string $direction) use ($qb) {
                $this->order[] = [$column, $direction];
                return $qb;
            });
        }
        $result = $this->createMock(IResult::class);
        $result->method('fetch')->willReturn(false);
        $qb->method('executeQuery')->willReturn($result);

        $db = $this->createMock(IDBConnection::class);
        $db->method('getQueryBuilder')->willReturn($qb);
        $db->method('escapeLikeParameter')->willReturnCallback(static fn (string $s): string => addcslashes($s, '\\_%'));
        return new AuditLogMapper($db);
    }

    public function testAffectedEmployeeMatchesTheirRecordAndEntriesCarryingTheirId(): void {
        $this->mapper()->findFiltered(affectedEmployeeId: 28);

        $this->assertCount(1, $this->where);
        $condition = $this->where[0];
        $this->assertStringContainsString('eq(entity_type,"employee")', $condition);
        $this->assertStringContainsString('eq(entity_id,28)', $condition);
        $this->assertStringContainsString('neq(entity_type,"employee")', $condition);
        foreach (['new_values', 'old_values'] as $column) {
            $this->assertStringContainsString('like(' . $column . ',"%\"employeeId\":28,%")', $condition);
            $this->assertStringContainsString('like(' . $column . ',"%\"employeeId\":28}%")', $condition);
        }
        $this->assertStringNotContainsString('user_id', $condition);
    }

    public function testAuthorAndAffectedFiltersCombine(): void {
        $this->mapper()->findFiltered(userId: 'hr', affectedEmployeeId: 28);

        $this->assertCount(2, $this->where);
        $this->assertStringContainsString('eq(user_id,"hr")', implode(' ', $this->where));
    }

    public function testWithoutAffectedEmployeeNothingIsAdded(): void {
        $this->mapper()->findFiltered(userId: 'hr');

        $this->assertSame(['eq(user_id,"hr")'], $this->where);
    }

    public function testRecordIdNarrowsToOneRecordOfItsType(): void {
        $this->mapper()->findFiltered(entityType: 'absence', entityId: 42);

        $this->assertSame(['eq(entity_type,"absence")', 'eq(entity_id,42)'], $this->where);
    }

    public function testEntriesOfTheSameSecondKeepTheirOrder(): void {
        $this->mapper()->findFiltered(entityType: 'absence', entityId: 42);

        $this->assertSame([['created_at', 'DESC'], ['id', 'DESC']], $this->order);
    }

    public function testProtocolOfDeletionsSurvivesItsAuthor(): void {
        foreach (['deleteForEmployee', 'countForEmployee'] as $method) {
            $this->mapper()->$method('hr', 28);
            $this->assertSame(['or[and[eq(user_id,"hr") ; neq(entity_type,"employee_deletion")] ; and[eq(entity_type,"employee") ; eq(entity_id,28)]]'], $this->where);
        }
    }

    public function testEntriesByAnAccountIgnoreTheProtocolThatStaysAnyway(): void {
        $this->mapper()->hasEntriesBy('hr');
        $this->assertSame(['eq(user_id,"hr")', 'neq(entity_type,"employee_deletion")'], $this->where);
    }

    private function payloadMatches(array $payload): bool {
        $json = json_encode($payload);
        foreach (array_unique($this->likePatterns) as $pattern) {
            $regex = '/^' . str_replace('%', '.*', preg_quote(stripcslashes($pattern), '/')) . '$/s';
            if (preg_match($regex, $json) === 1) {
                return true;
            }
        }
        return false;
    }

    public function testPatternsMatchOnlyTheExactEmployeeIdInAnyKeyPosition(): void {
        $this->mapper()->findFiltered(affectedEmployeeId: 28);

        $this->assertTrue($this->payloadMatches(['id' => 7, 'employeeId' => 28, 'mondayHours' => 0]));
        $this->assertTrue($this->payloadMatches(['id' => 7, 'employeeId' => 28]));
        $this->assertFalse($this->payloadMatches(['id' => 7, 'employeeId' => 2, 'note' => 'x']));
        $this->assertFalse($this->payloadMatches(['id' => 7, 'employeeId' => 281]));
        $this->assertFalse($this->payloadMatches(['id' => 7, 'substituteEmployeeId' => 28, 'employeeId' => 5]));
    }
}
