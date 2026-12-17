<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\License\Seat;

use OCA\WorkTime\License\InvalidTokenException;
use OCA\WorkTime\License\Seat\SeatToken;
use OCA\WorkTime\Tests\Unit\License\TraceStrings;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class SeatTokenVerifierTest extends TestCase {
    use SeatTokenFactory;
    use TraceStrings;

    private function verify(#[\SensitiveParameter] string $jwt, string $binding = self::BINDING): SeatToken {
        return $this->seatVerifier()->verify($jwt, self::UUID, self::NOW, $binding);
    }

    public function testAValidTokenIsReadIntoItsClaims(): void {
        $token = $this->verify($this->seatJwt());

        $this->assertSame(self::BINDING, $token->binding);
        $this->assertSame('store', $token->kind);
        $this->assertSame(self::NOW, $token->issuedAt);
        $this->assertSame(self::NOW + 7 * 86400, $token->expiresAt);
        $this->assertSame(self::NOW + 30 * 86400, $token->periodEnd);
        $this->assertSame(self::NOW + 10 * 86400, $token->graceUntil);
        $this->assertFalse($token->billingIssue);
    }

    public function testBillingIssueIsReadAndDefaultsToFalse(): void {
        $this->assertTrue($this->verify($this->seatJwt(['billingIssue' => true]))->billingIssue);
        $this->assertFalse($this->verify($this->seatJwt(['billingIssue' => null]))->billingIssue);
    }

    public function testTheTokenIsValidUntilExpiryThenInGraceThenExpired(): void {
        $token = $this->verify($this->seatJwt());

        $this->assertSame(SeatToken::STATE_VALID, $token->stateAt(self::NOW + 7 * 86400 - 1));
        $this->assertSame(SeatToken::STATE_GRACE, $token->stateAt(self::NOW + 7 * 86400));
        $this->assertSame(SeatToken::STATE_GRACE, $token->stateAt(self::NOW + 10 * 86400 - 1));
        $this->assertSame(SeatToken::STATE_EXPIRED, $token->stateAt(self::NOW + 10 * 86400));
    }

    public function testExpiryNeverReachesPastThePeriodEnd(): void {
        $token = $this->verify($this->seatJwt(['periodEnd' => self::NOW + 2 * 86400]));

        $this->assertSame(self::NOW + 2 * 86400, $token->expiresAt);
    }

    public function testGraceNeverReachesPastThreeDaysAfterThePeriodEnd(): void {
        $token = $this->verify($this->seatJwt([
            'periodEnd' => self::NOW + 5 * 86400,
            'exp' => self::NOW + 7 * 86400,
            'seatGraceUntil' => self::NOW + 20 * 86400,
        ]));

        $this->assertSame(self::NOW + 8 * 86400, $token->graceUntil);
    }

    public function testGraceNeverReachesPastThreeDaysAfterExpiry(): void {
        $token = $this->verify($this->seatJwt(['seatGraceUntil' => self::NOW + 29 * 86400]));

        $this->assertSame(self::NOW + 10 * 86400, $token->graceUntil);
    }

    public function testATrialSeatWithoutGraceHasNoAccessAfterExpiry(): void {
        $token = $this->verify($this->seatJwt(['state' => 'trial', 'exp' => self::NOW + 86400, 'seatGraceUntil' => self::NOW + 86400]));

        $this->assertTrue($token->isUsableAt(self::NOW + 86399));
        $this->assertFalse($token->isUsableAt(self::NOW + 86400));
    }

    public function testAStoreTrialKeepsTheGraceTheTokenClaimsUpToThreeDays(): void {
        $token = $this->verify($this->seatJwt(['state' => 'trial', 'exp' => self::NOW + 86400, 'seatGraceUntil' => self::NOW + 4 * 86400, 'periodEnd' => self::NOW + 14 * 86400]));

        $this->assertSame(self::NOW + 4 * 86400, $token->graceUntil);
        $this->assertTrue($token->isUsableAt(self::NOW + 2 * 86400));
    }

    public function testATestSeatHasNoGraceBecauseItsTokenSaysSo(): void {
        $token = $this->verify($this->seatJwt(['state' => 'trial', 'exp' => self::NOW + 86400, 'seatGraceUntil' => self::NOW + 86400, 'periodEnd' => self::NOW + 14 * 86400]));

        $this->assertFalse($token->isUsableAt(self::NOW + 86400));
    }

    /** @return array<string, array{string, string, string, string, int, int}> */
    public static function backendExamples(): array {
        return [
            'worktime store' => ['store-token-payload.json', 'worktime', 'wt_mobile', 'store', 1798020000, 1798279200],
            'worktime existing' => ['store-token-payload-existing.json', 'worktime', 'wt_mobile', 'existing', 1798020000, 1798279200],
        ];
    }

    #[DataProvider('backendExamples')]
    public function testTheBackendsExamplePayloadIsAccepted(string $file, string $app, string $flag, string $kind, int $exp, int $grace): void {
        $claims = json_decode((string)file_get_contents(__DIR__ . '/fixtures/' . $file), true, 512, JSON_THROW_ON_ERROR);
        $verifier = new \OCA\WorkTime\License\Seat\SeatTokenVerifier($app, $flag, true, [self::TEST_KID => self::testKey()['public']]);

        $token = $verifier->verify($this->token($claims), $claims['sub'], $claims['iat'] + 60, $claims['seat']);

        $this->assertSame($kind, $token->kind);
        $this->assertSame($exp, $token->expiresAt);
        $this->assertSame($grace, $token->graceUntil);
    }

    public function testTheBackendsProjektwerkExampleIsAcceptedByProjektwerkAndRefusedByWorktime(): void {
        $claims = json_decode((string)file_get_contents(__DIR__ . '/fixtures/store-token-payload-projektwerk.json'), true, 512, JSON_THROW_ON_ERROR);
        $jwt = $this->token($claims);
        $keys = [self::TEST_KID => self::testKey()['public']];

        $token = (new \OCA\WorkTime\License\Seat\SeatTokenVerifier('projektwerk', 'pw_mobile', false, $keys))->verify($jwt, $claims['sub'], $claims['iat'] + 60, $claims['seat']);
        $this->assertSame('trial', $token->kind);
        $this->assertSame($claims['seatGraceUntil'], $token->graceUntil);

        $this->expectException(InvalidTokenException::class);
        (new \OCA\WorkTime\License\Seat\SeatTokenVerifier('worktime', 'wt_mobile', true, $keys))->verify($jwt, $claims['sub'], $claims['iat'] + 60, $claims['seat']);
    }

    public function testTheBackendsWorktimeExampleWithoutScopeOrWithAnotherScopeIsRefused(): void {
        $claims = json_decode((string)file_get_contents(__DIR__ . '/fixtures/store-token-payload.json'), true, 512, JSON_THROW_ON_ERROR);
        $verifier = new \OCA\WorkTime\License\Seat\SeatTokenVerifier('worktime', 'wt_mobile', true, [self::TEST_KID => self::testKey()['public']]);
        foreach ([null, 'instance', 'user_or_solo'] as $scope) {
            $changed = $scope === null ? array_diff_key($claims, ['scope' => 1]) : ['scope' => $scope] + $claims;
            try {
                $verifier->verify($this->token($changed), $claims['sub'], $claims['iat'] + 60, $claims['seat']);
                $this->fail('Ausnahme erwartet');
            } catch (InvalidTokenException) {
                $this->addToAssertionCount(1);
            }
        }
    }

    public function testAStoreSeatKeepsItsGraceUpToThreeDays(): void {
        $token = $this->verify($this->seatJwt(['exp' => self::NOW + 86400, 'seatGraceUntil' => self::NOW + 4 * 86400, 'periodEnd' => self::NOW + 14 * 86400]));

        $this->assertSame(self::NOW + 4 * 86400, $token->graceUntil);
    }

    public function testExpiryNeverReachesPastSevenDaysAfterIssue(): void {
        $token = $this->verify($this->seatJwt(['exp' => self::NOW + 30 * 86400, 'periodEnd' => self::NOW + 60 * 86400, 'seatGraceUntil' => self::NOW + 33 * 86400]));

        $this->assertSame(self::NOW + 7 * 86400, $token->expiresAt);
        $this->assertSame(self::NOW + 10 * 86400, $token->graceUntil);
    }

    public function testExistingIsAcceptedOnlyWhereTheAppAllowsIt(): void {
        $this->assertSame('existing', $this->verify($this->seatJwt(['state' => 'existing']))->kind);

        $this->expectException(InvalidTokenException::class);
        $this->projektwerkVerifier()->verify($this->seatJwt(['app' => 'projektwerk', 'features' => ['pw_mobile'], 'state' => 'existing']), self::UUID, self::NOW, self::BINDING);
    }

    public function testTheBindingMustMatchTheStoredOne(): void {
        $this->expectException(InvalidTokenException::class);
        $this->expectExceptionMessage('Token gehoert zu einer anderen Bindung');
        $this->verify($this->seatJwt(), '11111111-2222-4333-8444-555555555555');
    }

    public function testWithoutAStoredBindingNoTokenIsValid(): void {
        $this->expectException(InvalidTokenException::class);
        $this->verify($this->seatJwt(), '');
    }

    public function testAGenuineProjektwerkTokenDoesNotOpenWorktime(): void {
        $jwt = $this->seatJwt(['app' => 'projektwerk', 'features' => ['pw_mobile']]);
        $this->assertSame('store', $this->projektwerkVerifier()->verify($jwt, self::UUID, self::NOW, self::BINDING)->kind);

        $this->expectException(InvalidTokenException::class);
        $this->verify($jwt);
    }

    public function testAGenuineWorktimeTokenDoesNotOpenProjektwerk(): void {
        $this->expectException(InvalidTokenException::class);
        $this->projektwerkVerifier()->verify($this->seatJwt(), self::UUID, self::NOW, self::BINDING);
    }

    public function testACompanyTokenIsRefusedByTheSeatVerifier(): void {
        $this->expectException(InvalidTokenException::class);
        $this->expectExceptionMessage('Falsche Zielgruppe');
        $this->verify($this->token($this->claims()));
    }

    public function testASeatTokenIsRefusedByTheCompanyVerifier(): void {
        $this->expectException(InvalidTokenException::class);
        $this->expectExceptionMessage('Falsche Zielgruppe');
        $this->verifier()->verify($this->seatJwt(), self::UUID, self::NOW);
    }

    public function testASeatTokenWithEveryCompanyClaimAddedIsStillRefusedByTheCompanyVerifier(): void {
        $this->expectException(InvalidTokenException::class);
        $this->verifier()->verify($this->seatJwt(['tier' => 'werkplus', 'graceUntil' => self::NOW + 44 * 86400]), self::UUID, self::NOW);
    }

    public function testAnAudienceListIsRefusedEvenWithTheSeatAudienceInIt(): void {
        foreach ([['werkplus-seat'], ['werkplus-seat', 'werkplus']] as $aud) {
            try {
                $this->verify($this->seatJwt(['aud' => $aud]));
                $this->fail('Ausnahme erwartet');
            } catch (InvalidTokenException) {
                $this->addToAssertionCount(1);
            }
        }
    }

    /** @return array<string, array{array<string, mixed>, string}> */
    public static function invalidClaims(): array {
        return [
            'wrong issuer' => [['iss' => 'https://evil.example'], 'Falscher Aussteller'],
            'other installation' => [['sub' => '11111111-2222-5333-8444-555555555555'], 'Token gehoert zu einer anderen Installation'],
            'no seat' => [['seat' => null], 'Anspruch seat fehlt'],
            'seat not a uuid' => [['seat' => 'nicht-eine-uuid'], 'Anspruch seat fehlt'],
            'seat is a number' => [['seat' => 7], 'Anspruch seat fehlt'],
            'other binding' => [['seat' => '11111111-2222-4333-8444-555555555555'], 'Token gehoert zu einer anderen Bindung'],
            'no app' => [['app' => null], 'Token gehoert zu einer anderen App'],
            'other app' => [['app' => 'projektwerk'], 'Token gehoert zu einer anderen App'],
            'scope instance' => [['scope' => 'instance'], 'Unbekannte Reichweite'],
            'scope user_or_solo' => [['scope' => 'user_or_solo'], 'Unbekannte Reichweite'],
            'no scope' => [['scope' => null], 'Unbekannte Reichweite'],
            'tier claim' => [['tier' => 'werkplus'], 'Unerlaubter Anspruch: tier'],
            'graceUntil claim' => [['graceUntil' => self::NOW + 1], 'Unerlaubter Anspruch: graceUntil'],
            'soloFeatures claim' => [['soloFeatures' => ['wt_mobile']], 'Unerlaubter Anspruch: soloFeatures'],
            'issued in the future' => [['iat' => self::NOW + 3600, 'nbf' => self::NOW], 'Token ist noch nicht gueltig'],
            'not yet valid' => [['nbf' => self::NOW + 3600], 'Token ist noch nicht gueltig'],
            'exp missing' => [['exp' => null], 'Anspruch fehlt oder ist keine Zahl: exp'],
            'iat is text' => [['iat' => 'heute'], 'Anspruch fehlt oder ist keine Zahl: iat'],
            'periodEnd missing' => [['periodEnd' => null], 'Anspruch fehlt oder ist keine Zahl: periodEnd'],
            'seatGraceUntil missing' => [['seatGraceUntil' => null], 'Anspruch fehlt oder ist keine Zahl: seatGraceUntil'],
            'unknown state' => [['state' => 'werkplus'], 'Unbekannter Zustand'],
            'features not a list' => [['features' => ['a' => 'wt_mobile']], 'features ist keine Liste'],
            'features is text' => [['features' => 'wt_mobile'], 'features ist keine Liste'],
            'features empty' => [['features' => []], 'features nennt nicht genau das eigene Flag'],
            'other flag' => [['features' => ['pw_mobile']], 'features nennt nicht genau das eigene Flag'],
            'two flags' => [['features' => ['wt_mobile', 'pw_mobile']], 'features nennt nicht genau das eigene Flag'],
            'own flag twice' => [['features' => ['wt_mobile', 'wt_mobile']], 'features nennt nicht genau das eigene Flag'],
            'flag is a number' => [['features' => [3]], 'features nennt nicht genau das eigene Flag'],
            'billingIssue is text' => [['billingIssue' => 'ja'], 'billingIssue ist kein Wahrheitswert'],
        ];
    }

    /** @param array<string, mixed> $overrides */
    #[DataProvider('invalidClaims')]
    public function testAnInvalidClaimIsRefused(array $overrides, string $message): void {
        try {
            $this->verify($this->seatJwt($overrides));
            $this->fail('Ausnahme erwartet');
        } catch (InvalidTokenException $e) {
            $this->assertSame($message, $e->getMessage());
        }
    }

    public function testASignatureFromAnotherKeyIsRefused(): void {
        $this->expectException(InvalidTokenException::class);
        $this->expectExceptionMessage('Signatur ungueltig');
        $this->verify($this->token($this->seatClaims(), [], self::foreignKey()['private']));
    }

    public function testAnUnknownKeyIdIsRefused(): void {
        $this->expectException(InvalidTokenException::class);
        $this->expectExceptionMessage('Unbekannte Key-ID');
        $this->verify($this->token($this->seatClaims(), ['kid' => 'andere']));
    }

    public function testTheAlgorithmIsFixedToRs256EvenWhenTheHeaderSaysNone(): void {
        $parts = explode('.', $this->token($this->seatClaims(), ['alg' => 'none']));

        $this->expectException(InvalidTokenException::class);
        $this->verify($parts[0] . '.' . $parts[1] . '.');
    }

    public function testMalformedTokensAreRefused(): void {
        foreach (['', 'a.b', 'a.b.c.d', 'a.b.!!', "a.b.\n"] as $jwt) {
            try {
                $this->verify($jwt);
                $this->fail('Ausnahme erwartet fuer: ' . $jwt);
            } catch (InvalidTokenException) {
                $this->addToAssertionCount(1);
            }
        }
    }

    public function testARejectedTokenNeverAppearsInTheTrace(): void {
        $parts = explode('.', $this->token($this->seatClaims(), [], self::foreignKey()['private']));
        foreach ([implode('.', $parts), $parts[0] . '.!!.' . $parts[2]] as $jwt) {
            try {
                $this->verify($jwt);
                $this->fail('Ausnahme erwartet');
            } catch (InvalidTokenException $e) {
                foreach ($parts as $part) {
                    self::assertNotInTrace($part, $e);
                }
            }
        }
    }

    public function testAnEmptyInstanceUuidNeverMatches(): void {
        $this->expectException(InvalidTokenException::class);
        $this->seatVerifier()->verify($this->seatJwt(), '', self::NOW, self::BINDING);
    }
}
