<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License\Seat;

use OCP\Config\IUserConfig;

// Benutzer-Einstellungen unter `werkwolke`; die Firmenlizenz (`key`, `token`) in der App-Ablage fasst diese Klasse nie an.
class SeatStore {

    public const APP = 'werkwolke';

    private const K_SEAT_REF = 'seat_ref';
    private const K_SEAT_TOKEN = 'seat_token';
    private const K_ATTEMPT = 'seat_attempt';

    public function __construct(
        private readonly IUserConfig $userConfig,
    ) {
    }

    public function getSeatRef(string $userId): string {
        return $this->read($userId, self::K_SEAT_REF);
    }

    // Nur anlegen, wenn leer, und danach neu lesen: schreiben zwei Anfragen gleichzeitig, gilt der gespeicherte Wert.
    public function ensureSeatRef(string $userId): string {
        $ref = $this->read($userId, self::K_SEAT_REF);
        if ($ref !== '') {
            return $ref;
        }
        if ($this->read($userId, self::K_SEAT_REF) === '') {
            $this->write($userId, self::K_SEAT_REF, bin2hex(random_bytes(32)), IUserConfig::FLAG_SENSITIVE);
        }
        return $this->read($userId, self::K_SEAT_REF);
    }

    public function getToken(string $userId): string {
        return $this->read($userId, self::K_SEAT_TOKEN);
    }

    public function setToken(string $userId, #[\SensitiveParameter] string $token): void {
        $this->write($userId, self::K_SEAT_TOKEN, $token, IUserConfig::FLAG_SENSITIVE);
    }

    public function deleteToken(string $userId): void {
        $this->delete($userId, self::K_SEAT_TOKEN);
    }

    // Nach SEAT_MOVED: Referenz, Token und Merker fallen zusammen, die Person beginnt neu.
    public function deleteAll(string $userId): void {
        foreach ([self::K_SEAT_TOKEN, self::K_SEAT_REF, self::K_ATTEMPT] as $key) {
            $this->delete($userId, $key);
        }
    }

    /** @return array{at: int, code: ?string}|null */
    public function getAttempt(string $userId): ?array {
        $data = json_decode($this->read($userId, self::K_ATTEMPT), true);
        if (!is_array($data) || !is_int($data['at'] ?? null)) {
            return null;
        }
        return ['at' => $data['at'], 'code' => is_string($data['code'] ?? null) ? $data['code'] : null];
    }

    public function setAttempt(string $userId, int $at, ?string $code): void {
        $this->write($userId, self::K_ATTEMPT, json_encode(['at' => $at, 'code' => $code], JSON_THROW_ON_ERROR), 0);
    }

    private function read(string $userId, string $key): string {
        $this->assertUser($userId);
        return $this->userConfig->getValueString($userId, self::APP, $key, '', true);
    }

    private function write(string $userId, string $key, #[\SensitiveParameter] string $value, int $flags): void {
        $this->assertUser($userId);
        $this->userConfig->setValueString($userId, self::APP, $key, $value, true, $flags);
    }

    private function delete(string $userId, string $key): void {
        $this->assertUser($userId);
        $this->userConfig->deleteUserConfig($userId, self::APP, $key);
    }

    private function assertUser(string $userId): void {
        if ($userId === '') {
            throw new \InvalidArgumentException('userId');
        }
    }
}
