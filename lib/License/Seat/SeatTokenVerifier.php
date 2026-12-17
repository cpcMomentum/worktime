<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License\Seat;

use OCA\WorkTime\License\EntitlementKeys;
use OCA\WorkTime\License\InvalidTokenException;

// Eigener Pruefer, damit der Firmen-Pruefer unveraendert bleibt: `aud` ist hier genau ein String `werkplus-seat`.
final class SeatTokenVerifier {

    public const ISSUER = 'https://api.werkwolke.de';
    public const AUDIENCE = 'werkplus-seat';
    private const GRACE = 3 * 86400;
    private const MAX_LIFETIME = 7 * 86400;
    private const CLOCK_LEEWAY = 60;
    private const UUID_PATTERN = '/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i';

    /**
     * @param string $app eigene Kennung beim Backend (`app` im Token)
     * @param string $flag das eine Flag dieser App; mehr oder ein anderes macht das Token ungueltig
     * @param bool $allowExisting `existing` nur, wenn die App Bestandsnutzer kennt
     * @param array<string, string> $publicKeys kid => PEM; nur Tests reichen eine andere Liste herein
     */
    public function __construct(
        private readonly string $app,
        private readonly string $flag,
        private readonly bool $allowExisting = false,
        private readonly array $publicKeys = EntitlementKeys::PUBLIC_KEYS,
    ) {
    }

    /**
     * @param string $binding Vergleichswert fuer `seat`: die gespeicherte `seat_binding`
     * @throws InvalidTokenException
     */
    public function verify(#[\SensitiveParameter] string $jwt, string $instanceUuid, int $now, string $binding): SeatToken {
        $claims = $this->signedClaims($jwt);

        if (($claims['iss'] ?? null) !== self::ISSUER) {
            throw new InvalidTokenException('Falscher Aussteller');
        }
        if (($claims['aud'] ?? null) !== self::AUDIENCE) {
            throw new InvalidTokenException('Falsche Zielgruppe');
        }
        $sub = $claims['sub'] ?? null;
        if (!is_string($sub) || $instanceUuid === '' || strtolower($sub) !== strtolower($instanceUuid)) {
            throw new InvalidTokenException('Token gehoert zu einer anderen Installation');
        }
        $seat = $claims['seat'] ?? null;
        if (!is_string($seat) || preg_match(self::UUID_PATTERN, $seat) !== 1) {
            throw new InvalidTokenException('Anspruch seat fehlt');
        }
        if ($binding === '' || strtolower($seat) !== strtolower($binding)) {
            throw new InvalidTokenException('Token gehoert zu einer anderen Bindung');
        }
        if (($claims['app'] ?? null) !== $this->app) {
            throw new InvalidTokenException('Token gehoert zu einer anderen App');
        }
        if (($claims['scope'] ?? null) !== 'user') {
            throw new InvalidTokenException('Unbekannte Reichweite');
        }
        // Firmen- und Rest-Anspruch eines anderen Ausstellers haben in einem Platz-Token nichts verloren.
        foreach (['tier', 'graceUntil', 'soloFeatures'] as $foreign) {
            if (array_key_exists($foreign, $claims)) {
                throw new InvalidTokenException('Unerlaubter Anspruch: ' . $foreign);
            }
        }
        foreach (['iat', 'nbf', 'exp', 'periodEnd', 'seatGraceUntil'] as $name) {
            if (!is_int($claims[$name] ?? null)) {
                throw new InvalidTokenException('Anspruch fehlt oder ist keine Zahl: ' . $name);
            }
        }
        if ($claims['nbf'] > $now + self::CLOCK_LEEWAY || $claims['iat'] > $now + self::CLOCK_LEEWAY) {
            throw new InvalidTokenException('Token ist noch nicht gueltig');
        }
        $kind = $claims['state'] ?? null;
        $kinds = $this->allowExisting
            ? [SeatToken::KIND_STORE, SeatToken::KIND_TRIAL, SeatToken::KIND_EXISTING]
            : [SeatToken::KIND_STORE, SeatToken::KIND_TRIAL];
        if (!in_array($kind, $kinds, true)) {
            throw new InvalidTokenException('Unbekannter Zustand');
        }
        $features = $claims['features'] ?? null;
        if (!is_array($features) || !array_is_list($features)) {
            throw new InvalidTokenException('features ist keine Liste');
        }
        if ($features !== [$this->flag]) {
            throw new InvalidTokenException('features nennt nicht genau das eigene Flag');
        }
        $billingIssue = $claims['billingIssue'] ?? false;
        if (!is_bool($billingIssue)) {
            throw new InvalidTokenException('billingIssue ist kein Wahrheitswert');
        }

        // Die Nextcloud kappt selbst: nie ueber das Periodenende, nie mehr als 3 Tage Karenz.
        $expiresAt = min($claims['exp'], $claims['periodEnd'], $claims['iat'] + self::MAX_LIFETIME);
        // Test-Plaetze tragen seatGraceUntil = exp und haben damit keine Karenz; der Store-Test (state trial) hat wie ein Abo bis zu 3 Tage.
        $graceUntil = max($expiresAt, min($claims['seatGraceUntil'], $expiresAt + self::GRACE, $claims['periodEnd'] + self::GRACE));

        return new SeatToken($seat, $kind, $claims['iat'], $expiresAt, $claims['periodEnd'], $graceUntil, $billingIssue);
    }

