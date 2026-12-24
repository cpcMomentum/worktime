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
    public const TOKEN_REJECTED = 'TOKEN_REJECTED';

    private const FRESH_FOR = 86400;
    private const ENDED_RETRY_AFTER = 86400;
    private const REJECTED_RETRY_AFTER = 300;

    /**
     * @return array{contract: int, access: bool, state: string, via: ?string, until: ?string, billingIssue: bool, storeActive: bool, canPurchase: bool, refreshDue: bool}
     */
    public function resolve(CompanyBasis $company, SeatContext $seat, int $now, bool $isGuest): array {
        $token = $seat->token !== null && $seat->token->isUsableAt($now) ? $seat->token : null;
        $storeActive = $token !== null && $token->kind !== SeatToken::KIND_EXISTING;
        $billingIssue = $token !== null && $token->billingIssue;
        $due = $this->refreshDue($seat, $now);

        if ($company->paid) {
            return $this->answer('werkplus', 'instance', $company->validUntil, $billingIssue, $storeActive, false, $due);
        }
        if ($token !== null && $token->kind === SeatToken::KIND_STORE) {
            return $this->answer('store', 'store', $token->periodEnd, $billingIssue, true, false, $due);
        }
        if ($token !== null && $token->kind === SeatToken::KIND_EXISTING) {
            return $this->answer('existing', 'store', null, $billingIssue, false, false, $due);
        }
        $storeTrial = $token !== null && $token->kind === SeatToken::KIND_TRIAL;
        if ($storeTrial && (!$company->hasTrial() || $token->periodEnd >= $company->trialEnd)) {
            return $this->answer('trial', 'store', $token->periodEnd, $billingIssue, true, false, $due);
        }
        if ($company->hasTrial()) {
            return $this->answer('trial', 'instance', $company->trialEnd, $billingIssue, $storeActive, true, $due);
        }
        if ($isGuest) {
            return $this->answer('guest', 'instance', null, false, false, false, $due);
        }
        if ($company->unreachable || $this->seatUncertain($seat)) {
            return $this->blocked('unreachable', false, $due);
        }
        return $this->blocked('none', true, $due);
    }

    // Eine Antwort fuer den Fall, dass beim Berechnen etwas schiefging: die App behaelt ihren letzten Stand.
    public static function unreachableFallback(): array {
        return [
            'contract' => self::CONTRACT, 'access' => false, 'state' => 'unreachable', 'via' => null, 'until' => null,
            'billingIssue' => false, 'storeActive' => false, 'canPurchase' => false, 'refreshDue' => false,
        ];
    }

    // `none` nur, wenn es feststeht: kein Platz, oder das Backend hat Leere oder Ende selbst gemeldet.
    private function seatUncertain(SeatContext $seat): bool {
        if ($seat->unreadable) {
            return true;
        }
        return $seat->hasBinding && !$seat->confirmedEnded();
    }

    private function refreshDue(SeatContext $seat, int $now): bool {
        if (!$seat->hasBinding || $seat->unreadable) {
            return false;
        }
        $token = $seat->token;
        if ($token !== null && $now < $token->expiresAt && $now - $token->issuedAt < self::FRESH_FOR) {
            return false;
        }
        if ($seat->lastAt === null || $now < $seat->lastAt) {
            return true;
        }
        $wait = match (true) {
            $seat->confirmedEnded() => self::ENDED_RETRY_AFTER,
            $seat->lastCode === self::TOKEN_REJECTED => self::REJECTED_RETRY_AFTER,
            default => 0,
        };
        return $now - $seat->lastAt >= $wait;
    }

    /**
     * @return array{contract: int, access: bool, state: string, via: ?string, until: ?string, billingIssue: bool, storeActive: bool, canPurchase: bool, refreshDue: bool}
     */
    private function blocked(string $state, bool $canPurchase, bool $refreshDue): array {
        return [
            'contract' => self::CONTRACT, 'access' => false, 'state' => $state, 'via' => null, 'until' => null,
            'billingIssue' => false, 'storeActive' => false, 'canPurchase' => $canPurchase, 'refreshDue' => $refreshDue,
        ];
    }

    /**
     * @return array{contract: int, access: bool, state: string, via: ?string, until: ?string, billingIssue: bool, storeActive: bool, canPurchase: bool, refreshDue: bool}
     */
    private function answer(string $state, string $via, ?int $until, bool $billingIssue, bool $storeActive, bool $canPurchase, bool $refreshDue): array {
        return [
            'contract' => self::CONTRACT,
            'access' => true,
            'state' => $state,
            'via' => $via,
            'until' => $until === null ? null : gmdate('Y-m-d\TH:i:s\Z', $until),
            'billingIssue' => $billingIssue,
            'storeActive' => $storeActive,
            'canPurchase' => $canPurchase,
            'refreshDue' => $refreshDue,
        ];
    }
}
