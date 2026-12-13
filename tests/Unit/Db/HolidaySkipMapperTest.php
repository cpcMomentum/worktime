<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Db;

use DateTime;
use OCA\WorkTime\Db\HolidaySkipMapper;
use OCP\DB\Exception as DbException;
use OCP\IDBConnection;
use PHPUnit\Framework\TestCase;

class HolidaySkipMapperTest extends TestCase {

    private function mapper(DbException $insertError): HolidaySkipMapper {
        $mapper = $this->getMockBuilder(HolidaySkipMapper::class)
            ->setConstructorArgs([$this->createMock(IDBConnection::class)])
            ->onlyMethods(['exists', 'insert'])
            ->getMock();
        $mapper->method('exists')->willReturn(false);
        $mapper->method('insert')->willThrowException($insertError);
        return $mapper;
    }

    public function testRememberToleratesARaceOnTheUniqueIndex(): void {
        $error = new class ('duplicate') extends DbException {
            public function getReason(): ?int {
                return DbException::REASON_UNIQUE_CONSTRAINT_VIOLATION;
            }
        };

        $this->mapper($error)->remember(new DateTime('2026-01-06'), 'BW');
        $this->addToAssertionCount(1);
    }

    public function testRememberRethrowsOtherDatabaseErrors(): void {
        $this->expectException(DbException::class);

        $this->mapper(new DbException('down'))->remember(new DateTime('2026-01-06'), 'BW');
    }
}
