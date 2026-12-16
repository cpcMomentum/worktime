<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\License\Seat;

use OCA\WorkTime\License\Seat\SoleAccountResolver;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\ICache;
use OCP\ICacheFactory;
use OCP\IUser;
use OCP\IUserManager;
use PHPUnit\Framework\TestCase;

class SoleAccountResolverTest extends TestCase {

    private int $now = 1_000_000;
    /** @var array<string, bool> seen users: uid => enabled */
    private array $seen = [];
    /** @var array<string, bool> users that exist: uid => enabled (for get()) */
    private array $existing = [];
    /** @var array<string, mixed> */
    private array $cache = [];
    private int $visited = 0;
    private int $listings = 0;

    private function resolver(?ICache $cache = null): SoleAccountResolver {
        $time = $this->createMock(ITimeFactory::class);
        $time->method('getTime')->willReturnCallback(fn (): int => $this->now);

        $manager = $this->createMock(IUserManager::class);
        $manager->method('callForSeenUsers')->willReturnCallback(function (\Closure $callback): void {
            $this->listings++;
            foreach ($this->seen as $uid => $enabled) {
                $this->visited++;
                if ($callback($this->user($uid, $enabled)) === false) {
                    return;
                }
            }
        });
        $manager->method('get')->willReturnCallback(function (string $uid): ?IUser {
            return array_key_exists($uid, $this->existing) ? $this->user($uid, $this->existing[$uid]) : null;
        });

        $cache ??= $this->memoryCache();
        $factory = $this->createMock(ICacheFactory::class);
        $factory->method('createDistributed')->willReturn($cache);

        return new SoleAccountResolver($manager, $factory, $time);
    }

    private function user(string $uid, bool $enabled): IUser {
        $user = $this->createMock(IUser::class);
        $user->method('getUID')->willReturn($uid);
        $user->method('isEnabled')->willReturn($enabled);
        return $user;
    }

    private function memoryCache(): ICache {
        $cache = $this->createMock(ICache::class);
        $cache->method('get')->willReturnCallback(fn (string $key) => $this->cache[$key] ?? null);
        $cache->method('set')->willReturnCallback(function (string $key, $value): bool {
            $this->cache[$key] = $value;
            return true;
        });
        $cache->method('remove')->willReturnCallback(function (string $key): bool {
            unset($this->cache[$key]);
            return true;
        });
        return $cache;
    }

    private function live(string ...$uids): void {
        foreach ($uids as $uid) {
            $this->seen[$uid] = true;
            $this->existing[$uid] = true;
        }
    }

    public function testOneEnabledAccountIsTheSoleAccount(): void {
        $this->live('anna');

        $this->assertSame('anna', $this->resolver()->soleActiveUser());
    }

    public function testNoAccountAtAllIsNoSoleAccount(): void {
        $this->assertNull($this->resolver()->soleActiveUser());
    }

    public function testTwoEnabledAccountsAreNoSoleAccount(): void {
        $this->live('anna', 'ben');

        $this->assertNull($this->resolver()->soleActiveUser());
    }

    public function testDisabledAccountsDoNotCount(): void {
        $this->live('anna');
        $this->seen['ben'] = false;
        $this->seen['carl'] = false;

        $this->assertSame('anna', $this->resolver()->soleActiveUser());
    }

    public function testOnlyDisabledAccountsLeaveNoSoleAccount(): void {
        $this->seen['ben'] = false;

        $this->assertNull($this->resolver()->soleActiveUser());
    }

    public function testCountingStopsAtTheSecondActiveAccount(): void {
        $this->live('anna', 'ben', 'carl', 'dora', 'emil');

        $this->resolver()->soleActiveUser();

        $this->assertSame(2, $this->visited);
    }

    public function testTheAnswerIsCachedForFiveMinutes(): void {
        $this->live('anna');
        $resolver = $this->resolver();
        $this->assertSame('anna', $resolver->soleActiveUser());

        $this->live('ben');
        $this->now += 299;
        $this->assertSame('anna', $resolver->soleActiveUser());
        $this->assertSame(1, $this->listings);
    }

    public function testASecondAccountIsFoundAfterFiveMinutes(): void {
        $this->live('anna');
        $resolver = $this->resolver();
        $this->assertSame('anna', $resolver->soleActiveUser());

        $this->live('ben');
        $this->now += 300;
        $this->assertNull($resolver->soleActiveUser());
    }

    public function testTheCacheIsSharedBetweenResolversSoAJobSeesTheSameAnswer(): void {
        $this->live('anna');
        $cache = $this->memoryCache();
        $this->assertSame('anna', $this->resolver($cache)->soleActiveUser());

        $this->live('ben');
        $this->assertSame('anna', $this->resolver($cache)->soleActiveUser());
        $this->assertSame(1, $this->listings);
    }

    public function testNoSoleAccountIsCachedToo(): void {
        $this->live('anna', 'ben');
        $resolver = $this->resolver();
        $resolver->soleActiveUser();
        $resolver->soleActiveUser();

        $this->assertSame(1, $this->listings);
    }

    public function testADeletedSoleAccountIsNotServedFromTheCache(): void {
        $this->live('anna');
        $resolver = $this->resolver();
        $this->assertSame('anna', $resolver->soleActiveUser());

        unset($this->seen['anna'], $this->existing['anna']);
        $this->assertNull($resolver->soleActiveUser());
        $this->assertSame(2, $this->listings);
    }

    public function testADisabledSoleAccountIsNotServedFromTheCache(): void {
        $this->live('anna');
        $resolver = $this->resolver();
        $this->assertSame('anna', $resolver->soleActiveUser());

        $this->seen['anna'] = false;
        $this->existing['anna'] = false;
        $this->assertNull($resolver->soleActiveUser());
    }

    public function testInvalidateForcesANewCount(): void {
        $this->live('anna');
        $resolver = $this->resolver();
        $resolver->soleActiveUser();

        $this->live('ben');
        $resolver->invalidate();
        $this->assertNull($resolver->soleActiveUser());
    }

    public function testACorruptCacheEntryIsIgnored(): void {
        $this->live('anna');
        $this->cache['sole_active_user'] = 'kaputt';

        $this->assertSame('anna', $this->resolver()->soleActiveUser());
    }

    public function testAFailingCacheDoesNotStopTheCount(): void {
        $this->live('anna');
        $cache = $this->createMock(ICache::class);
        $cache->method('get')->willThrowException(new \RuntimeException('redis weg'));
        $cache->method('set')->willThrowException(new \RuntimeException('redis weg'));

        $this->assertSame('anna', $this->resolver($cache)->soleActiveUser());
    }
}
