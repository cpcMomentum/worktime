<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\BackgroundJob;

use OCA\WorkTime\BackgroundJob\EntitlementRefreshJob;
use OCA\WorkTime\License\EntitlementService;
use OCP\AppFramework\Utility\ITimeFactory;
use PHPUnit\Framework\TestCase;

class EntitlementRefreshJobTest extends TestCase {

    public function testRenewsFirstAndThenSendsTheDueTrialReminder(): void {
        $calls = [];
        $service = $this->createMock(EntitlementService::class);
        $service->expects($this->once())->method('refreshIfDue')->willReturnCallback(function () use (&$calls): void {
            $calls[] = 'refresh';
        });
        $service->expects($this->once())->method('sendTrialNotices')->willReturnCallback(function () use (&$calls): void {
            $calls[] = 'trial';
        });

        $job = new EntitlementRefreshJob($this->createMock(ITimeFactory::class), $service);
        (new \ReflectionMethod($job, 'run'))->invoke($job, null);

        $this->assertSame(['refresh', 'trial'], $calls);
    }
}
