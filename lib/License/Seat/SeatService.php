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

    // Hoechstens so lange haengt eine Anfrage der App am Backend; danach gilt der gespeicherte Stand.
    public const BACKEND_BUDGET_SECONDS = 5;

    /**
     * @param \Closure(): string $instanceUuid
     * @param string $app Kennung der App beim Backend
     */
    public function __construct(
        private readonly SeatStore $store,
        private readonly SeatClient $client,
        private readonly SeatTokenVerifier $verifier,
        private readonly MobileStatusResolver $resolver,
        private readonly ITimeFactory $timeFactory,
        private readonly LoggerInterface $logger,
        private readonly \Closure $instanceUuid,
        private readonly string $app,
    ) {
    }

    /**
     * Fragt jedes Mal das Backend und merkt sich die Antwort als Vergleichswert fuer das Platz-Token.
     *
     * @throws WerkPlusApiException
     * @throws SeatStoreException wenn ein gespeicherter Wert ein unbekanntes Format hat
     */
    public function binding(string $userId): string {
        $uuid = ($this->instanceUuid)();
        $timeout = self::BACKEND_BUDGET_SECONDS;
        try {
            $binding = $this->client->binding($uuid, $this->store->ensureSeatRef($userId), $this->app, $timeout);
        } catch (WerkPlusApiException $e) {
            if ($e->getErrorCode() !== 'SEAT_MOVED') {
                throw $e;
            }
            // Die Referenz stammt aus einer anderen Nextcloud (etwa eine Kopie): verwerfen, einmal mit einer frischen neu beginnen.
            $this->store->deleteAll($userId);
            $binding = $this->client->binding($uuid, $this->store->ensureSeatRef($userId), $this->app, $timeout);
        }
        $this->store->setBinding($userId, $binding);
        return $binding;
    }

    /**
     * @return array{contract: int, access: bool, state: string, via: ?string, until: ?string, billingIssue: bool, storeActive: bool, canPurchase: bool, refreshDue: bool}
     */
    public function status(string $userId, CompanyBasis $company, bool $isGuest): array {
        $now = $this->timeFactory->getTime();
        return $this->resolver->resolve($company, $this->context($userId, $now), $now, $isGuest);
    }

    // Fuer `occ`: die Person beginnt neu, auch wenn ein Wert in unbekanntem Format steht.
    public function reset(string $userId): void {
        $this->store->deleteAll($userId);
    }

    // Wirft nie: ein Fehler hier darf den Handy-Status nicht verhindern, der gespeicherte Stand gilt weiter.
    public function refresh(string $userId): void {
        try {
            $this->doRefresh($userId);
        } catch (SeatStoreException $e) {
            $this->logger->warning('WorkTime: Platz-Ablage in unbekanntem Format, nichts geaendert', ['reason' => $e->getMessage()]);
        } catch (\Throwable $e) {
            $this->logger->warning('WorkTime: Platz-Token nicht erneuert', ['reason' => get_class($e)]);
        }
    }

    private function doRefresh(string $userId): void {
        if ($this->store->hasUnknownFormat($userId)) {
            return;
        }
        $seatRef = $this->store->getSeatRef($userId);
        $binding = $this->store->getBinding($userId);
        if ($seatRef === '' || $binding === '') {
            return;
        }
        $now = $this->timeFactory->getTime();
        $uuid = ($this->instanceUuid)();

        try {
            $answer = $this->client->seatToken($uuid, $seatRef, $this->app, self::BACKEND_BUDGET_SECONDS);
        } catch (WerkPlusApiException $e) {
            $this->recordFailure($userId, $e->getErrorCode(), $now);
            return;
        }

        try {
            $token = $this->verifier->verify($answer['token'], $uuid, $now, $binding);
        } catch (InvalidTokenException $e) {
            $this->logger->warning('WorkTime: Platz-Token abgelehnt', ['reason' => $e->getMessage()]);
            $this->store->setAttempt($userId, $now, MobileStatusResolver::TOKEN_REJECTED);
            return;
        }
        $current = $this->storedToken($userId, $now, $binding);
        if ($current === null || $token->issuedAt > $current->issuedAt) {
            $this->store->setToken($userId, $answer['token']);
        }
        $this->store->setAttempt($userId, $now, null);
    }

    // Nur Antworten des Backends zum Platz werden gemerkt; Netzfehler, Bremse und Serverfehler lassen alles, wie es ist.
    private function recordFailure(string $userId, string $code, int $now): void {
        if ($code === 'SEAT_MOVED') {
            $this->store->deleteAll($userId);
            return;
        }
        if (in_array($code, SeatContext::ENDED_CODES, true)) {
            $this->store->deleteToken($userId);
            $this->store->setAttempt($userId, $now, $code);
        }
    }

    private function context(string $userId, int $now): SeatContext {
        try {
            if ($this->store->hasUnknownFormat($userId)) {
                return SeatContext::unreadable();
            }
            $binding = $this->store->getBinding($userId);
            $attempt = $this->store->getAttempt($userId);
            return new SeatContext(
                $binding === '' ? null : $this->storedToken($userId, $now, $binding),
                $binding !== '',
                $attempt['code'] ?? null,
                $attempt['at'] ?? null,
                false,
            );
        } catch (SeatStoreException $e) {
            $this->logger->warning('WorkTime: Platz-Ablage in unbekanntem Format', ['reason' => $e->getMessage()]);
            return SeatContext::unreadable();
        }
    }

    private function storedToken(string $userId, int $now, string $binding): ?SeatToken {
        try {
            $jwt = $this->store->getToken($userId);
            if ($jwt === '') {
                return null;
            }
            return $this->verifier->verify($jwt, ($this->instanceUuid)(), $now, $binding);
        } catch (InvalidTokenException $e) {
            $this->logger->debug('WorkTime: gespeichertes Platz-Token ungueltig', ['reason' => $e->getMessage()]);
            return null;
        }
    }
}
