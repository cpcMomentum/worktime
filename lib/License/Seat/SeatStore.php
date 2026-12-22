<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License\Seat;

use OCP\Config\IUserConfig;

// Benutzer-Einstellungen unter der eigenen App-Kennung; die Firmenlizenz (`key`, `token` unter `werkwolke`) fasst diese Klasse nie an.
class SeatStore {

    private const K_SEAT_REF = 'seat_ref';
    private const K_SEAT_BINDING = 'seat_binding';
    private const K_SEAT_TOKEN = 'seat_token';
    private const K_ATTEMPT = 'seat_attempt';

    private const KEYS = [self::K_SEAT_REF, self::K_SEAT_BINDING, self::K_SEAT_TOKEN, self::K_ATTEMPT];
    private const UUID_PATTERN = '/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i';

    public function __construct(
        private readonly IUserConfig $userConfig,
        private readonly string $app,
    ) {
    }

    public function getSeatRef(string $userId): string {
        return $this->read($userId, self::K_SEAT_REF);
    }

    public function getBinding(string $userId): string {
        return $this->read($userId, self::K_SEAT_BINDING);
    }

    public function getToken(string $userId): string {
        return $this->read($userId, self::K_SEAT_TOKEN);
    }

    // Ein nicht leerer Wert, den diese Version nicht versteht, stammt von einer anderen Fassung und bleibt unberuehrt.
    public function hasUnknownFormat(string $userId): bool {
        foreach (self::KEYS as $key) {
            $value = $this->read($userId, $key);
            if ($value !== '' && !self::isKnown($key, $value)) {
                return true;
            }
        }
        return false;
    }

    // Scheitert das Anlegen, weil eine gleichzeitige Anfrage schneller war, gilt deren Wert.
    public function ensureSeatRef(string $userId): string {
        $ref = $this->read($userId, self::K_SEAT_REF);
        if ($ref !== '') {
            self::assertKnown(self::K_SEAT_REF, $ref);
            return $ref;
        }
        $ref = bin2hex(random_bytes(32));
        try {
            $this->write($userId, self::K_SEAT_REF, $ref);
        } catch (\Throwable $e) {
            $ref = $this->reloadSeatRef($userId);
            if ($ref === '') {
                throw $e;
            }
        }
        return $ref;
    }

    // Nextcloud haelt gelesene Werte je Anfrage fest; nur nach dem Leeren ist zu sehen, was eine andere Anfrage geschrieben hat.
    public function reloadSeatRef(string $userId): string {
        $this->assertUser($userId);
        $this->userConfig->clearCache($userId);
        $ref = $this->read($userId, self::K_SEAT_REF);
        if ($ref !== '') {
            self::assertKnown(self::K_SEAT_REF, $ref);
        }
        return $ref;
    }

    public function setBinding(string $userId, string $binding): void {
        if (preg_match(self::UUID_PATTERN, $binding) !== 1) {
            throw new \InvalidArgumentException('binding');
        }
        $this->write($userId, self::K_SEAT_BINDING, $binding);
    }

    public function setToken(string $userId, #[\SensitiveParameter] string $token): void {
        if (!self::isKnown(self::K_SEAT_TOKEN, $token)) {
            throw new \InvalidArgumentException('token');
        }
        $this->write($userId, self::K_SEAT_TOKEN, $token);
    }

    public function deleteToken(string $userId): void {
        $this->delete($userId, self::K_SEAT_TOKEN);
    }

    // Nach SEAT_MOVED und fuer `occ`: Referenz, Bindung, Token und Merker fallen zusammen, die Person beginnt neu.
    public function deleteAll(string $userId): void {
        foreach (self::KEYS as $key) {
            $this->delete($userId, $key);
        }
    }

    /** @return array{at: int, code: ?string}|null */
    public function getAttempt(string $userId): ?array {
        $value = $this->read($userId, self::K_ATTEMPT);
        return $value === '' ? null : self::parseAttempt($value);
    }

    /** Nur Antworten des Backends zum Platz selbst; Netzfehler und Bremsen gehoeren nicht hierher. */
    public function setAttempt(string $userId, int $at, ?string $code): void {
        $this->write($userId, self::K_ATTEMPT, json_encode(['at' => $at, 'code' => $code], JSON_THROW_ON_ERROR));
    }

    private function read(string $userId, string $key): string {
        $this->assertUser($userId);
        return $this->userConfig->getValueString($userId, $this->app, $key, '', true);
    }

    private function write(string $userId, string $key, #[\SensitiveParameter] string $value): void {
        $existing = $this->read($userId, $key);
        if ($existing !== '') {
            self::assertKnown($key, $existing);
        }
        $this->userConfig->setValueString($userId, $this->app, $key, $value, true, $key === self::K_ATTEMPT ? 0 : IUserConfig::FLAG_SENSITIVE);
    }

    private function delete(string $userId, string $key): void {
        $this->assertUser($userId);
        $this->userConfig->deleteUserConfig($userId, $this->app, $key);
    }

    private function assertUser(string $userId): void {
        if ($userId === '') {
            throw new \InvalidArgumentException('userId');
        }
    }

    private static function assertKnown(string $key, #[\SensitiveParameter] string $value): void {
        if (!self::isKnown($key, $value)) {
            throw new SeatStoreException('Unbekanntes Format: ' . $key);
        }
    }

    private static function isKnown(string $key, #[\SensitiveParameter] string $value): bool {
        return match ($key) {
            self::K_SEAT_REF => preg_match('/^[0-9a-f]{64}$/', $value) === 1,
            self::K_SEAT_BINDING => preg_match(self::UUID_PATTERN, $value) === 1,
            self::K_SEAT_TOKEN => preg_match('/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/', $value) === 1,
            self::K_ATTEMPT => self::parseAttempt($value) !== null,
            default => false,
        };
    }

    /** @return array{at: int, code: ?string}|null */
    private static function parseAttempt(string $value): ?array {
        $data = json_decode($value, true);
        if (!is_array($data) || !is_int($data['at'] ?? null) || !array_key_exists('code', $data) || !(is_string($data['code']) || $data['code'] === null)) {
            return null;
        }
        return ['at' => $data['at'], 'code' => $data['code']];
    }
}