    /**
     * @return array<string, mixed>
     * @throws InvalidTokenException
     */
    private function signedClaims(#[\SensitiveParameter] string $jwt): array {
        $parts = explode('.', $jwt);
        if (count($parts) !== 3) {
            throw new InvalidTokenException('Token hat nicht drei Teile');
        }
        foreach ($parts as $part) {
            if (preg_match('/^[A-Za-z0-9_-]+$/', $part) !== 1) {
                throw new InvalidTokenException('Token ist nicht base64url-kodiert');
            }
        }
        [$headerPart, $payloadPart, $signaturePart] = $parts;
        $header = $this->decodeJson($headerPart);
        $kid = $header['kid'] ?? null;
        // Die kid ist noch unverifiziert: nur als Index in die feste Liste.
        if (!is_string($kid) || !array_key_exists($kid, $this->publicKeys)) {
            throw new InvalidTokenException('Unbekannte Key-ID');
        }
        $key = openssl_pkey_get_public($this->publicKeys[$kid]);
        if ($key === false || (openssl_pkey_get_details($key)['type'] ?? null) !== OPENSSL_KEYTYPE_RSA) {
            throw new InvalidTokenException('Eingebrannter Schluessel ist kein RSA-Schluessel');
        }
        $signature = $this->base64UrlDecode($signaturePart);
        if (openssl_verify($headerPart . '.' . $payloadPart, $signature, $key, OPENSSL_ALGO_SHA256) !== 1) {
            throw new InvalidTokenException('Signatur ungueltig');
        }
        return $this->decodeJson($payloadPart);
    }

    /**
     * @return array<string, mixed>
     */
    private function decodeJson(#[\SensitiveParameter] string $part): array {
        $data = json_decode($this->base64UrlDecode($part), true);
        if (!is_array($data) || array_is_list($data)) {
            throw new InvalidTokenException('Token-Teil ist kein JSON-Objekt');
        }
        return $data;
    }

    private function base64UrlDecode(#[\SensitiveParameter] string $part): string {
        $padded = strtr($part, '-_', '+/') . str_repeat('=', (4 - strlen($part) % 4) % 4);
        $decoded = base64_decode($padded, true);
        if ($decoded === false) {
            throw new InvalidTokenException('Token-Teil ist nicht base64url-kodiert');
        }
        return $decoded;
    }
}
