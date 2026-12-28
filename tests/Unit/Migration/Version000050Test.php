<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Migration;

use Doctrine\DBAL\Schema\Table;
use OCA\WorkTime\Migration\Version000050Date20261229000000;
use OCP\DB\IResult;
use OCP\DB\ISchemaWrapper;
use OCP\DB\QueryBuilder\IExpressionBuilder;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\DB\Types;
use OCP\IDBConnection;
use OCP\Migration\IOutput;
use PHPUnit\Framework\TestCase;

class Version000050Test extends TestCase {

	/** @var array<string, array> */
	private array $columns = [];

	private function migrate(bool $columnExists): ?ISchemaWrapper {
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
		$schema->method('getTable')->with('wt_absences')->willReturn($table);

		return (new Version000050Date20261229000000($this->createMock(IDBConnection::class)))->changeSchema($this->createMock(IOutput::class), fn () => $schema, []);
	}

	public function testAddsNullableColumns(): void {
		$this->assertNotNull($this->migrate(false));
		$this->assertSame([
			'hr_only' => [Types::INTEGER, ['notnull' => false]],
			'original_start' => [Types::DATE, ['notnull' => false]],
		], $this->columns);
	}

	public function testRunsAgainWithoutChanges(): void {
		$this->assertNull($this->migrate(true));
		$this->assertSame([], $this->columns);
	}

	public function testMarksEverySickNoteFromTheAuditLogOnce(): void {
		$result = $this->createMock(IResult::class);
		$result->method('fetchOne')->willReturnOnConsecutiveCalls(
			'{"id":5,"causedBySickAbsenceId":7}',
			'{"id":6,"causedBySickAbsenceId":7}',
			'{"note":"\"causedBySickAbsenceId\":"}',
			'{"id":8,"causedBySickAbsenceId":9}',
			false,
		);
		$marked = [];
		$query = $this->createMock(IQueryBuilder::class);
		foreach (['select', 'from', 'where', 'andWhere', 'update', 'set'] as $method) {
			$query->method($method)->willReturnSelf();
		}
		$query->method('expr')->willReturn($this->createMock(IExpressionBuilder::class));
		$query->method('executeQuery')->willReturn($result);
		$query->method('createNamedParameter')->willReturnCallback(function ($value) use (&$marked) {
			if (is_int($value) && $value !== 1) {
				$marked[] = $value;
			}
			return ':p';
		});
		$query->expects($this->exactly(2))->method('executeStatement')->willReturn(1);
		$db = $this->createMock(IDBConnection::class);
		$db->method('getQueryBuilder')->willReturn($query);

		(new Version000050Date20261229000000($db))->postSchemaChange($this->createMock(IOutput::class), fn () => null, []);

		$this->assertSame([7, 9], $marked);
	}
}
