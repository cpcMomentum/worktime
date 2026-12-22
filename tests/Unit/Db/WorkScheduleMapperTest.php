<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Db;

use DateTime;
use OCA\WorkTime\Db\WorkSchedule;
use OCA\WorkTime\Db\WorkScheduleMapper;
use OCP\AppFramework\Db\Entity;
use OCP\DB\IResult;
use OCP\DB\QueryBuilder\IExpressionBuilder;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;
use PHPUnit\Framework\TestCase;

class WorkScheduleMapperTest extends TestCase {

    /** @var array<array{0: string, 1: string, 2: mixed}> */
    private array $conditions = [];

    private function mapper(): WorkScheduleMapper {
        $this->conditions = [];
        $expr = $this->createMock(IExpressionBuilder::class);
        foreach (['eq', 'in', 'lte'] as $op) {
            $expr->method($op)->willReturnCallback(function (string $column, $param) use ($op): string {
                $this->conditions[] = [$op, $column, $param];
                return "$op:$column";
            });
        }

        $qb = $this->createMock(IQueryBuilder::class);
        $qb->method('expr')->willReturn($expr);
        $qb->method('createNamedParameter')->willReturnCallback(
            static fn ($value, $type = IQueryBuilder::PARAM_STR) => ['value' => $value, 'type' => $type]
        );
        foreach (['select', 'from', 'where', 'andWhere', 'orderBy', 'setMaxResults'] as $method) {
            $qb->method($method)->willReturnSelf();
        }
        $result = $this->createMock(IResult::class);
        $result->method('fetch')->willReturn(false);
        $qb->method('executeQuery')->willReturn($result);

        $db = $this->createMock(IDBConnection::class);
        $db->method('getQueryBuilder')->willReturn($qb);
        return new class($db) extends WorkScheduleMapper {
            protected function findEntity(IQueryBuilder $query): Entity {
                $schedule = new WorkSchedule();
                $schedule->setEmployeeId(7);
                return $schedule;
            }
        };
    }

    private function assertValidFromLte(string $expectedMidnight): void {
        $conditions = array_values(array_filter(
            $this->conditions,
            static fn ($c) => $c[0] === 'lte' && $c[1] === 'valid_from'
        ));
        $this->assertCount(1, $conditions);

        $param = $conditions[0][2];
        $this->assertIsArray($param);
        $this->assertInstanceOf(DateTime::class, $param['value']);
        $this->assertSame($expectedMidnight, $param['value']->format('Y-m-d H:i:s'));
        $this->assertSame(IQueryBuilder::PARAM_DATE, $param['type']);
    }

    public function testFindForDateComparesValidFromAgainstMidnightOfTheDay(): void {
        $schedule = $this->mapper()->findForDate(7, new DateTime('2025-06-02 14:30:00'));
        $this->assertSame(7, $schedule->getEmployeeId());
        $this->assertValidFromLte('2025-06-02 00:00:00');
    }

    public function testFindActiveForEmployeesComparesValidFromAgainstMidnightOfTheDay(): void {
        $this->assertSame([], $this->mapper()->findActiveForEmployees([7, 8], new DateTime('2025-06-02 14:30:00')));
        $this->assertValidFromLte('2025-06-02 00:00:00');
    }

    public function testFindByEmployeeAndDateRangeComparesValidFromAgainstMidnightOfEnd(): void {
        $this->assertSame([], $this->mapper()->findByEmployeeAndDateRange(
            7,
            new DateTime('2025-09-01'),
            new DateTime('2025-09-30 14:30:00')
        ));
        $this->assertValidFromLte('2025-09-30 00:00:00');
    }
}
