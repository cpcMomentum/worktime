<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\License;

use OCA\WorkTime\License\WerkPlusLinks;
use PHPUnit\Framework\TestCase;

class WerkPlusLinksTest extends TestCase {

    public function testAddressesFollowAppLinksV1(): void {
        $this->assertSame([
            'buy' => 'https://werkwolke.de/preis?app=worktime',
            'features' => 'https://werkwolke.de/funktionen#worktime',
            'trial' => 'https://werkwolke.de/testen?app=worktime',
        ], WerkPlusLinks::all());
    }

    public function testNoAddressCarriesMoreThanTheAppParameter(): void {
        foreach (WerkPlusLinks::all() as $url) {
            parse_str((string)parse_url($url, PHP_URL_QUERY), $query);
            $this->assertContains(array_keys($query), [[], ['app']], $url);
        }
    }

    public function testSourceAddressCarriesTheInstalledVersion(): void {
        $this->assertSame(
            'https://werkwolke.de/quellcode?app=worktime&version=0.30.1',
            WerkPlusLinks::source('0.30.1'),
        );
    }

    public function testSourceAddressCarriesOnlyAppAndVersion(): void {
        parse_str((string)parse_url(WerkPlusLinks::source('0.30.0-beta.1'), PHP_URL_QUERY), $query);
        $this->assertSame(['app' => 'worktime', 'version' => '0.30.0-beta.1'], $query);
    }

    public function testPageLinksAddTheSourceAddressToTheV1Addresses(): void {
        $this->assertSame(
            WerkPlusLinks::all() + ['source' => 'https://werkwolke.de/quellcode?app=worktime&version=0.30.1'],
            WerkPlusLinks::forPage('0.30.1'),
        );
    }

    public function testNoOtherPlaceInTheBackendSpellsOutAWerkwolkeAddress(): void {
        $root = dirname(__DIR__, 3) . '/lib';
        $hits = [];
        $files = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($root, \FilesystemIterator::SKIP_DOTS));
        foreach ($files as $file) {
            if ($file->getExtension() !== 'php' || str_ends_with($file->getPathname(), 'License/WerkPlusLinks.php')) {
                continue;
            }
            if (preg_match('#https://werkwolke\.de#', (string)file_get_contents($file->getPathname())) === 1) {
                $hits[] = substr($file->getPathname(), strlen($root) + 1);
            }
        }
        $this->assertSame([], $hits);
    }
}
