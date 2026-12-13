<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\AbsenceMapper;
use OCA\WorkTime\Db\ActivePunchMapper;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\HolidayMapper;
use OCA\WorkTime\Db\TimeEntryMapper;
use OCA\WorkTime\Db\WorkSchedule;
use OCA\WorkTime\Db\WorkScheduleMapper;
use OCA\WorkTime\Notification\NotificationService;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\HolidayService;
use OCA\WorkTime\Service\TimeEntryService;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\ValidationException;
use OCA\WorkTime\Service\WorkScheduleService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCP\IDBConnection;
use OCP\IL10N;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

/** Vacation quota with a real WorkScheduleService: only mappers and settings are mocked. */
class AbsenceServiceVacationRulesTest extends TestCase {

    /** @var array<string, string> */
    private array $settings = [];
    private Employee $employee;
    /** @var list<Absence> */
    private array $absences = [];
    private AbsenceService $service;
    private EmployeeMapper $employeeMapper;

    protected function setUp(): void {
        $this->settings = [];
        $this->absences = [];
        $this->employee = new Employee();
        $this->employee->setId(1);
        $this->employee->setFederalState('BW');
        $this->employee->setIsActive(true);
        $this->employee->setVacationDays(30);
        $this->employee->setEntryDate(new DateTime('2020-01-01'));
        $this->employee->setExitDate(new DateTime('2026-03-31'));
        $this->employee->setVacationTransferred(false);
        $this->employee->setVacationExitLegacy(false);

        $schedule = new WorkSchedule();
        $schedule->setEmployeeId(1);
        $schedule->setValidFrom(new DateTime('2020-01-01'));
        $schedule->setVacationDays(30);
        foreach (['setMonHours', 'setTueHours', 'setWedHours', 'setThuHours', 'setFriHours'] as $setter) {
            $schedule->$setter('8.00');
        }
        $schedule->setSatHours('0.00');
        $schedule->setSunHours('0.00');
        $scheduleMapper = $this->createMock(WorkScheduleMapper::class);
        $scheduleMapper->method('findByEmployeeAndDateRange')->willReturn([$schedule]);
        $scheduleMapper->method('findByEmployeeId')->willReturn([$schedule]);

        $this->employeeMapper = $this->createMock(EmployeeMapper::class);
        $this->employeeMapper->method('find')->willReturnCallback(fn(): Employee => $this->employee);

        $companySettings = $this->createMock(CompanySettingsService::class);
        $companySettings->method('get')->willReturnCallback(fn(string $key) => $this->settings[$key] ?? null);

        $tz = $this->createMock(UserTimeZone::class);
        $tz->method('getTimeZone')->willReturn(new \DateTimeZone('Europe/Berlin'));

        $workSchedule = new WorkScheduleService(
            $scheduleMapper,
            $this->employeeMapper,
            $this->createMock(TimeEntryMapper::class),
            $companySettings,
            $this->createMock(AuditLogService::class),
            $this->createMock(LoggerInterface::class),
            $this->createMock(IL10N::class),
            $tz,
        );

        $absenceMapper = $this->createMock(AbsenceMapper::class);
        $absenceMapper->method('findByEmployeeAndYear')->willReturnCallback(fn(): array => $this->absences);
        $holidayMapper = $this->createMock(HolidayMapper::class);
        $holidayMapper->method('findHolidaysInRange')->willReturn([]);
        $carryover = $this->createMock(YearlyCarryoverService::class);
        $carryover->method('getVacationCarryoverDays')->willReturn(0.0);
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnCallback(
            fn(string $text, array $parameters = []): string => $parameters === [] ? $text : vsprintf($text, $parameters)
        );

        $this->service = new AbsenceService(
            $absenceMapper,
            $this->employeeMapper,
            $holidayMapper,
            $this->createMock(TimeEntryService::class),
            $this->createMock(AuditLogService::class),
            $this->createMock(NotificationService::class),
            $workSchedule,
            $this->createMock(HolidayService::class),
            $carryover,
            $companySettings,
            $this->createMock(ActivePunchMapper::class),
            $this->createMock(IDBConnection::class),
            $tz,
            $this->createMock(LoggerInterface::class),
            $l,
        );
    }

    private function approvedVacation(string $start, string $end, string $days): Absence {
        $absence = new Absence();
        $absence->setId(7);
        $absence->setEmployeeId(1);
        $absence->setType(Absence::TYPE_VACATION);
        $absence->setStatus(Absence::STATUS_APPROVED);
        $absence->setStartDate(new DateTime($start));
        $absence->setEndDate(new DateTime($end));
        $absence->setDays($days);
        return $absence;
    }

