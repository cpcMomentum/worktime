<?php

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use DateTimeZone;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\TimeSurchargeRule;
use OCA\WorkTime\Db\TimeSurchargeRuleMapper;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\License\FeatureMonths;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\ForbiddenException;
use OCA\WorkTime\Service\TimeEntryService;
use OCA\WorkTime\Service\TimeSurchargeRuleService;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\ValidationException;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;

class TimeSurchargeRuleServiceTest extends TestCase {

    private bool $licensed = true;
    /** @var list<string> */
    private array $markedMonths = ['2026-01'];
    /** @var list<TimeSurchargeRule> */
    private array $rules = [];
    /** @var list<array{0: int, 1: int}> */
    private array $lockedMonths = [];
    /** @var list<array{0: int, 1: string, 2: string}> */
    private array $checked = [];
    /** @var list<TimeSurchargeRule> */
    private array $inserted = [];
    /** @var list<TimeSurchargeRule> */
    private array $updated = [];

    protected function setUp(): void {
        $this->rules = [self::rule(1, 'saturday', '2026-01-01', 2500)];
    }

    private function service(): TimeSurchargeRuleService {
        $mapper = $this->createMock(TimeSurchargeRuleMapper::class);
        $mapper->method('findAll')->willReturnCallback(fn (): array => $this->rules);
        $mapper->method('insert')->willReturnCallback(function (TimeSurchargeRule $rule): TimeSurchargeRule {
            $this->inserted[] = $rule;
            return $rule;
        });
        $mapper->method('update')->willReturnCallback(function (TimeSurchargeRule $rule): TimeSurchargeRule {
            $this->updated[] = $rule;
            return $rule;
        });
        $entitlements = $this->createMock(EntitlementService::class);
        $entitlements->method('hasFeature')->willReturnCallback(fn (string $flag): bool => $this->licensed && $flag === 'wt_time_surcharges');
        $timeEntries = $this->createMock(TimeEntryService::class);
        $timeEntries->method('reopenableLockedMonthsInRange')->willReturnCallback(function (int $employeeId, DateTime $start, DateTime $end): array {
            $this->checked[] = [$employeeId, $start->format('Y-m-d'), $end->format('Y-m-d')];
            return $employeeId === 2 ? $this->lockedMonths : [];
        });
        $featureMonths = $this->createMock(FeatureMonths::class);
        $featureMonths->method('markedMonths')->willReturnCallback(fn (): array => $this->markedMonths);
        $employees = $this->createMock(EmployeeMapper::class);
        $employees->method('findAll')->willReturn([self::employee(1), self::employee(2)]);
        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(fn (string $text, array $params = []): string => vsprintf($text, $params));
        $timeZone = $this->createMock(UserTimeZone::class);
        $timeZone->method('getDefaultTimeZone')->willReturn(new DateTimeZone('Europe/Berlin'));

        return new class($mapper, $entitlements, $timeEntries, $employees, $featureMonths, $this->createMock(AuditLogService::class), $l10n, $timeZone) extends TimeSurchargeRuleService {
            protected function today(): DateTime {
                return new DateTime('2026-12-15');
            }
        };
    }

    public function testANewRateIsStoredFromItsValidFrom(): void {
        $this->service()->save('hr', [['category' => 'saturday', 'percent' => 50, 'validFrom' => '2026-06-01']]);

        $this->assertCount(1, $this->inserted);
        $this->assertSame(5000, $this->inserted[0]->getBasisPoints());
        $this->assertSame('2026-06-01', $this->inserted[0]->getValidFrom()->format('Y-m-d'));
        $this->assertSame('hr', $this->inserted[0]->getCreatedBy());
    }

    public function testAnUnchangedRowWritesNothing(): void {
        $this->service()->save('hr', [['category' => 'saturday', 'percent' => 25, 'validFrom' => '2026-06-01']]);

        $this->assertSame([], $this->inserted);
        $this->assertSame([], $this->updated);
        $this->assertSame([], $this->checked);
    }

    public function testTheSameValidFromOverwritesTheRule(): void {
        $this->service()->save('hr', [['category' => 'saturday', 'percent' => 30, 'windowStart' => '13:00', 'windowEnd' => '00:00', 'validFrom' => '2026-01-01']]);

        $this->assertSame([], $this->inserted);
        $this->assertSame(3000, $this->updated[0]->getBasisPoints());
        $this->assertSame('13:00', $this->updated[0]->getWindowStart());
    }

