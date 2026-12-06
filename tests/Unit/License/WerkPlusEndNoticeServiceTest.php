<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\License;

use OCA\WorkTime\Notification\NotificationService;
use OCA\WorkTime\License\WerkPlusEndNoticeService;
use OCA\WorkTime\License\WerkwolkeStore;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\IAppConfig;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

/** entitlement-v1 §6: das Ende von WerkPlus einmal an die Administratoren melden. */
class WerkPlusEndNoticeServiceTest extends TestCase {
    use EntitlementTokenFactory;

    private const KEY = 'wp_B7K2M9QX4TN6RJ8VC3HD5PKW2FSY7GZA3EFA69B6';
    private const OTHER_KEY = 'wp_ANDERERSCHLUESSEL';
    private const VALID_UNTIL = self::NOW + 20 * 86400;
    private const DAY = 86400;

    /** @var array<string, string> Schluessel „app/key“ */
    private array $config = [];
    private int $now = self::NOW;
    private NotificationService&MockObject $notifications;
    /** @var list<int> */
    private array $sent = [];
    /** @var list<string> */
    private array $writes = [];

    protected function setUp(): void {
        parent::setUp();
        $this->config = [];
        $this->now = self::NOW;
        $this->sent = [];
        $this->notifications = $this->createMock(NotificationService::class);
        $this->notifications->method('notifyAdminsAboutWerkPlusEnd')->willReturnCallback(function (int $until): void {
            $this->sent[] = $until;
        });
    }

    private function service(): WerkPlusEndNoticeService {
        $appConfig = $this->createMock(IAppConfig::class);
        $appConfig->method('getValueString')->willReturnCallback(
            fn (string $app, string $key, string $default = '') => $this->config["$app/$key"] ?? $default
        );
        $appConfig->method('setValueString')->willReturnCallback(
            function (string $app, string $key, string $value): bool {
                $this->writes[] = $key;
                $this->config["$app/$key"] = $value;
                return true;
            }
        );
        $appConfig->method('deleteKey')->willReturnCallback(function (string $app, string $key): void {
            unset($this->config["$app/$key"]);
        });
        $time = $this->createMock(ITimeFactory::class);
        $time->method('getTime')->willReturnCallback(fn () => $this->now);

        return new WerkPlusEndNoticeService(
            $appConfig,
            new WerkwolkeStore($appConfig),
            $this->verifier(),
            $this->notifications,
            $time,
            $this->createMock(LoggerInterface::class),
        );
    }

    private function check(): void {
        $this->service()->checkIfDue(self::UUID);
    }

    /** @param array<string, mixed> $overrides */
    private function storeToken(array $overrides = [], array $header = []): void {
        $this->config['werkwolke/store_version'] = '1';
        $this->config['werkwolke/key'] = self::KEY;
        $this->config['werkwolke/token'] = $this->token($this->claims($overrides + ['licenseValidUntil' => self::VALID_UNTIL]), $header);
    }

    private function own(string $key): ?string {
        return $this->config["worktime/$key"] ?? null;
    }

    private function nextDay(int $days = 1): void {
        $this->now += $days * self::DAY;
    }

    public function testValidPaidTokenRemembersKeyAndEndOfTerm(): void {
        $this->storeToken();
        $this->config['worktime/werkplus_notice_end'] = '123';

        $this->check();

        $this->assertSame(hash('sha256', self::KEY), $this->own('werkplus_seen_key'));
        $this->assertSame((string)self::VALID_UNTIL, $this->own('werkplus_seen_until'));
        $this->assertSame('', $this->own('werkplus_notice_end') ?? '');
        $this->assertSame([], $this->sent);
    }

    public function testWithoutLicenseValidUntilTheExpiryCounts(): void {
        $this->storeToken(['licenseValidUntil' => null]);

        $this->check();

        $this->assertSame((string)(self::NOW + 30 * self::DAY), $this->own('werkplus_seen_until'));
    }

    public function testKeyIsHashedAfterNormalizing(): void {
        $this->storeToken();
        $this->config['werkwolke/key'] = 'wp_b7k2-m9qx 4tn6rj8vc3hd5pkw2fsy7gza3efa69b6';

        $this->check();

        $this->assertSame(hash('sha256', self::KEY), $this->own('werkplus_seen_key'));
    }

    public function testTokenInGraceStillCountsAsValid(): void {
        $this->storeToken();
        $this->now = self::NOW + 35 * self::DAY;

        $this->check();

        $this->assertSame((string)self::VALID_UNTIL, $this->own('werkplus_seen_until'));
        $this->assertSame([], $this->sent);
    }

