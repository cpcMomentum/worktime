<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Migration;

use Doctrine\DBAL\Schema\Table;
use OCA\WorkTime\Migration\Version000048Date20261225000000;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use PHPUnit\Framework\TestCase;

class Version000048Test extends TestCase {

	/** @var array<string, array> */
	private array $columns = [];

	private function migrate(bool $tableExists, bool $columnExists): ?ISchemaWrapper {
		$type = (new \ReflectionMethod(ISchemaWrapper::class, 'getTable'))->getReturnType();
		$class = $type instanceof \ReflectionNamedType ? $type->getName() : Table::class;
		$table = $this->createMock($class);
		$table->method('hasColumn')->willReturn($columnExists);
		$columnType = (new \ReflectionMethod($class, 'addColumn'))->getReturnType();
		$column = $columnType instanceof \ReflectionNamedType && !$columnType->isBuiltin() ? $this->createMock($columnType->getName()) : null;
		$table->method('addColumn')->willReturnCallback(function (string $col, $type, array $options = []) use ($column) {
			$this->columns[$col] = [$type, $options];
			return $column;
		});
		$schema = $this->createMock(ISchemaWrapper::class);
		$schema->method('hasTable')->with('wt_overtime_payouts')->willReturn($tableExists);
		$schema->method('getTable')->willReturn($table);

		return (new Version000048Date20261225000000())->changeSchema($this->createMock(IOutput::class), fn () => $schema, []);
	}

	public function testAddsANullableKindSoStoredPayoutsStayPayouts(): void {
		$this->assertNotNull($this->migrate(true, false));
		$this->assertSame(['kind' => [Types::STRING, ['notnull' => false, 'length' => 16]]], $this->columns);
	}

	public function testRunsAgainWithoutChanges(): void {
		$this->assertNull($this->migrate(true, true));
		$this->assertSame([], $this->columns);
	}

	public function testSkipsAMissingTable(): void {
		$this->assertNull($this->migrate(false, false));
	}
}
