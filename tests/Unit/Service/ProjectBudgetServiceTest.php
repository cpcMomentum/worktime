<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\Project;
use OCA\WorkTime\Db\ProjectLeadMapper;
use OCA\WorkTime\Db\ProjectMapper;
use OCA\WorkTime\Db\ProjectRate;
use OCA\WorkTime\Db\ProjectRateMapper;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\Notification\NotificationService;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\ForbiddenException;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\ProjectBudgetService;
use OCA\WorkTime\Service\ValidationException;
use OCP\IGroupManager;
use OCP\IL10N;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class ProjectBudgetServiceTest extends TestCase {

    private bool $licensed = true;
    private bool $surchargeLicensed = true;
    private Project $project;
    /** @var ProjectRate[] */
    private array $rates = [];
    /** @var int[] */
    private array $leadIds = [];
    /** @var list<array{employeeId: int, date: string, minutes: int}> */
    private array $bookings = [];
    /** @var array<int, string> */
    private array $firstBookings = [];
    /** @var string[] */
    private array $hrUserIds = ['hr1'];
    /** @var list<array{0: string, 1: int, 2: int}> */
    private array $sent = [];

    private ProjectMapper&MockObject $projectMapper;
    private ProjectRateMapper&MockObject $rateMapper;
    private ProjectLeadMapper&MockObject $leadMapper;
    private AuditLogService&MockObject $audit;

    protected function setUp(): void {
        parent::setUp();
        $this->project = new Project();
        $this->project->setId(5);
        $this->project->setName('Relaunch');
        $this->project->setCode('P-5');

        $this->projectMapper = $this->createMock(ProjectMapper::class);
        $this->projectMapper->method('find')->willReturnCallback(fn () => $this->project);
        $this->projectMapper->method('update')->willReturnCallback(fn (Project $p) => $p);
        $this->rateMapper = $this->createMock(ProjectRateMapper::class);
        $this->rateMapper->method('findForProject')->willReturnCallback(fn () => $this->rates);
        $this->leadMapper = $this->createMock(ProjectLeadMapper::class);
        $this->leadMapper->method('findEmployeeIdsForProject')->willReturnCallback(fn () => $this->leadIds);
        $this->audit = $this->createMock(AuditLogService::class);
    }

    private ?TimeEntryMapper $entries = null;

    private function service(): ProjectBudgetService {
        $entries = $this->entries ?? $this->createMock(TimeEntryMapper::class);
        $entries->method('sumWorkMinutesByEmployeeAndDateForProject')->willReturnCallback(fn () => $this->bookings);
        $entries->method('firstBookingDatesForProject')->willReturnCallback(fn () => $this->firstBookings);

        $entitlement = $this->createMock(EntitlementService::class);
        $entitlement->method('hasFeature')->willReturnCallback(fn (string $flag) => match ($flag) {
            'wt_project_budget' => $this->licensed,
            'wt_project_surcharges' => $this->surchargeLicensed,
            default => false,
        });

        $employees = $this->createMock(EmployeeMapper::class);
        $employees->method('findAll')->willReturn([
            $this->employee(1, 'lea', 'Lea', 'Lang'),
            $this->employee(2, 'max', 'Max', 'Muster'),
            $this->employee(3, 'pia', 'Pia', 'Leitung'),
        ]);

        $permissions = $this->createMock(PermissionService::class);
        $permissions->method('getHrManagerUserIds')->willReturnCallback(fn () => $this->hrUserIds);
        $permissions->method('getEmployeeForUser')->willReturnCallback(fn (string $uid) => match ($uid) {
            'pia' => $this->employee(3, 'pia', 'Pia', 'Leitung'),
            'lea' => $this->employee(1, 'lea', 'Lea', 'Lang'),
            default => null,
        });

        $notifications = $this->createMock(NotificationService::class);
        $notifications->method('notifyProjectBudgetThreshold')->willReturnCallback(
            function (string $userId, int $projectId, string $name, int $level): void {
                $this->sent[] = [$userId, $projectId, $level];
            }
        );

        $admin = $this->createMock(\OCP\IUser::class);
        $admin->method('getUID')->willReturn('admin');
        $adminGroup = $this->createMock(\OCP\IGroup::class);
        $adminGroup->method('getUsers')->willReturn([$admin]);
        $groups = $this->createMock(IGroupManager::class);
        $groups->method('get')->with('admin')->willReturn($adminGroup);

        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(fn (string $text, array $p = []) => vsprintf($text, $p));

        return new ProjectBudgetService(
            $this->projectMapper,
            $this->rateMapper,
            $this->leadMapper,
            $entries,
            $employees,
            $entitlement,
            $permissions,
            $notifications,
            $groups,
            $this->audit,
            $l10n,
            $this->createMock(LoggerInterface::class),
        );
    }

    private function employee(int $id, string $uid, string $first, string $last): Employee {
        $e = new Employee();
        $e->setId($id);
        $e->setUserId($uid);
        $e->setFirstName($first);
        $e->setLastName($last);
        return $e;
    }

    private function rate(int $employeeId, int $cents, string $from): ProjectRate {
        $r = new ProjectRate();
        $r->setProjectId(5);
        $r->setEmployeeId($employeeId);
        $r->setHourlyRateCents($cents);
        $r->setValidFrom(new DateTime($from));
        return $r;
    }

    private function booking(int $employeeId, string $date, int $minutes): array {
        return ['employeeId' => $employeeId, 'date' => $date, 'minutes' => $minutes];
    }

    public function testUsageAppliesTheRateValidOnTheBookingDay(): void {
        $this->project->setBudgetMinutes(100 * 60);
        $this->project->setBudgetCents(1_000_000);
        $this->rates = [$this->rate(1, 8000, '2026-01-01'), $this->rate(1, 10000, '2026-11-01')];
        $this->bookings = [
            $this->booking(1, '2026-10-30', 120),
            $this->booking(1, '2026-11-02', 90),
            $this->booking(2, '2026-11-03', 60),
        ];

        $usage = $this->service()->usage(5);

        $this->assertSame(4.5, $usage['usedHours']);
        $this->assertSame(310.0, $usage['usedAmount']);
        $this->assertSame(1.0, $usage['unratedHours']);
        $this->assertSame(95.5, $usage['remainingHours']);
        $this->assertSame(9690.0, $usage['remainingAmount']);
        $this->assertSame(4.5, $usage['percentHours']);
        $this->assertSame(3.1, $usage['percentAmount']);

        $this->assertSame([
            ['employeeId' => 1, 'name' => 'Lea Lang', 'hours' => 3.5, 'amount' => 310.0, 'unratedHours' => 0.0],
            ['employeeId' => 2, 'name' => 'Max Muster', 'hours' => 1.0, 'amount' => 0.0, 'unratedHours' => 1.0],
        ], $usage['employees']);

        $this->assertSame(['2026-10', '2026-11'], array_column($usage['months'], 'month'));
        $this->assertSame(2.0, $usage['months'][0]['hours']);
        $this->assertSame(4.5, $usage['months'][1]['cumulativeHours']);
        $this->assertSame(310.0, $usage['months'][1]['cumulativeAmount']);
    }

    public function testProjectSurchargeRaisesAmountsButNotHours(): void {
        $this->project->setBudgetCents(100_000);
        $this->project->setBudgetMinutes(10 * 60);
        $this->project->setSurchargeBasisPoints(1500);
        $this->rates = [$this->rate(1, 10000, '2026-01-01')];
        $this->bookings = [$this->booking(1, '2026-11-02', 120), $this->booking(2, '2026-11-03', 60)];

        $usage = $this->service()->usage(5);

        $this->assertSame(15.0, $usage['surchargePercent']);
        $this->assertSame(3.0, $usage['usedHours']);
        $this->assertSame(230.0, $usage['usedAmount']);
        $this->assertSame(770.0, $usage['remainingAmount']);
        $this->assertSame(23.0, $usage['percentAmount']);
        $this->assertSame(230.0, $usage['employees'][0]['amount']);
        $this->assertSame(230.0, $usage['months'][0]['cumulativeAmount']);
    }

    public function testSurchargeRoundsTheCentsOnce(): void {
        $this->project->setSurchargeBasisPoints(1250);
        $this->rates = [$this->rate(1, 9999, '2026-01-01')];
        $this->bookings = [$this->booking(1, '2026-11-02', 1), $this->booking(1, '2026-11-03', 7)];

        // 1 min: 9999 * 1.125 / 60 = 187.48 -> 187 ct; 7 min: 1312.37 -> 1312 ct
        $this->assertSame(14.99, $this->service()->usage(5)['usedAmount']);
    }

    public function testWithoutTheSurchargeFlagTheSurchargeIsNotApplied(): void {
        $this->surchargeLicensed = false;
        $this->project->setSurchargeBasisPoints(1500);
        $this->rates = [$this->rate(1, 10000, '2026-01-01')];
        $this->bookings = [$this->booking(1, '2026-11-02', 120)];

        $usage = $this->service()->usage(5);

        $this->assertNull($usage['surchargePercent']);
        $this->assertSame(200.0, $usage['usedAmount']);
    }

    public function testSurchargeCountsTowardsTheBudgetNotification(): void {
        $this->project->setBudgetCents(100_000);
        $this->project->setSurchargeBasisPoints(1500);
        $this->rates = [$this->rate(1, 10000, '2026-01-01')];
        $this->bookings = [$this->booking(1, '2026-11-02', 450)];

        $this->service()->checkThresholds(5);

        $this->assertSame(80, $this->project->getBudgetNotifiedLevel());
    }

    public function testSaveStoresTheSurchargeAndAuditsIt(): void {
        $this->audit->expects($this->once())->method('logUpdate')->with('hr', 'project_budget', 5, $this->anything(), $this->callback(
            fn (array $new) => $new['surchargePercent'] === 12.5
        ));

        $settings = $this->service()->saveSettings(5, null, null, null, [], [], 'hr', 12.5);

        $this->assertSame(1250, $this->project->getSurchargeBasisPoints());
        $this->assertSame(12.5, $settings['surchargePercent']);
    }

    public function testSaveWithZeroRemovesTheSurcharge(): void {
        $this->project->setSurchargeBasisPoints(1500);

        $this->service()->saveSettings(5, null, null, null, [], [], 'hr', 0.0);

        $this->assertNull($this->project->getSurchargeBasisPoints());
    }

    public function testSaveWithoutASurchargeValueKeepsTheStoredOne(): void {
        $this->project->setSurchargeBasisPoints(1500);

        $this->service()->saveSettings(5, null, null, null, [], [], 'hr');

        $this->assertSame(1500, $this->project->getSurchargeBasisPoints());
    }

    public function testSaveWithoutTheSurchargeFlagKeepsTheStoredSurcharge(): void {
        $this->surchargeLicensed = false;
        $this->project->setSurchargeBasisPoints(1500);

        $this->service()->saveSettings(5, null, null, null, [], [], 'hr', 20.0);

        $this->assertSame(1500, $this->project->getSurchargeBasisPoints());
    }

    public function testSurchargeOutsideTheAllowedRangeIsRejected(): void {
        foreach ([-1.0, 1000.01] as $value) {
            try {
                $this->service()->saveSettings(5, null, null, null, [], [], 'hr', $value);
                $this->fail('expected ValidationException for ' . $value);
            } catch (ValidationException $e) {
                $this->assertSame(['surchargePercent'], array_keys($e->getErrors()));
            }
        }
    }

    public function testUsageBeforeTheFirstRateCountsAsUnrated(): void {
        $this->rates = [$this->rate(1, 8000, '2026-11-01')];
        $this->bookings = [$this->booking(1, '2026-10-31', 60)];

        $usage = $this->service()->usage(5);

        $this->assertSame(0.0, $usage['usedAmount']);
        $this->assertSame(1.0, $usage['unratedHours']);
        $this->assertNull($usage['percentHours']);
        $this->assertNull($usage['remainingAmount']);
    }

    public function testUsageIsRefusedWithoutWerkPlus(): void {
        $this->licensed = false;
        $this->expectException(ForbiddenException::class);
        $this->service()->usage(5);
    }

    public function testCrossingEightyPercentNotifiesHrAndLeadsOnce(): void {
        $this->project->setBudgetMinutes(10 * 60);
        $this->leadIds = [3];
        $this->hrUserIds = ['hr1', 'pia'];
        $this->bookings = [$this->booking(1, '2026-11-02', 8 * 60)];
        $service = $this->service();

        $service->checkThresholds(5);
        $service->checkThresholds(5);

        $this->assertSame([['hr1', 5, 80], ['pia', 5, 80]], $this->sent);
        $this->assertSame(80, $this->project->getBudgetNotifiedLevel());
    }

    public function testTheHigherOfHoursAndAmountDecides(): void {
        $this->project->setBudgetMinutes(100 * 60);
        $this->project->setBudgetCents(10_000);
        $this->rates = [$this->rate(1, 10000, '2026-01-01')];
        $this->bookings = [$this->booking(1, '2026-11-02', 60)];

        $this->service()->checkThresholds(5);

        $this->assertSame([['hr1', 5, 100]], $this->sent);
    }

    public function testThresholdRearmsWhenUsageDropsBelow(): void {
        $this->project->setBudgetMinutes(10 * 60);
        $this->project->setBudgetNotifiedLevel(100);
        $this->bookings = [$this->booking(1, '2026-11-02', 9 * 60)];

        $this->service()->checkThresholds(5);

        $this->assertSame([], $this->sent);
        $this->assertSame(80, $this->project->getBudgetNotifiedLevel());
    }

    public function testNoNotificationWithoutWerkPlus(): void {
        $this->licensed = false;
        $this->project->setBudgetMinutes(60);
        $this->bookings = [$this->booking(1, '2026-11-02', 120)];
        $this->projectMapper->expects($this->never())->method('update');

        $this->service()->checkThresholds(5);

        $this->assertSame([], $this->sent);
        $this->assertNull($this->project->getBudgetNotifiedLevel());
    }

    public function testProjectsWithoutBudgetAreNotComputed(): void {
        $this->entries = $this->createMock(TimeEntryMapper::class);
        $this->entries->expects($this->never())->method('sumWorkMinutesByEmployeeAndDateForProject');
        $this->service()->checkThresholds(5);
        $this->assertSame([], $this->sent);
    }

    public function testRemovedBudgetRearmsTheStoredLevel(): void {
        $this->project->setBudgetNotifiedLevel(100);
        $this->service()->checkThresholds(5);
        $this->assertNull($this->project->getBudgetNotifiedLevel());
        $this->assertSame([], $this->sent);
    }

    public function testWithoutHrConfiguredAdminsAreNotified(): void {
        $this->hrUserIds = [];
        $this->project->setBudgetMinutes(60);
        $this->bookings = [$this->booking(1, '2026-11-02', 60)];

        $this->service()->checkThresholds(5);

        $this->assertSame([['admin', 5, 100]], $this->sent);
    }

    public function testProjectChangedNeverThrows(): void {
        $this->projectMapper = $this->createMock(ProjectMapper::class);
        $this->projectMapper->method('find')->willThrowException(new \RuntimeException('db down'));

        $this->service()->projectChanged(5);
        $this->service()->projectChanged(null);
        $this->addToAssertionCount(1);
    }

    public function testSaveStoresBudgetRatesAndLeadsAndAudits(): void {
        $this->rateMapper->expects($this->once())->method('replaceForProject')->with(5, $this->callback(
            fn (array $rates) => count($rates) === 1
                && $rates[0]->getEmployeeId() === 1
                && $rates[0]->getHourlyRateCents() === 9550
                && $rates[0]->getValidFrom()->format('Y-m-d') === '2026-11-01'
        ));
        $this->leadMapper->expects($this->once())->method('setLeads')->with(5, [3]);
        $this->audit->expects($this->once())->method('logUpdate')->with('hr', 'project_budget', 5, $this->anything(), $this->callback(
            fn (array $new) => !array_key_exists('rates', $new) && array_key_exists('rateCount', $new) && $new['poNumber'] === 'PO-77'
        ));

        $this->service()->saveSettings(5, ' PO-77 ', 120.5, 9999.99, [
            ['employeeId' => 1, 'hourlyRate' => 95.5, 'validFrom' => '2026-11-01'],
        ], [3], 'hr');

        $this->assertSame('PO-77', $this->project->getPoNumber());
        $this->assertSame(7230, $this->project->getBudgetMinutes());
        $this->assertSame(999999, $this->project->getBudgetCents());
    }

    public function testSaveRejectsInvalidInput(): void {
        $this->rateMapper->expects($this->never())->method('replaceForProject');
        try {
            $this->service()->saveSettings(5, str_repeat('x', 65), -1, null, [
                ['employeeId' => 1, 'hourlyRate' => 10, 'validFrom' => '2026-11-01'],
                ['employeeId' => 1, 'hourlyRate' => 12, 'validFrom' => '2026-11-01'],
                ['employeeId' => 99, 'hourlyRate' => -5, 'validFrom' => '2026-13-01'],
            ], [99], 'hr');
            $this->fail('expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertEqualsCanonicalizing(['poNumber', 'budgetHours', 'rates', 'leadIds'], array_keys($e->getErrors()));
        }
    }

    public function testRatesAboveTheLimitAreRejected(): void {
        $this->expectException(ValidationException::class);
        $this->service()->saveSettings(5, null, null, null, [
            ['employeeId' => 1, 'hourlyRate' => 100_000.01, 'validFrom' => '2026-11-01'],
        ], [], 'hr');
    }

    public function testSaveIsRefusedWithoutWerkPlus(): void {
        $this->licensed = false;
        $this->expectException(ForbiddenException::class);
        $this->service()->saveSettings(5, null, null, null, [], [], 'hr');
    }

    public function testSettingsReturnTheStoredValues(): void {
        $this->project->setPoNumber('PO-1');
        $this->project->setBudgetMinutes(90);
        $this->project->setBudgetCents(12345);
        $this->rates = [$this->rate(1, 8050, '2026-02-01')];
        $this->leadIds = [3];

        $this->assertSame([
            'poNumber' => 'PO-1',
            'budgetHours' => 1.5,
            'budgetAmount' => 123.45,
            'rates' => [['employeeId' => 1, 'hourlyRate' => 80.5, 'validFrom' => '2026-02-01']],
            'leadIds' => [3],
            'surchargePercent' => null,
            'firstBookings' => [],
        ], $this->service()->settings(5));
    }

    public function testSettingsListTheFirstBookingDayPerEmployee(): void {
        $this->firstBookings = [1 => '2026-03-02', 4 => '2026-05-11'];

        $this->assertSame([1 => '2026-03-02', 4 => '2026-05-11'], $this->service()->settings(5)['firstBookings']);
    }

    public function testSettingsWithoutLicenseExposeNoBookingDates(): void {
        $this->licensed = false;
        $this->entries = $this->createMock(TimeEntryMapper::class);
        $this->entries->expects($this->never())->method('firstBookingDatesForProject');
        $this->expectException(ForbiddenException::class);
        $this->service()->settings(5);
    }

    public function testPermissionFieldsMarkLeadsOnlyWithLicense(): void {
        $this->leadMapperReturnsProjectsFor3();
        $this->assertSame(['projectBudgetLicensed' => true, 'isProjectLead' => true], $this->service()->permissionFields('pia'));
        $this->assertSame(['projectBudgetLicensed' => true, 'isProjectLead' => false], $this->service()->permissionFields('lea'));
        $this->licensed = false;
        $this->assertSame(['projectBudgetLicensed' => false, 'isProjectLead' => false], $this->service()->permissionFields('pia'));
    }

    private function leadMapperReturnsProjectsFor3(): void {
        $this->leadMapper->method('findProjectIdsForEmployee')->willReturnCallback(fn (int $id) => $id === 3 ? [5] : []);
    }

    public function testOverviewListsOnlyTheRequestedProjectsWithoutDetail(): void {
        $other = new Project();
        $other->setId(6);
        $other->setName('Intern');
        $this->project->setBudgetMinutes(600);
        $this->projectMapper->method('findAll')->willReturn([$this->project, $other]);
        $this->bookings = [$this->booking(1, '2026-11-02', 60)];
        $service = $this->service();

        $this->assertSame([5], $service->budgetedProjectIds());
        $rows = $service->overview([5]);
        $this->assertCount(1, $rows);
        $this->assertSame(10.0, $rows[0]['percentHours']);
        $this->assertArrayNotHasKey('employees', $rows[0]);
    }
}
