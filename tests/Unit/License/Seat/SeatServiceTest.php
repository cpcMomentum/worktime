<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\License\Seat;

use OCA\WorkTime\License\Seat\CompanyBasis;
use OCA\WorkTime\License\Seat\MobileStatusResolver;
use OCA\WorkTime\License\Seat\SeatClient;
use OCA\WorkTime\License\Seat\SeatService;
use OCA\WorkTime\License\Seat\SeatStore;
use OCA\WorkTime\License\Seat\SoleAccountResolver;
use OCA\WorkTime\License\WerkPlusApiException;
use OCA\WorkTime\Tests\Unit\License\TraceStrings;
use OCP\AppFramework\Utility\ITimeFactory;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class SeatServiceTest extends TestCase {
    use SeatTokenFactory;
    use InMemoryUserConfig;
    use TraceStrings;

    private int $now = self::NOW;
    private ?string $sole = null;
    /** @var MockObject&SeatClient */
    private $client;
    /** @var MockObject&LoggerInterface */
    private $logger;
    /** @var list<string> */
    private array $logged = [];

    protected function setUp(): void {
        $this->client = $this->createMock(SeatClient::class);
        $this->logger = $this->createMock(LoggerInterface::class);
        foreach (['warning', 'info', 'error', 'debug'] as $level) {
            $this->logger->method($level)->willReturnCallback(function (string $message, array $context = []): void {
                $this->logged[] = $message . ' ' . json_encode($context);
            });
        }
    }

    private function service(): SeatService {
        $time = $this->createMock(ITimeFactory::class);
        $time->method('getTime')->willReturnCallback(fn (): int => $this->now);
        $sole = $this->createMock(SoleAccountResolver::class);
        $sole->method('soleActiveUser')->willReturnCallback(fn (): ?string => $this->sole);

        return new SeatService(
            new SeatStore($this->userConfig()),
            $this->client,
            $this->seatVerifier(),
            $sole,
            new MobileStatusResolver('wt_mobile'),
            $time,
            $this->logger,
            fn (): string => self::UUID,
            'worktime',
        );
    }

    private function store(): SeatStore {
        return new SeatStore($this->userConfig());
    }

    private function giveToken(string $user, array $overrides = []): string {
        $jwt = $this->seatJwt($overrides);
        $this->store()->setToken($user, $jwt);
        return $jwt;
    }

    private function mobile(string $user = 'anna', ?CompanyBasis $company = null, bool $guest = false): array {
        return $this->service()->status($user, $company ?? CompanyBasis::none(), $guest);
    }

    private function answerWithToken(array $overrides = []): void {
        $jwt = $this->seatJwt($overrides);
        $this->client->method('seatToken')->willReturn(['token' => $jwt, 'expiresAt' => 'e', 'graceUntil' => 'g']);
    }

    // binding

    public function testBindingCreatesTheSeatRefAndAsksTheBackendWithIt(): void {
        $this->client->expects($this->once())->method('binding')
            ->with(self::UUID, $this->matchesRegularExpression('/^[0-9a-f]{64}$/'), 'worktime')
            ->willReturn(self::BINDING);

        $this->assertSame(self::BINDING, $this->service()->binding('anna'));
        $this->assertNotSame('', $this->store()->getSeatRef('anna'));
    }

    public function testBindingReusesTheSameSeatRefEveryTime(): void {
        $refs = [];
        $this->client->method('binding')->willReturnCallback(function (string $uuid, string $ref) use (&$refs): string {
            $refs[] = $ref;
            return self::BINDING;
        });
        $service = $this->service();
        $service->binding('anna');
        $service->binding('anna');

        $this->assertSame($refs[0], $refs[1]);
    }

    public function testACopiedSeatRefIsDroppedAndTheBindingIsRequestedAgainWithAFreshOne(): void {
        $this->store()->setToken('anna', 'alt.token.x');
        $copied = $this->store()->ensureSeatRef('anna');
        $calls = [];
        $this->client->method('binding')->willReturnCallback(function (string $uuid, string $ref) use (&$calls, $copied): string {
            $calls[] = $ref;
            if ($ref === $copied) {
                throw new WerkPlusApiException('SEAT_MOVED');
            }
            return self::BINDING;
        });

        $this->assertSame(self::BINDING, $this->service()->binding('anna'));
        $this->assertCount(2, $calls);
        $this->assertNotSame($copied, $calls[1]);
        $this->assertSame($calls[1], $this->store()->getSeatRef('anna'));
        $this->assertSame('', $this->store()->getToken('anna'));
    }

    public function testBindingGivesUpAfterOneRetry(): void {
        $this->client->expects($this->exactly(2))->method('binding')->willThrowException(new WerkPlusApiException('SEAT_MOVED'));

        try {
            $this->service()->binding('anna');
            $this->fail('Ausnahme erwartet');
        } catch (WerkPlusApiException $e) {
            $this->assertSame('SEAT_MOVED', $e->getErrorCode());
        }
    }

    public function testBindingFailuresPassThroughAndKeepTheSeat(): void {
        $this->client->method('binding')->willThrowException(new WerkPlusApiException('RATE_LIMITED'));
        $service = $this->service();
        $ref = $this->store()->ensureSeatRef('anna');

        try {
            $service->binding('anna');
            $this->fail('Ausnahme erwartet');
        } catch (WerkPlusApiException $e) {
            $this->assertSame('RATE_LIMITED', $e->getErrorCode());
        }
        $this->assertSame($ref, $this->store()->getSeatRef('anna'));
    }

    // status

    public function testAPersonWithoutASeatHasNoAccess(): void {
        $this->assertSame('none', $this->mobile()['state']);
    }

    public function testStatusNeverCallsTheBackend(): void {
        $this->client->expects($this->never())->method($this->anything());
        $this->giveToken('anna');

        $this->assertSame('store', $this->mobile()['state']);
    }

    public function testStatusReadsOnlyThisPersonsToken(): void {
        $this->giveToken('anna');

        $this->assertSame('none', $this->mobile('ben')['state']);
    }

    public function testAGarbledOrForeignTokenCountsAsNoSeat(): void {
        foreach (['kaputt', $this->token($this->claims()), $this->token($this->seatClaims(['sub' => '11111111-2222-5333-8444-555555555555']))] as $jwt) {
            $this->store()->setToken('anna', $jwt);
            $this->assertSame('none', $this->mobile()['state']);
        }
    }

    public function testATokenOfAnotherInstanceIsRefusedEvenWithAValidSignature(): void {
        $this->giveToken('anna', ['sub' => '11111111-2222-5333-8444-555555555555']);

        $this->assertSame('none', $this->mobile()['state']);
    }

    public function testASeatCopiedToAnotherPersonInTheSameNextcloudStillOnlyHoldsItsOwnToken(): void {
        $this->giveToken('anna');
        $this->userValues['ben/werkwolke/seat_ref'] = $this->store()->ensureSeatRef('anna');

        $this->assertSame('none', $this->mobile('ben')['state']);
    }

    public function testTheSoleAccountGetsTheSoloFeatures(): void {
        $this->giveToken('anna', ['features' => ['pw_mobile'], 'soloFeatures' => ['wt_mobile', 'pw_mobile']]);

        $this->sole = null;
        $this->assertSame('none', $this->mobile()['state']);
        $this->sole = 'anna';
        $this->assertSame('store', $this->mobile()['state']);
    }

    public function testASecondAccountTakesTheSoloFeaturesAway(): void {
        $this->giveToken('anna', ['features' => ['pw_mobile'], 'soloFeatures' => ['wt_mobile', 'pw_mobile']]);
        $this->sole = 'anna';
        $this->assertTrue($this->mobile()['access']);

        $this->sole = null;
        $this->assertFalse($this->mobile()['access']);
    }

    public function testTheSoleAccountRuleNeverBreaksTheStatus(): void {
        $sole = $this->createMock(SoleAccountResolver::class);
        $sole->method('soleActiveUser')->willThrowException(new \RuntimeException('db weg'));
        $time = $this->createMock(ITimeFactory::class);
        $time->method('getTime')->willReturn($this->now);
        $this->giveToken('anna');
        $service = new SeatService($this->store(), $this->client, $this->seatVerifier(), $sole, new MobileStatusResolver('wt_mobile'), $time, $this->logger, fn (): string => self::UUID, 'worktime');

        $this->assertSame('store', $service->status('anna', CompanyBasis::none(), false)['state']);
    }

    public function testAStoreThatFailsWhileReadingTheTokenCountsAsNoSeat(): void {
        $store = $this->createMock(SeatStore::class);
        $store->method('getToken')->willThrowException(new \RuntimeException('db weg'));
        $time = $this->createMock(ITimeFactory::class);
        $time->method('getTime')->willReturn($this->now);
        $sole = $this->createMock(SoleAccountResolver::class);
        $service = new SeatService($store, $this->client, $this->seatVerifier(), $sole, new MobileStatusResolver('wt_mobile'), $time, $this->logger, fn (): string => self::UUID, 'worktime');

        $this->assertSame('none', $service->status('anna', CompanyBasis::none(), false)['state']);
    }

    public function testADeletedPersonLeavesNothingBehind(): void {
        $this->giveToken('anna');
        $this->store()->ensureSeatRef('anna');
        $this->deleteUserValues('anna');

        $this->assertSame('none', $this->mobile()['state']);
        $this->assertSame('', $this->store()->getSeatRef('anna'));
        $this->assertSame('', $this->store()->getToken('anna'));
    }

    public function testSeveralSourcesAtOnceFollowTheContractOrder(): void {
        $this->giveToken('anna');

        $this->assertSame('werkplus', $this->mobile('anna', CompanyBasis::paid(null))['state']);
        $this->assertSame('store', $this->mobile('anna', CompanyBasis::trial($this->now + 86400), true)['state']);
    }

    // soloFeatures without a person (background jobs)

    public function testSoloFeaturesOfTheSoleAccountAreAvailableWithoutASession(): void {
        $this->giveToken('anna');
        $this->sole = 'anna';

        $this->assertSame(['wt_mobile', 'pw_mobile', 'api_keys', 'kontingent'], $this->service()->soloFeatures());
    }

    public function testNoSoloFeaturesWithSeveralAccounts(): void {
        $this->giveToken('anna');
        $this->sole = null;

        $this->assertSame([], $this->service()->soloFeatures());
    }

    public function testNoSoloFeaturesWhenTheScopeIsUserOnly(): void {
        $this->giveToken('anna', ['scope' => 'user', 'soloFeatures' => null]);
        $this->sole = 'anna';

        $this->assertSame([], $this->service()->soloFeatures());
    }

    public function testNoSoloFeaturesWhenTheSeatIsPastItsGraceOrBroken(): void {
        $this->giveToken('anna');
        $this->sole = 'anna';
        $this->now = self::NOW + 10 * 86400;
        $this->assertSame([], $this->service()->soloFeatures());

        $this->now = self::NOW;
        $this->store()->setToken('anna', 'kaputt');
        $this->assertSame([], $this->service()->soloFeatures());
    }

    public function testSoloFeaturesNeverThrow(): void {
        $sole = $this->createMock(SoleAccountResolver::class);
        $sole->method('soleActiveUser')->willThrowException(new \RuntimeException('db weg'));
        $time = $this->createMock(ITimeFactory::class);
        $time->method('getTime')->willReturn($this->now);
        $service = new SeatService($this->store(), $this->client, $this->seatVerifier(), $sole, new MobileStatusResolver('wt_mobile'), $time, $this->logger, fn (): string => self::UUID, 'worktime');

        $this->assertSame([], $service->soloFeatures());
    }

    // refresh

    public function testRefreshWithoutASeatDoesNotCallTheBackend(): void {
        $this->client->expects($this->never())->method('seatToken');

        $this->service()->refresh('anna');
    }

    public function testRefreshStoresAValidTokenAndNotesTheAttempt(): void {
        $this->store()->ensureSeatRef('anna');
        $this->answerWithToken();

        $this->service()->refresh('anna');

        $this->assertSame('store', $this->mobile()['state']);
        $this->assertSame(['at' => $this->now, 'code' => null], $this->store()->getAttempt('anna'));
    }

    public function testRefreshSendsTheInstanceUuidAndSeatRef(): void {
        $ref = $this->store()->ensureSeatRef('anna');
        $this->client->expects($this->once())->method('seatToken')->with(self::UUID, $ref)
            ->willReturn(['token' => $this->seatJwt(), 'expiresAt' => 'e', 'graceUntil' => 'g']);

        $this->service()->refresh('anna');
    }

    public function testAFreshTokenIsNotRefreshedAgain(): void {
        $this->store()->ensureSeatRef('anna');
        $this->giveToken('anna');
        $this->client->expects($this->never())->method('seatToken');
        $this->now = self::NOW + 86400 - 1;

        $this->service()->refresh('anna');
    }

    public function testATokenOlderThanADayIsRefreshed(): void {
        $this->store()->ensureSeatRef('anna');
        $this->giveToken('anna');
        $this->client->expects($this->once())->method('seatToken')
            ->willReturn(['token' => $this->seatJwt(['iat' => self::NOW + 86400, 'nbf' => self::NOW + 86400]), 'expiresAt' => 'e', 'graceUntil' => 'g']);
        $this->now = self::NOW + 86400;

        $this->service()->refresh('anna');
    }

    public function testAnExpiredTokenIsRefreshedEvenWhenItIsYoungByIssueDate(): void {
        $this->store()->ensureSeatRef('anna');
        $this->giveToken('anna', ['exp' => self::NOW + 3600]);
        $this->client->expects($this->once())->method('seatToken')->willReturn(['token' => $this->seatJwt(), 'expiresAt' => 'e', 'graceUntil' => 'g']);
        $this->now = self::NOW + 7200;

        $this->service()->refresh('anna');
    }

    public function testAfterAPurchaseTheBackendIsAskedAtOnceEvenWithAFreshToken(): void {
        $this->store()->ensureSeatRef('anna');
        $this->giveToken('anna');
        $this->client->expects($this->once())->method('seatToken')->willReturn(['token' => $this->seatJwt(), 'expiresAt' => 'e', 'graceUntil' => 'g']);

        $this->service()->refresh('anna', true);
    }

    public function testAnOlderTokenNeverReplacesANewerOne(): void {
        $this->store()->ensureSeatRef('anna');
        $newer = $this->giveToken('anna', ['iat' => self::NOW + 100, 'nbf' => self::NOW]);
        $this->client->method('seatToken')->willReturn(['token' => $this->seatJwt(), 'expiresAt' => 'e', 'graceUntil' => 'g']);

        $this->service()->refresh('anna', true);

        $this->assertSame($newer, $this->store()->getToken('anna'));
    }

    /** @return array<string, array{string}> */
    public static function endCodes(): array {
        return ['SEAT_EMPTY' => ['SEAT_EMPTY'], 'SEAT_ENDED' => ['SEAT_ENDED']];
    }

    #[DataProvider('endCodes')]
    public function testSeatEmptyAndSeatEndedDropTheTokenButKeepTheSeatRef(string $code): void {
        $ref = $this->store()->ensureSeatRef('anna');
        $this->giveToken('anna', ['exp' => self::NOW + 100]);
        $this->client->method('seatToken')->willThrowException(new WerkPlusApiException($code));
        $this->now = self::NOW + 200;

        $this->service()->refresh('anna');

        $this->assertSame('', $this->store()->getToken('anna'));
        $this->assertSame($ref, $this->store()->getSeatRef('anna'));
        $this->assertSame('none', $this->mobile()['state']);
        $this->assertSame(['at' => $this->now, 'code' => $code], $this->store()->getAttempt('anna'));
    }

    #[DataProvider('endCodes')]
    public function testAfterAnEndedSeatTheBackendIsAskedAtMostOncePerDay(string $code): void {
        $this->store()->ensureSeatRef('anna');
        $this->client->expects($this->exactly(2))->method('seatToken')->willThrowException(new WerkPlusApiException($code));
        $service = $this->service();
        $service->refresh('anna');

        $this->now += 86400 - 1;
        $service->refresh('anna');
        $this->now += 1;
        $service->refresh('anna');
    }

    #[DataProvider('endCodes')]
    public function testDirectlyAfterAPurchaseTheEndedSeatIsAskedAgainAtOnce(string $code): void {
        $this->store()->ensureSeatRef('anna');
        $this->client->expects($this->exactly(2))->method('seatToken')
            ->willReturnOnConsecutiveCalls(
                $this->throwException(new WerkPlusApiException($code)),
                ['token' => $this->seatJwt(), 'expiresAt' => 'e', 'graceUntil' => 'g'],
            );
        $service = $this->service();
        $service->refresh('anna');

        $service->refresh('anna', true);

        $this->assertSame('store', $this->mobile()['state']);
    }

    public function testSeatMovedDropsTokenAndSeatRef(): void {
        $this->store()->ensureSeatRef('anna');
        $this->giveToken('anna');
        $this->client->method('seatToken')->willThrowException(new WerkPlusApiException('SEAT_MOVED'));
        $this->now = self::NOW + 2 * 86400;

        $this->service()->refresh('anna');

        $this->assertSame('', $this->store()->getSeatRef('anna'));
        $this->assertSame('', $this->store()->getToken('anna'));
        $this->assertSame('none', $this->mobile()['state']);
    }

    /** @return array<string, array{string}> */
    public static function keepCodes(): array {
        return [
            'RATE_LIMITED' => ['RATE_LIMITED'], 'STORE_UNAVAILABLE' => ['STORE_UNAVAILABLE'], 'SERVER_ERROR' => ['SERVER_ERROR'],
            'UNREACHABLE' => ['UNREACHABLE'], 'INVALID_RESPONSE' => ['INVALID_RESPONSE'], 'REQUEST_INVALID' => ['REQUEST_INVALID'],
        ];
    }

    #[DataProvider('keepCodes')]
    public function testTransientFailuresKeepSeatRefAndToken(string $code): void {
        $ref = $this->store()->ensureSeatRef('anna');
        $jwt = $this->giveToken('anna', ['exp' => self::NOW + 100]);
        $this->client->method('seatToken')->willThrowException(new WerkPlusApiException($code));
        $this->now = self::NOW + 200;

        $this->service()->refresh('anna');

        $this->assertSame($ref, $this->store()->getSeatRef('anna'));
        $this->assertSame($jwt, $this->store()->getToken('anna'));
        $this->assertSame('store', $this->mobile()['state'], 'the token still counts through its grace');
    }

    public function testWhenTheBackendIsDownTheTokenLivesOnThroughItsGraceThenEnds(): void {
        $this->store()->ensureSeatRef('anna');
        $this->giveToken('anna');
        $this->client->method('seatToken')->willThrowException(new WerkPlusApiException('UNREACHABLE'));

        $this->now = self::NOW + 8 * 86400;
        $this->service()->refresh('anna');
        $this->assertTrue($this->mobile()['access']);

        $this->now = self::NOW + 10 * 86400;
        $this->assertFalse($this->mobile()['access']);
    }

    public function testAFailedAttemptIsNotRepeatedWithinFiveMinutes(): void {
        $this->store()->ensureSeatRef('anna');
        $this->client->expects($this->exactly(2))->method('seatToken')->willThrowException(new WerkPlusApiException('UNREACHABLE'));
        $service = $this->service();
        $service->refresh('anna');

        $this->now += 299;
        $service->refresh('anna');
        $this->now += 1;
        $service->refresh('anna');
    }

    public function testARejectedTokenIsNeverStoredAndTheOldOneStays(): void {
        $this->store()->ensureSeatRef('anna');
        $old = $this->giveToken('anna', ['exp' => self::NOW + 100]);
        $this->client->method('seatToken')->willReturn(['token' => $this->token($this->claims()), 'expiresAt' => 'e', 'graceUntil' => 'g']);
        $this->now = self::NOW + 200;

        $this->service()->refresh('anna');

        $this->assertSame($old, $this->store()->getToken('anna'));
        $this->assertSame(['at' => $this->now, 'code' => 'TOKEN_REJECTED'], $this->store()->getAttempt('anna'));
    }

    public function testRefreshNeverThrowsEvenWhenTheStorageFails(): void {
        $store = $this->createMock(SeatStore::class);
        $store->method('getSeatRef')->willThrowException(new \RuntimeException('db weg'));
        $time = $this->createMock(ITimeFactory::class);
        $time->method('getTime')->willReturn($this->now);
        $sole = $this->createMock(SoleAccountResolver::class);
        $service = new SeatService($store, $this->client, $this->seatVerifier(), $sole, new MobileStatusResolver('wt_mobile'), $time, $this->logger, fn (): string => self::UUID, 'worktime');

        $service->refresh('anna');
        $this->addToAssertionCount(1);
    }

    public function testNothingSecretReachesTheLog(): void {
        $ref = $this->store()->ensureSeatRef('anna');
        $jwt = $this->seatJwt();
        $this->client->method('seatToken')->willReturn(['token' => $this->token($this->claims()), 'expiresAt' => 'e', 'graceUntil' => 'g']);
        $this->service()->refresh('anna');
        $this->client = $this->createMock(SeatClient::class);
        $this->client->method('seatToken')->willThrowException(new WerkPlusApiException('SERVER_ERROR', 'x', new \RuntimeException('boom')));
        $this->now += 3600;
        $this->service()->refresh('anna');

        foreach ($this->logged as $line) {
            $this->assertStringNotContainsString($ref, $line);
            $this->assertStringNotContainsString($jwt, $line);
            $this->assertStringNotContainsString('anna', $line);
        }
    }
}
