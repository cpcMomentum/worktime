<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use DateTime;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\ArchiveService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\HolidayService;
use OCA\WorkTime\Service\PdfService;
use OCA\WorkTime\Service\TimeEntryService;
use OCA\WorkTime\Service\WorkScheduleService;
use OCP\IConfig;
use OCP\L10N\IFactory;
use PHPUnit\Framework\TestCase;
use ReflectionMethod;

/** Das archivierte Monats-PDF braucht dieselbe Arbeitstag-Karte wie das PDF auf Abruf. */
class ArchiveServiceWorkingDayValuesTest extends TestCase {

    private function stats(Employee $employee): array {
        $schedule = $this->createMock(WorkScheduleService::class);
        $schedule->method('getWorkingDayValues')->willReturnCallback(
            static fn (int $id, DateTime $start, DateTime $end) => [$start->format('Y-m-d') => 1.0, $end->format('Y-m-d') => 0.5]
        );
        $service = new ArchiveService(
            $this->createMock(CompanySettingsService::class),
            $this->createMock(EmployeeService::class),
            $this->createMock(TimeEntryService::class),
            $this->createMock(AbsenceService::class),
            $this->createMock(HolidayService::class),
            $schedule,
            $this->createMock(PdfService::class),
            $this->createMock(IFactory::class),
            $this->createMock(IConfig::class),
        );
        $method = new ReflectionMethod(ArchiveService::class, 'calculateMonthlyStats');
        $method->setAccessible(true);
        return $method->invoke($service, $employee, 2026, 6, [], [], []);
    }

    private function employee(?string $entry = null, ?string $exit = null): Employee {
        $employee = new Employee();
        $employee->setId(1);
        if ($entry !== null) {
            $employee->setEntryDate(new DateTime($entry));
        }
        if ($exit !== null) {
            $employee->setExitDate(new DateTime($exit));
        }
        return $employee;
    }

    public function testStatsCarryTheWorkingDayValuesOfTheMonth(): void {
        $stats = $this->stats($this->employee());

        $this->assertSame(['2026-06-01' => 1.0, '2026-06-30' => 0.5], $stats['workingDayValues']);
    }

    public function testWorkingDayValuesAreClippedToEmploymentPeriod(): void {
        $stats = $this->stats($this->employee('2026-06-10', '2026-06-20'));

        $this->assertSame(['2026-06-10' => 1.0, '2026-06-20' => 0.5], $stats['workingDayValues']);
    }

    public function testWorkingDayValuesAreEmptyOutsideEmploymentPeriod(): void {
        $this->assertSame([], $this->stats($this->employee('2026-07-01'))['workingDayValues']);
        $this->assertSame([], $this->stats($this->employee(null, '2026-05-31'))['workingDayValues']);
    }
}
