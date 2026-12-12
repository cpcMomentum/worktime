<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Migration;

use Doctrine\DBAL\Schema\Table;
use OCA\WorkTime\Migration\Version000044Date20261212100000;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\VacationRulesProtectionService;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use PHPUnit\Framework\TestCase;

class Version000044Test extends TestCase {

	/** @var array<string, array> */
	private array $columns = [];

	private function migrate(bool $tableExists, bool $columnExists = false): ?ISchemaWrapper {
		$type = (new \ReflectionMethod(ISchemaWrapper::class, 'getTable'))->getReturnType();
		$class = $type instanceof \ReflectionNamedType ? $type->getName() : Table::class;
		$table = $this->createMock($class);
		$table->method('hasColumn')->willReturn($columnExists);
		$columnType = (new \ReflectionMethod($class, 'addColumn'))->getReturnType();
		$column = $columnType instanceof \ReflectionNamedType && !$columnType->isBuiltin() ? $this->createMock($columnType->getName()) : null;
		$table->method('addColumn')->willReturnCallback(function (string $name, $type, array $options = []) use ($column) {
			$this->columns[$name] = [$type, $options];
			return $column;
		});
		$schema = $this->createMock(ISchemaWrapper::class);
		$schema->method('hasTable')->willReturn($tableExists);
		$schema->method('getTable')->willReturn($table);

		$migration = new Version000044Date20261212100000($this->createMock(VacationRulesProtectionService::class), $this->createMock(UserTimeZone::class));
		return $migration->changeSchema($this->createMock(IOutput::class), fn () => $schema, []);
	}

	public function testAddsTheNullableFlagColumn(): void {
		$this->assertNotNull($this->migrate(true));

		$this->assertSame(['vacation_exit_legacy' => [Types::BOOLEAN, ['notnull' => false, 'default' => false]]], $this->columns);
	}

	public function testRunsAgainWithoutChanges(): void {
		$this->assertNull($this->migrate(true, true));
		$this->assertSame([], $this->columns);
	}

	public function testSkipsAMissingTable(): void {
		$this->assertNull($this->migrate(false));
	}

	public function testPostSchemaChangeAppliesTheProtectionForTheCurrentYearInTheDefaultTimeZone(): void {
		$timeZone = $this->createMock(UserTimeZone::class);
		$timeZone->method('getDefaultTimeZone')->willReturn(new \DateTimeZone('Pacific/Kiritimati'));
		$expected = (int)(new \DateTime('now', new \DateTimeZone('Pacific/Kiritimati')))->format('Y');
		$protection = $this->createMock(VacationRulesProtectionService::class);
		$protection->expects($this->once())->method('apply')->with($expected)
			->willReturn(['fromYear' => $expected, 'protectedExits' => 1]);

		(new Version000044Date20261212100000($protection, $timeZone))
			->postSchemaChange($this->createMock(IOutput::class), fn () => null, []);
	}
}