    public function testTrialTokenWritesNothing(): void {
        $this->storeToken(['trial' => true]);

        $this->check();

        $this->assertNull($this->own('werkplus_seen_key'));
        $this->assertNull($this->own('werkplus_seen_until'));
        $this->assertSame([], $this->sent);
    }

    public function testValidFreeTokenClearsEntriesAndReportsNothing(): void {
        $this->storeToken();
        $this->check();

        $this->storeToken(['tier' => 'free']);
        $this->nextDay();
        $this->check();

        $this->assertNull($this->own('werkplus_seen_key'));
        $this->assertNull($this->own('werkplus_seen_until'));

        unset($this->config['werkwolke/token']);
        $this->nextDay();
        $this->check();
        $this->assertSame([], $this->sent, 'Am Ende einer freien Lizenz endet kein WerkPlus');
    }

    public function testExpiredFreeTokenAfterPaidTermReportsNothing(): void {
        $this->storeToken();
        $this->check();

        $this->storeToken(['tier' => 'free']);
        $this->now = self::NOW + 45 * self::DAY;
        $this->check();

        $this->assertSame([], $this->sent);
        $this->assertNull($this->own('werkplus_seen_key'));
    }

    public function testEndAfterGraceWithoutServerIsReportedOnce(): void {
        $this->storeToken();
        $this->check();

        $this->now = self::NOW + 45 * self::DAY;
        $this->check();

        $this->assertSame([self::VALID_UNTIL], $this->sent);
        $this->assertSame((string)self::VALID_UNTIL, $this->own('werkplus_notice_end'));

        $this->nextDay(3);
        $this->check();
        $this->assertSame([self::VALID_UNTIL], $this->sent, 'Ein zweiter Lauf meldet nicht noch einmal');
    }

    public function testDeletedTokenIsReportedOnce(): void {
        $this->storeToken();
        $this->check();

        unset($this->config['werkwolke/token']);
        $this->nextDay();
        $this->check();
        $this->nextDay();
        $this->check();

        $this->assertSame([self::VALID_UNTIL], $this->sent);
    }

    public function testChecksAtMostOnceADay(): void {
        $this->storeToken();
        $this->check();

        unset($this->config['werkwolke/token']);
        $this->now += self::DAY - 60;
        $this->check();
        $this->assertSame([], $this->sent);

        $this->now += 60;
        $this->check();
        $this->assertSame([self::VALID_UNTIL], $this->sent);
    }

    public function testLiftedSuspensionWithSameEndOfTermReportsAgain(): void {
        $this->storeToken();
        $this->check();
        unset($this->config['werkwolke/token']);
        $this->nextDay();
        $this->check();

        $this->storeToken();
        $this->nextDay();
        $this->check();
        $this->assertSame('', $this->own('werkplus_notice_end') ?? '');

        unset($this->config['werkwolke/token']);
        $this->nextDay();
        $this->check();

        $this->assertSame([self::VALID_UNTIL, self::VALID_UNTIL], $this->sent);
    }

    public function testLaterEndAfterRenewalIsReportedAgain(): void {
        $this->storeToken();
        $this->check();
        unset($this->config['werkwolke/token']);
        $this->nextDay();
        $this->check();

        $this->storeToken(['licenseValidUntil' => self::VALID_UNTIL + 365 * self::DAY]);
        $this->nextDay();
        $this->check();
        unset($this->config['werkwolke/token']);
        $this->nextDay();
        $this->check();

        $this->assertSame([self::VALID_UNTIL, self::VALID_UNTIL + 365 * self::DAY], $this->sent);
    }

    public function testRemovedKeyClearsEverythingAndReportsNothing(): void {
        $this->storeToken();
        $this->check();

        unset($this->config['werkwolke/key'], $this->config['werkwolke/token']);
        $this->nextDay();
        $this->check();

        $this->assertSame([], $this->sent);
        $this->assertNull($this->own('werkplus_seen_key'));
        $this->assertNull($this->own('werkplus_seen_until'));
        $this->assertNull($this->own('werkplus_notice_end'));
    }

    public function testNewKeyWhoseFirstCheckFailedReportsNothing(): void {
        $this->storeToken();
        $this->check();

        $this->config['werkwolke/key'] = self::OTHER_KEY;
        unset($this->config['werkwolke/token']);
        $this->nextDay();
        $this->check();
        $this->nextDay();
        $this->check();

        $this->assertSame([], $this->sent);
        $this->assertNull($this->own('werkplus_seen_until'));
    }

