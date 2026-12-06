<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License;

use OCA\WorkTime\Notification\NotificationService;
use OCP\AppFramework\Utility\ITimeFactory;

// Vermerke in `werkwolke`, damit bei mehreren Werk-Apps nur eine erinnert.
class TrialNoticeService {

    public const STAGE_7D = '7d';
    public const STAGE_1D = '1d';
    public const STAGE_END = 'end';

    private const DAY = 86400;

    public function __construct(
        private readonly WerkwolkeStore $store,
        private readonly NotificationService $notifications,
        private readonly ITimeFactory $timeFactory,
    ) {
    }

    public static function trialEnd(EntitlementToken $token): int {
        return $token->licenseValidUntil ?? $token->expiresAt;
    }

    public function sendDue(EntitlementToken $token): void {
        if (!$token->isTrial()) {
            return;
        }
        $until = self::trialEnd($token);
        $left = $until - $this->timeFactory->getTime();
        $stage = match (true) {
            $left <= 0 => self::STAGE_END,
            $left <= self::DAY => self::STAGE_1D,
            $left <= 7 * self::DAY => self::STAGE_7D,
            default => null,
        };
        if ($stage !== null) {
            $this->send($stage, $until);
        }
    }

    // Der Server meldet den Testzeitraum auch fuer Tokens von vor dem Anspruch `trial`.
    public function sendEnd(EntitlementToken $token, bool $serverSaysTrial = false): void {
        if ($token->isTrial() || $serverSaysTrial) {
            $this->send(self::STAGE_END, self::trialEnd($token));
        }
    }

    // Vermerk vor dem Versand: lieber eine Erinnerung verpassen als doppelt schicken.
    private function send(string $stage, int $until): void {
        $value = (string)$until;
        if ($this->store->getTrialNotice($stage) === $value || !$this->store->setTrialNotice($stage, $value)) {
            return;
        }
        $this->notifications->notifyAdminsAboutTrial($stage, $until);
    }
}
