<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\License\Seat;

use OCA\WorkTime\License\Seat\CompanyBasis;
use OCA\WorkTime\License\Seat\MobileStatusResolver;
use OCA\WorkTime\License\Seat\SeatContext;
use OCA\WorkTime\License\Seat\SeatToken;
use PHPUnit\Framework\TestCase;

class MobileStatusResolverTest extends TestCase {
    use SeatTokenFactory;

    private function seat(array $overrides = [], int $issuedAt = self::NOW): SeatToken {
        return $this->seatVerifier()->verify($this->seatJwt($overrides), self::UUID, $issuedAt, self::BINDING);
    }

    private function context(?SeatToken $token = null, bool $binding = true, ?string $code = null, ?int $at = null, bool $unreadable = false): SeatContext {
        return new SeatContext($token, $binding, $code, $at, $unreadable);
    }

    private function resolve(?CompanyBasis $company = null, ?SeatContext $seat = null, bool $guest = false, int $now = self::NOW): array {
        return (new MobileStatusResolver())->resolve($company ?? CompanyBasis::none(), $seat ?? SeatContext::none(), $now, $guest);
    }

    private function iso(int $time): string {
        return gmdate('Y-m-d\TH:i:s\Z', $time);
    }

    public function testWithoutASeatAndWithoutALicenceItIsNoneAndTheUserMayBuy(): void {
        $this->assertSame([
            'contract' => 1, 'access' => false, 'state' => 'none', 'via' => null, 'until' => null,
            'billingIssue' => false, 'storeActive' => false, 'canPurchase' => true, 'refreshDue' => false,
        ], $this->resolve());
    }

    public function testAPaidCompanyLicenceIsWerkplusWithItsEndDate(): void {
        $this->assertSame([
            'contract' => 1, 'access' => true, 'state' => 'werkplus', 'via' => 'instance', 'until' => $this->iso(self::NOW + 90 * 86400),
            'billingIssue' => false, 'storeActive' => false, 'canPurchase' => false, 'refreshDue' => false,
        ], $this->resolve(CompanyBasis::paid(self::NOW + 90 * 86400)));
    }

    public function testAPaidCompanyLicenceWithoutAnEndDateHasNoUntil(): void {
        $this->assertNull($this->resolve(CompanyBasis::paid(null))['until']);
    }

    public function testAStoreSeatIsStoreWithThePeriodEnd(): void {
        $this->assertSame([
            'contract' => 1, 'access' => true, 'state' => 'store', 'via' => 'store', 'until' => $this->iso(self::NOW + 30 * 86400),
            'billingIssue' => false, 'storeActive' => true, 'canPurchase' => false, 'refreshDue' => false,
        ], $this->resolve(null, $this->context($this->seat())));
    }

    public function testABillingIssueIsReported(): void {
        $status = $this->resolve(null, $this->context($this->seat(['billingIssue' => true])));

        $this->assertTrue($status['billingIssue']);
        $this->assertTrue($status['access']);
    }

    public function testAnExistingUserIsExistingWithoutAnEndDate(): void {
        $status = $this->resolve(null, $this->context($this->seat(['state' => 'existing'])));

        $this->assertSame('existing', $status['state']);
        $this->assertTrue($status['access']);
        $this->assertNull($status['until']);
        $this->assertFalse($status['storeActive']);
        $this->assertFalse($status['canPurchase']);
    }

    public function testAStoreTrialIsTrialViaStoreAndMayNotBuyAgain(): void {
        $status = $this->resolve(null, $this->context($this->seat(['state' => 'trial', 'periodEnd' => self::NOW + 14 * 86400])));

        $this->assertSame('trial', $status['state']);
        $this->assertSame('store', $status['via']);
        $this->assertSame($this->iso(self::NOW + 14 * 86400), $status['until']);
        $this->assertTrue($status['storeActive']);
        $this->assertFalse($status['canPurchase']);
    }

    public function testTheInstanceTrialIsTrialViaInstanceAndMayBuy(): void {
        $status = $this->resolve(CompanyBasis::trial(self::NOW + 20 * 86400));

        $this->assertSame('trial', $status['state']);
        $this->assertSame('instance', $status['via']);
        $this->assertSame($this->iso(self::NOW + 20 * 86400), $status['until']);
        $this->assertTrue($status['access']);
        $this->assertTrue($status['canPurchase']);
    }

    public function testTheLongerTrialWinsAndTheStoreWinsATie(): void {
        $store = $this->context($this->seat(['state' => 'trial', 'periodEnd' => self::NOW + 14 * 86400]));

        $this->assertSame('instance', $this->resolve(CompanyBasis::trial(self::NOW + 20 * 86400), $store)['via']);
        $this->assertSame('store', $this->resolve(CompanyBasis::trial(self::NOW + 14 * 86400), $store)['via']);
        $this->assertSame('store', $this->resolve(CompanyBasis::trial(self::NOW + 5 * 86400), $store)['via']);
    }

