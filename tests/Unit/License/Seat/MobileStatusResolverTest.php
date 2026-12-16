<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\License\Seat;

use OCA\WorkTime\License\Seat\CompanyBasis;
use OCA\WorkTime\License\Seat\MobileStatusResolver;
use OCA\WorkTime\License\Seat\SeatToken;
use PHPUnit\Framework\TestCase;

class MobileStatusResolverTest extends TestCase {
    use SeatTokenFactory;

    private const FLAG = 'wt_mobile';

    private function seat(array $overrides = []): SeatToken {
        return $this->seatVerifier()->verify($this->seatJwt($overrides), self::UUID, self::NOW);
    }

    private function resolve(?CompanyBasis $company = null, ?SeatToken $seat = null, bool $guest = false, bool $sole = false, int $now = self::NOW): array {
        return (new MobileStatusResolver(self::FLAG))->resolve($company ?? CompanyBasis::none(), $seat, $now, $guest, $sole);
    }

    private function iso(int $time): string {
        return gmdate('Y-m-d\TH:i:s\Z', $time);
    }

    public function testNothingMeansNoAccessAndThePurchasePage(): void {
        $this->assertSame([
            'contract' => 1, 'access' => false, 'state' => 'none', 'via' => null, 'until' => null,
            'billingIssue' => false, 'storeActive' => false, 'canPurchase' => true,
        ], $this->resolve());
    }

    public function testAPaidCompanyLicenceIsWerkplusWithItsEndDate(): void {
        $status = $this->resolve(CompanyBasis::paid(self::NOW + 90 * 86400));

        $this->assertSame([
            'contract' => 1, 'access' => true, 'state' => 'werkplus', 'via' => 'instance', 'until' => $this->iso(self::NOW + 90 * 86400),
            'billingIssue' => false, 'storeActive' => false, 'canPurchase' => false,
        ], $status);
    }

    public function testAPaidCompanyLicenceWithoutAnEndDateHasNoUntil(): void {
        $this->assertNull($this->resolve(CompanyBasis::paid(null))['until']);
    }

    public function testAStoreSeatIsStoreWithThePeriodEnd(): void {
        $status = $this->resolve(null, $this->seat());

        $this->assertSame([
            'contract' => 1, 'access' => true, 'state' => 'store', 'via' => 'store', 'until' => $this->iso(self::NOW + 30 * 86400),
            'billingIssue' => false, 'storeActive' => true, 'canPurchase' => false,
        ], $status);
    }

    public function testABillingIssueIsReported(): void {
        $status = $this->resolve(null, $this->seat(['billingIssue' => true]));

        $this->assertTrue($status['billingIssue']);
        $this->assertTrue($status['access']);
    }

    public function testAnExistingUserIsExistingWithoutAnEndDate(): void {
        $status = $this->resolve(null, $this->seat(['state' => 'existing']));

        $this->assertSame('existing', $status['state']);
        $this->assertTrue($status['access']);
        $this->assertNull($status['until']);
        $this->assertFalse($status['storeActive']);
        $this->assertFalse($status['canPurchase']);
    }

    public function testAStoreTrialIsTrialViaStore(): void {
        $status = $this->resolve(null, $this->seat(['state' => 'trial', 'periodEnd' => self::NOW + 14 * 86400]));

        $this->assertSame('trial', $status['state']);
        $this->assertSame('store', $status['via']);
        $this->assertSame($this->iso(self::NOW + 14 * 86400), $status['until']);
        $this->assertTrue($status['storeActive']);
        $this->assertFalse($status['canPurchase']);
    }

    public function testACompanyTrialIsTrialViaInstance(): void {
        $status = $this->resolve(CompanyBasis::trial(self::NOW + 20 * 86400));

        $this->assertSame('trial', $status['state']);
        $this->assertSame('instance', $status['via']);
        $this->assertSame($this->iso(self::NOW + 20 * 86400), $status['until']);
        $this->assertTrue($status['access']);
        $this->assertFalse($status['storeActive']);
    }

