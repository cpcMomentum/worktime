<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use OCA\WorkTime\Db\AuditLogMapper;
use OCA\WorkTime\Service\AuditLogService;
use PHPUnit\Framework\TestCase;

class AuditLogServiceIpTest extends TestCase {

    /** @dataProvider entries */
    public function testTheAnonymousProtocolStoresNoAddress(string $userId, string $entityType, ?string $expected): void {
        $mapper = $this->createMock(AuditLogMapper::class);
        $mapper->method('insert')->willReturnArgument(0);
        $request = $this->createMock(\OCP\IRequest::class);
        $request->method('getRemoteAddress')->willReturn('192.0.2.1');
        $this->assertSame($expected, (new AuditLogService($mapper, $request))->logDelete($userId, $entityType, null, [])->getIpAddress());
    }

    public static function entries(): array {
        return [['system', 'employee_deletion', null], ['hr', 'employee_deletion', '192.0.2.1'], ['system', 'absence', '192.0.2.1']];
    }
}