    public function testAnInstanceTrialWithAStoreSeatKeepsTheStoreSubscriptionActive(): void {
        $status = $this->resolve(CompanyBasis::trial(self::NOW + 20 * 86400), $this->context($this->seat(['state' => 'trial', 'periodEnd' => self::NOW + 14 * 86400])));

        $this->assertTrue($status['storeActive']);
        $this->assertTrue($status['canPurchase']);
    }

    public function testTheOrderIsWerkplusThenStoreThenExistingThenTrialThenGuest(): void {
        $store = $this->context($this->seat());
        $existing = $this->context($this->seat(['state' => 'existing']));

        $this->assertSame('werkplus', $this->resolve(CompanyBasis::paid(null), $store, true)['state']);
        $this->assertSame('store', $this->resolve(CompanyBasis::trial(self::NOW + 99 * 86400), $store, true)['state']);
        $this->assertSame('existing', $this->resolve(CompanyBasis::trial(self::NOW + 99 * 86400), $existing, true)['state']);
        $this->assertSame('trial', $this->resolve(CompanyBasis::trial(self::NOW + 99 * 86400), null, true)['state']);
        $this->assertSame('guest', $this->resolve(null, null, true)['state']);
    }

    public function testWerkplusNextToAStoreSubscriptionSaysItIsNoLongerNeeded(): void {
        $status = $this->resolve(CompanyBasis::paid(null), $this->context($this->seat()));

        $this->assertSame('werkplus', $status['state']);
        $this->assertTrue($status['storeActive']);
    }

    public function testAGuestHasAccessAndNeverSeesAPurchasePage(): void {
        $status = $this->resolve(null, null, true);

        $this->assertTrue($status['access']);
        $this->assertFalse($status['canPurchase']);
    }

    public function testATokenInGraceStillGivesAccess(): void {
        $token = $this->seat();
        $status = $this->resolve(null, $this->context($token), false, $token->expiresAt + 86400);

        $this->assertSame('store', $status['state']);
        $this->assertTrue($status['refreshDue']);
    }

    public function testAnExpiredTokenIsNeverNoneButUnreachableWithARefreshDue(): void {
        $token = $this->seat();
        $status = $this->resolve(null, $this->context($token), false, $token->graceUntil + 14 * 86400);

        $this->assertSame('unreachable', $status['state']);
        $this->assertFalse($status['access']);
        $this->assertFalse($status['canPurchase']);
        $this->assertTrue($status['refreshDue']);
    }

    public function testASeatWithoutAnyTokenIsUnreachableUntilTheBackendHasSpoken(): void {
        $status = $this->resolve(null, $this->context());

        $this->assertSame('unreachable', $status['state']);
        $this->assertFalse($status['canPurchase']);
        $this->assertTrue($status['refreshDue']);
    }

    public function testNoneIsCertainAfterTheBackendReportedAnEmptyOrEndedSeat(): void {
        foreach (['SEAT_EMPTY', 'SEAT_ENDED'] as $code) {
            $status = $this->resolve(null, $this->context(null, true, $code, self::NOW - 100));

            $this->assertSame('none', $status['state'], $code);
            $this->assertTrue($status['canPurchase'], $code);
        }
    }

    public function testOtherBackendAnswersDoNotMakeNoneCertain(): void {
        foreach ([MobileStatusResolver::TOKEN_REJECTED, 'STORE_UNAVAILABLE', 'RATE_LIMITED'] as $code) {
            $this->assertSame('unreachable', $this->resolve(null, $this->context(null, true, $code, self::NOW - 100))['state'], $code);
        }
    }

    public function testNoneOnAnEndedSeatStaysNoneEvenWhenALaterCheckGotNoAnswer(): void {
        $this->assertSame('none', $this->resolve(null, $this->context(null, true, 'SEAT_ENDED', self::NOW - 5 * 86400))['state']);
    }

    public function testAnUnreadableStoreIsUnreachableAndNeverDue(): void {
        $status = $this->resolve(null, SeatContext::unreadable());

        $this->assertSame('unreachable', $status['state']);
        $this->assertFalse($status['canPurchase']);
        $this->assertFalse($status['refreshDue']);
    }

    public function testAnUnreadableStoreNeverHidesAnOtherwiseValidLicence(): void {
        $this->assertSame('werkplus', $this->resolve(CompanyBasis::paid(null), SeatContext::unreadable())['state']);
    }

