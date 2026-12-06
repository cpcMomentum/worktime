<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License;

use OCA\WorkTime\AppInfo\Application;
use OCA\WorkTime\Notification\NotificationService;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\IAppConfig;
use Psr\Log\LoggerInterface;

/** Eigene Konfiguration statt `werkwolke`, damit jede Werk-App ihr eigenes Ende meldet (entitlement-v1, Abschnitt 6). */
class WerkPlusEndNoticeService {

    public const K_SEEN_KEY = 'werkplus_seen_key';
    public const K_SEEN_UNTIL = 'werkplus_seen_until';
    public const K_NOTICE_END = 'werkplus_notice_end';
    public const K_CHECKED_AT = 'werkplus_end_checked_at';

    private const CHECK_EVERY = 86400;

    public function __construct(
        private readonly IAppConfig $appConfig,
        private readonly WerkwolkeStore $store,
        private readonly EntitlementTokenVerifier $verifier,
        private readonly NotificationService $notifications,
        private readonly ITimeFactory $timeFactory,
        private readonly LoggerInterface $logger,
    ) {
    }

    /** Wirft nie: ein Fehler hier darf den Lizenzteil nicht lahmlegen. */
    public function checkIfDue(string $instanceUuid): void {
        try {
            $now = $this->timeFactory->getTime();
            $last = (int)$this->own(self::K_CHECKED_AT);
            // Ein Vermerk in der Zukunft (Uhr zurueckgestellt) gilt als faellig.
            if ($last <= $now && $now - $last < self::CHECK_EVERY) {
                return;
            }
            $this->setOwn(self::K_CHECKED_AT, (string)$now);
            $this->check($instanceUuid, $now);
        } catch (\Throwable $e) {
            $this->logger->info('WorkTime: Ende von WerkPlus nicht geprüft', ['reason' => get_class($e) . ': ' . $e->getMessage()]);
        }
    }

    private function check(string $instanceUuid, int $now): void {
        $key = $this->store->getKey();
        if ($key === '') {
            $this->clear();
            return;
        }
        $keyHash = hash('sha256', EntitlementService::normalizeKey($key));

        $token = null;
        $jwt = $this->store->getToken();
        if ($jwt !== '') {
            try {
                $token = $this->verifier->verify($jwt, $instanceUuid, $now);
            } catch (InvalidTokenException) {
                // Ein Token, das eine Pflichtpruefung nicht besteht, sagt nichts ueber das Ende, ein neuer Schluessel raeumt trotzdem auf.
                if ($this->own(self::K_SEEN_KEY) !== '' && $this->own(self::K_SEEN_KEY) !== $keyHash) {
                    $this->clear();
                }
                return;
            }
        }

        $ended = $token === null || $token->stateAt($now) === EntitlementToken::STATE_EXPIRED;
        // An einer freien Lizenz endet kein WerkPlus (entitlement-v1 §6, präzisiert 06.12.2026).
        if ($token !== null && $token->tier !== 'werkplus') {
            $this->clear();
            return;
        }
        if (!$ended && !$token->isTrial()) {
            $this->setOwn(self::K_SEEN_KEY, $keyHash);
            $this->setOwn(self::K_SEEN_UNTIL, (string)($token->licenseValidUntil ?? $token->expiresAt));
            $this->setOwn(self::K_NOTICE_END, '');
            return;
        }
        if ($this->own(self::K_SEEN_KEY) !== $keyHash) {
            $this->clear();
            return;
        }
        if (!$ended) {
            return;
        }

        $seenUntil = $this->own(self::K_SEEN_UNTIL);
        if ($seenUntil === '' || $seenUntil === $this->own(self::K_NOTICE_END)) {
            return;
        }
        // Erst der Vermerk, dann der Versand: lieber eine Meldung verlieren als doppelt schicken.
        $this->setOwn(self::K_NOTICE_END, $seenUntil);
        $this->notifications->notifyAdminsAboutWerkPlusEnd((int)$seenUntil);
    }

    private function clear(): void {
        foreach ([self::K_SEEN_KEY, self::K_SEEN_UNTIL, self::K_NOTICE_END] as $configKey) {
            if ($this->own($configKey) !== '') {
                $this->appConfig->deleteKey(Application::APP_ID, $configKey);
            }
        }
    }

    private function own(string $configKey): string {
        return $this->appConfig->getValueString(Application::APP_ID, $configKey);
    }

    // Nur schreiben, wenn sich etwas aendert.
    private function setOwn(string $configKey, string $value): void {
        if ($this->own($configKey) !== $value) {
            $this->appConfig->setValueString(Application::APP_ID, $configKey, $value);
        }
    }
}
