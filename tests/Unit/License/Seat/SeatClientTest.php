<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\License\Seat;

use OCA\WorkTime\License\Seat\SeatClient;
use OCA\WorkTime\License\WerkPlusApiException;
use OCA\WorkTime\Tests\Unit\License\TraceStrings;
use OCP\Http\Client\IClient;
use OCP\Http\Client\IClientService;
use OCP\Http\Client\IResponse;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class SeatClientTest extends TestCase {
    use TraceStrings;

    private const REF = 'aabbccddeeff00112233445566778899aabbccddeeff00112233445566778899';
    private const UUID = '8cb3c100-9e4c-5375-9e63-1f4d122ea315';
    private const BINDING = '3f2b8c1e-6d4a-4b7e-9a10-5c2d8e7f1a93';

    private function client(int $status, string $body, ?array &$captured = null): SeatClient {
        $response = $this->createMock(IResponse::class);
        $response->method('getStatusCode')->willReturn($status);
        $response->method('getBody')->willReturn($body);
        $http = $this->createMock(IClient::class);
        $http->method('post')->willReturnCallback(function (string $uri, array $options) use ($response, &$captured): IResponse {
            $captured = ['uri' => $uri, 'options' => $options];
            return $response;
        });
        $service = $this->createMock(IClientService::class);
        $service->method('newClient')->willReturn($http);
        return new SeatClient($service);
    }

    public function testBindingSendsInstanceSeatRefAndAppAndReturnsTheBinding(): void {
        $captured = null;
        $binding = $this->client(200, '{"binding":"' . self::BINDING . '"}', $captured)->binding(self::UUID, self::REF, 'worktime');

        $this->assertSame(self::BINDING, $binding);
        $this->assertSame('https://api.werkwolke.de/store/seats', $captured['uri']);
        $this->assertSame(['instanceUuid' => self::UUID, 'seatRef' => self::REF, 'app' => 'worktime'], $captured['options']['json']);
        $this->assertFalse($captured['options']['http_errors']);
        $this->assertLessThanOrEqual(10, $captured['options']['timeout']);
    }

    public function testSeatTokenSendsInstanceSeatRefAndApp(): void {
        $captured = null;
        $result = $this->client(200, '{"token":"a.b.c","expiresAt":"e","graceUntil":"g"}', $captured)->seatToken(self::UUID, self::REF, 'worktime');

        $this->assertSame('https://api.werkwolke.de/store/seat-token', $captured['uri']);
        $this->assertSame(['instanceUuid' => self::UUID, 'seatRef' => self::REF, 'app' => 'worktime'], $captured['options']['json']);
        $this->assertSame(['token' => 'a.b.c', 'expiresAt' => 'e', 'graceUntil' => 'g'], $result);
    }

    public function testTheCallerSetsTheTimeBudgetAndItIsNeverBelowOneSecond(): void {
        $captured = null;
        $this->client(200, '{"token":"a.b.c","expiresAt":"e","graceUntil":"g"}', $captured)->seatToken(self::UUID, self::REF, 'worktime', 3);
        $this->assertSame(3, $captured['options']['timeout']);

        $this->client(200, '{"token":"a.b.c","expiresAt":"e","graceUntil":"g"}', $captured)->seatToken(self::UUID, self::REF, 'worktime', 0);
        $this->assertSame(1, $captured['options']['timeout']);

        $this->client(200, '{"binding":"' . self::BINDING . '"}', $captured)->binding(self::UUID, self::REF, 'worktime', 4);
        $this->assertSame(4, $captured['options']['timeout']);
    }

    /** @return array<string, array{int, string, string}> */
    public static function seatErrors(): array {
        return [
            'SEAT_EMPTY' => [404, '{"error":{"code":"SEAT_EMPTY","message":"x"}}', 'SEAT_EMPTY'],
            'SEAT_ENDED' => [403, '{"error":{"code":"SEAT_ENDED","message":"x"}}', 'SEAT_ENDED'],
            'SEAT_MOVED' => [403, '{"error":{"code":"SEAT_MOVED","message":"x"}}', 'SEAT_MOVED'],
            'RATE_LIMITED' => [429, '{"error":{"code":"RATE_LIMITED","message":"x"}}', 'RATE_LIMITED'],
            'STORE_UNAVAILABLE' => [503, '{"error":{"code":"STORE_UNAVAILABLE","message":"x"}}', 'STORE_UNAVAILABLE'],
            'REQUEST_INVALID' => [422, '{"error":{"code":"REQUEST_INVALID","message":"x"}}', 'REQUEST_INVALID'],
            'unknown code' => [409, '{"error":{"code":"NEU","message":"x"}}', 'SERVER_ERROR'],
            'purchase code on a seat call' => [409, '{"error":{"code":"PURCHASE_BOUND","message":"x"}}', 'SERVER_ERROR'],
            'html' => [502, '<html>Bad Gateway</html>', 'SERVER_ERROR'],
            'code only in text' => [403, '{"error":{"message":"SEAT_ENDED"}}', 'SERVER_ERROR'],
            'seat code as non-string' => [403, '{"error":{"code":["SEAT_ENDED"]}}', 'SERVER_ERROR'],
        ];
    }

    #[DataProvider('seatErrors')]
    public function testFailuresMapToStableCodesOnBothCalls(int $status, string $body, string $expected): void {
        foreach ([
            fn (SeatClient $c) => $c->binding(self::UUID, self::REF, 'worktime'),
            fn (SeatClient $c) => $c->seatToken(self::UUID, self::REF, 'worktime'),
        ] as $call) {
            try {
                $call($this->client($status, $body));
                $this->fail('Ausnahme erwartet');
            } catch (WerkPlusApiException $e) {
                $this->assertSame($expected, $e->getErrorCode());
            }
        }
    }

    /** @return array<string, array{string}> */
    public static function badBindings(): array {
        return [
            'missing' => ['{}'],
            'not a uuid' => ['{"binding":"abc"}'],
            'number' => ['{"binding":7}'],
            'not json' => ['ok'],
        ];
    }

    #[DataProvider('badBindings')]
    public function testAnInvalidBindingAnswerIsRefused(string $body): void {
        try {
            $this->client(200, $body)->binding(self::UUID, self::REF, 'worktime');
            $this->fail('Ausnahme erwartet');
        } catch (WerkPlusApiException $e) {
            $this->assertSame(SeatClient::INVALID_RESPONSE, $e->getErrorCode());
        }
    }

    /** @return array<string, array{string}> */
    public static function badTokens(): array {
        return [
            'no token' => ['{"expiresAt":"e","graceUntil":"g"}'],
            'empty token' => ['{"token":"","expiresAt":"e","graceUntil":"g"}'],
            'token not a string' => ['{"token":5,"expiresAt":"e","graceUntil":"g"}'],
            'no expiresAt' => ['{"token":"a.b.c","graceUntil":"g"}'],
            'not json' => ['ok'],
        ];
    }

    #[DataProvider('badTokens')]
    public function testAnInvalidTokenAnswerIsRefused(string $body): void {
        try {
            $this->client(200, $body)->seatToken(self::UUID, self::REF, 'worktime');
            $this->fail('Ausnahme erwartet');
        } catch (WerkPlusApiException $e) {
            $this->assertSame(SeatClient::INVALID_RESPONSE, $e->getErrorCode());
        }
    }

    public function testNetworkFailureIsUnreachableAndKeepsTheSeatRefOutOfTheChain(): void {
        $http = $this->createMock(IClient::class);
        $http->method('post')->willReturnCallback(function (): never {
            throw new \RuntimeException('cURL error 7: Failed to connect');
        });
        $service = $this->createMock(IClientService::class);
        $service->method('newClient')->willReturn($http);

        foreach ([
            fn (SeatClient $c) => $c->binding(self::UUID, self::REF, 'worktime'),
            fn (SeatClient $c) => $c->seatToken(self::UUID, self::REF, 'worktime'),
        ] as $call) {
            try {
                $call(new SeatClient($service));
                $this->fail('Ausnahme erwartet');
            } catch (WerkPlusApiException $e) {
                $this->assertSame(SeatClient::UNREACHABLE, $e->getErrorCode());
                $this->assertSame('RuntimeException: cURL error 7: Failed to connect', $e->getPrevious()?->getMessage());
                self::assertNotInTrace(self::REF, $e);
            }
        }
    }

    public function testASeatRefInAnErrorAnswerNeverReachesTheException(): void {
        try {
            $this->client(403, '{"error":{"code":"SEAT_ENDED","message":"Platz ' . self::REF . ' beendet"}}')->seatToken(self::UUID, self::REF, 'worktime');
            $this->fail('Ausnahme erwartet');
        } catch (WerkPlusApiException $e) {
            $this->assertStringNotContainsString(self::REF, $e->getServerMessage());
        }
    }
}
