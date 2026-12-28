<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Architecture;

use PHPUnit\Framework\TestCase;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use ReflectionClass;
use ReflectionNamedType;

// Below PHP 8.4 Nextcloud builds services eagerly, so a constructor cycle keeps the app from starting.
class CircularDependencyTest extends TestCase {

    private const NAMESPACE_PREFIX = 'OCA\\WorkTime\\';
    // Commands extend Symfony classes missing in unit runs; nothing depends on them, so they cannot close a cycle.
    private const SKIPPED = '#^Command/#';

    public function testConstructorsHaveNoCircularDependencies(): void {
        $graph = $this->constructorGraph();
        self::assertGreaterThan(50, count($graph));

        $cycle = $this->findCycle($graph);
        self::assertNull($cycle, 'Circular constructor dependency: ' . implode(' -> ', $cycle ?? []));
    }

    public function testFindCycleReportsTheChain(): void {
        self::assertSame(['B', 'C', 'B'], $this->findCycle(['A' => ['B'], 'B' => ['C'], 'C' => ['B']]));
        self::assertNull($this->findCycle(['A' => ['B', 'C'], 'B' => ['C'], 'C' => []]));
    }

    /** @return array<string, list<string>> */
    private function constructorGraph(): array {
        $lib = dirname(__DIR__, 3) . '/lib';
        $graph = [];
        $files = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($lib, RecursiveDirectoryIterator::SKIP_DOTS));
        foreach ($files as $file) {
            $relative = substr($file->getPathname(), strlen($lib) + 1);
            if ($file->getExtension() !== 'php' || preg_match(self::SKIPPED, $relative) === 1) {
                continue;
            }
            $source = (string)file_get_contents($file->getPathname());
            if (preg_match('/^\s*(?:(?:abstract|final|readonly)\s+)*class\s+\w+/m', $source) !== 1) {
                continue;
            }
            $class = self::NAMESPACE_PREFIX . str_replace('/', '\\', substr($relative, 0, -4));
            $graph[$class] = [];
            foreach ((new ReflectionClass($class))->getConstructor()?->getParameters() ?? [] as $parameter) {
                $type = $parameter->getType();
                if ($type instanceof ReflectionNamedType && str_starts_with($type->getName(), self::NAMESPACE_PREFIX)) {
                    $graph[$class][] = $type->getName();
                }
            }
        }
        return $graph;
    }

    /**
     * @param array<string, list<string>> $graph
     * @return list<string>|null
     */
    private function findCycle(array $graph): ?array {
        $done = [];
        $visit = function (string $node, array $path) use (&$visit, &$done, $graph): ?array {
            $position = array_search($node, $path, true);
            if ($position !== false) {
                return [...array_slice($path, $position), $node];
            }
            if (isset($done[$node])) {
                return null;
            }
            foreach ($graph[$node] ?? [] as $next) {
                $cycle = $visit($next, [...$path, $node]);
                if ($cycle !== null) {
                    return $cycle;
                }
            }
            $done[$node] = true;
            return null;
        };
        foreach (array_keys($graph) as $node) {
            $cycle = $visit($node, []);
            if ($cycle !== null) {
                return $cycle;
            }
        }
        return null;
    }
}
