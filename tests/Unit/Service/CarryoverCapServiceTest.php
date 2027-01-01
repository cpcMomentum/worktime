<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\AbsenceMapper;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\OvertimePayout;
use OCA\WorkTime\Db\YearlyCarryover;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\Service\CarryoverCapService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\ForbiddenException;
use OCA\WorkTime\Service\OvertimePayoutService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCP\IDBConnection;
use OCP\IL10N;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

class CarryoverCapServiceTest extends TestCase {

	private bool $licensed = true;
	private string $capSetting = '40';
	private YearlyCarryoverService&MockObject $carryovers;
	private OvertimePayoutService&MockObject $payouts;
	private IDBConnection&MockObject $db;
	/** @var list<Absence> */
	private array $absences = [];
	/** @var list<string> */
	private array $calls = [];

	protected function setUp(): void {
		$this->carryovers = $this->createMock(YearlyCarryoverService::class);
		$this->payouts = $this->createMock(OvertimePayoutService::class);
		$this->db = $this->createMock(IDBConnection::class);
		foreach (['beginTransaction', 'commit', 'rollBack'] as $method) {
			$this->db->method($method)->willReturnCallback(function () use ($method) {
				$this->calls[] = $method;
				return true;
			});
		}
		$this->carryovers->method('lock')->willReturnCallback(function (int $id): YearlyCarryover {
			$this->calls[] = 'lock';
			$row = $this->row(43 * 60);
			$row->setLockedAt(new DateTime());
			return $row;
		});
	}

	private function service(): CarryoverCapService {
		$entitlements = $this->createMock(EntitlementService::class);
		$entitlements->method('hasFeature')->willReturnCallback(fn (string $flag): bool => $this->licensed && $flag === 'wt_carryover_cap');
		$settings = $this->createMock(CompanySettingsService::class);
		$settings->method('get')->willReturnCallback(fn (string $key) => $key === CompanySetting::KEY_CARRYOVER_CAP_HOURS ? $this->capSetting : null);
		$absences = $this->createMock(AbsenceMapper::class);
		$absences->method('findByEmployeeAndYear')->willReturnCallback(fn (int $employeeId, int $year): array => $employeeId === 4 && $year === 2026 ? $this->absences : []);
		$l = $this->createMock(IL10N::class);
		$l->method('t')->willReturnCallback(fn (string $text, array $p = []): string => $p === [] ? $text : vsprintf($text, $p));
		return new CarryoverCapService($entitlements, $settings, $this->carryovers, $this->payouts, $absences, $this->db, $l);
	}

	private function row(int $overtimeMinutes, bool $locked = false): YearlyCarryover {
		$row = new YearlyCarryover();
		$row->setId(9);
		$row->setEmployeeId(4);
		$row->setYear(2027);
		$row->setOvertimeMinutes($overtimeMinutes);
		$row->setVacationDays('2.5');
		$row->setNote('Hinweis');
		if ($locked) {
			$row->setLockedAt(new DateTime('2027-01-02'));
		}
		return $row;
	}

	private function given(YearlyCarryover $row): void {
		$this->carryovers->method('find')->with(9)->willReturnCallback(function () use ($row): YearlyCarryover {
			$this->calls[] = 'find';
			return $row;
		});
	}

	public static function capProvider(): array {
		return [
			'whole hours' => ['40', 2400],
			'decimal point' => ['40.5', 2430],
			'decimal comma' => ['40,25', 2415],
			'zero' => ['0', 0],
			'empty means unlimited' => ['', null],
			'unset means unlimited' => [null, null],
			'broken value means unlimited' => ['viel', null],
			'negative means unlimited' => ['-5', null],
		];
	}

	/** @dataProvider capProvider */
	public function testParsesTheCapInHours(?string $setting, ?int $minutes): void {
		$this->assertSame($minutes, CarryoverCapService::parseHours($setting));
	}

	public function testTheCapCountsOnlyWithTheFlag(): void {
		$this->assertSame(2400, $this->service()->capMinutes());
		$this->licensed = false;
		$this->assertNull($this->service()->capMinutes());
	}

