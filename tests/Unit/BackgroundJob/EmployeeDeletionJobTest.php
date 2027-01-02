<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\BackgroundJob;

use OCA\WorkTime\BackgroundJob\EmployeeDeletionJob;
use OCA\WorkTime\Service\EmployeeDeletionRequestService;
use OCP\AppFramework\Utility\ITimeFactory;
use PHPUnit\Framework\TestCase;

class EmployeeDeletionJobTest extends TestCase {

    public function testRunsTheDueRequestsAndIsRegistered(): void {
        $service = $this->createMock(EmployeeDeletionRequestService::class);
        $service->expects($this->once())->method('processDue');
        $job = new EmployeeDeletionJob($this->createMock(ITimeFactory::class), $service);
        (new \ReflectionMethod($job, 'run'))->invoke($job, null);

        $this->assertStringContainsString(EmployeeDeletionJob::class, (string)file_get_contents(dirname(__DIR__, 3) . '/appinfo/info.xml'));
    }
}
