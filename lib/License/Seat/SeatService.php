<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License\Seat;

use OCA\WorkTime\License\InvalidTokenException;
use OCA\WorkTime\License\WerkPlusApiException;
use OCA\WorkTime\License\WerkPlusClient;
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
        private readonly ?\Closure $monotonic = null,
    ) {
    }

    /**
     * Fragt jedes Mal das Backend und merkt sich die Antwort als Vergleichswert fuer das Platz-Token.
     *
     * @throws WerkPlusApiException
     * @throws SeatStoreException wenn ein gespeicherter Wert ein unbekanntes Format hat
     */
    public function binding(string $userId): string {
        if ($this->store->hasUnknownFormat($userId)) {
            $this->logger->warning('Seat: Ablage in unbekanntem Format, binding verweigert');
            throw new SeatStoreException('Unbekanntes Format');
        }
        $uuid = ($this->instanceUuid)();
        $started = $this->monotonic();
        try {
            $seatRef = $this->store->ensureSeatRef($userId);
            $binding = $this->client->binding($uuid, $seatRef, $this->app, self::BACKEND_BUDGET_SECONDS);
        } catch (WerkPlusApiException $e) {
            $left = $this->secondsLeft($started);
            if ($e->getErrorCode() !== 'SEAT_MOVED' || $left < 1) {
                throw $e;
            }
            // Die Referenz stammt aus einer anderen Nextcloud (etwa eine Kopie): verwerfen, einmal mit einer frischen neu beginnen.
            $this->store->deleteAll($userId);
            $seatRef = $this->store->ensureSeatRef($userId);
            $binding = $this->client->binding($uuid, $seatRef, $this->app, $left);
        }
        // Hat eine gleichzeitige Anfrage die Referenz ersetzt, gehoert dieses binding zu einem Platz, den niemand mehr kennt.
        $stored = $this->store->reloadSeatRef($userId);
        if ($stored !== $seatRef) {
            $left = $this->secondsLeft($started);
            if ($stored === '' || $left < 1) {
                throw new WerkPlusApiException(WerkPlusClient::UNREACHABLE);
            }
            $binding = $this->client->binding($uuid, $stored, $this->app, $left);
        }
        $this->store->setBinding($userId, $binding);
        // Vor jedem Kauf gefragt: ein altes Ende gilt nicht mehr, sonst zeigt ein zweites Handy nach dem Kauf noch die Kaufseite.
        if (in_array($this->store->getAttempt($userId)['code'] ?? null, SeatContext::ENDED_CODES, true)) {
            $this->store->setAttempt($userId, $this->timeFactory->getTime(), null);
        }
        return $binding;
    }

    private function secondsLeft(float $started): int {
        return (int)floor(self::BACKEND_BUDGET_SECONDS - ($this->monotonic() - $started));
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

    /**
     * Wirft nie: ein Fehler hier darf den Handy-Status nicht verhindern, der gespeicherte Stand gilt weiter.
     *
     * @return bool false, wenn ein Aufruf ans Backend ohne verwertbare Antwort blieb; dann darf kein `none` als sicher gelten
     */
    public function refresh(string $userId): bool {
        try {
            return $this->doRefresh($userId);
        } catch (SeatStoreException $e) {
            $this->logger->warning('Seat: Ablage in unbekanntem Format, nichts geaendert', ['reason' => $e->getMessage()]);
        } catch (\Throwable $e) {
            $this->logger->warning('Seat: Platz-Token nicht erneuert', ['reason' => get_class($e)]);
        }
        return false;
    }

    private function doRefresh(string $userId): bool {
        if ($this->store->hasUnknownFormat($userId)) {
            $this->logger->warning('Seat: Ablage in unbekanntem Format, nichts geaendert');
            return false;
        }
        $seatRef = $this->store->getSeatRef($userId);
        $binding = $this->store->getBinding($userId);
        if ($seatRef === '' || $binding === '') {
            return true;
        }
        $now = $this->timeFactory->getTime();
        $uuid = ($this->instanceUuid)();

        try {
            $answer = $this->client->seatToken($uuid, $seatRef, $this->app, self::BACKEND_BUDGET_SECONDS);
        } catch (WerkPlusApiException $e) {
            return $this->recordFailure($userId, $seatRef, $e->getErrorCode(), $now);
        }

        try {
            $token = $this->verifier->verify($answer['token'], $uuid, $now, $binding);
        } catch (InvalidTokenException $e) {
            $this->logger->warning('Seat: Platz-Token abgelehnt', ['reason' => $e->getMessage()]);
            $this->store->setAttempt($userId, $now, MobileStatusResolver::TOKEN_REJECTED);
            return false;
        }
        $current = $this->storedToken($userId, $now, $binding);
        if ($current === null || $token->issuedAt > $current->issuedAt) {
            $this->store->setToken($userId, $answer['token']);
        }
        $this->store->setAttempt($userId, $now, null);
        return true;
    }

    // Nur Antworten des Backends zum Platz werden gemerkt; Netzfehler, Bremse und Serverfehler lassen alles, wie es ist.
    private function recordFailure(string $userId, string $seatRef, string $code, int $now): bool {
        if ($code === 'SEAT_MOVED') {
            // Eine gleichzeitige Anfrage kann schon einen neuen Platz begonnen haben; der bleibt.
            if ($this->store->reloadSeatRef($userId) !== $seatRef) {
                return false;
            }
            $this->store->deleteAll($userId);
            return true;
        }
        if (in_array($code, SeatContext::ENDED_CODES, true)) {
            $this->store->deleteToken($userId);
            $this->store->setAttempt($userId, $now, $code);
            return true;
        }
        return false;
    }

    private function monotonic(): float {
        return $this->monotonic !== null ? ($this->monotonic)() : hrtime(true) / 1e9;
    }

    private function context(string $userId, int $now): SeatContext {
        try {
            if ($this->store->hasUnknownFormat($userId)) {
                $this->logger->warning('Seat: Ablage in unbekanntem Format, der occ-Befehl der App setzt sie zurueck');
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
            $this->logger->warning('Seat: Platz-Ablage in unbekanntem Format', ['reason' => $e->getMessage()]);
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
            $this->logger->debug('Seat: gespeichertes Platz-Token ungueltig', ['reason' => $e->getMessage()]);
            return null;
        }
    }
}
