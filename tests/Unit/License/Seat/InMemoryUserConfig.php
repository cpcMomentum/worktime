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
        $config->method('getValueString')->willReturnCallback(
            fn (string $user, string $app, string $key, string $default = '', bool $lazy = false) => $this->userValues["$user/$app/$key"] ?? $default
        );
        $config->method('setValueString')->willReturnCallback(function (string $user, string $app, string $key, string $value, bool $lazy = false, int $flags = 0): bool {
            $this->userValues["$user/$app/$key"] = $value;
            $this->userFlags["$user/$app/$key"] = $flags;
            return true;
        });
        $config->method('deleteUserConfig')->willReturnCallback(function (string $user, string $app, string $key): void {
            unset($this->userValues["$user/$app/$key"]);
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
