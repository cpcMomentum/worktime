<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use DateTime;
use OCA\WorkTime\Controller\AbsenceController;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Service\AbsenceService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\LocalDate;
use OCA\WorkTime\Service\NotFoundException;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\UserTimeZone;
use OCA\WorkTime\Service\WorkScheduleService;
use OCA\WorkTime\Service\YearlyCarryoverService;
use OCP\IL10N;
use OCP\IRequest;
use PHPUnit\Framework\TestCase;

/**
 * Genehmigte Abwesenheiten im Reiter „Genehmigt“: nur das eigene Team, laufendes und voriges Jahr.
 */
class AbsenceControllerApprovedTest extends TestCase {

    private AbsenceService $absenceService;
    private EmployeeService $employeeService;
    private PermissionService $permissionService;
    private YearlyCarryoverService $carryoverService;

    protected function setUp(): void {
        $this->absenceService = $this->createMock(AbsenceService::class);
        $this->employeeService = $this->createMock(EmployeeService::class);
        $this->permissionService = $this->createMock(PermissionService::class);
        $this->carryoverService = $this->createMock(YearlyCarryoverService::class);
    }

    private function makeController(): AbsenceController {
        $timeZone = $this->createMock(UserTimeZone::class);
        $timeZone->method('getTimeZone')->willReturn(new \DateTimeZone('Europe/Berlin'));
        return new AbsenceController(
            $this->createMock(IRequest::class),
            'boss',
            $this->absenceService,
            $this->employeeService,
            $this->permissionService,
            $this->createMock(WorkScheduleService::class),
            $this->carryoverService,
            $timeZone,
            $this->createMock(IL10N::class),
        );
    }

    private function employee(int $id, string $userId, string $first, string $last): Employee {
        $employee = new Employee();
        $employee->setId($id);
        $employee->setUserId($userId);
        $employee->setFirstName($first);
        $employee->setLastName($last);
        return $employee;
    }

    public function testListsApprovedAbsencesOfTheTeamSinceLastYearWithNames(): void {
        $this->permissionService->method('getTeamMembers')->with('boss')->willReturn([
            $this->employee(3, 'lea', 'Lea', 'Test'),
            $this->employee(4, 'tim', 'Tim', 'Test'),
        ]);
        $absence = new Absence();
        $absence->setId(11);
        $absence->setEmployeeId(3);
        $absence->setType(Absence::TYPE_VACATION);
        $absence->setStatus(Absence::STATUS_APPROVED);
        $absence->setStartDate(new DateTime('2026-10-05'));
        $absence->setEndDate(new DateTime('2026-10-09'));
        $absence->setDays('5.00');
        $absence->setNote('Familienbesuch');
        $absence->setApprovedBy(9);
        $absence->setApprovedAt(new DateTime('2026-10-01 10:00'));

        $lastYear = (int)LocalDate::today(new \DateTimeZone('Europe/Berlin'))->format('Y') - 1;
        $this->absenceService->expects($this->once())
            ->method('findApprovedForOverview')
            ->with([3, 4], $lastYear)
            ->willReturn([$absence]);
        // Team members come from the team list; only the approver outside the team is looked up.
        $this->employeeService->expects($this->once())->method('find')->with(9)
            ->willReturn($this->employee(9, 'max', 'Max', 'Muster'));

        $response = $this->makeController()->approved();

        $this->assertSame(200, $response->getStatus());
        $data = $response->getData();
        $this->assertCount(1, $data);
        $this->assertSame(11, $data[0]['id']);
        $this->assertSame('Lea Test', $data[0]['employeeName']);
        $this->assertSame('lea', $data[0]['employeeUserId']);
        $this->assertSame('Max Muster', $data[0]['approvedByName']);
        $this->assertSame('Familienbesuch', $data[0]['note']);
    }

    public function testOpenRequestsNameTheBookedCarryoverTheyWouldChange(): void {
        $this->permissionService->method('canManageEmployees')->willReturn(true);
        $this->employeeService->method('find')->willReturn($this->employee(3, 'lea', 'Lea', 'Test'));
        $december = new Absence();
        $december->setEmployeeId(3);
        $december->setType(Absence::TYPE_VACATION);
        $december->setStartDate(new DateTime('2026-12-28'));
        $december->setEndDate(new DateTime('2026-12-28'));
        $march = new Absence();
        $march->setEmployeeId(3);
        $march->setType(Absence::TYPE_VACATION);
        $march->setStartDate(new DateTime('2027-03-01'));
        $march->setEndDate(new DateTime('2027-03-01'));
        $this->absenceService->method('findPendingForApproval')->willReturn([$december, $march]);
        $this->carryoverService->method('bookedCarryoverYear')
            ->willReturnCallback(static fn (int $id, DateTime $start): ?int => $start->format('Y') === '2026' ? 2027 : null);

        $data = $this->makeController()->pending()->getData();

        $this->assertSame(2027, $data[0]['bookedCarryoverYear']);
        $this->assertNull($data[1]['bookedCarryoverYear']);
    }

    public function testUnknownApproverLeavesTheNameEmpty(): void {
        $this->permissionService->method('getTeamMembers')->willReturn([$this->employee(3, 'lea', 'Lea', 'Test')]);
        $absence = new Absence();
        $absence->setId(12);
        $absence->setEmployeeId(3);
        $absence->setType(Absence::TYPE_SPECIAL);
        $absence->setStartDate(new DateTime('2026-05-04'));
        $absence->setEndDate(new DateTime('2026-05-04'));
        $absence->setApprovedBy(77);
        $this->absenceService->method('findApprovedForOverview')->willReturn([$absence]);
        $this->employeeService->method('find')->willReturnCallback(function (int $id): Employee {
            if ($id === 3) {
                return $this->employee(3, 'lea', 'Lea', 'Test');
            }
            throw new NotFoundException('gone');
        });

        $data = $this->makeController()->approved()->getData();

        $this->assertSame('', $data[0]['approvedByName']);
    }

    public function testWithoutTeamNothingIsQueried(): void {
        $this->permissionService->method('getTeamMembers')->willReturn([]);
        $this->absenceService->expects($this->never())->method('findApprovedForOverview');

        $response = $this->makeController()->approved();

        $this->assertSame(200, $response->getStatus());
        $this->assertSame([], $response->getData());
    }

    public function testApproverInTheTeamAndMissingApproverNeedNoLookup(): void {
        $this->permissionService->method('getTeamMembers')->willReturn([
            $this->employee(3, 'lea', 'Lea', 'Test'),
            $this->employee(4, 'tim', 'Tim', 'Test'),
        ]);
        $byTeamMember = $this->approvedAbsence(21, 3, 4);
        $withoutApprover = $this->approvedAbsence(22, 4, null);
        $this->absenceService->method('findApprovedForOverview')->willReturn([$byTeamMember, $withoutApprover]);
        $this->employeeService->expects($this->never())->method('find');

        $data = $this->makeController()->approved()->getData();

        $this->assertSame('Tim Test', $data[0]['approvedByName']);
        $this->assertSame('Tim Test', $data[1]['employeeName']);
        $this->assertSame('', $data[1]['approvedByName']);
    }

    private function approvedAbsence(int $id, int $employeeId, ?int $approvedBy): Absence {
        $absence = new Absence();
        $absence->setId($id);
        $absence->setEmployeeId($employeeId);
        $absence->setType(Absence::TYPE_VACATION);
        $absence->setStartDate(new DateTime('2026-06-01'));
        $absence->setEndDate(new DateTime('2026-06-02'));
        $absence->setApprovedBy($approvedBy);
        return $absence;
    }
}
