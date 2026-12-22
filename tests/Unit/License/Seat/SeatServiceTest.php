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
use OCA\WorkTime\License\Seat\SeatStoreException;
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

    private float $monotonic = 1000.0;

    private function service(): SeatService {
        $time = $this->createMock(ITimeFactory::class);
        $time->method('getTime')->willReturnCallback(fn (): int => $this->now);

        return new SeatService(
            $this->store(),
            $this->client,
            $this->seatVerifier(),
            new MobileStatusResolver(),
            $time,
            $this->logger,
            fn (): string => self::UUID,
            'worktime',
            fn (): float => $this->monotonic,
        );
    }

    private function store(): SeatStore {
        return new SeatStore($this->userConfig(), 'worktime');
    }

    private function giveSeat(string $user = 'anna'): string {
        $ref = $this->store()->ensureSeatRef($user);
        $this->store()->setBinding($user, self::BINDING);
        return $ref;
    }

    private function giveToken(string $user = 'anna', array $overrides = []): string {
        $jwt = $this->seatJwt($overrides);
        $this->store()->setToken($user, $jwt);
        return $jwt;
    }

    private function mobile(string $user = 'anna', ?CompanyBasis $company = null, bool $guest = false): array {
        return $this->service()->status($user, $company ?? CompanyBasis::none(), $guest);
    }

    private function answerWithToken(array $overrides = []): void {
        $this->client->method('seatToken')->willReturn(['token' => $this->seatJwt($overrides), 'expiresAt' => 'e', 'graceUntil' => 'g']);
    }

    private function answerWithError(string $code): void {
        $this->client->method('seatToken')->willThrowException(new WerkPlusApiException($code));
    }

    // binding

    public function testBindingCreatesTheSeatRefAsksTheBackendAndSavesTheAnswer(): void {
        $this->client->expects($this->once())->method('binding')
            ->with(self::UUID, $this->matchesRegularExpression('/^[0-9a-f]{64}$/'), 'worktime')
            ->willReturn(self::BINDING);

        $this->assertSame(self::BINDING, $this->service()->binding('anna'));
        $this->assertNotSame('', $this->store()->getSeatRef('anna'));
        $this->assertSame(self::BINDING, $this->store()->getBinding('anna'));
    }

    public function testBindingAsksTheBackendEveryTimeWithTheSameSeatRef(): void {
        $refs = [];
        $this->client->expects($this->exactly(2))->method('binding')->willReturnCallback(function (string $uuid, string $ref) use (&$refs): string {
            $refs[] = $ref;
            return self::BINDING;
        });
        $service = $this->service();
        $service->binding('anna');
        $service->binding('anna');

        $this->assertSame($refs[0], $refs[1]);
    }

    public function testANewAnswerReplacesTheSavedBinding(): void {
        $this->giveSeat();
        $other = '11111111-2222-4333-8444-555555555555';
        $this->client->method('binding')->willReturn($other);

        $this->service()->binding('anna');

        $this->assertSame($other, $this->store()->getBinding('anna'));
    }

    public function testACopiedSeatRefIsDroppedAndTheBindingIsAskedAgainWithAFreshOne(): void {
        $this->giveToken();
        $copied = $this->giveSeat();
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
        $this->assertNotSame($copied, $this->store()->getSeatRef('anna'));
        $this->assertSame('', $this->store()->getToken('anna'));
    }

    public function testTheBindingBelongsToTheSeatRefThatIsStoredWhenTwoRequestsStartTogether(): void {
        $other = str_repeat('cd', 32);
        $otherBinding = '11111111-2222-4333-8444-555555555555';
        $this->client->expects($this->exactly(2))->method('binding')->willReturnCallback(function (string $uuid, string $ref) use ($other, $otherBinding): string {
            if ($ref === $other) {
                return $otherBinding;
            }
            $this->userValues['anna/worktime/seat_ref'] = $other;
            return self::BINDING;
        });

        $this->assertSame($otherBinding, $this->service()->binding('anna'));
        $this->assertSame($other, $this->store()->getSeatRef('anna'));
        $this->assertSame($otherBinding, $this->store()->getBinding('anna'));
    }

    /** @return array<string, array{string, float}> */
    public static function lostSeatRefs(): array {
        return ['replaced, no time left' => [str_repeat('cd', 32), 4.5], 'removed' => ['', 0.0]];
    }

    #[DataProvider('lostSeatRefs')]
    public function testNoBindingIsStoredForASeatRefThatIsGone(string $stored, float $seconds): void {
        $this->client->expects($this->once())->method('binding')->willReturnCallback(function () use ($stored, $seconds): string {
            $this->monotonic += $seconds;
            unset($this->userValues['anna/worktime/seat_ref']);
            if ($stored !== '') {
                $this->userValues['anna/worktime/seat_ref'] = $stored;
            }
            return self::BINDING;
        });

        try {
            $this->service()->binding('anna');
            $this->fail('Ausnahme erwartet');
        } catch (WerkPlusApiException $e) {
            $this->assertSame('UNREACHABLE', $e->getErrorCode());
        }
        $this->assertSame('', $this->store()->getBinding('anna'));
    }

    public function testALateSeatMovedAnswerDoesNotDropTheNewSeat(): void {
        $this->giveSeat();
        $new = str_repeat('cd', 32);
        $this->client->method('seatToken')->willReturnCallback(function () use ($new): array {
            $this->userValues['anna/worktime/seat_ref'] = $new;
            throw new WerkPlusApiException('SEAT_MOVED');
        });

        $this->assertFalse($this->service()->refresh('anna'));
        $this->assertSame($new, $this->store()->getSeatRef('anna'));
    }

    #[DataProvider('endedCodes')]
    public function testANewPurchaseAfterAnEndedOneMakesNoneUncertainUntilTheBackendAnswers(string $code): void {
        $this->giveSeat();
        $this->store()->setAttempt('anna', self::NOW - 100, $code);
        $this->assertTrue($this->mobile()['canPurchase']);
        $this->client->method('binding')->willReturn(self::BINDING);
        $this->client->method('seatToken')->willReturnOnConsecutiveCalls(
            $this->throwException(new WerkPlusApiException('UNREACHABLE')),
            $this->throwException(new WerkPlusApiException($code)),
        );

        $this->service()->binding('anna');
        $this->assertFalse($this->service()->refresh('anna'));
        $status = $this->mobile();
        $this->assertSame('unreachable', $status['state']);
        $this->assertFalse($status['canPurchase']);
        $this->assertTrue($status['refreshDue']);

        $this->assertTrue($this->service()->refresh('anna'));
        $this->assertSame('none', $this->mobile()['state']);
        $this->assertTrue($this->mobile()['canPurchase']);
    }

    public function testAFailedBindingKeepsTheConfirmedEnd(): void {
        $this->giveSeat();
        $this->store()->setAttempt('anna', self::NOW - 100, 'SEAT_ENDED');
        $this->answerBindingWithError('UNREACHABLE');

        try {
            $this->service()->binding('anna');
            $this->fail('Ausnahme erwartet');
        } catch (WerkPlusApiException) {
        }
        $this->assertSame('none', $this->mobile()['state']);
    }

    private function answerBindingWithError(string $code): void {
        $this->client->method('binding')->willThrowException(new WerkPlusApiException($code));
    }

    public function testASecondSeatMovedAnswerIsPassedOn(): void {
        $this->client->method('binding')->willThrowException(new WerkPlusApiException('SEAT_MOVED'));

        $this->expectException(WerkPlusApiException::class);
        $this->service()->binding('anna');
    }

    /** @return array<string, array{string}> */
    public static function binderErrors(): array {
        return ['rate limit' => ['RATE_LIMITED'], 'store down' => ['STORE_UNAVAILABLE'], 'network' => ['UNREACHABLE'], 'server' => ['SERVER_ERROR']];
    }

    #[DataProvider('binderErrors')]
    public function testOtherBindingErrorsAreRethrownAndNothingIsDropped(string $code): void {
        $ref = $this->giveSeat();
        $this->giveToken();
        $this->client->method('binding')->willThrowException(new WerkPlusApiException($code));

        try {
            $this->service()->binding('anna');
            $this->fail('Ausnahme erwartet');
        } catch (WerkPlusApiException $e) {
            $this->assertSame($code, $e->getErrorCode());
        }
        $this->assertSame($ref, $this->store()->getSeatRef('anna'));
        $this->assertSame(self::BINDING, $this->store()->getBinding('anna'));
        $this->assertNotSame('', $this->store()->getToken('anna'));
    }

    public function testBindingNeverOverwritesAnUnknownFormat(): void {
        $this->userValues['anna/worktime/seat_ref'] = 'v2:neu';
        $this->client->expects($this->never())->method('binding');

        $this->expectException(SeatStoreException::class);
        try {
            $this->service()->binding('anna');
        } finally {
            $this->assertSame('v2:neu', $this->userValues['anna/worktime/seat_ref']);
        }
    }

    public function testTheBackendTimeBudgetOfBindingIsFiveSeconds(): void {
        $this->client->expects($this->once())->method('binding')->with($this->anything(), $this->anything(), 'worktime', 5)->willReturn(self::BINDING);

        $this->service()->binding('anna');
    }

    public function testTheRetryAfterSeatMovedOnlyGetsWhatIsLeftOfTheFiveSeconds(): void {
        $this->giveSeat();
        $timeouts = [];
        $this->client->method('binding')->willReturnCallback(function (string $u, string $r, string $a, int $timeout) use (&$timeouts): string {
            $timeouts[] = $timeout;
            $this->monotonic += 3.0;
            if (count($timeouts) === 1) {
                throw new WerkPlusApiException('SEAT_MOVED');
            }
            return self::BINDING;
        });

        $this->service()->binding('anna');

        $this->assertSame([5, 2], $timeouts);
    }

    public function testNoRetryIsMadeWhenTheBudgetIsUsedUp(): void {
        $this->giveSeat();
        $calls = 0;
        $this->client->method('binding')->willReturnCallback(function () use (&$calls): string {
            $calls++;
            $this->monotonic += 6;
            throw new WerkPlusApiException('SEAT_MOVED');
        });

        try {
            $this->service()->binding('anna');
            $this->fail('Ausnahme erwartet');
        } catch (WerkPlusApiException) {
            $this->assertSame(1, $calls);
        }
    }

    public function testBindingNeverWipesValuesInAnUnknownFormatAfterSeatMoved(): void {
        $this->giveSeat();
        $this->userValues['anna/worktime/seat_attempt'] = 'kaputt';
        $this->client->expects($this->never())->method('binding');

        try {
            $this->service()->binding('anna');
            $this->fail('Ausnahme erwartet');
        } catch (SeatStoreException) {
            $this->assertSame('kaputt', $this->userValues['anna/worktime/seat_attempt']);
        }
    }

    public function testAnUnknownFormatIsLoggedWithoutValues(): void {
        $this->giveSeat();
        $this->userValues['anna/worktime/seat_token'] = 'geheim-v2';

        $this->service()->refresh('anna');
        $this->mobile();

        $this->assertNotEmpty($this->logged);
        foreach ($this->logged as $line) {
            $this->assertStringNotContainsString('geheim-v2', $line);
        }
    }

    public function testRefreshReportsSettledWhenTheBackendConfirmedTheSeatOrThereIsNothingToAsk(): void {
        $this->assertTrue($this->service()->refresh('ben'));

        $this->giveSeat();
        $this->answerWithToken();
        $this->assertTrue($this->service()->refresh('anna'));
    }

    #[DataProvider('endedCodes')]
    public function testRefreshReportsSettledAfterAnEndedAnswer(string $code): void {
        $this->giveSeat();
        $this->answerWithError($code);

        $this->assertTrue($this->service()->refresh('anna'));
    }

    #[DataProvider('keepEverythingCodes')]
    public function testRefreshReportsUnsettledWhenTheBackendGaveNoAnswer(string $code): void {
        $this->giveSeat();
        $this->answerWithError($code);

        $this->assertFalse($this->service()->refresh('anna'));
    }

    public function testRefreshReportsUnsettledForARejectedTokenAnUnreadableStoreAndAnUnexpectedError(): void {
        $this->giveSeat('anna');
        $this->answerWithToken(['scope' => 'instance']);
        $this->assertFalse($this->service()->refresh('anna'));

        $this->userValues['anna/worktime/seat_ref'] = 'v2:x';
        $this->assertFalse($this->service()->refresh('anna'));
    }

    public function testRefreshReportsUnsettledOnAnUnexpectedError(): void {
        $this->giveSeat();
        $this->client->method('seatToken')->willThrowException(new \RuntimeException('boom'));

        $this->assertFalse($this->service()->refresh('anna'));
    }

    // refresh

    public function testARefreshFetchesTheTokenWithTheSeatRefAndAppInAtMostFiveSeconds(): void {
        $ref = $this->giveSeat();
        $this->client->expects($this->once())->method('seatToken')
            ->with(self::UUID, $ref, 'worktime', $this->callback(fn (int $t): bool => $t >= 1 && $t <= 5))
            ->willReturn(['token' => $this->seatJwt(), 'expiresAt' => 'e', 'graceUntil' => 'g']);

        $this->service()->refresh('anna');

        $this->assertSame($this->seatJwt(), $this->store()->getToken('anna'));
        $this->assertSame(['at' => self::NOW, 'code' => null], $this->store()->getAttempt('anna'));
    }

    public function testRefreshWithoutASeatDoesNothing(): void {
        $this->client->expects($this->never())->method('seatToken');

        $this->service()->refresh('anna');
        $this->store()->ensureSeatRef('anna');
        $this->service()->refresh('anna');

        $this->assertSame('', $this->store()->getToken('anna'));
    }

    public function testRefreshAfterSeatEndedIsNotHeldBackByTheOnceADayLimit(): void {
        $this->giveSeat();
        $this->store()->setAttempt('anna', self::NOW, 'SEAT_ENDED');
        $this->now = self::NOW + 600;
        $calls = 0;
        $this->client->method('seatToken')->willReturnCallback(function () use (&$calls): array {
            $calls++;
            return ['token' => $this->seatJwt(), 'expiresAt' => 'e', 'graceUntil' => 'g'];
        });

        $this->assertFalse($this->mobile()['refreshDue']);
        $this->service()->refresh('anna');

        $this->assertSame(1, $calls);
        $this->assertSame('store', $this->mobile()['state']);
    }

    public function testRefreshAfterSeatEmptyIsNotHeldBackByTheOnceADayLimit(): void {
        $this->giveSeat();
        $this->store()->setAttempt('anna', self::NOW, 'SEAT_EMPTY');
        $this->now = self::NOW + 60;
        $this->client->expects($this->once())->method('seatToken')->willReturn(['token' => $this->seatJwt(), 'expiresAt' => 'e', 'graceUntil' => 'g']);

        $this->service()->refresh('anna');

        $this->assertSame('store', $this->mobile()['state']);
    }

    public function testAFreshTokenIsStillRenewedOnAnExplicitRefresh(): void {
        $this->giveSeat();
        $this->giveToken();
        $this->now = self::NOW + 60;
        $this->client->expects($this->once())->method('seatToken')->willReturn(['token' => $this->seatJwt(['iat' => $this->now, 'nbf' => $this->now]), 'expiresAt' => 'e', 'graceUntil' => 'g']);

        $this->service()->refresh('anna');
    }

    /** @return array<string, array{string}> */
    public static function endedCodes(): array {
        return ['SEAT_ENDED' => ['SEAT_ENDED'], 'SEAT_EMPTY' => ['SEAT_EMPTY']];
    }

    public function testRefreshReportsSettledAfterSeatMoved(): void {
        $this->giveSeat();
        $this->answerWithError('SEAT_MOVED');

        $this->assertTrue($this->service()->refresh('anna'));
    }

    #[DataProvider('endedCodes')]
    public function testAnEndedAnswerDeletesTheTokenKeepsTheSeatAndMakesNoneCertain(string $code): void {
        $ref = $this->giveSeat();
        $this->giveToken();
        $this->answerWithError($code);

        $this->service()->refresh('anna');

        $this->assertSame('', $this->store()->getToken('anna'));
        $this->assertSame($ref, $this->store()->getSeatRef('anna'));
        $this->assertSame(self::BINDING, $this->store()->getBinding('anna'));
        $this->assertSame(['at' => self::NOW, 'code' => $code], $this->store()->getAttempt('anna'));
        $status = $this->mobile();
        $this->assertSame('none', $status['state']);
        $this->assertTrue($status['canPurchase']);
        $this->assertFalse($status['refreshDue']);
    }

    #[DataProvider('endedCodes')]
    public function testTheOnceADayLimitEndsAfterADay(string $code): void {
        $this->giveSeat();
        $this->answerWithError($code);
        $this->service()->refresh('anna');

        $this->now = self::NOW + 86400 - 1;
        $this->assertFalse($this->mobile()['refreshDue']);
        $this->now = self::NOW + 86400;
        $this->assertTrue($this->mobile()['refreshDue']);
    }

    public function testSeatMovedDropsRefBindingTokenAndAttempt(): void {
        $this->giveSeat();
        $this->giveToken();
        $this->store()->setAttempt('anna', self::NOW - 5, 'SEAT_ENDED');
        $this->answerWithError('SEAT_MOVED');

        $this->service()->refresh('anna');

        $this->assertSame([], $this->userValues);
        $this->assertSame('none', $this->mobile()['state']);
    }

    /** @return array<string, array{string}> */
    public static function keepEverythingCodes(): array {
        return ['rate limit' => ['RATE_LIMITED'], 'store down' => ['STORE_UNAVAILABLE'], 'network' => ['UNREACHABLE'], 'server' => ['SERVER_ERROR'], 'bad answer' => ['INVALID_RESPONSE'], 'bad request' => ['REQUEST_INVALID']];
    }

    #[DataProvider('keepEverythingCodes')]
    public function testOtherFailuresKeepEverythingAndAreNotRemembered(string $code): void {
        $ref = $this->giveSeat();
        $jwt = $this->giveToken();
        $this->store()->setAttempt('anna', self::NOW - 100, 'SEAT_ENDED');
        $this->answerWithError($code);

        $this->service()->refresh('anna');

        $this->assertSame($jwt, $this->store()->getToken('anna'));
        $this->assertSame($ref, $this->store()->getSeatRef('anna'));
        $this->assertSame(['at' => self::NOW - 100, 'code' => 'SEAT_ENDED'], $this->store()->getAttempt('anna'));
    }

    public function testAnUnansweredRefreshAfterAnEndedAnswerStaysNone(): void {
        $this->giveSeat();
        $this->store()->setAttempt('anna', self::NOW - 3 * 86400, 'SEAT_ENDED');
        $this->answerWithError('UNREACHABLE');

        $this->service()->refresh('anna');

        $this->assertSame('none', $this->mobile()['state']);
    }

    public function testAnUnansweredRefreshWithoutAnyAnswerYetIsUnreachableAndNeverNone(): void {
        $this->giveSeat();
        $this->answerWithError('UNREACHABLE');

        $this->service()->refresh('anna');

        $status = $this->mobile();
        $this->assertSame('unreachable', $status['state']);
        $this->assertFalse($status['canPurchase']);
        $this->assertTrue($status['refreshDue']);
    }

    public function testRefreshNeverThrows(): void {
        $this->giveSeat();
        $this->client->method('seatToken')->willThrowException(new \RuntimeException('boom'));

        $this->service()->refresh('anna');

        $this->assertNotEmpty($this->logged);
    }

    public function testRefreshNeverOverwritesAnUnknownFormatAndSaysSo(): void {
        $this->giveSeat();
        $this->userValues['anna/worktime/seat_attempt'] = 'kaputt';
        $this->client->expects($this->never())->method('seatToken');

        $this->service()->refresh('anna');

        $this->assertSame('kaputt', $this->userValues['anna/worktime/seat_attempt']);
    }

    public function testATokenTheVerifierRefusesIsNotStoredAndIsRememberedAsRejected(): void {
        $this->giveSeat();
        $this->answerWithToken(['features' => ['wt_mobile', 'pw_mobile']]);

        $this->service()->refresh('anna');

        $this->assertSame('', $this->store()->getToken('anna'));
        $this->assertSame(['at' => self::NOW, 'code' => MobileStatusResolver::TOKEN_REJECTED], $this->store()->getAttempt('anna'));
        $this->assertSame('unreachable', $this->mobile()['state']);
        $this->assertNotEmpty($this->logged);
    }

    public function testAProjektwerkTokenFromTheBackendIsRefused(): void {
        $this->giveSeat();
        $this->answerWithToken(['app' => 'projektwerk', 'features' => ['pw_mobile']]);

        $this->service()->refresh('anna');

        $this->assertSame('', $this->store()->getToken('anna'));
    }

    public function testACompanyTokenAnsweredAsSeatTokenIsRefused(): void {
        $this->giveSeat();
        $this->client->method('seatToken')->willReturn(['token' => $this->token($this->claims()), 'expiresAt' => 'e', 'graceUntil' => 'g']);

        $this->service()->refresh('anna');

        $this->assertSame('', $this->store()->getToken('anna'));
        $this->assertSame(MobileStatusResolver::TOKEN_REJECTED, $this->store()->getAttempt('anna')['code']);
    }

    public function testARejectedAnswerKeepsTheStoredGoodToken(): void {
        $this->giveSeat();
        $jwt = $this->giveToken();
        $this->answerWithToken(['scope' => 'instance']);

        $this->service()->refresh('anna');

        $this->assertSame($jwt, $this->store()->getToken('anna'));
    }

    public function testAnOlderTokenNeverReplacesANewerOne(): void {
        $this->giveSeat();
        $newer = $this->giveToken('anna', ['iat' => self::NOW + 100, 'nbf' => self::NOW + 100]);
        $this->now = self::NOW + 100;
        $this->answerWithToken(['iat' => self::NOW, 'nbf' => self::NOW]);

        $this->service()->refresh('anna');

        $this->assertSame($newer, $this->store()->getToken('anna'));
    }

    public function testANewerTokenReplacesTheOldOne(): void {
        $this->giveSeat();
        $this->giveToken();
        $this->now = self::NOW + 3600;
        $newer = $this->seatJwt(['iat' => $this->now, 'nbf' => $this->now]);
        $this->client->method('seatToken')->willReturn(['token' => $newer, 'expiresAt' => 'e', 'graceUntil' => 'g']);

        $this->service()->refresh('anna');

        $this->assertSame($newer, $this->store()->getToken('anna'));
    }

    public function testNoSecretReachesTheLogs(): void {
        $ref = $this->giveSeat();
        $jwt = $this->seatJwt(['features' => ['wt_mobile', 'pw_mobile']]);
        $this->client->method('seatToken')->willReturn(['token' => $jwt, 'expiresAt' => 'e', 'graceUntil' => 'g']);

        $this->service()->refresh('anna');

        foreach ($this->logged as $line) {
            $this->assertStringNotContainsString($ref, $line);
            $this->assertStringNotContainsString($jwt, $line);
        }
    }

    public function testResetRemovesEverythingEvenValuesInAnUnknownFormat(): void {
        $this->giveSeat();
        $this->userValues['anna/worktime/seat_token'] = '{"v":2}';

        $this->service()->reset('anna');

        $this->assertSame([], $this->userValues);
        $this->assertSame('none', $this->mobile()['state']);
    }

    // trial and companies

    public function testASeatTrialEndsAtItsExpiryWithoutGrace(): void {
        $this->giveSeat();
        $this->giveToken('anna', ['state' => 'trial', 'exp' => self::NOW + 86400, 'seatGraceUntil' => self::NOW + 86400, 'periodEnd' => self::NOW + 14 * 86400]);

        $this->now = self::NOW + 86400 - 1;
        $this->assertSame('trial', $this->mobile()['state']);
        $this->now = self::NOW + 86400;
        $status = $this->mobile();
        $this->assertFalse($status['access']);
        $this->assertSame('unreachable', $status['state']);
    }

    public function testACompanyUnreachableDoesNotHideAStoreSeat(): void {
        $this->giveSeat();
        $this->giveToken();

        $this->assertSame('store', $this->mobile('anna', CompanyBasis::unreachable())['state']);
    }
}
