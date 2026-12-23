<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License;

use DateTimeImmutable;
use DateTimeZone;
use OCA\WorkTime\AppInfo\Application;
use OCA\WorkTime\Service\UserTimeZone;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\IAppConfig;
use Psr\Log\LoggerInterface;

// Rechenregeln hinter WerkPlus wirken nur in Monaten, in denen das Flag galt; sonst änderte ein Lizenzende alte Salden.
class FeatureMonths {

    public const FLAGS = ['wt_overtime_flat', 'wt_time_surcharges'];

    // Ein Schlüssel je Monat: Schreiben ist idempotent, zwei Schreiber am Monatswechsel löschen sich nichts weg.
    private const KEY_PREFIX = 'feature_month_';

    private ?DateTimeZone $companyTimeZone = null;

    public function __construct(
        private readonly IAppConfig $appConfig,
        private readonly EntitlementService $entitlements,
        private readonly ITimeFactory $timeFactory,
        private readonly UserTimeZone $timeZone,
        private readonly LoggerInterface $logger,
    ) {
    }

    // Wirft nie: ein fehlender Vermerk wird beim nächsten Lauf nachgeholt.
    public function recordCurrentMonth(): void {
        foreach (self::FLAGS as $flag) {
            $this->tryRecord($flag);
        }
    }

    public function isMarked(string $flag, int $year, int $month): bool {
        $this->assertFlag($flag);
        $key = sprintf('%04d-%02d', $year, $month);
        if ($this->isStored($flag, $key)) {
            return true;
        }
        return $key === $this->currentMonth() && $this->tryRecord($flag);
    }

    /** @return list<string> */
    public function markedMonths(string $flag): array {
        $this->assertFlag($flag);
        $prefix = self::KEY_PREFIX . $flag . '_';
        $months = [];
        foreach ($this->appConfig->getKeys(Application::APP_ID) as $key) {
            $month = substr($key, strlen($prefix));
            if (str_starts_with($key, $prefix) && preg_match('/^\d{4}-\d{2}$/', $month) === 1) {
                $months[] = $month;
            }
        }
        sort($months);
        return $months;
    }

    private function tryRecord(string $flag): bool {
        try {
            if (!$this->entitlements->hasFeature($flag)) {
                return false;
            }
        } catch (\Throwable $e) {
            $this->logger->warning('WorkTime: WerkPlus-Lizenzstand nicht feststellbar', ['flag' => $flag, 'exception' => $e]);
            return false;
        }
        try {
            $month = $this->currentMonth();
            if (!$this->isStored($flag, $month)) {
                $this->appConfig->setValueString(Application::APP_ID, self::KEY_PREFIX . $flag . '_' . $month, '1', lazy: true);
            }
        } catch (\Throwable $e) {
            $this->logger->warning('WorkTime: WerkPlus-Monatsvermerk nicht gespeichert', ['flag' => $flag, 'exception' => $e]);
        }
        return true;
    }

    private function isStored(string $flag, string $month): bool {
        return $this->appConfig->getValueString(Application::APP_ID, self::KEY_PREFIX . $flag . '_' . $month, '', lazy: true) === '1';
    }

    private function currentMonth(): string {
        $this->companyTimeZone ??= $this->timeZone->getDefaultTimeZone();
        return (new DateTimeImmutable('@' . $this->timeFactory->getTime()))
            ->setTimezone($this->companyTimeZone)
            ->format('Y-m');
    }

    private function assertFlag(string $flag): void {
        if (!in_array($flag, self::FLAGS, true)) {
            throw new \InvalidArgumentException('Flag ohne Monatsvermerk: ' . $flag);
        }
    }
}
