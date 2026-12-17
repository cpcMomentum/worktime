<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

// Post-processes Strauss output (nc-vendor-build post-build): it misses \constant('NAME') and read-only constants.

declare(strict_types=1);

$root = dirname(__DIR__);
$config = json_decode((string)file_get_contents($root . '/composer.json'), true)['extra']['strauss'];
$constantPrefix = $config['constant_prefix'];
$namespacePrefix = $config['namespace_prefix'];
$classPrefix = $config['classmap_prefix'];
$target = $root . '/' . $config['target_directory'];

$files = [];
$iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($target, FilesystemIterator::SKIP_DOTS));
foreach ($iterator as $file) {
    if ($file->isFile() && $file->getExtension() === 'php') {
        $files[] = $file->getPathname();
    }
}

$prefixed = [];
foreach ($files as $path) {
    if (preg_match_all('/define\(\s*[\'"](' . preg_quote($constantPrefix, '/') . '[A-Z0-9_]+)[\'"]/', (string)file_get_contents($path), $m)) {
        foreach ($m[1] as $name) {
            $prefixed[substr($name, strlen($constantPrefix))] = true;
        }
    }
}
foreach ($files as $path) {
    if (preg_match_all('/\b(?:define|defined|constant)\(\s*[\'"](K_[A-Z0-9_]+)[\'"]/', (string)file_get_contents($path), $m)) {
        foreach ($m[1] as $name) {
            $prefixed[$name] = true;
        }
    }
}
if ($prefixed === []) {
    fwrite(STDERR, "No prefixed constants found in $target; did Strauss run?\n");
    exit(1);
}

$pattern = '/([\'"])(' . implode('|', array_map('preg_quote', array_keys($prefixed))) . ')\1/';
$renamed = 0;
foreach ($files as $path) {
    $code = (string)file_get_contents($path);
    $new = preg_replace($pattern, '$1' . $constantPrefix . '$2$1', $code, -1, $count);
    if ($count > 0 && $new !== null) {
        file_put_contents($path, $new);
        $renamed += $count;
    }
}
echo "Renamed $renamed quoted constant names ({$constantPrefix}*)\n";

$problems = [];
foreach ($files as $path) {
    $code = (string)file_get_contents($path);
    $relative = substr($path, strlen($root) + 1);
    if (preg_match('/^\s*(?:abstract\s+|final\s+)?class\s+TCPDF\b/m', $code)) {
        $problems[] = "$relative declares a global class TCPDF";
    }
    if (preg_match('/^\s*namespace\s+Com\\\\Tecnick\b/m', $code)) {
        $problems[] = "$relative declares an unprefixed Com\\Tecnick namespace";
    }
    if (preg_match($pattern, $code) || preg_match('/\b(?:define|defined|constant)\(\s*[\'"]K_[A-Z0-9_]+[\'"]/', $code)) {
        $problems[] = "$relative still names an unprefixed constant";
    }
}
if ($problems !== []) {
    fwrite(STDERR, implode("\n", $problems) . "\n");
    exit(1);
}
echo 'OK: ' . count($files) . " files checked, prefixes $namespacePrefix / $classPrefix / $constantPrefix\n";
