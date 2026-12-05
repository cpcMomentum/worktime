<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Migration;

use Doctrine\DBAL\Schema\Table;
use Doctrine\DBAL\Types\Types;
use OCA\WorkTime\Migration\Version000038Date20261205000000;
use OCP\DB\ISchemaWrapper;
use OCP\DB\QueryBuilder\IExpressionBuilder;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;
use OCP\Migration\IOutput;
use PHPUnit\Framework\TestCase;

class Version000038Test extends TestCase {

	private const COLUMNS = [
		'default_start_time', 'default_end_time', 'working_days_per_week', 'absence_visibility',
		'absence_detail', 'deputy_id', 'locked_reason', 'vacation_days_used', 'vacation_transferred',
		'resting_from', 'resting_until', 'default_break_minutes', 'department_id',
	];

	private function fullTable(array $without = [], bool $withIndexes = true): Table {
		$table = new Table('oc_wt_employees');
		$table->addColumn('id', Types::INTEGER);
		foreach (self::COLUMNS as $name) {
			if (!in_array($name, $without, true)) {
				$table->addColumn($name, Types::INTEGER, ['notnull' => false]);
			}
		}
		if ($withIndexes) {
			$table->addIndex(['deputy_id'], 'wt_emp_deputy_idx');
			$table->addIndex(['department_id'], 'wt_emp_dept_idx');
		}
		return $table;
	}

	private function migration(?IDBConnection $db = null): Version000038Date20261205000000 {
		return new Version000038Date20261205000000($db ?? $this->createMock(IDBConnection::class));
	}

	private function migrate(?Table $table, ?Version000038Date20261205000000 $migration = null): ?ISchemaWrapper {
		$migration ??= $this->migration();
		$schema = $this->createMock(ISchemaWrapper::class);
		$schema->method('hasTable')->with('wt_employees')->willReturn($table !== null);
		$schema->method('getTable')->with('wt_employees')->willReturn($table);

		return $migration
			->changeSchema($this->createMock(IOutput::class), fn () => $schema, []) === null ? null : $schema;
	}

	public function testAllColumnsPresentReturnsNull(): void {
		$this->assertNull($this->migrate($this->fullTable()));
	}

	public function testMissingDefaultBreakMinutesIsAdded(): void {
		$table = $this->fullTable(['default_break_minutes']);

		$this->assertNotNull($this->migrate($table));
		$column = $table->getColumn('default_break_minutes');
		$this->assertSame(Types::INTEGER, $column->getType()->getName());
		$this->assertFalse($column->getNotnull());
		$this->assertNull($column->getDefault());
	}

	public function testMissingColumnsKeepOriginalDefinitions(): void {
		$table = $this->fullTable(['working_days_per_week', 'absence_detail', 'vacation_transferred', 'vacation_days_used', 'locked_reason']);

		$this->assertNotNull($this->migrate($table));
		$this->assertTrue($table->getColumn('working_days_per_week')->getNotnull());
		$this->assertSame(5, (int)$table->getColumn('working_days_per_week')->getDefault());
		$this->assertSame('hidden', $table->getColumn('absence_detail')->getDefault());
		$this->assertSame(16, $table->getColumn('absence_detail')->getLength());
		$this->assertFalse($table->getColumn('vacation_transferred')->getNotnull());
		$this->assertFalse($table->getColumn('vacation_transferred')->getDefault());
		$this->assertSame(4, $table->getColumn('vacation_days_used')->getPrecision());
		$this->assertSame(1, $table->getColumn('vacation_days_used')->getScale());
		$this->assertSame(500, $table->getColumn('locked_reason')->getLength());
	}

	public function testMissingAbsenceVisibilityAndTimesKeepOriginalDefinitions(): void {
		$table = $this->fullTable(['absence_visibility', 'default_start_time', 'default_end_time']);

		$this->assertNotNull($this->migrate($table));
		$this->assertSame('none', $table->getColumn('absence_visibility')->getDefault());
		$this->assertTrue($table->getColumn('absence_visibility')->getNotnull());
		foreach (['default_start_time', 'default_end_time'] as $name) {
			$this->assertFalse($table->getColumn($name)->getNotnull());
			$this->assertNull($table->getColumn($name)->getDefault());
		}
	}

	public function testPresentColumnIsLeftUnchanged(): void {
		$table = $this->fullTable(['locked_reason']);
		$table->addColumn('locked_reason', Types::STRING, ['notnull' => false, 'length' => 100]);
		$table->dropColumn('default_break_minutes');

		$this->assertNotNull($this->migrate($table));
		$this->assertSame(100, $table->getColumn('locked_reason')->getLength());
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
		$this->assertNotNull($this->migrate($this->fullTable(['vacation_transferred']), $migration));

		$migration->postSchemaChange($this->createMock(IOutput::class), fn () => null, []);
	}

	public function testPresentVacationTransferredIsNotBackfilled(): void {
		$migration = $this->migration($this->updateConnection(0));
		$this->assertNull($this->migrate($this->fullTable(), $migration));

		$migration->postSchemaChange($this->createMock(IOutput::class), fn () => null, []);
	}

	public function testMissingIndexesAreRecreated(): void {
		$table = $this->fullTable([], false);

		$this->assertNotNull($this->migrate($table));
		$this->assertTrue($table->hasIndex('wt_emp_deputy_idx'));
		$this->assertTrue($table->hasIndex('wt_emp_dept_idx'));
	}

	public function testMissingTableReturnsNull(): void {
		$this->assertNull($this->migrate(null));
	}
}
