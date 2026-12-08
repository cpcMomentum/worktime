<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Migration;

use Doctrine\DBAL\Schema\Table;
use OCA\WorkTime\Migration\Version000042Date20261208100000;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use PHPUnit\Framework\TestCase;

class Version000042Test extends TestCase {

	/** @var array<string, array> */
	private array $columns = [];

	private function migrate(bool $tableExists, array $existingColumns = []): ?ISchemaWrapper {
		$type = (new \ReflectionMethod(ISchemaWrapper::class, 'getTable'))->getReturnType();
		$class = $type instanceof \ReflectionNamedType ? $type->getName() : Table::class;
		$table = $this->createMock($class);
		$table->method('hasColumn')->willReturnCallback(static fn (string $name): bool => in_array($name, $existingColumns, true));
		$columnType = (new \ReflectionMethod($class, 'addColumn'))->getReturnType();
		$column = $columnType instanceof \ReflectionNamedType && !$columnType->isBuiltin() ? $this->createMock($columnType->getName()) : null;
		$table->method('addColumn')->willReturnCallback(function (string $name, $type, array $options = []) use ($column) {
			$this->columns[$name] = [$type, $options];
			return $column;
		});

		$schema = $this->createMock(ISchemaWrapper::class);
		$schema->method('hasTable')->willReturn($tableExists);
		$schema->method('getTable')->willReturn($table);

		return (new Version000042Date20261208100000())->changeSchema($this->createMock(IOutput::class), fn () => $schema, []);
	}

	public function testAddsTheNullableSurcharge(): void {
		$this->assertNotNull($this->migrate(true));

		$this->assertSame(['surcharge_basis_points' => [Types::INTEGER, ['notnull' => false]]], $this->columns);
	}

	public function testRunsAgainWithoutChanges(): void {
		$this->assertNull($this->migrate(true, ['surcharge_basis_points']));
		$this->assertSame([], $this->columns);
	}

	public function testSkipsAMissingTable(): void {
		$this->assertNull($this->migrate(false));
	}
}
