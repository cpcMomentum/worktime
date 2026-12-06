<?php

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\License\EntitlementService;

// Ohne WerkPlus-Flag bleiben gespeicherte Markierungen erhalten, werden aber weder geändert noch ausgewertet.
class ExpenseAllowanceService {

    public const FLAG = ProjectBudgetService::FLAG;
    public const MAX_CENTS = 1_000_000;

    public function __construct(
        private EntitlementService $entitlementService,
        private CompanySettingsService $settingsService,
    ) {
    }

    public function isLicensed(): bool {
        return $this->entitlementService->hasFeature(self::FLAG);
    }

    /** @throws \InvalidArgumentException */
    public static function parseEuro(?string $value): ?int {
        $value = trim((string)$value);
        if ($value === '') {
            return null;
        }
        if (!preg_match('/^(\d{1,5})(?:[.,](\d{1,2}))?$/', $value, $m)) {
            throw new \InvalidArgumentException('invalid amount');
        }
        $cents = (int)$m[1] * 100 + (int)str_pad($m[2] ?? '0', 2, '0');
        if ($cents > self::MAX_CENTS) {
            throw new \InvalidArgumentException('amount too large');
        }
        return $cents;
    }

    public function currentCents(): ?int {
        try {
            return self::parseEuro($this->settingsService->get(CompanySetting::KEY_EXPENSE_ALLOWANCE));
        } catch (\InvalidArgumentException) {
            return null;
        }
    }

    public function apply(TimeEntry $entry, ?bool $offSite): void {
        if ($offSite === null || !$this->isLicensed()) {
            return;
        }
        if (!$offSite) {
            $entry->setIsOffSite(0);
            $entry->setOffSiteAllowanceCents(null);
            return;
        }
        if ($entry->getIsOffSite() !== 1) {
            $entry->setIsOffSite(1);
            $entry->setOffSiteAllowanceCents($this->currentCents());
        }
    }

    /**
     * @param TimeEntry[] $entries
     * @return array{days: int, amount: float}|null
     */
    public function summarize(array $entries): ?array {
        if (!$this->isLicensed()) {
            return null;
        }
        $byDay = [];
        foreach ($entries as $entry) {
            if ($entry->getIsOffSite() !== 1) {
                continue;
            }
            $day = $entry->getDate()->format('Y-m-d');
            $byDay[$day] = max($byDay[$day] ?? 0, $entry->getOffSiteAllowanceCents() ?? 0);
        }
        return ['days' => count($byDay), 'amount' => round(array_sum($byDay) / 100, 2)];
    }
}