	private function absence(string $status): Absence {
		$absence = new Absence();
		$absence->setStatus($status);
		return $absence;
	}

	/** @return array<string, array{0: bool}> */
	public static function openingBalanceProvider(): array {
		return ['hours carried over' => [false], 'opening balance, only vacation counts' => [true]];
	}

	/** @dataProvider openingBalanceProvider */
	public function testAnOpenRequestInTheSourceYearStopsTheCarryover(bool $openingBalance): void {
		$this->absences = [$this->absence(Absence::STATUS_APPROVED), $this->absence(Absence::STATUS_PENDING)];
		$this->carryovers->method('isReplacedByOpeningBalance')->willReturn($openingBalance);
		$this->given($this->row(10 * 60));

		try {
			$this->service()->lock(9, null, false, 'hr');
			$this->fail('expected a refusal');
		} catch (\InvalidArgumentException $e) {
			$this->assertStringContainsString('2026', $e->getMessage());
			$this->assertStringContainsString('Abwesenheitsantrag', $e->getMessage());
		}
		$this->assertSame(['beginTransaction', 'find', 'rollBack'], $this->calls);
	}

	public function testDecidedRequestsDoNotStopTheCarryover(): void {
		$this->absences = [$this->absence(Absence::STATUS_APPROVED), $this->absence(Absence::STATUS_REJECTED), $this->absence(Absence::STATUS_CANCELLED)];
		$this->given($this->row(10 * 60));

		$this->assertTrue($this->service()->lock(9, null, false, 'hr')->isLocked());
	}

	public function testABookedCarryoverStaysBookedDespiteAnOpenRequest(): void {
		$this->absences = [$this->absence(Absence::STATUS_PENDING)];
		$this->given($this->row(10 * 60, true));

		$this->assertTrue($this->service()->lock(9, null, false, 'hr')->isLocked());
	}

	public function testNoDecisionIsNeededWhereTheOpeningBalanceCounts(): void {
		$this->given($this->row(43 * 60));
		$this->carryovers->method('isReplacedByOpeningBalance')->with(4, 2027)->willReturn(true);
		$this->payouts->expects($this->never())->method('create');
		$this->carryovers->expects($this->never())->method('upsert');

		$this->assertTrue($this->service()->lock(9, null, false, 'hr')->isLocked());
	}

	public function testWithoutTheFlagTheCarryoverLocksAsToday(): void {
		$this->licensed = false;
		$this->given($this->row(43 * 60));
		$this->payouts->expects($this->never())->method('create');
		$this->carryovers->expects($this->never())->method('upsert');

		$this->service()->lock(9, null, false, 'hr');

		$this->assertSame(['beginTransaction', 'find', 'lock', 'commit'], $this->calls);
	}

	public function testWithoutTheFlagNothingIsPaidOutOrForfeited(): void {
		$this->licensed = false;
		$this->given($this->row(43 * 60));
		$this->payouts->expects($this->never())->method('create');

		$this->expectException(ForbiddenException::class);
		$this->service()->lock(9, CarryoverCapService::EXCESS_FORFEIT, true, 'hr');
	}

	public function testWithoutACapTheCarryoverLocksAsToday(): void {
		$this->capSetting = '';
		$this->given($this->row(43 * 60));
		$this->payouts->expects($this->never())->method('create');

		$this->service()->lock(9, CarryoverCapService::EXCESS_PAYOUT, false, 'hr');

		$this->assertSame(['beginTransaction', 'find', 'lock', 'commit'], $this->calls);
	}

	public function testACarryoverAtTheCapNeedsNoDecision(): void {
		$this->given($this->row(40 * 60));
		$this->payouts->expects($this->never())->method('create');

		$this->service()->lock(9, null, false, 'hr');

		$this->assertSame(['beginTransaction', 'find', 'lock', 'commit'], $this->calls);
	}