    public function testLegacyYearWithExitDateKeepsFullEntitlementAndNoClamp(): void {
        $this->settings[CompanySetting::KEY_VACATION_RULES_FROM_YEAR] = '2027';
        $this->absences = [$this->approvedVacation('2026-01-05', '2026-03-27', '35.00')];

        $this->assertSame(30.0, $this->service->effectiveVacationDays(1, 2026));
        $stats = $this->service->getVacationStats(1, 2026, 30.0);
        $this->assertSame(-5.0, $stats['remaining']);
        $this->assertFalse($stats['exitNoRefund']);
    }

    public function testFlaggedLegacyExitKeepsTheOldFullYearValue(): void {
        $this->employee->setVacationExitLegacy(true);

        $this->assertSame(30.0, $this->service->effectiveVacationDays(1, 2026));
        $this->assertSame(30.0, $this->service->baseVacationEntitlement(1, 2026));
    }

    public function testExitYearOverdrawnShowsZeroRemainingAndNoRefundHint(): void {
        $this->absences = [$this->approvedVacation('2026-02-02', '2026-02-27', '20.00')];

        $this->assertSame(8.0, $this->service->effectiveVacationDays(1, 2026));
        $stats = $this->service->getVacationStats(1, 2026, 8.0);
        $this->assertSame(0.0, $stats['remaining']);
        $this->assertTrue($stats['exitNoRefund']);
    }

    public function testExitYearQuotaRejectsMoreThanTheExitEntitlement(): void {
        $this->absences = [$this->approvedVacation('2026-01-05', '2026-01-12', '6.00')];
        $check = new \ReflectionMethod(AbsenceService::class, 'checkVacationQuota');

        $this->expectException(ValidationException::class);
        $check->invoke($this->service, 1, new DateTime('2026-03-02'), new DateTime('2026-03-06'), 'BW', 1.0);
    }

    public function testExitYearQuotaAcceptsTheRemainingExitDays(): void {
        $this->absences = [$this->approvedVacation('2026-01-05', '2026-01-12', '6.00')];
        $check = new \ReflectionMethod(AbsenceService::class, 'checkVacationQuota');

        $check->invoke($this->service, 1, new DateTime('2026-03-02'), new DateTime('2026-03-03'), 'BW', 1.0);
        $this->addToAssertionCount(1);
    }

    public function testBaseEntitlementOfALegacyYearIgnoresEntryYearProration(): void {
        $this->settings[CompanySetting::KEY_VACATION_RULES_FROM_YEAR] = '2027';
        $this->employee->setEntryDate(new DateTime('2026-08-01'));
        $this->employee->setExitDate(null);

        $this->assertSame(30.0, $this->service->baseVacationEntitlement(1, 2026));
    }

    public function testEffectiveVacationDaysResolvesTheEmployeeOnce(): void {
        $employeeMapper = $this->createMock(EmployeeMapper::class);
        $employeeMapper->expects($this->once())->method('find')->willReturn($this->employee);
        $service = new AbsenceService(
            $this->createMock(AbsenceMapper::class),
            $employeeMapper,
            $this->createMock(HolidayMapper::class),
            $this->createMock(TimeEntryService::class),
            $this->createMock(AuditLogService::class),
            $this->createMock(NotificationService::class),
            $this->workScheduleFor($employeeMapper),
            $this->createMock(HolidayService::class),
            $this->createMock(YearlyCarryoverService::class),
            $this->createMock(CompanySettingsService::class),
            $this->createMock(ActivePunchMapper::class),
            $this->createMock(IDBConnection::class),
            $this->createMock(UserTimeZone::class),
            $this->createMock(LoggerInterface::class),
            $this->createMock(IL10N::class),
        );

        $this->assertSame(8.0, $service->effectiveVacationDays(1, 2026));
    }

    private function workScheduleFor(EmployeeMapper $employeeMapper): WorkScheduleService {
        $schedule = new WorkSchedule();
        $schedule->setEmployeeId(1);
        $schedule->setValidFrom(new DateTime('2020-01-01'));
        $schedule->setVacationDays(30);
        foreach (['setMonHours', 'setTueHours', 'setWedHours', 'setThuHours', 'setFriHours'] as $setter) {
            $schedule->$setter('8.00');
        }
        $schedule->setSatHours('0.00');
        $schedule->setSunHours('0.00');
        $scheduleMapper = $this->createMock(WorkScheduleMapper::class);
        $scheduleMapper->method('findByEmployeeAndDateRange')->willReturn([$schedule]);

        return new WorkScheduleService(
            $scheduleMapper,
            $employeeMapper,
            $this->createMock(TimeEntryMapper::class),
            $this->createMock(CompanySettingsService::class),
            $this->createMock(AuditLogService::class),
            $this->createMock(LoggerInterface::class),
            $this->createMock(IL10N::class),
            $this->createMock(UserTimeZone::class),
        );
    }
}
