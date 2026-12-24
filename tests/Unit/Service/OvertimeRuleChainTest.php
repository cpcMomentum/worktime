<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use InvalidArgumentException;
use OCA\WorkTime\Service\OvertimeRuleChain;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

/** With every rule off the chain must return the raw balance unchanged. */
class OvertimeRuleChainTest extends TestCase {

    /** @return array<string, array{int}> */
    public static function rawBalances(): array {
        return [
            'plus' => [725],
            'minus' => [-1310],
            'zero' => [0],
            'one minute' => [1],
            'minus one minute' => [-1],
        ];
    }

    #[DataProvider('rawBalances')]
    public function testRulesOffReturnRawBalanceUnchanged(int $raw): void {
        $this->assertSame([
            'overtimeBeforeRulesMinutes' => $raw,
            'includedOvertimeMinutes' => 0,
            'surchargeCreditedMinutes' => 0,
            'overtimeMinutes' => $raw,
        ], OvertimeRuleChain::applyMonth($raw));
    }

    public function testRulesOffIsIdentityForManyBalances(): void {
        mt_srand(996);
        for ($i = 0; $i < 2000; $i++) {
            $raw = mt_rand(-20000, 20000);
            $this->assertSame($raw, OvertimeRuleChain::applyMonth($raw)['overtimeMinutes']);
        }
    }

    public function testIncludedOvertimeAbsorbsPlusUpToTheCap(): void {
        $result = OvertimeRuleChain::applyMonth(240, includedCapMinutes: 600);

        $this->assertSame(240, $result['includedOvertimeMinutes']);
        $this->assertSame(0, $result['overtimeMinutes']);
    }

    public function testPlusAboveTheCapRemainsOvertime(): void {
        $result = OvertimeRuleChain::applyMonth(720, includedCapMinutes: 600);

        $this->assertSame(600, $result['includedOvertimeMinutes']);
        $this->assertSame(120, $result['overtimeMinutes']);
        $this->assertSame(720, $result['overtimeBeforeRulesMinutes']);
    }

    public function testMinusMonthIsNotTouchedByTheCap(): void {
        $result = OvertimeRuleChain::applyMonth(-120, includedCapMinutes: 600);

        $this->assertSame(0, $result['includedOvertimeMinutes']);
        $this->assertSame(-120, $result['overtimeMinutes']);
    }

    public function testSurchargeCreditIsAddedAfterTheCap(): void {
        $result = OvertimeRuleChain::applyMonth(480, includedCapMinutes: 600, surchargeCreditMinutes: 120);

        $this->assertSame(480, $result['includedOvertimeMinutes']);
        $this->assertSame(120, $result['surchargeCreditedMinutes']);
        $this->assertSame(120, $result['overtimeMinutes']);
    }

    public function testSurchargeCreditAlsoRaisesAMinusMonth(): void {
        $result = OvertimeRuleChain::applyMonth(-300, surchargeCreditMinutes: 90);

        $this->assertSame(-210, $result['overtimeMinutes']);
    }

    public function testNegativeCapIsRejected(): void {
        $this->expectException(InvalidArgumentException::class);
        OvertimeRuleChain::applyMonth(100, includedCapMinutes: -1);
    }

    public function testNegativeSurchargeCreditIsRejected(): void {
        $this->expectException(InvalidArgumentException::class);
        OvertimeRuleChain::applyMonth(100, surchargeCreditMinutes: -1);
    }

    public function testYearBalanceIsMonthsPlusCarryoverMinusPaidOut(): void {
        $this->assertSame(230, OvertimeRuleChain::yearBalance(300, 50, 120));
        $this->assertSame(-240, OvertimeRuleChain::yearBalance(100, 60, 400));
        $this->assertSame(0, OvertimeRuleChain::yearBalance(0, 0, 0));
    }

    public function testForfeitedHoursReduceTheYearLikeAPayout(): void {
        $this->assertSame(200, OvertimeRuleChain::yearBalance(300, 50, 120, 30));
        $this->assertSame(
            OvertimeRuleChain::yearBalance(300, 50, 150),
            OvertimeRuleChain::yearBalance(300, 50, 120, 30),
        );
    }
}