	public function testAnExcessIsNeverCutWithoutADecision(): void {
		$this->given($this->row(43 * 60));
		$this->payouts->expects($this->never())->method('create');

		try {
			$this->service()->lock(9, null, false, 'hr');
			$this->fail('expected a refusal');
		} catch (\InvalidArgumentException $e) {
			$this->assertStringContainsString('Höchstgrenze', $e->getMessage());
		}
		$this->assertSame(['beginTransaction', 'find', 'rollBack'], $this->calls);
	}

	public function testAnUnknownDecisionIsRefused(): void {
		$this->given($this->row(43 * 60));
		$this->expectException(\InvalidArgumentException::class);
		$this->service()->lock(9, 'delete', false, 'hr');
	}

	public function testCarryKeepsTheFullValueForThisPerson(): void {
		$this->given($this->row(43 * 60));
		$this->payouts->expects($this->never())->method('create');
		$this->carryovers->expects($this->never())->method('upsert');

		$this->service()->lock(9, CarryoverCapService::EXCESS_CARRY, false, 'hr');

		$this->assertSame(['beginTransaction', 'find', 'lock', 'commit'], $this->calls);
	}

	public function testPayoutBooksTheExcessOnDecember31AndCapsTheCarryover(): void {
		$this->given($this->row(43 * 60));
		$this->payouts->expects($this->once())->method('create')
			->willReturnCallback(function (int $employeeId, DateTime $date, int $minutes, string $note, string $user, string $kind): OvertimePayout {
				$this->assertSame([4, '2026-12-31', 180, 'hr', OvertimePayout::KIND_PAYOUT], [$employeeId, $date->format('Y-m-d'), $minutes, $user, $kind]);
				$this->assertGreaterThanOrEqual(10, mb_strlen($note));
				$this->calls[] = 'payout';
				return new OvertimePayout();
			});
		$this->carryovers->expects($this->once())->method('upsert')
			->willReturnCallback(function (int $employeeId, int $year, int $minutes, float $days, ?string $note, string $user): YearlyCarryover {
				$this->assertSame([4, 2027, 2400, 2.5, 'Hinweis', 'hr'], [$employeeId, $year, $minutes, $days, $note, $user]);
				$this->calls[] = 'upsert';
				return $this->row($minutes);
			});

		$this->service()->lock(9, CarryoverCapService::EXCESS_PAYOUT, false, 'hr');

		$this->assertSame(['beginTransaction', 'find', 'payout', 'upsert', 'lock', 'commit'], $this->calls);
	}

	public function testForfeitNeedsTheConfirmedNotice(): void {
		$this->given($this->row(43 * 60));
		$this->payouts->expects($this->never())->method('create');

		$this->expectException(\InvalidArgumentException::class);
		$this->service()->lock(9, CarryoverCapService::EXCESS_FORFEIT, false, 'hr');
	}

	public function testForfeitBooksTheExcessAsForfeit(): void {
		$this->given($this->row(43 * 60 + 15));
		$this->payouts->expects($this->once())->method('create')
			->with(4, $this->anything(), 195, $this->anything(), 'hr', OvertimePayout::KIND_FORFEIT)
			->willReturn(new OvertimePayout());
		$this->carryovers->method('upsert')->willReturnCallback(fn (int $e, int $y, int $minutes): YearlyCarryover => $this->row($minutes));

		$this->service()->lock(9, CarryoverCapService::EXCESS_FORFEIT, true, 'hr');

		$this->assertSame(['beginTransaction', 'find', 'lock', 'commit'], $this->calls);
	}

	public function testAFailedPayoutLeavesTheCarryoverOpen(): void {
		$this->given($this->row(43 * 60));
		$this->payouts->method('create')->willThrowException(new \InvalidArgumentException('Saldo zu klein'));
		$this->carryovers->expects($this->never())->method('upsert');

		try {
			$this->service()->lock(9, CarryoverCapService::EXCESS_PAYOUT, false, 'hr');
			$this->fail('expected the payout guard to refuse');
		} catch (\InvalidArgumentException $e) {
			$this->assertStringContainsString('übersteigt den verfügbaren Saldo', $e->getMessage());
		}
		$this->assertSame(['beginTransaction', 'find', 'rollBack'], $this->calls);
	}

