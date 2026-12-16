<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License\Seat;

use OCP\AppFramework\Utility\ITimeFactory;
use OCP\ICache;
use OCP\ICacheFactory;
use OCP\IUserManager;

// Regel „ein einziges Konto“: aktiv heisst nicht deaktiviert und schon einmal angemeldet, Gaeste und Admin zaehlen mit.
class SoleAccountResolver {

    public const CACHE_SECONDS = 300;
    private const CACHE_KEY = 'sole_active_user';

    private ?ICache $cache = null;

    public function __construct(
        private readonly IUserManager $userManager,
        private readonly ICacheFactory $cacheFactory,
        private readonly ITimeFactory $timeFactory,
    ) {
    }

    // Ohne Sitzung nutzbar, etwa im Hintergrundjob: die Antwort haengt nie am angemeldeten Konto.
    public function soleActiveUser(): ?string {
        $now = $this->timeFactory->getTime();
        $cached = $this->readCache($now);
        if ($cached !== null) {
            return $cached['user'];
        }
        $user = $this->count();
        $this->writeCache($now, $user);
        return $user;
    }

    public function invalidate(): void {
        try {
            $this->cache()->remove(self::CACHE_KEY);
        } catch (\Throwable) {
            // Ohne Zwischenspeicher zaehlt jeder Aufruf neu.
        }
    }

    private function count(): ?string {
        $found = null;
        $count = 0;
        $this->userManager->callForSeenUsers(static function ($user) use (&$found, &$count): bool {
            if (!$user->isEnabled()) {
                return true;
            }
            $count++;
            $found = $user->getUID();
            return $count < 2;
        });
        return $count === 1 ? $found : null;
    }

    /** @return array{user: ?string}|null */
    private function readCache(int $now): ?array {
        try {
            $data = json_decode((string)$this->cache()->get(self::CACHE_KEY), true);
        } catch (\Throwable) {
            return null;
        }
        if (!is_array($data) || !is_int($data['at'] ?? null) || $now - $data['at'] >= self::CACHE_SECONDS || $now < $data['at']) {
            return null;
        }
        $user = $data['user'] ?? null;
        if ($user === null) {
            return ['user' => null];
        }
        if (!is_string($user)) {
            return null;
        }
        // Ein gespeicherter Treffer gilt nur, solange das Konto noch da und aktiv ist.
        $account = $this->userManager->get($user);
        return $account !== null && $account->isEnabled() ? ['user' => $user] : null;
    }

    private function writeCache(int $now, ?string $user): void {
        try {
            $this->cache()->set(self::CACHE_KEY, json_encode(['at' => $now, 'user' => $user], JSON_THROW_ON_ERROR), self::CACHE_SECONDS);
        } catch (\Throwable) {
            // Siehe invalidate().
        }
    }

    private function cache(): ICache {
        return $this->cache ??= $this->cacheFactory->createDistributed('werkwolke_seat');
    }
}
