<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License\Seat;

use OCA\WorkTime\License\InvalidTokenException;
use OCA\WorkTime\License\WerkPlusApiException;
use OCP\AppFramework\Utility\ITimeFactory;
use Psr\Log\LoggerInterface;

// Platz einer Person: binding holen, Platz-Token erneuern, Handy-Status berechnen. Die App-Besonderheiten kommen per Konstruktor.
class SeatService {

    public const TOKEN_REJECTED = 'TOKEN_REJECTED';

    private const RENEW_AFTER = 86400;
    private const ENDED_RETRY_AFTER = 86400;
    private const FAILURE_RETRY_AFTER = 300;
    private const ENDED_CODES = ['SEAT_EMPTY', 'SEAT_ENDED'];

    /**
     * @param \Closure(): string $instanceUuid
     * @param string $app Kennung der App beim Backend (`/store/seats`)
     */
    public function __construct(
        private readonly SeatStore $store,
        private readonly SeatClient $client,
        private readonly SeatTokenVerifier $verifier,
        private readonly SoleAccountResolver $soleAccount,
        private readonly MobileStatusResolver $resolver,
        private readonly ITimeFactory $timeFactory,
        private readonly LoggerInterface $logger,
        private readonly \Closure $instanceUuid,
        private readonly string $app,
    ) {
    }

    /**
     * @throws WerkPlusApiException
     */
    public function binding(string $userId): string {
        $uuid = ($this->instanceUuid)();
        try {
            return $this->client->binding($uuid, $this->store->ensureSeatRef($userId), $this->app);
        } catch (WerkPlusApiException $e) {
            if ($e->getErrorCode() !== 'SEAT_MOVED') {
                throw $e;
            }
        }
        // Die Referenz stammt aus einer anderen Nextcloud (etwa eine Kopie): verwerfen, einmal mit einer frischen neu beginnen.
        $this->store->deleteAll($userId);
        return $this->client->binding($uuid, $this->store->ensureSeatRef($userId), $this->app);
    }

    /**
     * @return array{contract: int, access: bool, state: string, via: ?string, until: ?string, billingIssue: bool, storeActive: bool, canPurchase: bool}
     */
    public function status(string $userId, CompanyBasis $company, bool $isGuest): array {
        $now = $this->timeFactory->getTime();
        return $this->resolver->resolve($company, $this->storedToken($userId, $now), $now, $isGuest, $this->isSoleAccount($userId));
    }

    /**
     * Die Rechte des vollen Umfangs fuer die ganze Nextcloud, wenn genau ein Konto aktiv ist; ohne Sitzung nutzbar.
     *
     * @return string[]
     */
    public function soloFeatures(): array {
        try {
            $user = $this->soleAccount->soleActiveUser();
            if ($user === null) {
                return [];
            }
            $now = $this->timeFactory->getTime();
            $token = $this->storedToken($user, $now);
            return $token !== null && $token->isUsableAt($now) && $token->allowsSolo() ? $token->soloFeatures : [];
        } catch (\Throwable $e) {
            $this->logger->warning('WorkTime: Platz-Rechte nicht lesbar', ['reason' => get_class($e)]);
            return [];
        }
    }

    // Wirft nie: ein Fehler hier darf den Handy-Status nicht verhindern, das gespeicherte Token gilt weiter.
    public function refresh(string $userId, bool $afterPurchase = false): void {
        try {
            $this->doRefresh($userId, $afterPurchase);
        } catch (\Throwable $e) {
            $this->logger->warning('WorkTime: Platz-Token nicht erneuert', ['reason' => get_class($e)]);
        }
    }

    private function doRefresh(string $userId, bool $afterPurchase): void {
        $seatRef = $this->store->getSeatRef($userId);
        if ($seatRef === '') {
            return;
        }
        $now = $this->timeFactory->getTime();
        $current = $this->storedToken($userId, $now);
        if (!$afterPurchase && !$this->isDue($userId, $current, $now)) {
            return;
        }

        try {
            $answer = $this->client->seatToken(($this->instanceUuid)(), $seatRef);
        } catch (WerkPlusApiException $e) {
            $this->recordFailure($userId, $e->getErrorCode(), $now);
            return;
        }

        try {
            $token = $this->verifier->verify($answer['token'], ($this->instanceUuid)(), $now);
        } catch (InvalidTokenException $e) {
            $this->logger->warning('WorkTime: Platz-Token abgelehnt', ['reason' => $e->getMessage()]);
            $this->store->setAttempt($userId, $now, self::TOKEN_REJECTED);
            return;
        }
        if ($current === null || $token->issuedAt > $current->issuedAt) {
            $this->store->setToken($userId, $answer['token']);
        }
        $this->store->setAttempt($userId, $now, null);
    }

    private function isDue(string $userId, ?SeatToken $current, int $now): bool {
        $attempt = $this->store->getAttempt($userId);
        if ($attempt !== null && $attempt['code'] !== null && $now >= $attempt['at']) {
            $wait = in_array($attempt['code'], self::ENDED_CODES, true) ? self::ENDED_RETRY_AFTER : self::FAILURE_RETRY_AFTER;
            if ($now - $attempt['at'] < $wait) {
                return false;
            }
        }
        $fresh = $current !== null
            && $current->stateAt($now) === SeatToken::STATE_VALID
            && $now - $current->issuedAt < self::RENEW_AFTER;
        return !$fresh;
    }

    private function recordFailure(string $userId, string $code, int $now): void {
        if ($code === 'SEAT_MOVED') {
            $this->store->deleteAll($userId);
            return;
        }
        if (in_array($code, self::ENDED_CODES, true)) {
            $this->store->deleteToken($userId);
        }
        // Alle anderen Codes (Bremse, Store nicht erreichbar, Netz): Referenz und Token bleiben.
        $this->store->setAttempt($userId, $now, $code);
    }

    private function storedToken(string $userId, int $now): ?SeatToken {
        try {
            $jwt = $this->store->getToken($userId);
            if ($jwt === '') {
                return null;
            }
            return $this->verifier->verify($jwt, ($this->instanceUuid)(), $now);
        } catch (InvalidTokenException $e) {
            $this->logger->debug('WorkTime: gespeichertes Platz-Token ungueltig', ['reason' => $e->getMessage()]);
            return null;
        } catch (\Throwable $e) {
            $this->logger->warning('WorkTime: Platz-Token nicht lesbar', ['reason' => get_class($e)]);
            return null;
        }
    }

    private function isSoleAccount(string $userId): bool {
        try {
            return $this->soleAccount->soleActiveUser() === $userId;
        } catch (\Throwable $e) {
            $this->logger->warning('WorkTime: Konten nicht zaehlbar', ['reason' => get_class($e)]);
            return false;
        }
    }
}
