<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Migration;

use Doctrine\DBAL\Schema\Table;
use OCA\WorkTime\Migration\Version000040Date20261206100000;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

class Version000040Test extends TestCase {

	/** @var array<string, array<string, array>> */
	private array $columns = [];
	/** @var array<string, array<string, array>> */
	private array $uniques = [];
	/** @var array<string, array<string, array>> */
	private array $indexes = [];

	private function tableMock(string $tableName, string $method, array $existingColumns = []): MockObject {
		$type = (new \ReflectionMethod(ISchemaWrapper::class, $method))->getReturnType();
		$class = $type instanceof \ReflectionNamedType ? $type->getName() : Table::class;
		$table = $this->createMock($class);
		$columnType = (new \ReflectionMethod($class, 'addColumn'))->getReturnType();
		$column = $columnType instanceof \ReflectionNamedType && !$columnType->isBuiltin() ? $this->createMock($columnType->getName()) : null;
		$table->method('hasColumn')->willReturnCallback(static fn (string $name): bool => in_array($name, $existingColumns, true));
		$table->method('addColumn')->willReturnCallback(function (string $name, $type, array $options = []) use ($tableName, $column) {
			$this->columns[$tableName][$name] = [$type, $options];
			return $column;
		});
		$table->method('addUniqueIndex')->willReturnCallback(function (array $cols, string $name) use ($tableName, $table) {
			$this->uniques[$tableName][$name] = $cols;
			return $table;
		});
		$table->method('addIndex')->willReturnCallback(function (array $cols, string $name) use ($tableName, $table) {
			$this->indexes[$tableName][$name] = $cols;
			return $table;
		});
		$table->method('setPrimaryKey')->willReturn($table);
		return $table;
	}

	private function migrate(array $existingTables, array $existingProjectColumns = [], array $existingEntryColumns = []): ?ISchemaWrapper {
		$schema = $this->createMock(ISchemaWrapper::class);
		$schema->method('hasTable')->willReturnCallback(static fn (string $name): bool => in_array($name, $existingTables, true));
		$tables = [
			'wt_projects' => $this->tableMock('wt_projects', 'getTable', $existingProjectColumns),
			'wt_time_entries' => $this->tableMock('wt_time_entries', 'getTable', $existingEntryColumns),
		];
		$schema->method('getTable')->willReturnCallback(static fn (string $name) => $tables[$name]);
		$schema->method('createTable')->willReturnCallback(fn (string $name) => $this->tableMock($name, 'createTable'));

		return (new Version000040Date20261206100000())->changeSchema($this->createMock(IOutput::class), fn () => $schema, []);
	}

	public function testAddsBudgetColumnsAndCreatesRateAndLeadTables(): void {
		$this->assertNotNull($this->migrate(['wt_projects', 'wt_time_entries']));

		$this->assertSame([
			'is_off_site' => [Types::SMALLINT, ['notnull' => true, 'default' => 0]],
			'off_site_allowance_cents' => [Types::INTEGER, ['notnull' => false]],
		], $this->columns['wt_time_entries']);

		$this->assertSame([
			'po_number' => [Types::STRING, ['notnull' => false, 'length' => 64]],
			'budget_minutes' => [Types::INTEGER, ['notnull' => false]],
			'budget_cents' => [Types::BIGINT, ['notnull' => false]],
			'budget_notified_level' => [Types::SMALLINT, ['notnull' => false]],
		], $this->columns['wt_projects']);

		$this->assertSame(['id', 'project_id', 'employee_id', 'hourly_rate_cents', 'valid_from'], array_keys($this->columns['wt_project_rates']));
		$this->assertSame([Types::DATE, ['notnull' => true]], $this->columns['wt_project_rates']['valid_from']);
		$this->assertSame(['wt_prate_uniq' => ['project_id', 'employee_id', 'valid_from']], $this->uniques['wt_project_rates']);

		$this->assertSame(['id', 'project_id', 'employee_id'], array_keys($this->columns['wt_project_leads']));
		$this->assertSame(['wt_plead_uniq' => ['project_id', 'employee_id']], $this->uniques['wt_project_leads']);
		$this->assertSame(['wt_plead_emp_idx' => ['employee_id']], $this->indexes['wt_project_leads']);

		foreach ([$this->uniques, $this->indexes] as $byTable) {
			foreach ($byTable as $names) {
				foreach (array_keys($names) as $name) {
					$this->assertLessThanOrEqual(30, strlen($name));
				}
			}
		}
	}

	public function testRerunChangesNothing(): void {
		$this->assertNull($this->migrate(
			['wt_projects', 'wt_project_rates', 'wt_project_leads', 'wt_time_entries'],
			['po_number', 'budget_minutes', 'budget_cents', 'budget_notified_level'],
			['is_off_site', 'off_site_allowance_cents'],
		));
		$this->assertSame([], $this->columns);
	}
}
