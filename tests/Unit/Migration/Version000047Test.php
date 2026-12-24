<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Migration;

use Doctrine\DBAL\Schema\Table;
use OCA\WorkTime\Migration\Version000047Date20261224000000;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use PHPUnit\Framework\TestCase;

class Version000047Test extends TestCase {

	/** @var array<string, array<string, array>> */
	private array $columns = [];
	/** @var list<array{0: array, 1: string}> */
	private array $uniqueIndexes = [];
	/** @var list<string> */
	private array $created = [];

	private function table(string $name, bool $columnExists) {
		$type = (new \ReflectionMethod(ISchemaWrapper::class, 'getTable'))->getReturnType();
		$class = $type instanceof \ReflectionNamedType ? $type->getName() : Table::class;
		$table = $this->createMock($class);
		$table->method('hasColumn')->willReturn($columnExists);
		$columnType = (new \ReflectionMethod($class, 'addColumn'))->getReturnType();
		$column = $columnType instanceof \ReflectionNamedType && !$columnType->isBuiltin() ? $this->createMock($columnType->getName()) : null;
		$table->method('addColumn')->willReturnCallback(function (string $col, $type, array $options = []) use ($name, $column) {
			$this->columns[$name][$col] = [$type, $options];
			return $column;
		});
		$table->method('addUniqueIndex')->willReturnCallback(function (array $cols, ?string $index = null) use ($table) {
			$this->uniqueIndexes[] = [$cols, $index];
			return $table;
		});
		return $table;
	}

	private function migrate(bool $rulesExist, bool $schedulesExist, bool $columnExists = false): ?ISchemaWrapper {
		$schedules = $this->table('wt_work_schedules', $columnExists);
		$rules = $this->table('wt_surcharge_rules', false);
		$schema = $this->createMock(ISchemaWrapper::class);
		$schema->method('hasTable')->willReturnCallback(fn (string $name): bool => $name === 'wt_surcharge_rules' ? $rulesExist : $schedulesExist);
		$schema->method('getTable')->willReturn($schedules);
		$schema->method('createTable')->willReturnCallback(function (string $name) use ($rules) {
			$this->created[] = $name;
			return $rules;
		});

		return (new Version000047Date20261224000000())->changeSchema($this->createMock(IOutput::class), fn () => $schema, []);
	}

	public function testCreatesTheRuleTableAndTheNullableSwitch(): void {
		$this->assertNotNull($this->migrate(false, true));

		$this->assertSame(['wt_surcharge_rules'], $this->created);
		$this->assertSame([Types::DATE, ['notnull' => true]], $this->columns['wt_surcharge_rules']['valid_from']);
		$this->assertSame([[['category', 'valid_from'], 'wt_tsr_uniq']], $this->uniqueIndexes);
		$this->assertSame(['surcharges_as_time' => [Types::SMALLINT, ['notnull' => false]]], $this->columns['wt_work_schedules']);
	}

	public function testRunsAgainWithoutChanges(): void {
		$this->assertNull($this->migrate(true, true, true));
		$this->assertSame([], $this->created);
		$this->assertSame([], $this->columns);
	}

	public function testSkipsAMissingScheduleTable(): void {
		$this->assertNotNull($this->migrate(false, false));
		$this->assertArrayNotHasKey('wt_work_schedules', $this->columns);
	}
}