    public function testTokenWithUnknownKidNeverReports(): void {
        $this->storeToken();
        $this->check();

        $this->storeToken(['exp' => self::NOW + self::DAY, 'graceUntil' => self::NOW + 2 * self::DAY], ['kid' => 'rotated-kid']);
        $this->now = self::NOW + 10 * self::DAY;
        $this->check();

        $this->assertSame([], $this->sent);
        $this->assertSame((string)self::VALID_UNTIL, $this->own('werkplus_seen_until'), 'Ein ungeprüftes Token ändert nichts');
    }

    public function testTokenForAnotherInstanceNeverReports(): void {
        $this->storeToken();
        $this->check();

        $this->storeToken(['sub' => '00000000-0000-5000-8000-000000000000', 'exp' => self::NOW, 'graceUntil' => self::NOW]);
        $this->nextDay();
        $this->check();

        $this->assertSame([], $this->sent);
    }

    public function testEndWithoutEverSeeingAPaidTokenReportsNothing(): void {
        $this->config['werkwolke/key'] = self::KEY;

        $this->check();

        $this->assertSame([], $this->sent);
    }

    public function testFailingDeliveryDoesNotThrowAndIsNotRetried(): void {
        $this->storeToken();
        $this->check();
        unset($this->config['werkwolke/token']);
        $this->notifications = $this->createMock(NotificationService::class);
        $this->notifications->expects($this->once())->method('notifyAdminsAboutWerkPlusEnd')
            ->willThrowException(new \RuntimeException('keine Notifications-App'));

        $this->nextDay();
        $this->check();
        $this->nextDay();
        $this->check();

        $this->assertSame((string)self::VALID_UNTIL, $this->own('werkplus_notice_end'));
    }

    public function testNewKeyWithRejectedTokenClearsTheOldEntries(): void {
        $this->storeToken();
        $this->check();

        $this->storeToken([], ['kid' => 'rotated-kid']);
        $this->config['werkwolke/key'] = self::OTHER_KEY;
        $this->nextDay();
        $this->check();

        $this->assertNull($this->own('werkplus_seen_key'));
        $this->assertNull($this->own('werkplus_seen_until'));
        $this->assertSame([], $this->sent);
    }

    public function testExpiredTrialReportsNothing(): void {
        $this->storeToken(['trial' => true]);
        $this->check();

        $this->now = self::NOW + 45 * self::DAY;
        $this->check();
        unset($this->config['werkwolke/token']);
        $this->nextDay();
        $this->check();

        $this->assertSame([], $this->sent);
    }

    public function testTrialAfterAReportedEndReportsNoSecondTime(): void {
        $this->storeToken();
        $this->check();
        unset($this->config['werkwolke/token']);
        $this->nextDay();
        $this->check();

        $this->storeToken(['trial' => true]);
        $this->nextDay();
        $this->check();
        unset($this->config['werkwolke/token']);
        $this->nextDay();
        $this->check();

        $this->assertSame([self::VALID_UNTIL], $this->sent);
    }

    public function testValidTrialWithAnotherKeyClearsTheOldEntries(): void {
        $this->storeToken();
        $this->check();

        $this->storeToken(['trial' => true]);
        $this->config['werkwolke/key'] = self::OTHER_KEY;
        $this->nextDay();
        $this->check();

        $this->assertNull($this->own('werkplus_seen_key'));
        $this->assertNull($this->own('werkplus_seen_until'));
    }

    public function testUnchangedTokenWritesOnlyTheCheckTime(): void {
        $this->storeToken();
        $this->check();

        $this->writes = [];
        $this->nextDay();
        $this->check();

        $this->assertSame([WerkPlusEndNoticeService::K_CHECKED_AT], $this->writes);
    }

    public function testNewerStoreVersionStillReports(): void {
        $this->storeToken();
        $this->check();
        $this->config['werkwolke/store_version'] = '2';
        unset($this->config['werkwolke/token']);
        $shared = array_filter($this->config, static fn ($k) => str_starts_with($k, 'werkwolke/'), ARRAY_FILTER_USE_KEY);

        $this->nextDay();
        $this->check();

        $this->assertSame([self::VALID_UNTIL], $this->sent);
        $this->assertSame($shared, array_filter($this->config, static fn ($k) => str_starts_with($k, 'werkwolke/'), ARRAY_FILTER_USE_KEY));
    }

    public function testClockSetBackChecksAgain(): void {
        $this->storeToken();
        $this->now = self::NOW + 10 * self::DAY;
        $this->check();
        unset($this->config['werkwolke/token']);

        $this->now = self::NOW;
        $this->check();

        $this->assertSame([self::VALID_UNTIL], $this->sent);
    }
}
