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

    private function verify(#[\SensitiveParameter] string $jwt, ?string $binding = null): SeatToken {
        return $this->seatVerifier()->verify($jwt, self::UUID, self::NOW, $binding);
    }

    public function testAValidTokenIsReadIntoItsClaims(): void {
        $token = $this->verify($this->seatJwt());

        $this->assertSame(self::BINDING, $token->binding);
        $this->assertSame('user_or_solo', $token->scope);
        $this->assertSame('store', $token->state);
        $this->assertSame(['wt_mobile', 'pw_mobile'], $token->features);
        $this->assertSame(['wt_mobile', 'pw_mobile', 'api_keys', 'kontingent'], $token->soloFeatures);
        $this->assertSame(self::NOW, $token->issuedAt);
        $this->assertSame(self::NOW + 7 * 86400, $token->expiresAt);
        $this->assertSame(self::NOW + 30 * 86400, $token->periodEnd);
        $this->assertSame(self::NOW + 10 * 86400, $token->graceUntil);
        $this->assertFalse($token->billingIssue);
    }

    public function testSoloFeaturesAreEmptyWhenTheScopeIsUserOnly(): void {
        $token = $this->verify($this->seatJwt(['scope' => 'user', 'soloFeatures' => null]));

        $this->assertSame([], $token->soloFeatures);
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

    public function testGraceNeverReachesPastThreeDaysAfterThePeriodEnd(): void {
        $token = $this->verify($this->seatJwt([
            'periodEnd' => self::NOW + 8 * 86400,
            'seatGraceUntil' => self::NOW + 20 * 86400,
        ]));

        $this->assertSame(self::NOW + 11 * 86400, $token->graceUntil);
    }

    public function testTheBindingIsCheckedWhenTheCallerKnowsIt(): void {
        $this->assertSame(self::BINDING, $this->verify($this->seatJwt(), self::BINDING)->binding);

        $this->expectException(InvalidTokenException::class);
        $this->verify($this->seatJwt(), '11111111-2222-4333-8444-555555555555');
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
        $jwt = $this->seatJwt(['tier' => 'werkplus', 'graceUntil' => self::NOW + 44 * 86400]);

        $this->expectException(InvalidTokenException::class);
        $this->verifier()->verify($jwt, self::UUID, self::NOW);
    }

    public function testAnAudienceListIsRefusedEvenWhenItContainsTheSeatAudience(): void {
        $this->expectException(InvalidTokenException::class);
        $this->verify($this->seatJwt(['aud' => ['werkplus-seat']]));
    }

    public function testAnAudienceListWithTheCompanyAudienceIsRefused(): void {
        $this->expectException(InvalidTokenException::class);
        $this->verify($this->seatJwt(['aud' => ['werkplus-seat', 'werkplus']]));
    }

    /** @return array<string, array{array<string, mixed>, string}> */
    public static function invalidClaims(): array {
        return [
            'wrong issuer' => [['iss' => 'https://evil.example'], 'Falscher Aussteller'],
            'other installation' => [['sub' => '11111111-2222-5333-8444-555555555555'], 'Token gehoert zu einer anderen Installation'],
            'no seat' => [['seat' => null], 'Anspruch seat fehlt'],
            'seat not a uuid' => [['seat' => 'nicht-eine-uuid'], 'Anspruch seat fehlt'],
            'seat is a number' => [['seat' => 7], 'Anspruch seat fehlt'],
            'not yet valid' => [['nbf' => self::NOW + 3600], 'Token ist noch nicht gueltig'],
            'exp missing' => [['exp' => null], 'Anspruch fehlt oder ist keine Zahl: exp'],
            'iat is text' => [['iat' => 'heute'], 'Anspruch fehlt oder ist keine Zahl: iat'],
            'periodEnd missing' => [['periodEnd' => null], 'Anspruch fehlt oder ist keine Zahl: periodEnd'],
            'seatGraceUntil missing' => [['seatGraceUntil' => null], 'Anspruch fehlt oder ist keine Zahl: seatGraceUntil'],
            'unknown state' => [['state' => 'werkplus'], 'Unbekannter Zustand'],
            'unknown scope' => [['scope' => 'galaxy'], 'Unbekannte Reichweite'],
            'features not a list' => [['features' => ['a' => 'wt_mobile']], 'features ist keine Liste'],
            'features with a non-name' => [['features' => ['wt_mobile', 3]], 'features enthaelt einen Nicht-Namen'],
            'soloFeatures not a list' => [['soloFeatures' => 'alles'], 'soloFeatures ist keine Liste'],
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
        $jwt = $this->token($this->seatClaims(), [], self::foreignKey()['private']);

        $this->expectException(InvalidTokenException::class);
        $this->expectExceptionMessage('Signatur ungueltig');
        $this->verify($jwt);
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
        $this->seatVerifier()->verify($this->seatJwt(), '', self::NOW);
    }
}
