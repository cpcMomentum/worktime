<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\BackgroundJob;

use OCA\WorkTime\BackgroundJob\EntitlementRefreshJob;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\License\FeatureMonths;
use OCP\AppFramework\Utility\ITimeFactory;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class EntitlementRefreshJobTest extends TestCase {

    public function testRenewsFirstThenRecordsTheMonthAndSendsTheDueTrialReminder(): void {
        $calls = [];
        $service = $this->createMock(EntitlementService::class);
        $service->expects($this->once())->method('refreshIfDue')->willReturnCallback(function () use (&$calls): void {
            $calls[] = 'refresh';
        });
        $service->expects($this->once())->method('sendTrialNotices')->willReturnCallback(function () use (&$calls): void {
            $calls[] = 'trial';
        });
        $months = $this->createMock(FeatureMonths::class);
        $months->expects($this->once())->method('recordCurrentMonth')->willReturnCallback(function () use (&$calls): void {
            $calls[] = 'months';
        });

        $job = new EntitlementRefreshJob($this->createMock(ITimeFactory::class), $service, $months, $this->createMock(LoggerInterface::class));
        (new \ReflectionMethod($job, 'run'))->invoke($job, null);

        $this->assertSame(['refresh', 'months', 'trial'], $calls);
    }

    public function testAFailedMonthRecordDoesNotStopTheTrialReminder(): void {
        $service = $this->createMock(EntitlementService::class);
        $service->expects($this->once())->method('sendTrialNotices');
        $months = $this->createMock(FeatureMonths::class);
        $months->method('recordCurrentMonth')->willThrowException(new \RuntimeException('db down'));
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())->method('warning');

        $job = new EntitlementRefreshJob($this->createMock(ITimeFactory::class), $service, $months, $logger);
        (new \ReflectionMethod($job, 'run'))->invoke($job, null);
    }
}
