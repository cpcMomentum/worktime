<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Migration;

use OCA\WorkTime\Migration\Version000052Date20270101000000;
use OCP\DB\ISchemaWrapper;
use OCP\Migration\IOutput;
use PHPUnit\Framework\TestCase;

class Version000052Test extends TestCase {

	private function migrate(ISchemaWrapper $schema): ?ISchemaWrapper {
		return (new Version000052Date20270101000000())->changeSchema($this->createMock(IOutput::class), fn () => $schema, []);
	}

	public function testAllowsOneRequestPerPerson(): void {
		$type = (new \ReflectionMethod(ISchemaWrapper::class, 'createTable'))->getReturnType();
		$table = $this->createMock($type instanceof \ReflectionNamedType ? $type->getName() : \Doctrine\DBAL\Schema\Table::class);
		$table->expects($this->once())->method('addUniqueIndex')->with(['employee_id'], 'wt_delreq_emp_uniq');
		$schema = $this->createMock(ISchemaWrapper::class);
		$schema->method('createTable')->with('wt_deletion_requests')->willReturn($table);

		$this->assertSame($schema, $this->migrate($schema));
	}

	public function testRunsAgainWithoutChanges(): void {
		$schema = $this->createMock(ISchemaWrapper::class);
		$schema->method('hasTable')->willReturn(true);
		$schema->expects($this->never())->method('createTable');

		$this->assertNull($this->migrate($schema));
	}
}
