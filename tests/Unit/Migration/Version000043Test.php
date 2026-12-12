<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Migration;

use Doctrine\DBAL\Schema\Table;
use OCA\WorkTime\Migration\Version000043Date20261212000000;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use PHPUnit\Framework\TestCase;

class Version000043Test extends TestCase {

	/** @var array<string, array<string, array>> */
	private array $columns = [];
	/** @var list<string> */
	private array $createdTables = [];

	private function migrate(bool $holidaysExist, array $existingTables, array $holidayColumns = []): ?ISchemaWrapper {
		$type = (new \ReflectionMethod(ISchemaWrapper::class, 'getTable'))->getReturnType();
		$class = $type instanceof \ReflectionNamedType ? $type->getName() : Table::class;
		$columnType = (new \ReflectionMethod($class, 'addColumn'))->getReturnType();
		$column = $columnType instanceof \ReflectionNamedType && !$columnType->isBuiltin() ? $this->createMock($columnType->getName()) : null;

		$makeTable = function (string $name) use ($class, $column, $holidayColumns) {
			$table = $this->createMock($class);
			$table->method('hasColumn')->willReturnCallback(static fn (string $c): bool => $name === 'wt_holidays' && in_array($c, $holidayColumns, true));
			$table->method('addColumn')->willReturnCallback(function (string $c, $t, array $options = []) use ($name, $column) {
				$this->columns[$name][$c] = [$t, $options];
				return $column;
			});
			return $table;
		};

		$schema = $this->createMock(ISchemaWrapper::class);
		$schema->method('hasTable')->willReturnCallback(static fn (string $t): bool => $t === 'wt_holidays' ? $holidaysExist : in_array($t, $existingTables, true));
		$schema->method('getTable')->willReturnCallback(fn (string $t) => $makeTable($t));
		$schema->method('createTable')->willReturnCallback(function (string $t) use ($makeTable) {
			$this->createdTables[] = $t;
			return $makeTable($t);
		});

		return (new Version000043Date20261212000000())->changeSchema($this->createMock(IOutput::class), fn () => $schema, []);
	}

	public function testAddsNullableOriginColumnAndSkipTable(): void {
		$this->assertNotNull($this->migrate(true, []));

		$this->assertSame([Types::DATE, ['notnull' => false]], $this->columns['wt_holidays']['auto_origin_date']);
		$this->assertSame(['wt_holiday_skips'], $this->createdTables);
		$this->assertSame(['id', 'date', 'federal_state', 'year'], array_keys($this->columns['wt_holiday_skips']));
	}

	public function testRunsAgainWithoutChanges(): void {
		$this->assertNull($this->migrate(true, ['wt_holiday_skips'], ['auto_origin_date']));
		$this->assertSame([], $this->columns);
		$this->assertSame([], $this->createdTables);
	}

	public function testNoBooleanNotNullColumnsAreAdded(): void {
		$this->migrate(true, []);

		foreach ($this->columns as $columns) {
			foreach ($columns as [$type]) {
				$this->assertNotSame(Types::BOOLEAN, $type);
			}
		}
	}
}
