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
    public const GRACE_AFTER_PERIOD = 3 * 86400;
    private const CLOCK_LEEWAY = 60;
    private const UUID_PATTERN = '/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i';

    /**
     * @param array<string, string> $publicKeys kid => PEM; nur Tests reichen eine andere Liste herein
     */
    public function __construct(
        private readonly array $publicKeys = EntitlementKeys::PUBLIC_KEYS,
    ) {
    }

    /**
     * @param string|null $expectedBinding wenn die Nextcloud die `binding` der Person kennt
     * @throws InvalidTokenException
     */
    public function verify(#[\SensitiveParameter] string $jwt, string $instanceUuid, int $now, ?string $expectedBinding = null): SeatToken {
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
        if ($expectedBinding !== null && strtolower($seat) !== strtolower($expectedBinding)) {
            throw new InvalidTokenException('Token gehoert zu einer anderen Bindung');
        }
        foreach (['iat', 'nbf', 'exp', 'periodEnd', 'seatGraceUntil'] as $name) {
            if (!is_int($claims[$name] ?? null)) {
                throw new InvalidTokenException('Anspruch fehlt oder ist keine Zahl: ' . $name);
            }
        }
        if ($claims['nbf'] > $now + self::CLOCK_LEEWAY) {
            throw new InvalidTokenException('Token ist noch nicht gueltig');
        }
        $state = $claims['state'] ?? null;
        if (!in_array($state, [SeatToken::KIND_STORE, SeatToken::KIND_TRIAL, SeatToken::KIND_EXISTING], true)) {
            throw new InvalidTokenException('Unbekannter Zustand');
        }
        $scope = $claims['scope'] ?? null;
        if (!in_array($scope, [SeatToken::SCOPE_USER, SeatToken::SCOPE_USER_OR_SOLO, SeatToken::SCOPE_INSTANCE], true)) {
            throw new InvalidTokenException('Unbekannte Reichweite');
        }
        $features = self::names($claims['features'] ?? null, 'features');
        $soloFeatures = array_key_exists('soloFeatures', $claims) ? self::names($claims['soloFeatures'], 'soloFeatures') : [];
        $billingIssue = $claims['billingIssue'] ?? false;
        if (!is_bool($billingIssue)) {
            throw new InvalidTokenException('billingIssue ist kein Wahrheitswert');
        }

        // Nie ueber das Periodenende plus Karenz hinaus, auch wenn das Token mehr behauptet.
        $limit = $claims['periodEnd'] + self::GRACE_AFTER_PERIOD;
        $expiresAt = min($claims['exp'], $limit);
        $graceUntil = max($expiresAt, min($claims['seatGraceUntil'], $limit));

        return new SeatToken(
            $seat,
            $scope,
            $state,
            $features,
            $soloFeatures,
            $claims['iat'],
            $expiresAt,
            $claims['periodEnd'],
            $graceUntil,
            $billingIssue,
        );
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
     * @return string[]
     * @throws InvalidTokenException
     */
    private static function names(mixed $value, string $claim): array {
        if (!is_array($value) || !array_is_list($value)) {
            throw new InvalidTokenException($claim . ' ist keine Liste');
        }
        foreach ($value as $name) {
            if (!is_string($name)) {
                throw new InvalidTokenException($claim . ' enthaelt einen Nicht-Namen');
            }
        }
        return $value;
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
