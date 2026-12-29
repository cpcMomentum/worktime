<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

// Builds every controller, service, job and command with the real container.
require_once $argv[1] . '/lib/base.php';

$container = (new \OCA\WorkTime\AppInfo\Application())->getContainer();
$lib = $argv[1] . '/apps/worktime/lib/';
$resolved = 0;
$failed = [];
foreach (['BackgroundJob', 'Command', 'Controller', 'Db', 'License', 'Notification', 'Service'] as $directory) {
	foreach (glob($lib . $directory . '/*.php') as $file) {
		$class = 'OCA\\WorkTime\\' . $directory . '\\' . basename($file, '.php');
		if (!class_exists($class)) {
			continue;
		}
		$reflection = new ReflectionClass($class);
		$dependencies = $reflection->getConstructor()?->getParameters() ?? [];
		$isValue = $reflection->isSubclassOf(\Throwable::class) || $reflection->isSubclassOf(\OCP\AppFramework\Db\Entity::class)
			|| array_filter($dependencies, static fn (ReflectionParameter $p): bool => !$p->isOptional() && (!$p->getType() instanceof ReflectionNamedType || $p->getType()->isBuiltin()) && !in_array($p->getName(), ['appName', 'userId'], true)) !== [];
		if ($isValue || !$reflection->isInstantiable()) {
			continue;
		}
		try {
			$container->get($class);
			$resolved++;
		} catch (\Throwable $e) {
			$failed[] = $class . ': ' . substr($e->getMessage(), 0, 300);
		}
	}
}
echo "resolved $resolved classes, " . count($failed) . " failed\n" . implode("\n", $failed) . ($failed === [] ? '' : "\n");
exit($failed === [] && $resolved > 50 ? 0 : 1);
