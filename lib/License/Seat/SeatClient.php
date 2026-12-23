<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License\Seat;

use OCA\WorkTime\License\WerkPlusApiException;
use OCA\WorkTime\License\WerkPlusClient;
use OCP\Http\Client\IClientService;

// Die zwei Nextcloud-Aufrufe aus store-entitlement-v1; Kaeufe gehen nie ueber die Nextcloud.
class SeatClient {

    /** Codes, bei denen die Nextcloud anders handelt als bei einem Serverfehler. */
    public const CONTRACT_CODES = [
        'REQUEST_INVALID', 'SEAT_EMPTY', 'SEAT_ENDED', 'SEAT_MOVED',
        'STORE_UNAVAILABLE', 'RATE_LIMITED', 'SERVER_ERROR',
    ];
    public const UNREACHABLE = WerkPlusClient::UNREACHABLE;
    public const INVALID_RESPONSE = WerkPlusClient::INVALID_RESPONSE;

    // Der Aufruf haengt in einer Anfrage der App: kuerzer als beim Hintergrundabruf des Firmenschluessels.
    private const TIMEOUT_SECONDS = 10;
    private const UUID_PATTERN = '/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i';

    public function __construct(
        private readonly IClientService $clientService,
    ) {
    }

    /**
     * @return string die `binding` der Person
     * @throws WerkPlusApiException
     */
    public function binding(string $instanceUuid, #[\SensitiveParameter] string $seatRef, string $app, int $timeoutSeconds = self::TIMEOUT_SECONDS): string {
        $body = $this->post('/store/seats', [
            'instanceUuid' => $instanceUuid,
            'seatRef' => $seatRef,
            'app' => $app,
        ], $seatRef, $timeoutSeconds);
        $binding = $body['binding'] ?? null;
        if (!is_string($binding) || preg_match(self::UUID_PATTERN, $binding) !== 1) {
            throw new WerkPlusApiException(self::INVALID_RESPONSE);
        }
        return $binding;
    }

    /**
     * @return array{token: string, expiresAt: string, graceUntil: string}
     * @throws WerkPlusApiException
     */
    public function seatToken(string $instanceUuid, #[\SensitiveParameter] string $seatRef, string $app, int $timeoutSeconds = self::TIMEOUT_SECONDS): array {
        $body = $this->post('/store/seat-token', [
            'instanceUuid' => $instanceUuid,
            'seatRef' => $seatRef,
            'app' => $app,
        ], $seatRef, $timeoutSeconds);
        $token = $body['token'] ?? null;
        if (!is_string($token) || $token === ''
            || !is_string($body['expiresAt'] ?? null)
            || !is_string($body['graceUntil'] ?? null)) {
            throw new WerkPlusApiException(self::INVALID_RESPONSE);
        }
        return ['token' => $token, 'expiresAt' => $body['expiresAt'], 'graceUntil' => $body['graceUntil']];
    }

    /**
     * @param array<string, mixed> $payload
     * @return array<mixed>
     * @throws WerkPlusApiException
     */
    private function post(string $path, #[\SensitiveParameter] array $payload, #[\SensitiveParameter] string $seatRef, int $timeoutSeconds): array {
        try {
            $response = $this->clientService->newClient()->post(WerkPlusClient::BASE_URL . $path, [
                'json' => $payload,
                'headers' => ['Accept' => 'application/json'],
                'timeout' => max(1, $timeoutSeconds),
                'http_errors' => false,
            ]);
        } catch (\Throwable $e) {
            // Nur Klasse und Meldung: der Trace des HTTP-Clients enthaelt die seatRef im Klartext.
            throw new WerkPlusApiException(self::UNREACHABLE, '', new \RuntimeException(get_class($e) . ': ' . $e->getMessage()));
        }
        $body = json_decode((string)$response->getBody(), true);
        if ($response->getStatusCode() !== 200) {
            throw $this->errorFrom($body, $seatRef);
        }
        if (!is_array($body)) {
            throw new WerkPlusApiException(self::INVALID_RESPONSE);
        }
        return $body;
    }

    private function errorFrom(mixed $body, #[\SensitiveParameter] string $seatRef): WerkPlusApiException {
        $error = is_array($body) && is_array($body['error'] ?? null) ? $body['error'] : [];
        $code = $error['code'] ?? null;
        $message = is_string($error['message'] ?? null) ? $error['message'] : '';
        if (!is_string($code) || !in_array($code, self::CONTRACT_CODES, true)) {
            $code = 'SERVER_ERROR';
        }
        return new WerkPlusApiException($code, str_replace($seatRef, '[seatRef]', $message));
    }
}
