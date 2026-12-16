<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\License\Seat;

use OCA\WorkTime\License\Seat\SeatStore;
use OCP\Config\IUserConfig;
use PHPUnit\Framework\TestCase;

class SeatStoreTest extends TestCase {

    /** @var array<string, string> user/app/key => value */
    private array $values = [];
    /** @var array<string, int> user/app/key => flags */
    private array $flags = [];
    /** @var list<string> */
    private array $writes = [];
    /** @var list<string> */
    private array $deletes = [];

    private function store(): SeatStore {
        $config = $this->createMock(IUserConfig::class);
        $config->method('getValueString')->willReturnCallback(
            fn (string $user, string $app, string $key, string $default = '', bool $lazy = false) => $this->values["$user/$app/$key"] ?? $default
        );
        $config->method('setValueString')->willReturnCallback(function (string $user, string $app, string $key, string $value, bool $lazy = false, int $flags = 0): bool {
            $this->values["$user/$app/$key"] = $value;
            $this->flags["$user/$app/$key"] = $flags;
            $this->writes[] = "$user/$app/$key";
            return true;
        });
        $config->method('deleteUserConfig')->willReturnCallback(function (string $user, string $app, string $key): void {
            unset($this->values["$user/$app/$key"]);
            $this->deletes[] = "$user/$app/$key";
        });
        return new SeatStore($config);
    }

    public function testASeatRefIsCreatedOnceAsThirtyTwoRandomBytesInHex(): void {
        $store = $this->store();

        $first = $store->ensureSeatRef('anna');
        $second = $store->ensureSeatRef('anna');

        $this->assertMatchesRegularExpression('/^[0-9a-f]{64}$/', $first);
        $this->assertSame($first, $second);
        $this->assertSame(['anna/werkwolke/seat_ref'], $this->writes);
    }

    public function testEveryPersonGetsTheirOwnSeatRef(): void {
        $store = $this->store();

        $this->assertNotSame($store->ensureSeatRef('anna'), $store->ensureSeatRef('ben'));
    }

    public function testAnExistingSeatRefIsNeverOverwritten(): void {
        $this->values['anna/werkwolke/seat_ref'] = str_repeat('ab', 32);

        $this->assertSame(str_repeat('ab', 32), $this->store()->ensureSeatRef('anna'));
        $this->assertSame([], $this->writes);
    }

    public function testAfterCreatingTheValueIsReadAgainSoAConcurrentWriterWins(): void {
        $config = $this->createMock(IUserConfig::class);
        $reads = 0;
        $config->method('getValueString')->willReturnCallback(function () use (&$reads): string {
            return ++$reads <= 1 ? '' : str_repeat('cd', 32);
        });
        $config->method('setValueString')->willReturn(true);

        $this->assertSame(str_repeat('cd', 32), (new SeatStore($config))->ensureSeatRef('anna'));
    }

    public function testSeatRefAndTokenAreSensitiveAndLazy(): void {
        $store = $this->store();
        $store->ensureSeatRef('anna');
        $store->setToken('anna', 'a.b.c');

        $this->assertSame(IUserConfig::FLAG_SENSITIVE, $this->flags['anna/werkwolke/seat_ref']);
        $this->assertSame(IUserConfig::FLAG_SENSITIVE, $this->flags['anna/werkwolke/seat_token']);
    }

    public function testTheCompanyStoreKeysAreNeverTouched(): void {
        $store = $this->store();
        $store->ensureSeatRef('anna');
        $store->setToken('anna', 'a.b.c');
        $store->setAttempt('anna', 100, 'SEAT_ENDED');
        $store->deleteToken('anna');
        $store->deleteAll('anna');

        foreach (array_merge($this->writes, $this->deletes) as $path) {
            $this->assertStringNotContainsString('/werkwolke/key', $path . '|');
            $this->assertStringNotContainsString('/werkwolke/token', $path . '|');
        }
    }

    public function testTheTokenIsStoredReadAndDeleted(): void {
        $store = $this->store();
        $this->assertSame('', $store->getToken('anna'));

        $store->setToken('anna', 'a.b.c');
        $this->assertSame('a.b.c', $store->getToken('anna'));
        $this->assertSame('', $store->getToken('ben'));

        $store->deleteToken('anna');
        $this->assertSame('', $store->getToken('anna'));
    }

    public function testDeletingTheSeatDropsRefTokenAndAttempt(): void {
        $store = $this->store();
        $store->ensureSeatRef('anna');
        $store->setToken('anna', 'a.b.c');
        $store->setAttempt('anna', 100, 'SEAT_MOVED');

        $store->deleteAll('anna');

        $this->assertSame('', $store->getSeatRef('anna'));
        $this->assertSame('', $store->getToken('anna'));
        $this->assertNull($store->getAttempt('anna'));
    }

    public function testTheLastAttemptIsRememberedWithItsCode(): void {
        $store = $this->store();
        $this->assertNull($store->getAttempt('anna'));

        $store->setAttempt('anna', 1000, 'SEAT_EMPTY');
        $this->assertSame(['at' => 1000, 'code' => 'SEAT_EMPTY'], $store->getAttempt('anna'));

        $store->setAttempt('anna', 2000, null);
        $this->assertSame(['at' => 2000, 'code' => null], $store->getAttempt('anna'));
    }

    public function testAGarbledAttemptReadsAsNone(): void {
        $this->values['anna/werkwolke/seat_attempt'] = 'kaputt';
        $this->assertNull($this->store()->getAttempt('anna'));

        $this->values['anna/werkwolke/seat_attempt'] = '{"at":"x"}';
        $this->assertNull($this->store()->getAttempt('anna'));
    }

    public function testAnEmptyUserIdIsRefused(): void {
        $this->expectException(\InvalidArgumentException::class);
        $this->store()->ensureSeatRef('');
    }
}
