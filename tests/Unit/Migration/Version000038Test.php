<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Migration;

use OCA\WorkTime\Migration\Version000038Date20261205000000;
use OCP\DB\ISchemaWrapper;
use OCP\DB\QueryBuilder\IExpressionBuilder;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\DB\Types;
use OCP\IDBConnection;
use OCP\Migration\IOutput;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

class Version000038Test extends TestCase {

	private const COLUMNS = [
		'default_start_time', 'default_end_time', 'working_days_per_week', 'absence_visibility',
		'absence_detail', 'deputy_id', 'locked_reason', 'vacation_days_used', 'vacation_transferred',
		'resting_from', 'resting_until', 'default_break_minutes', 'department_id',
	];

	private const INDEXES = ['wt_emp_deputy_idx' => ['deputy_id'], 'wt_emp_dept_idx' => ['department_id']];

	/** @var array<string, array{0: string, 1: array}> */
	private array $addedColumns = [];
	/** @var array<string, array> */
	private array $addedIndexes = [];

	/** getTable() returns a Doctrine Table up to ocp 33 and OCP\DB\Schema\ITable from 34 on. */
	private function table(array $missingColumns = [], array $missingIndexes = []): MockObject {
		$type = (new \ReflectionMethod(ISchemaWrapper::class, 'getTable'))->getReturnType();
		$class = $type instanceof \ReflectionNamedType ? $type->getName() : \Doctrine\DBAL\Schema\Table::class;
		$table = $this->createMock($class);
		$columnType = (new \ReflectionMethod($class, 'addColumn'))->getReturnType();
		$column = $columnType instanceof \ReflectionNamedType && !$columnType->isBuiltin() ? $this->createMock($columnType->getName()) : null;
		$table->method('hasColumn')->willReturnCallback(
			static fn (string $name): bool => !in_array($name, $missingColumns, true)
		);
		$table->method('hasIndex')->willReturnCallback(
			static fn (string $name): bool => !in_array($name, $missingIndexes, true)
		);
		$table->method('addColumn')->willReturnCallback(function (string $name, $type, array $options = []) use ($column) {
			$this->addedColumns[$name] = [$type, $options];
			return $column;
		});
		$table->method('addIndex')->willReturnCallback(function (array $columns, string $name) use ($table) {
			$this->addedIndexes[$name] = $columns;
			return $table;
		});
		return $table;
	}

	private function assertColumns(array $expected): void {
		$actual = $this->addedColumns;
		ksort($expected);
		ksort($actual);
		$this->assertSame($expected, $actual);
	}

	private function migration(?IDBConnection $db = null): Version000038Date20261205000000 {
		return new Version000038Date20261205000000($db ?? $this->createMock(IDBConnection::class));
	}

	private function migrate(?MockObject $table, ?Version000038Date20261205000000 $migration = null): ?ISchemaWrapper {
		$migration ??= $this->migration();
		$schema = $this->createMock(ISchemaWrapper::class);
		$schema->method('hasTable')->with('wt_employees')->willReturn($table !== null);
		if ($table !== null) {
			$schema->method('getTable')->with('wt_employees')->willReturn($table);
		}

		return $migration->changeSchema($this->createMock(IOutput::class), fn () => $schema, []) === null ? null : $schema;
	}

	public function testAllColumnsPresentReturnsNull(): void {
		$this->assertNull($this->migrate($this->table()));
		$this->assertSame([], $this->addedColumns);
		$this->assertSame([], $this->addedIndexes);
	}

	public function testMissingDefaultBreakMinutesIsAdded(): void {
		$this->assertNotNull($this->migrate($this->table(['default_break_minutes'])));
		$this->assertSame(
			['default_break_minutes' => [Types::INTEGER, ['notnull' => false]]],
			$this->addedColumns,
		);
	}

	public function testMissingColumnsKeepOriginalDefinitions(): void {
		$this->assertNotNull($this->migrate($this->table(['working_days_per_week', 'absence_detail', 'vacation_transferred', 'vacation_days_used', 'locked_reason'])));
		$this->assertColumns([
			'working_days_per_week' => [Types::INTEGER, ['notnull' => true, 'default' => 5]],
			'absence_detail' => [Types::STRING, ['notnull' => true, 'length' => 16, 'default' => 'hidden']],
			'vacation_transferred' => [Types::BOOLEAN, ['notnull' => false, 'default' => false]],
			'vacation_days_used' => [Types::DECIMAL, ['notnull' => false, 'precision' => 4, 'scale' => 1]],
			'locked_reason' => [Types::STRING, ['notnull' => false, 'length' => 500]],
		]);
	}

	public function testMissingAbsenceVisibilityAndTimesKeepOriginalDefinitions(): void {
		$this->assertNotNull($this->migrate($this->table(['absence_visibility', 'default_start_time', 'default_end_time'])));
		$this->assertColumns([
			'default_start_time' => [Types::TIME, ['notnull' => false, 'default' => null]],
			'default_end_time' => [Types::TIME, ['notnull' => false, 'default' => null]],
			'absence_visibility' => [Types::STRING, ['notnull' => true, 'length' => 16, 'default' => 'none']],
		]);
	}

	public function testPresentColumnIsLeftUnchanged(): void {
		$this->assertNotNull($this->migrate($this->table(['default_break_minutes'])));
		$this->assertArrayNotHasKey('locked_reason', $this->addedColumns);
		$this->assertCount(1, $this->addedColumns);
	}

	public function testMissingIndexesAreRecreated(): void {
		$this->assertNotNull($this->migrate($this->table([], array_keys(self::INDEXES))));
		$this->assertSame(self::INDEXES, $this->addedIndexes);
	}

	public function testMissingTableReturnsNull(): void {
		$this->assertNull($this->migrate(null));
	}

	private function updateConnection(int $expectedUpdates): IDBConnection {
		$qb = $this->createMock(IQueryBuilder::class);
		$qb->method('expr')->willReturn($this->createMock(IExpressionBuilder::class));
		$qb->method('update')->willReturnSelf();
		$qb->method('set')->willReturnSelf();
		$qb->method('where')->willReturnSelf();
		$qb->expects($this->exactly($expectedUpdates))->method('executeStatement')->willReturn(3);
		$db = $this->createMock(IDBConnection::class);
		$db->expects($this->exactly($expectedUpdates))->method('getQueryBuilder')->willReturn($qb);
		return $db;
	}

	public function testReAddedVacationTransferredIsBackfilled(): void {
		$migration = $this->migration($this->updateConnection(1));
		$this->assertNotNull($this->migrate($this->table(['vacation_transferred']), $migration));

		$migration->postSchemaChange($this->createMock(IOutput::class), fn () => null, []);
	}

	public function testPresentVacationTransferredIsNotBackfilled(): void {
		$migration = $this->migration($this->updateConnection(0));
		$this->assertNull($this->migrate($this->table(), $migration));

		$migration->postSchemaChange($this->createMock(IOutput::class), fn () => null, []);
	}
}
