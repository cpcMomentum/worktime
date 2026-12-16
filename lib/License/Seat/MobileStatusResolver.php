<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License\Seat;

// Der `mobile`-Block aus store-entitlement-v1, Abschnitt 2; ruft nie das Backend und entscheidet nur aus gespeichertem Stand.
class MobileStatusResolver {

    public const CONTRACT = 1;

    public function __construct(
        private readonly string $mobileFlag,
    ) {
    }

    /**
     * @return array{contract: int, access: bool, state: string, via: ?string, until: ?string, billingIssue: bool, storeActive: bool, canPurchase: bool}
     */
    public function resolve(CompanyBasis $company, ?SeatToken $seat, int $now, bool $isGuest, bool $isSoleAccount): array {
        $seat = $seat !== null && $seat->isUsableAt($now) && $this->opensThisApp($seat, $isSoleAccount) ? $seat : null;
        $storeActive = $seat !== null && $seat->state !== SeatToken::KIND_EXISTING;
        $billingIssue = $seat !== null && $seat->billingIssue;

        if ($company->paid) {
            return $this->answer('werkplus', 'instance', $company->validUntil, $billingIssue, $storeActive);
        }
        if ($seat !== null && $seat->state === SeatToken::KIND_STORE) {
            return $this->answer('store', 'store', $seat->periodEnd, $billingIssue, $storeActive);
        }
        if ($seat !== null && $seat->state === SeatToken::KIND_EXISTING) {
            return $this->answer('existing', 'store', null, $billingIssue, $storeActive);
        }
        $storeTrial = $seat !== null && $seat->state === SeatToken::KIND_TRIAL;
        if ($storeTrial && (!$company->hasTrial() || $seat->periodEnd >= $company->trialEnd)) {
            return $this->answer('trial', 'store', $seat->periodEnd, $billingIssue, $storeActive);
        }
        if ($company->hasTrial()) {
            return $this->answer('trial', 'instance', $company->trialEnd, $billingIssue, $storeActive);
        }
        if ($isGuest) {
            return $this->answer('guest', 'instance', null, $billingIssue, $storeActive);
        }
        return [
            'contract' => self::CONTRACT, 'access' => false, 'state' => 'none', 'via' => null, 'until' => null,
            'billingIssue' => false, 'storeActive' => false, 'canPurchase' => true,
        ];
    }

    // Solo-Rechte gelten nur fuer das einzige Konto der Nextcloud.
    private function opensThisApp(SeatToken $seat, bool $isSoleAccount): bool {
        return in_array($this->mobileFlag, $seat->features, true)
            || ($isSoleAccount && $seat->allowsSolo() && in_array($this->mobileFlag, $seat->soloFeatures, true));
    }

    /**
     * @return array{contract: int, access: bool, state: string, via: ?string, until: ?string, billingIssue: bool, storeActive: bool, canPurchase: bool}
     */
    private function answer(string $state, string $via, ?int $until, bool $billingIssue, bool $storeActive): array {
        return [
            'contract' => self::CONTRACT,
            'access' => true,
            'state' => $state,
            'via' => $via,
            'until' => $until === null ? null : gmdate('Y-m-d\TH:i:s\Z', $until),
            'billingIssue' => $billingIssue,
            'storeActive' => $storeActive,
            'canPurchase' => false,
        ];
    }
}