    public function testAChangeReachingALockedMonthOfAnyEmployeeIsRejected(): void {
        $this->lockedMonths = [[2026, 10]];
        try {
            $this->service()->save('hr', [['category' => 'saturday', 'percent' => 50, 'validFrom' => '2026-09-01']]);
            $this->fail('expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertStringContainsString('10/2026', json_encode($e->getErrors(), JSON_UNESCAPED_SLASHES));
        }
        $this->assertSame([], $this->inserted);
        $this->assertContains([2, '2026-09-01', '2026-12-15'], $this->checked);
    }

    public function testTheLockCheckEndsTheDayBeforeTheNextRuleOfTheCategory(): void {
        $this->rules[] = self::rule(2, 'saturday', '2026-10-01', 5000);

        $this->service()->save('hr', [['category' => 'saturday', 'percent' => 40, 'validFrom' => '2026-08-01']]);

        $this->assertContains([1, '2026-08-01', '2026-09-30'], $this->checked);
    }

    public function testTheLockCheckStartsAtTheFirstWerkPlusMonth(): void {
        $this->markedMonths = ['2026-10', '2026-11'];

        $this->service()->save('hr', [['category' => 'sunday', 'percent' => 50, 'validFrom' => '2020-01-01']]);

        $this->assertContains([1, '2026-10-01', '2026-12-15'], $this->checked);
    }

    public function testWithoutAnyMarkedMonthTheCurrentMonthIsChecked(): void {
        $this->markedMonths = [];

        $this->service()->save('hr', [['category' => 'sunday', 'percent' => 50, 'validFrom' => '2020-01-01']]);

        $this->assertContains([1, '2026-12-01', '2026-12-15'], $this->checked);
    }

    public function testAFutureValidFromNeedsNoLockCheck(): void {
        $this->service()->save('hr', [['category' => 'sunday', 'percent' => 50, 'validFrom' => '2027-03-01']]);

        $this->assertSame([], $this->checked);
        $this->assertCount(1, $this->inserted);
    }

    public function testAZeroRateWithoutAnExistingRuleChangesNothing(): void {
        $this->service()->save('hr', [['category' => 'sunday', 'percent' => 0, 'validFrom' => '2026-06-01']]);

        $this->assertSame([], $this->inserted);
        $this->assertSame([], $this->checked);
    }

    public function testTheSameCategoryAndDayTwiceIsRejected(): void {
        $this->expectException(ValidationException::class);
        $this->service()->save('hr', [
            ['category' => 'sunday', 'percent' => 50, 'validFrom' => '2026-06-01'],
            ['category' => 'sunday', 'percent' => 60, 'validFrom' => '2026-06-01'],
        ]);
    }

    public function testTooManyRowsAreRejected(): void {
        $rows = [];
        for ($i = 1; $i <= 51; $i++) {
            $rows[] = ['category' => 'sunday', 'percent' => 50, 'validFrom' => sprintf('2026-%02d-%02d', intdiv($i - 1, 28) + 1, ($i - 1) % 28 + 1)];
        }
        $this->expectException(ValidationException::class);
        $this->service()->save('hr', $rows);
    }

    public function testWithoutWerkPlusNothingCanBeChanged(): void {
        $this->licensed = false;

        $this->expectException(ForbiddenException::class);
        $this->service()->save('hr', [['category' => 'saturday', 'percent' => 50, 'validFrom' => '2026-06-01']]);
    }

    /** @return array<string, array{0: array<string, mixed>}> */
    public static function invalidRows(): array {
        return [
            'unknown category' => [['category' => 'monday', 'percent' => 50, 'validFrom' => '2026-06-01']],
            'negative rate' => [['category' => 'saturday', 'percent' => -1, 'validFrom' => '2026-06-01']],
            'rate above 1000 %' => [['category' => 'saturday', 'percent' => 1000.01, 'validFrom' => '2026-06-01']],
            'three decimals' => [['category' => 'saturday', 'percent' => 12.345, 'validFrom' => '2026-06-01']],
            'rate as text' => [['category' => 'saturday', 'percent' => 'viel', 'validFrom' => '2026-06-01']],
            'half a window' => [['category' => 'saturday', 'percent' => 50, 'windowStart' => '13:00', 'validFrom' => '2026-06-01']],
            'malformed time' => [['category' => 'saturday', 'percent' => 50, 'windowStart' => '9:00', 'windowEnd' => '12:00', 'validFrom' => '2026-06-01']],
            'hour 24' => [['category' => 'saturday', 'percent' => 50, 'windowStart' => '13:00', 'windowEnd' => '24:00', 'validFrom' => '2026-06-01']],
            'night without window' => [['category' => 'night', 'percent' => 25, 'validFrom' => '2026-06-01']],
            'night window without length' => [['category' => 'night', 'percent' => 25, 'windowStart' => '22:00', 'windowEnd' => '22:00', 'validFrom' => '2026-06-01']],
            'more than ten years ahead' => [['category' => 'saturday', 'percent' => 50, 'validFrom' => '2037-01-01']],
            'bad date' => [['category' => 'saturday', 'percent' => 50, 'validFrom' => '01.06.2026']],
        ];
    }

    /**
     * @dataProvider invalidRows
     * @param array<string, mixed> $row
     */
    public function testInvalidRowsAreRejected(array $row): void {
        $this->expectException(ValidationException::class);
        $this->service()->save('hr', [$row]);
    }

    public function testOneInvalidRowSavesNothing(): void {
        try {
            $this->service()->save('hr', [
                ['category' => 'sunday', 'percent' => 50, 'validFrom' => '2026-06-01'],
                ['category' => 'night', 'percent' => 25, 'validFrom' => '2026-06-01'],
            ]);
        } catch (ValidationException) {
        }
        $this->assertSame([], $this->inserted);
    }

    public function testListReturnsAllRulesAndTheLicence(): void {
        $list = $this->service()->list();

        $this->assertTrue($list['licensed']);
        $this->assertSame('saturday', $list['rules'][0]['category']);
        $this->assertSame(25, $list['rules'][0]['percent']);
    }

    private static function rule(int $id, string $category, string $validFrom, int $basisPoints): TimeSurchargeRule {
        $rule = new TimeSurchargeRule();
        $rule->setId($id);
        $rule->setCategory($category);
        $rule->setValidFrom(new DateTime($validFrom));
        $rule->setBasisPoints($basisPoints);
        return $rule;
    }

    private static function employee(int $id): Employee {
        $employee = new Employee();
        $employee->setId($id);
        return $employee;
    }
}
