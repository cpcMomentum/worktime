<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\License\Seat;

use OCP\Config\IUserConfig;

trait InMemoryUserConfig {

    /** @var array<string, string> user/app/key => value */
    protected array $userValues = [];
    /** @var array<string, int> user/app/key => flags */
    protected array $userFlags = [];

    protected function userConfig(): IUserConfig {
        $config = $this->createMock(IUserConfig::class);
        // Like Nextcloud: a value once read stays the same within a request until the cache is cleared.
        $cache = [];
        $config->method('getValueString')->willReturnCallback(function (string $user, string $app, string $key, string $default = '', bool $lazy = false) use (&$cache): string {
            $path = "$user/$app/$key";
            if (!array_key_exists($path, $cache)) {
                $cache[$path] = $this->userValues[$path] ?? null;
            }
            return $cache[$path] ?? $default;
        });
        $config->method('clearCache')->willReturnCallback(function () use (&$cache): void {
            $cache = [];
        });
        $config->method('setValueString')->willReturnCallback(function (string $user, string $app, string $key, string $value, bool $lazy = false, int $flags = 0) use (&$cache): bool {
            $this->userValues["$user/$app/$key"] = $cache["$user/$app/$key"] = $value;
            $this->userFlags["$user/$app/$key"] = $flags;
            return true;
        });
        $config->method('deleteUserConfig')->willReturnCallback(function (string $user, string $app, string $key) use (&$cache): void {
            unset($cache["$user/$app/$key"], $this->userValues["$user/$app/$key"]);
        });
        return $config;
    }

    /** What Nextcloud does when an account is deleted. */
    protected function deleteUserValues(string $user): void {
        foreach (array_keys($this->userValues) as $path) {
            if (str_starts_with($path, $user . '/')) {
                unset($this->userValues[$path]);
            }
        }
    }
}
