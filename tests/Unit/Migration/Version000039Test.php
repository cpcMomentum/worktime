<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Migration;

use Doctrine\DBAL\Schema\Table;
use OCA\WorkTime\Migration\Version000039Date20261206000000;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use PHPUnit\Framework\TestCase;

class Version000039Test extends TestCase {

	private function migrate(bool $tableExists, array &$columns = [], array &$uniques = [], array &$indexes = []): ?ISchemaWrapper {
		$schema = $this->createMock(ISchemaWrapper::class);
		$schema->method('hasTable')->with('wt_month_closes')->willReturn($tableExists);
		if (!$tableExists) {
			// createTable() returns ITable on newer ocp, a Doctrine Table on older ones.
			$type = (new \ReflectionMethod(ISchemaWrapper::class, 'createTable'))->getReturnType();
			$class = $type instanceof \ReflectionNamedType ? $type->getName() : Table::class;
			$table = $this->createMock($class);
			$columnType = (new \ReflectionMethod($class, 'addColumn'))->getReturnType();
			$column = $columnType instanceof \ReflectionNamedType && !$columnType->isBuiltin() ? $this->createMock($columnType->getName()) : null;
			$table->method('addColumn')->willReturnCallback(function (string $name, $type, array $options = []) use (&$columns, $column) {
				$columns[$name] = [$type, $options];
				return $column;
			});
			$table->method('addUniqueIndex')->willReturnCallback(function (array $cols, string $name) use (&$uniques, $table) {
				$uniques[$name] = $cols;
				return $table;
			});
			$table->method('addIndex')->willReturnCallback(function (array $cols, string $name) use (&$indexes, $table) {
				$indexes[$name] = $cols;
				return $table;
			});
			$table->method('setPrimaryKey')->willReturn($table);
			$schema->expects($this->once())->method('createTable')->with('wt_month_closes')->willReturn($table);
		} else {
			$schema->expects($this->never())->method('createTable');
		}

		return (new Version000039Date20261206000000())->changeSchema($this->createMock(IOutput::class), fn () => $schema, []);
	}

	public function testCreatesTableWithUniqueMonthPerEmployee(): void {
		$columns = $uniques = $indexes = [];
		$this->assertNotNull($this->migrate(false, $columns, $uniques, $indexes));

		$this->assertSame(['id', 'employee_id', 'year', 'month', 'closed_by', 'closed_at'], array_keys($columns));
		$this->assertSame([Types::STRING, ['notnull' => true, 'length' => 64]], $columns['closed_by']);
		$this->assertSame(['wt_mc_emp_ym_uniq' => ['employee_id', 'year', 'month']], $uniques);
		$this->assertSame(['wt_mc_ym_idx' => ['year', 'month']], $indexes);
		foreach (array_merge(array_keys($uniques), array_keys($indexes)) as $name) {
			$this->assertLessThanOrEqual(30, strlen($name));
		}
	}

	public function testExistingTableIsLeftAlone(): void {
		$this->assertNull($this->migrate(true));
	}
}
