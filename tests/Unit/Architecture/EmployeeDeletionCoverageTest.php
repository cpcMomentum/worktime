<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Architecture;

use OCA\WorkTime\Service\EmployeeDeletionService;
use PHPUnit\Framework\TestCase;
use ReflectionClass;
use ReflectionNamedType;

/** A new table with a reference to a person must be part of the deletion. */
class EmployeeDeletionCoverageTest extends TestCase {

    /** Tables that know a person by the Nextcloud account, with the call that clears them. */
    private const BY_ACCOUNT = [
        'wt_employees' => 'employeeMapper->delete(',
        'wt_audit_logs' => 'auditLogMapper->deleteForEmployee(',
        'wt_push_tokens' => 'pushTokenMapper->deleteByUserId(',
    ];

    public function testEveryTableWithAnEmployeeIdIsCleared(): void {
        $tables = $this->tablesWith('employee_id');
        $this->assertContains('wt_time_entries', $tables);
        $this->assertContains('wt_active_punch', $tables);

        $this->assertSame([], array_values(array_diff($tables, $this->clearedTables())), 'Not cleared by EmployeeDeletionService');
    }

    public function testEveryTableWithAnAccountIsCleared(): void {
        $tables = $this->tablesWith('user_id');
        sort($tables);
        $expected = array_keys(self::BY_ACCOUNT);
        sort($expected);
        $this->assertSame($expected, $tables);
        foreach (self::BY_ACCOUNT as $call) {
            $this->assertStringContainsString($call, $this->source());
        }
    }

    /** @return string[] */
    private function tablesWith(string $column): array {
        $tables = [];
        foreach (glob(dirname(__DIR__, 3) . '/lib/Migration/Version*.php') ?: [] as $file) {
            $table = null;
            foreach (file($file) ?: [] as $line) {
                if (preg_match("/(?:createTable|getTable)\\('(\\w+)'\\)/", $line, $m)) {
                    $table = $m[1];
                } elseif ($table !== null && str_contains($line, "addColumn('$column'")) {
                    $tables[$table] = $table;
                }
            }
        }
        return array_values($tables);
    }

    /** @return string[] */
    private function clearedTables(): array {
        $tables = [];
        foreach ((new ReflectionClass(EmployeeDeletionService::class))->getConstructor()?->getParameters() ?? [] as $parameter) {
            $type = $parameter->getType();
            if (!$type instanceof ReflectionNamedType || !str_ends_with($type->getName(), 'Mapper')
                || !str_contains($this->source(), $parameter->getName() . '->deleteByEmployeeId(')) {
                continue;
            }
            $mapper = (string)file_get_contents((string)(new ReflectionClass($type->getName()))->getFileName());
            if (preg_match("/parent::__construct\\([^,]+, '(\\w+)'/", $mapper, $m)) {
                $tables[] = $m[1];
            }
        }
        return $tables;
    }

    private function source(): string {
        return (string)file_get_contents((string)(new ReflectionClass(EmployeeDeletionService::class))->getFileName());
    }
}
