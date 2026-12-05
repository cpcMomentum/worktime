<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use DateTime;
use OCA\WorkTime\Controller\MonthCloseController;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\MonthClose;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\MonthCloseService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\TimeEntryService;
use OCP\AppFramework\Http;
use OCP\IRequest;
use PHPUnit\Framework\TestCase;

class MonthCloseControllerTest extends TestCase {

    private MonthCloseService $monthClose;
    private PermissionService $permissions;
    private TimeEntryService $timeEntries;

    protected function setUp(): void {
        $this->monthClose = $this->createMock(MonthCloseService::class);
        $this->permissions = $this->createMock(PermissionService::class);
        $this->timeEntries = $this->createMock(TimeEntryService::class);
    }

    private function controller(?EmployeeService $employees = null): MonthCloseController {
        return new MonthCloseController(
            $this->createMock(IRequest::class),
            'lea',
            $this->monthClose,
            $this->permissions,
            $this->timeEntries,
            $employees ?? $this->createMock(EmployeeService::class),
        );
    }

    private function closeRecord(): MonthClose {
        $close = new MonthClose();
        $close->setId(3);
        $close->setEmployeeId(1);
        $close->setYear(2026);
        $close->setMonth(11);
        $close->setClosedBy('lea');
        $close->setClosedAt(new DateTime('2026-11-30 18:00'));
        return $close;
    }

    public function testEmployeeClosesOwnMonthAndArchiveIsQueued(): void {
        $self = new Employee();
        $self->setId(1);
        $this->permissions->method('canEditTimeEntry')->with('lea', 1)->willReturn(true);
        $this->permissions->method('getEmployeeForUser')->willReturn($self);
        $this->monthClose->expects($this->once())->method('close')->with(1, 2026, 11, 'lea')->willReturn($this->closeRecord());
        $this->monthClose->expects($this->once())->method('queueArchive')->with($this->anything(), 1);

        $response = $this->controller()->close(1, 2026, 11);

        $this->assertSame(Http::STATUS_OK, $response->getStatus());
    }

    public function testClosingSomeoneElsesMonthNeedsHr(): void {
        $this->permissions->method('canEditTimeEntry')->with('lea', 2)->willReturn(false);
        $this->monthClose->expects($this->never())->method('close');

        $response = $this->controller()->close(2, 2026, 11);

        $this->assertSame(Http::STATUS_FORBIDDEN, $response->getStatus());
    }

    public function testReopenNeedsHrOrAdmin(): void {
        $this->permissions->method('canManageEmployees')->willReturn(false);
        $this->timeEntries->expects($this->never())->method('reopenMonth');

        $response = $this->controller()->reopen(1, 2026, 11, 'Urlaub fehlt noch');

        $this->assertSame(Http::STATUS_FORBIDDEN, $response->getStatus());
    }

    public function testReopenByHrRemovesArchive(): void {
        $this->permissions->method('canManageEmployees')->willReturn(true);
        $this->timeEntries->expects($this->once())->method('reopenMonth')
            ->with(1, 2026, 11, 'Urlaub fehlt noch', 'lea', true)->willReturn(['reopened' => 1, 'skipped' => 0]);
        $this->monthClose->expects($this->once())->method('cleanupArchive')->with(1, 2026, 11);

        $response = $this->controller()->reopen(1, 2026, 11, 'Urlaub fehlt noch');

        $this->assertSame(Http::STATUS_OK, $response->getStatus());
    }

    public function testStatusOfForeignEmployeeNeedsViewRight(): void {
        $this->permissions->method('canViewEmployee')->willReturn(false);

        $response = $this->controller()->status(2, 2026, 11);

        $this->assertSame(Http::STATUS_FORBIDDEN, $response->getStatus());
    }
    public function testOverviewOnlyListsApprovableEmployees(): void {
        $this->permissions->method('getApprovableEmployeeIds')->with('lea')->willReturn([4]);
        $this->monthClose->expects($this->once())->method('closesForMonth')->with([4], 2026, 11)->willReturn([]);
        $employee = new Employee();
        $employee->setId(4);
        $employee->setFirstName('Max');
        $employee->setLastName('Muster');
        $employees = $this->createMock(EmployeeService::class);
        $employees->expects($this->once())->method('find')->with(4)->willReturn($employee);

        $data = $this->controller($employees)->overview(2026, 11)->getData();

        $this->assertSame([4], array_column($data['employees'], 'employeeId'));
        $this->assertFalse($data['employees'][0]['closed']);
    }

    public function testCloseBeforeMonthEndAnswers400(): void {
        $this->permissions->method('canEditTimeEntry')->willReturn(true);
        $this->monthClose->method('close')->willThrowException(\OCA\WorkTime\Service\ValidationException::fromSingleError('month', 'zu früh'));
        $this->monthClose->expects($this->never())->method('queueArchive');

        $this->assertSame(Http::STATUS_BAD_REQUEST, $this->controller()->close(1, 2026, 12)->getStatus());
    }
}