    public function testAGuestAccountIsGuestAndNeverSeesThePurchasePage(): void {
        $status = $this->resolve(null, null, true);

        $this->assertSame('guest', $status['state']);
        $this->assertTrue($status['access']);
        $this->assertFalse($status['canPurchase']);
    }

    public function testAGuestWithNothingElseNeverGetsNone(): void {
        $this->assertNotSame('none', $this->resolve(CompanyBasis::none(), null, true)['state']);
    }

    public function testWerkplusBeatsEveryOtherSource(): void {
        $status = $this->resolve(CompanyBasis::paid(self::NOW + 90 * 86400), $this->seat(), true);

        $this->assertSame('werkplus', $status['state']);
        $this->assertTrue($status['storeActive'], 'the app says the store subscription is no longer needed');
    }

    public function testAStoreSeatBeatsExistingTrialAndGuest(): void {
        $this->assertSame('store', $this->resolve(CompanyBasis::trial(self::NOW + 86400), $this->seat(), true)['state']);
    }

    public function testExistingBeatsTrialAndGuest(): void {
        $this->assertSame('existing', $this->resolve(CompanyBasis::trial(self::NOW + 86400), $this->seat(['state' => 'existing']), true)['state']);
    }

    public function testTrialBeatsGuest(): void {
        $this->assertSame('trial', $this->resolve(CompanyBasis::trial(self::NOW + 86400), null, true)['state']);
    }

    public function testWhenBothTrialsRunTheLongerOneIsShownAndAStoreTrialWinsATie(): void {
        $store = $this->seat(['state' => 'trial', 'periodEnd' => self::NOW + 14 * 86400]);

        $this->assertSame('instance', $this->resolve(CompanyBasis::trial(self::NOW + 20 * 86400), $store)['via']);
        $this->assertSame('store', $this->resolve(CompanyBasis::trial(self::NOW + 10 * 86400), $store)['via']);
        $this->assertSame('store', $this->resolve(CompanyBasis::trial(self::NOW + 14 * 86400), $store)['via']);
    }

    public function testASeatInGraceStillGivesAccess(): void {
        $seat = $this->seat();

        $status = $this->resolve(null, $seat, false, false, self::NOW + 8 * 86400);

        $this->assertSame('store', $status['state']);
        $this->assertTrue($status['access']);
    }

    public function testASeatPastItsGraceIsIgnored(): void {
        $seat = $this->seat();

        $status = $this->resolve(null, $seat, false, false, self::NOW + 10 * 86400);

        $this->assertSame('none', $status['state']);
        $this->assertFalse($status['access']);
        $this->assertFalse($status['storeActive']);
        $this->assertTrue($status['canPurchase']);
    }

    public function testASeatWithoutTheMobileFlagGivesNoAccess(): void {
        $status = $this->resolve(null, $this->seat(['features' => ['pw_mobile'], 'soloFeatures' => null]));

        $this->assertSame('none', $status['state']);
        $this->assertFalse($status['storeActive']);
    }

    public function testTheSoloFeaturesCountOnlyForTheSoleAccount(): void {
        $seat = $this->seat(['features' => ['pw_mobile'], 'soloFeatures' => ['wt_mobile', 'pw_mobile']]);

        $this->assertSame('none', $this->resolve(null, $seat, false, false)['state']);
        $this->assertSame('store', $this->resolve(null, $seat, false, true)['state']);
    }

    public function testAnExpiredCompanyBasisIsNone(): void {
        $this->assertSame('none', $this->resolve(CompanyBasis::none())['state']);
    }

    public function testTheOtherAppsFlagDoesNotOpenThisApp(): void {
        $resolver = new MobileStatusResolver('pw_mobile');
        $seat = $this->seat(['features' => ['wt_mobile'], 'soloFeatures' => null]);

        $this->assertSame('none', $resolver->resolve(CompanyBasis::none(), $seat, self::NOW, false, false)['state']);
    }

    public function testTheAnswerHasExactlyTheContractFields(): void {
        $this->assertSame(
            ['contract', 'access', 'state', 'via', 'until', 'billingIssue', 'storeActive', 'canPurchase'],
            array_keys($this->resolve(null, $this->seat())),
        );
    }
}