	public function testAFailureAfterThePayoutRollsEverythingBack(): void {
		$this->given($this->row(43 * 60));
		$this->payouts->method('create')->willReturnCallback(function (): OvertimePayout {
			$this->calls[] = 'payout';
			return new OvertimePayout();
		});
		$this->carryovers->method('upsert')->willThrowException(new \RuntimeException('Der Übertrag ist gesperrt.'));

		try {
			$this->service()->lock(9, CarryoverCapService::EXCESS_PAYOUT, false, 'hr');
			$this->fail('expected the upsert failure to surface');
		} catch (\RuntimeException $e) {
			$this->assertSame('Der Übertrag ist gesperrt.', $e->getMessage());
		}
		$this->assertSame(['beginTransaction', 'find', 'payout', 'rollBack'], $this->calls);
	}

	public function testThePayoutIsAnnouncedOnlyOnceEverythingIsStored(): void {
		$this->given($this->row(43 * 60));
		$this->carryovers->method('upsert')->willReturn($this->row(2400));
		$payout = new OvertimePayout();
		$this->payouts->expects($this->once())->method('create')
			->with(4, $this->anything(), 180, $this->anything(), 'hr', OvertimePayout::KIND_PAYOUT, false)
			->willReturn($payout);
		$this->payouts->expects($this->once())->method('announce')->with($payout)->willReturnCallback(function (): void {
			$this->calls[] = 'announce';
		});

		$this->service()->lock(9, 'payout', false, 'hr');

		$this->assertSame(['commit', 'announce'], array_slice($this->calls, -2));
	}

	public function testARolledBackPayoutIsNotAnnounced(): void {
		$this->given($this->row(43 * 60));
		$this->carryovers->method('upsert')->willThrowException(new \RuntimeException('locked meanwhile'));
		$this->payouts->method('create')->willReturn(new OvertimePayout());
		$this->payouts->expects($this->never())->method('announce');

		$this->expectException(\RuntimeException::class);
		$this->service()->lock(9, 'payout', false, 'hr');
	}

	public function testTheExcessIsNamedInHoursAndMinutes(): void {
		$this->given($this->row(43 * 60 + 30));
		try {
			$this->service()->lock(9, null, false, 'hr');
			$this->fail('expected a refusal');
		} catch (\InvalidArgumentException $e) {
			$this->assertStringContainsString('3:30 h', $e->getMessage());
		}
	}

	public function testTheForfeitRecordsTheConfirmedNotice(): void {
		$this->given($this->row(43 * 60));
		$this->payouts->expects($this->once())->method('create')
			->with(4, $this->anything(), 180, $this->stringContains('Hinweis zur Rechtsgrundlage bestätigt'), 'hr', OvertimePayout::KIND_FORFEIT)
			->willReturn(new OvertimePayout());
		$this->carryovers->method('upsert')->willReturnCallback(fn (int $e, int $y, int $minutes): YearlyCarryover => $this->row($minutes));

		$this->service()->lock(9, CarryoverCapService::EXCESS_FORFEIT, true, 'hr');
	}

	public function testAPayoutNoteDoesNotClaimAConfirmation(): void {
		$this->given($this->row(43 * 60));
		$this->payouts->expects($this->once())->method('create')
			->with(4, $this->anything(), 180, $this->logicalNot($this->stringContains('Rechtsgrundlage')), 'hr', OvertimePayout::KIND_PAYOUT)
			->willReturn(new OvertimePayout());
		$this->carryovers->method('upsert')->willReturnCallback(fn (int $e, int $y, int $minutes): YearlyCarryover => $this->row($minutes));

		$this->service()->lock(9, CarryoverCapService::EXCESS_PAYOUT, false, 'hr');
	}

	public function testALockedCarryoverIsNotSettledAgain(): void {
		$this->given($this->row(43 * 60, true));
		$this->payouts->expects($this->never())->method('create');

		$this->service()->lock(9, CarryoverCapService::EXCESS_PAYOUT, false, 'hr');

		$this->assertSame(['beginTransaction', 'find', 'lock', 'commit'], $this->calls);
	}
}
