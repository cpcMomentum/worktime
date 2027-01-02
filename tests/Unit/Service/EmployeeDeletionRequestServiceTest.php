<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Service;

use OCA\WorkTime\Db\AuditLog;
use OCA\WorkTime\Db\DeletionRequest;
use OCA\WorkTime\Db\DeletionRequestMapper;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Notification\NotificationService;
use OCA\WorkTime\Service\AuditLogService;
use OCA\WorkTime\Service\EmployeeDeletionRequestService;
use OCA\WorkTime\Service\EmployeeDeletionService;
use OCA\WorkTime\Service\ForbiddenException;
use OCA\WorkTime\Service\NotFoundException;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\ValidationException;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\IL10N;
use OCP\IUserManager;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class EmployeeDeletionRequestServiceTest extends TestCase {

    private const DAY = 86400;
    private const START = 1_800_000_000;

    private int $now = self::START;
    private DeletionRequestMapper $mapper;
    private EmployeeMapper $employees;
    private EmployeeDeletionService $deletion;
    private NotificationService $notifications;
    private AuditLogService $audit;
    private LoggerInterface $logger;
    private EmployeeDeletionRequestService $service;
    private ?\Throwable $managersFail = null;
    private int $delivered = 2;

    protected function setUp(): void {
        $this->mapper = $this->createMock(DeletionRequestMapper::class);
        $this->employees = $this->createMock(EmployeeMapper::class);
        $this->deletion = $this->createMock(EmployeeDeletionService::class);
        $this->notifications = $this->createMock(NotificationService::class);
        $this->audit = $this->createMock(AuditLogService::class);
        $this->logger = $this->createMock(LoggerInterface::class);
        $permissions = $this->createMock(PermissionService::class);
        $permissions->method('getEmployeeManagerUserIds')->willReturnCallback(fn (): array => $this->managersFail ? throw $this->managersFail : ['admin', 'hr']);
        $this->notifications->method('notifyEmployeeDeletion')->willReturnCallback(fn (): int => $this->delivered);
        $time = $this->createMock(ITimeFactory::class);
        $time->method('getTime')->willReturnCallback(fn (): int => $this->now);
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnCallback(static fn (string $text, array $p = []): string => vsprintf($text, $p));

        $this->service = new EmployeeDeletionRequestService(
            $this->mapper, $this->employees, $this->deletion, $permissions, $this->notifications,
            $this->audit, $this->createMock(IUserManager::class), $time, $l, $this->logger,
        );
    }

    private function employee(): Employee {
        $employee = new Employee();
        $employee->setId(7);
        $employee->setUserId('jdoe');
        $employee->setFirstName('Jane');
        $employee->setLastName('Doe');
        $this->employees->method('find')->with(7)->willReturn($employee);
        return $employee;
    }

    private function request(?int $remindedAt = null): DeletionRequest {
        $request = new DeletionRequest();
        $request->setId(3);
        $request->setEmployeeId(7);
        $request->setReason('retention_over');
        $request->setRequestedBy('hr');
        $request->setRequestedAt(self::START);
        $request->setDueAt(self::START + 30 * self::DAY);
        $request->setRemindedAt($remindedAt);
        $this->mapper->method('find')->willReturn($request);
        return $request;
    }

    public function testDataIsNotDeletedButRequested(): void {
        $this->employee();
        $this->deletion->method('needsRequest')->willReturn(true);
        $this->deletion->expects($this->never())->method('delete');
        $this->mapper->expects($this->once())->method('insert')->willReturnCallback(static function (DeletionRequest $r): DeletionRequest {
            $r->setId(3);
            return $r;
        });
        $this->notifications->expects($this->once())->method('notifyEmployeeDeletion')
            ->with($this->isInstanceOf(DeletionRequest::class), ['admin', 'hr'], false);
        $this->audit->expects($this->once())->method('logUpdate')->with('hr', AuditLog::ENTITY_EMPLOYEE, 7);

        $request = $this->service->deleteOrRequest(7, 'retention_over', 'hr');

        $this->assertSame(self::START + 30 * self::DAY, $request?->getDueAt());
        $this->assertSame('hr', $request?->getRequestedBy());
    }

    public function testAPersonWithoutRecordsIsDeletedAtOnceWithoutReason(): void {
        $employee = $this->employee();
        $this->deletion->method('needsRequest')->willReturn(false);
        $this->mapper->expects($this->never())->method('insert');
        $this->deletion->expects($this->once())->method('delete')->with($employee, 'hr');

        $this->assertNull($this->service->deleteOrRequest(7, null, 'hr'));
    }

    /** @dataProvider badReasons */
    public function testAReasonFromTheListIsRequired(?string $reason): void {
        $this->employee();
        $this->deletion->method('needsRequest')->willReturn(true);
        $this->mapper->expects($this->never())->method('insert');
        $this->expectException(ValidationException::class);
        $this->service->deleteOrRequest(7, $reason, 'hr');
    }

    public static function badReasons(): array {
        return [[null], [''], ['Jane Doe ist weg']];
    }

    public function testASecondRequestForTheSamePersonIsRejected(): void {
        $this->employee();
        $this->deletion->method('needsRequest')->willReturn(true);
        $this->mapper->method('existsForEmployee')->with(7)->willReturn(true);
        $this->mapper->expects($this->never())->method('insert');
        $this->expectException(ValidationException::class);
        $this->service->deleteOrRequest(7, 'retention_over', 'hr');
    }

    public function testASecondPersonConfirmsAndTheDataIsDeleted(): void {
        $employee = $this->employee();
        $this->request();
        $this->deletion->expects($this->once())->method('delete')->with($employee, 'admin', $this->callback(static fn (array $r): bool => $r['requestedBy'] === 'hr'
            && $r['confirmedBy'] === 'admin' && $r['deletionReason'] === 'retention_over'
            && !str_contains((string)json_encode($r), 'Jane') && !str_contains((string)json_encode($r), 'jdoe')), 3);
        $this->notifications->expects($this->once())->method('withdrawEmployeeDeletion')->with(3);

        $this->service->confirm(3, 'admin');
    }

    /** @dataProvider notASecondPerson */
    public function testRequesterAndAffectedPersonCannotConfirm(string $userId): void {
        $this->employee();
        $this->request();
        $this->deletion->expects($this->never())->method('delete');
        $this->expectException(ForbiddenException::class);
        $this->service->confirm(3, $userId);
    }

    public static function notASecondPerson(): array {
        return ['requester' => ['hr'], 'affected person' => ['jdoe']];
    }

    public function testAnyManagerCanWithdrawUntilTheDataIsGone(): void {
        $this->employee();
        $this->request(self::START + 23 * self::DAY);
        $this->now = self::START + 31 * self::DAY;
        $this->mapper->expects($this->once())->method('deleteById')->with(3)->willReturn(1);
        $this->notifications->expects($this->once())->method('withdrawEmployeeDeletion')->with(3);
        $this->audit->expects($this->once())->method('logUpdate')->with('admin', AuditLog::ENTITY_EMPLOYEE, 7);

        $this->service->withdraw(3, 'admin');
    }

    public function testWithdrawingSomethingAlreadyDecidedFails(): void {
        $this->employee();
        $this->request();
        $this->mapper->method('deleteById')->willReturn(0);
        $this->audit->expects($this->never())->method('logUpdate');
        $this->expectException(NotFoundException::class);
        $this->service->withdraw(3, 'admin');
    }

    public function testNothingHappensBeforeTheReminder(): void {
        $this->mapper->method('findAll')->willReturn([$this->request()]);
        $this->now = self::START + 22 * self::DAY - 1;
        $this->notifications->expects($this->never())->method('notifyEmployeeDeletion');
        $this->deletion->expects($this->never())->method('delete');
        $this->service->processDue();
    }

    public function testRemindsAtLeastSevenDaysBefore(): void {
        $request = $this->request();
        $this->mapper->method('findAll')->willReturn([$request]);
        $this->now = self::START + 22 * self::DAY + 3600;
        $this->mapper->expects($this->once())->method('markReminded')->with(3, $this->now, $request->getDueAt())->willReturn(1);
        $this->notifications->expects($this->once())->method('notifyEmployeeDeletion')->with($request, ['admin', 'hr'], true);
        $this->deletion->expects($this->never())->method('delete');
        $this->service->processDue();
    }

    public function testAReminderForARequestWithdrawnMeanwhileIsTakenBack(): void {
        $this->mapper->method('findAll')->willReturn([$this->request()]);
        $this->now = self::START + 23 * self::DAY;
        $this->mapper->method('markReminded')->willReturn(0);
        $this->notifications->expects($this->once())->method('withdrawEmployeeDeletion')->with(3);
        $this->service->processDue();
    }

    public function testAReminderSentByAnotherRunStays(): void {
        $this->mapper->method('findAll')->willReturn([$this->request()]);
        $this->now = self::START + 23 * self::DAY;
        $this->mapper->method('markReminded')->willReturn(0);
        $this->mapper->method('existsForEmployee')->willReturn(true);
        $this->notifications->expects($this->never())->method('withdrawEmployeeDeletion');
        $this->service->processDue();
    }

    /** @dataProvider reminderFailures */
    public function testAReminderNobodyGotDoesNotCount(int $delivered, ?\Throwable $managersFail): void {
        $this->delivered = $delivered;
        $this->managersFail = $managersFail;
        $this->mapper->method('findAll')->willReturn([$this->request()]);
        $this->now = self::START + 23 * self::DAY;
        $this->mapper->expects($this->never())->method('markReminded');
        $this->logger->expects($this->once())->method('error');
        $this->service->processDue();
    }

    public static function reminderFailures(): array {
        return ['not delivered' => [0, null], 'group backend down' => [2, new \RuntimeException('LDAP')]];
    }

    public function testAFiledRequestStandsEvenIfNobodyCouldBeTold(): void {
        $this->managersFail = new \RuntimeException('LDAP');
        $this->employee();
        $this->deletion->method('needsRequest')->willReturn(true);
        $this->mapper->method('insert')->willReturnArgument(0);
        $this->logger->expects($this->once())->method('error');
        $this->assertNotNull($this->service->deleteOrRequest(7, 'other', 'hr'));
    }

    public function testAnOpenRequestIsNotBypassedOnceTheRecordsAreGone(): void {
        $this->employee();
        $this->deletion->method('needsRequest')->willReturn(false);
        $this->mapper->method('existsForEmployee')->willReturn(true);
        $this->deletion->expects($this->never())->method('delete');
        $this->expectException(ValidationException::class);
        $this->service->deleteOrRequest(7, null, 'hr');
    }

    public function testTheProtocolDoesNotNameSomeoneWhoAskedForTheirOwnDeletion(): void {
        $this->employee();
        $request = $this->request();
        $request->setRequestedBy('jdoe');
        $this->deletion->expects($this->once())->method('delete')->willReturnCallback(function (Employee $e, string $actor, array $record): array {
            $this->assertStringNotContainsString('jdoe', $actor . json_encode($record));
            $this->assertTrue($record['requestedByAffectedPerson']);
            return [];
        });
        $this->service->confirm(3, 'admin');
    }

    public function testAnOverdueRequestWithoutReminderGetsSevenMoreDays(): void {
        $request = $this->request();
        $this->mapper->method('findAll')->willReturn([$request]);
        $this->now = self::START + 90 * self::DAY;
        $this->mapper->expects($this->once())->method('markReminded')->with(3, $this->now, $this->now + 7 * self::DAY)->willReturn(1);
        $this->deletion->expects($this->never())->method('delete');
        $this->service->processDue();
        $this->assertSame($this->now + 7 * self::DAY, $request->getDueAt());
    }

    public function testDeletesAfterThirtyDaysAndNotASecondEarlier(): void {
        $employee = $this->employee();
        $this->mapper->method('findAll')->willReturn([$this->request(self::START + 23 * self::DAY)]);
        $calls = 0;
        $this->deletion->method('delete')->willReturnCallback(function (Employee $e, string $actor, array $record, ?int $id) use (&$calls, $employee): array {
            $this->assertSame([$employee, 'system', null, 3], [$e, $actor, $record['confirmedBy'], $id]);
            $calls++;
            return [];
        });
        $this->now = self::START + 30 * self::DAY - 1;
        $this->service->processDue();
        $this->assertSame(0, $calls);
        $this->now++;
        $this->service->processDue();
        $this->assertSame(1, $calls);
    }

    public function testOneFailureDoesNotStopTheOthers(): void {
        $first = $this->request(self::START + 23 * self::DAY);
        $second = clone $first;
        $second->setId(4);
        $this->employee();
        $this->mapper->method('findAll')->willReturn([$first, $second]);
        $this->now = self::START + 30 * self::DAY;
        $seen = [];
        $this->deletion->method('delete')->willReturnCallback(static function (Employee $e, string $a, array $r, ?int $id) use (&$seen): array {
            $seen[] = $id;
            if ($id === 3) {
                throw new \RuntimeException('database went away');
            }
            return [];
        });
        $this->logger->expects($this->once())->method('error');
        $this->service->processDue();
        $this->assertSame([3, 4], $seen);
    }

    public function testARequestWithoutPersonIsDropped(): void {
        $this->mapper->method('findAll')->willReturn([$this->request(self::START + 23 * self::DAY)]);
        $this->employees->method('find')->willThrowException(new DoesNotExistException(''));
        $this->now = self::START + 30 * self::DAY;
        $this->mapper->expects($this->once())->method('deleteById')->with(3);
        $this->notifications->expects($this->once())->method('withdrawEmployeeDeletion')->with(3);
        $this->service->processDue();
    }

    public function testListSaysWhoMayConfirm(): void {
        $this->employees->method('findAll')->willReturn([$this->employee()]);
        $this->mapper->method('findAll')->willReturn([$this->request()]);
        $this->assertFalse($this->service->findAll('hr')[0]['canConfirm']);
        $this->assertFalse($this->service->findAll('jdoe')[0]['canConfirm']);
        $entry = $this->service->findAll('admin')[0];
        $this->assertTrue($entry['canConfirm']);
        $this->assertSame(7, $entry['employeeId']);
        $this->assertSame('hr', $entry['requestedByName']);
    }
}
