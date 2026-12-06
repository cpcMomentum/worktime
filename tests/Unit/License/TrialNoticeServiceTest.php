<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\License;

use OCA\WorkTime\License\EntitlementToken;
use OCA\WorkTime\License\TrialNoticeService;
use OCA\WorkTime\License\WerkwolkeStore;
use OCA\WorkTime\Notification\NotificationService;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\IAppConfig;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

class TrialNoticeServiceTest extends TestCase {

    private const NOW = 1_792_332_723;
    private const END = self::NOW + 10 * 86400;

    /** @var array<string, string> */
    private array $config = [];
    private int $now = self::NOW;
    /** @var list<array{string, int}> */
    private array $sent = [];
    private NotificationService&MockObject $notifications;

    protected function setUp(): void {
        parent::setUp();
        $this->config = [];
        $this->now = self::NOW;
        $this->sent = [];
        $this->notifications = $this->createMock(NotificationService::class);
        $this->notifications->method('notifyAdminsAboutTrial')->willReturnCallback(function (string $stage, int $until): void {
            $this->sent[] = [$stage, $until];
        });
    }

    private function service(): TrialNoticeService {
        $appConfig = $this->createMock(IAppConfig::class);
        $appConfig->method('getValueString')->willReturnCallback(
            fn (string $app, string $key, string $default = '') => $this->config["$app/$key"] ?? $default
        );
        $appConfig->method('setValueString')->willReturnCallback(function (string $app, string $key, string $value): bool {
            // Der Vermerk muss stehen, bevor die Benachrichtigung rausgeht.
            $this->assertSame([], $this->sent);
            $this->config["$app/$key"] = $value;
            return true;
        });
        $time = $this->createMock(ITimeFactory::class);
        $time->method('getTime')->willReturnCallback(fn () => $this->now);
        return new TrialNoticeService(new WerkwolkeStore($appConfig), $this->notifications, $time);
    }

    private function token(?bool $trial = true, ?int $licenseValidUntil = self::END): EntitlementToken {
        return new EntitlementToken(
            'werkplus', [], self::NOW - 86400, self::NOW + 30 * 86400, self::NOW + 44 * 86400, null,
            $trial, $licenseValidUntil,
        );
    }

    public function testNothingIsDueMoreThanSevenDaysBeforeTheEnd(): void {
        $this->service()->sendDue($this->token());
        $this->assertSame([], $this->sent);
    }

    public function testSevenDaysBeforeTheEndTheFirstReminderGoesOutWithTheTrialEnd(): void {
        $this->now = self::END - 7 * 86400;
        $this->service()->sendDue($this->token());
        $this->assertSame([['7d', self::END]], $this->sent);
        $this->assertSame((string)self::END, $this->config['werkwolke/trial_notice_7d']);
    }

    public function testOneDayBeforeTheEndOnlyTheOneDayReminderGoesOut(): void {
        $this->now = self::END - 3600;
        $this->service()->sendDue($this->token());
        $this->assertSame([['1d', self::END]], $this->sent);
    }

    public function testAfterTheEndTheEndNoticeGoesOut(): void {
        $this->now = self::END + 60;
        $this->service()->sendDue($this->token());
        $this->assertSame([['end', self::END]], $this->sent);
    }

    public function testAStageAnotherWerkAppAlreadySentIsNotSentAgain(): void {
        $this->now = self::END - 3600;
        $this->config['werkwolke/trial_notice_1d'] = (string)self::END;
        $this->service()->sendDue($this->token());
        $this->assertSame([], $this->sent);
    }

    public function testANewTrialWithAnotherEndRemindsAgain(): void {
        $this->now = self::END - 3600;
        $this->config['werkwolke/trial_notice_1d'] = (string)(self::END - 90 * 86400);
        $this->service()->sendDue($this->token());
        $this->assertSame([['1d', self::END]], $this->sent);
    }

    public function testBoughtOrOldTokensNeverRemind(): void {
        $this->now = self::END - 3600;
        $this->service()->sendDue($this->token(false));
        $this->service()->sendDue($this->token(null));
        $this->service()->sendEnd($this->token(false));
        $this->assertSame([], $this->sent);
    }

    public function testEndNoticeBeforeTheTokenIsDroppedUsesTheTrialEnd(): void {
        $this->service()->sendEnd($this->token());
        $this->assertSame([['end', self::END]], $this->sent);
    }

    public function testNothingIsSentIntoAStoreOfANewerFormat(): void {
        $this->now = self::END + 60;
        $this->config['werkwolke/store_version'] = '2';
        $this->service()->sendDue($this->token());
        $this->assertSame([], $this->sent);
    }
}