    public function testACompanyLicenceWithoutAnswerFromTheBackendIsUnreachableNotNone(): void {
        $status = $this->resolve(CompanyBasis::unreachable());

        $this->assertSame('unreachable', $status['state']);
        $this->assertFalse($status['access']);
        $this->assertFalse($status['canPurchase']);
    }

    public function testAStoreSeatStillOpensWhileTheCompanyLicenceIsUnreachable(): void {
        $this->assertSame('store', $this->resolve(CompanyBasis::unreachable(), $this->context($this->seat()))['state']);
    }

    public function testAGuestStillOpensWhileTheCompanyLicenceIsUnreachable(): void {
        $this->assertSame('guest', $this->resolve(CompanyBasis::unreachable(), null, true)['state']);
    }

    public function testTheBlockedAnswersCarryNoValidityOrBillingFlags(): void {
        foreach ([$this->resolve(), $this->resolve(null, $this->context())] as $status) {
            $this->assertNull($status['until']);
            $this->assertNull($status['via']);
            $this->assertFalse($status['billingIssue']);
            $this->assertFalse($status['storeActive']);
        }
    }

    public function testNoRefreshIsDueWithoutASeat(): void {
        $this->assertFalse($this->resolve(CompanyBasis::paid(null), SeatContext::none())['refreshDue']);
    }

    public function testAFreshTokenNeedsNoRefresh(): void {
        $token = $this->seat();

        $this->assertFalse($this->resolve(null, $this->context($token), false, self::NOW + 86400 - 1)['refreshDue']);
        $this->assertTrue($this->resolve(null, $this->context($token), false, self::NOW + 86400)['refreshDue']);
    }

    public function testAnExpiredTokenIsDueEvenWhenItIsYoungerThanADay(): void {
        $token = $this->seat(['exp' => self::NOW + 3600, 'seatGraceUntil' => self::NOW + 7200]);

        $this->assertFalse($this->resolve(null, $this->context($token), false, self::NOW + 3599)['refreshDue']);
        $this->assertTrue($this->resolve(null, $this->context($token), false, self::NOW + 3600)['refreshDue']);
    }

    public function testAfterAnEndedAnswerARefreshIsDueAtMostOncePerDay(): void {
        $status = fn (int $now) => $this->resolve(null, $this->context(null, true, 'SEAT_ENDED', self::NOW), false, $now);

        $this->assertFalse($status(self::NOW + 86400 - 1)['refreshDue']);
        $this->assertTrue($status(self::NOW + 86400)['refreshDue']);
        $this->assertFalse($this->resolve(null, $this->context(null, true, 'SEAT_EMPTY', self::NOW), false, self::NOW + 3600)['refreshDue']);
    }

    public function testARefreshIsDueAtOnceWhenTheLastAnswerLiesInTheFuture(): void {
        $this->assertTrue($this->resolve(null, $this->context(null, true, 'SEAT_ENDED', self::NOW + 5000))['refreshDue']);
    }

    public function testARejectedTokenIsNotAskedForInAFiveMinuteLoop(): void {
        $seat = $this->context(null, true, MobileStatusResolver::TOKEN_REJECTED, self::NOW);

        $this->assertFalse($this->resolve(null, $seat, false, self::NOW + 299)['refreshDue']);
        $this->assertTrue($this->resolve(null, $seat, false, self::NOW + 300)['refreshDue']);
    }

    public function testThePurchasePageOpensOnlyForNoneAndForTheInstanceTrial(): void {
        $cases = [
            'none' => [$this->resolve(), true],
            'unreachable' => [$this->resolve(null, $this->context()), false],
            'werkplus' => [$this->resolve(CompanyBasis::paid(null)), false],
            'store' => [$this->resolve(null, $this->context($this->seat())), false],
            'existing' => [$this->resolve(null, $this->context($this->seat(['state' => 'existing']))), false],
            'trial via store' => [$this->resolve(null, $this->context($this->seat(['state' => 'trial']))), false],
            'trial via instance' => [$this->resolve(CompanyBasis::trial(self::NOW + 86400)), true],
            'guest' => [$this->resolve(null, null, true), false],
        ];
        foreach ($cases as $name => [$status, $expected]) {
            $this->assertSame($expected, $status['canPurchase'], $name);
        }
    }

    public function testTheFallbackAnswerIsUnreachableWithoutAccessAndWithoutAPurchase(): void {
        $this->assertSame([
            'contract' => 1, 'access' => false, 'state' => 'unreachable', 'via' => null, 'until' => null,
            'billingIssue' => false, 'storeActive' => false, 'canPurchase' => false, 'refreshDue' => false,
        ], MobileStatusResolver::unreachableFallback());
    }
}
