<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Notification;

use OCA\WorkTime\BackgroundJob\PushNotificationJob;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\ActivePunch;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Db\OvertimePayout;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Notification\NotificationService;
use OCA\WorkTime\Notification\Notifier;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\BackgroundJob\IJobList;
use OCP\IGroup;
use OCP\IGroupManager;
use OCP\IUser;
use OCP\Notification\IManager as INotificationManager;
use OCP\Notification\INotification;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

/**
 * Genehmigungs-Push wiring (#593 Phase B/C).
 *
 * Besides the in-app notification, the "submitted", "approved"/"rejected" and
 * stopwatch reminder events must *queue* a push job (never call APNs
 * synchronously). These tests pin that the job is enqueued for exactly those
 * events, carrying the resolved recipient and subject — and that subjects with
 * no push rendering (e.g. reopened) queue nothing.
 */
class NotificationServiceTest extends TestCase {

	private INotificationManager $notificationManager;
	private EmployeeMapper $employeeMapper;
	private IJobList $jobList;
	private NotificationService $service;

	protected function setUp(): void {
		$this->notificationManager = $this->createMock(INotificationManager::class);
		$this->notificationManager->method('createNotification')
			->willReturn($this->createMock(INotification::class));

		$this->employeeMapper = $this->createMock(EmployeeMapper::class);
		$this->jobList = $this->createMock(IJobList::class);

		$this->service = new NotificationService(
			$this->notificationManager,
			$this->employeeMapper,
			$this->createMock(LoggerInterface::class),
			$this->jobList,
			$this->adminGroup('admin', 'zweitadmin'),
			$this->clock(),
		);
	}

	public function testEmployeeDeletionReachesEveryManagerWithoutStoringTheName(): void {
		$request = new \OCA\WorkTime\Db\DeletionRequest();
		$request->setId(3);
		$request->setEmployeeId(7);
		$request->setDueAt(100);
		$notification = $this->createMock(INotification::class);
		$users = [];
		$notification->method('setUser')->willReturnCallback(function (string $u) use (&$users, $notification) {
			$users[] = $u;
			return $notification;
		});
		$notification->expects($this->exactly(2))->method('setSubject')->with('employee_deletion_reminder', ['employeeId' => 7, 'dueAt' => 100, 'requestedByName' => 'Hanna'])->willReturnSelf();
		$manager = $this->createMock(INotificationManager::class);
		$manager->method('createNotification')->willReturn($notification);
		// One account that cannot be reached must not keep the others uninformed.
		$calls = 0;
		$manager->expects($this->exactly(2))->method('notify')->willReturnCallback(static function () use (&$calls): void {
			if ($calls++ === 0) {
				throw new \RuntimeException('x');
			}
		});
		$manager->expects($this->once())->method('markProcessed');
		$service = new NotificationService($manager, $this->employeeMapper, $this->createMock(LoggerInterface::class), $this->jobList, $this->adminGroup(), $this->clock());

		$this->assertSame(1, $service->notifyEmployeeDeletion($request, ['admin', 'hr'], true, 'Hanna'));
		$this->assertSame(['admin', 'hr'], $users);
		$service->withdrawEmployeeDeletion(3);
	}

	private function stubEmployeeAndSupervisor(): void {
		$employee = new Employee();
		$employee->setId(1);
		$employee->setFirstName('Erika');
		$employee->setLastName('Muster');
		$employee->setUserId('erika');
		$employee->setSupervisorId(2);

		$supervisor = new Employee();
		$supervisor->setId(2);
		$supervisor->setUserId('boss');

		$this->employeeMapper->method('find')->willReturnCallback(
			static function (int $id) use ($employee, $supervisor): Employee {
				return $id === 2 ? $supervisor : $employee;
			}
		);
	}

	public function testAbsenceSubmittedQueuesPushForSupervisor(): void {
		$this->stubEmployeeAndSupervisor();
		$this->notificationManager->expects($this->once())->method('notify');

		$this->jobList->expects($this->once())
			->method('add')
			->with(
				PushNotificationJob::class,
				$this->callback(static function (array $arg): bool {
					return $arg['userId'] === 'boss'
						&& $arg['subject'] === 'absence_submitted'
						&& ($arg['params']['employeeName'] ?? null) === 'Erika Muster';
				})
			);

		$absence = new Absence();
		$absence->setId(99);
		$absence->setEmployeeId(1);
		$absence->setType(Absence::TYPE_VACATION);
		$absence->setStatus(Absence::STATUS_PENDING);
		$absence->setStartDate(new \DateTime('2026-08-01'));
		$absence->setEndDate(new \DateTime('2026-08-05'));

		$this->service->notifyAbsenceSubmitted($absence);
	}

	public function testOvertimePayoutReachesTheEmployeeWithoutTheNote(): void {
		$this->stubEmployeeAndSupervisor();
		$notification = $this->createMock(INotification::class);
		$notification->expects($this->once())->method('setUser')->with('erika');
		$notification->expects($this->once())->method('setObject')->with('overtime_payout', '5');
		$notification->expects($this->once())->method('setSubject')
			->with('overtime_payout', ['minutes' => 600, 'date' => '2026-12-31']);
		$manager = $this->createMock(INotificationManager::class);
		$manager->method('createNotification')->willReturn($notification);
		$manager->expects($this->once())->method('notify')->with($notification);
		$service = new NotificationService(
			$manager,
			$this->employeeMapper,
			$this->createMock(LoggerInterface::class),
			$this->jobList,
			$this->adminGroup('admin'),
			$this->clock(),
		);

		$payout = new OvertimePayout();
		$payout->setId(5);
		$payout->setEmployeeId(1);
		$payout->setMinutes(600);
		$payout->setPayoutDate(new \DateTime('2026-12-31'));
		$payout->setNote('Interner Vermerk von HR');
		$service->notifyOvertimePayout($payout);
	}

	public function testWithdrawsTheMessageOfADeletedPayout(): void {
		$notification = $this->createMock(INotification::class);
		$notification->expects($this->once())->method('setApp')->with('worktime')->willReturnSelf();
		$notification->expects($this->once())->method('setObject')->with('overtime_payout', '5')->willReturnSelf();
		$manager = $this->createMock(INotificationManager::class);
		$manager->method('createNotification')->willReturn($notification);
		$manager->expects($this->once())->method('markProcessed')->with($notification);

		(new NotificationService(
			$manager,
			$this->employeeMapper,
			$this->createMock(LoggerInterface::class),
			$this->jobList,
			$this->adminGroup('admin'),
			$this->clock(),
		))->withdrawOvertimePayout(5);
	}

	public function testAFailingMessageDoesNotStopThePayout(): void {
		$this->stubEmployeeAndSupervisor();
		$this->notificationManager->method('notify')->willThrowException(new \RuntimeException('down'));
		$this->notificationManager->method('markProcessed')->willThrowException(new \RuntimeException('down'));
		$payout = new OvertimePayout();
		$payout->setId(5);
		$payout->setEmployeeId(1);
		$payout->setPayoutDate(new \DateTime('2026-12-31'));

		$this->service->notifyOvertimePayout($payout);
		$this->service->withdrawOvertimePayout(5);
		$this->addToAssertionCount(1);
	}

	/** @dataProvider resubmissions */
	public function testResubmissionReachesTheSupervisorOnlyFromTheEmployee(string $actor, int $notices): void {
		$this->stubEmployeeAndSupervisor();
		$this->notificationManager->expects($this->exactly($notices))->method('notify');
		$absence = new Absence();
		$absence->setId(99);
		$absence->setEmployeeId(1);
		$absence->setType(Absence::TYPE_VACATION);
		$absence->setStartDate(new \DateTime('2026-08-01'));
		$absence->setEndDate(new \DateTime('2026-08-05'));

		$this->service->notifyAbsenceResubmitted($absence, $actor);
	}

	/** @return array<string, array{string, int}> */
	public static function resubmissions(): array {
		return ['employee, also when they are HR' => ['erika', 1], 'HR for somebody else' => ['hanna', 0]];
	}

	/** @dataProvider cancellations */
	public function testCancellationTellsTheSupervisorWhoCancelled(string $actor, ?bool $byEmployee): void {
		$this->stubEmployeeAndSupervisor();
		$notification = $this->createMock(INotification::class);
		$manager = $this->createMock(INotificationManager::class);
		$manager->method('createNotification')->willReturn($notification);
		foreach (['setApp', 'setUser', 'setDateTime', 'setObject'] as $setter) {
			$notification->method($setter)->willReturnSelf();
		}
		$params = null;
		$notification->method('setSubject')->willReturnCallback(static function (string $subject, array $p) use (&$params, $notification) {
			$params = $p;
			return $notification;
		});
		$manager->expects($this->exactly($byEmployee === null ? 0 : 1))->method('notify');
		$service = new NotificationService($manager, $this->employeeMapper, $this->createMock(LoggerInterface::class), $this->jobList, $this->adminGroup('admin'), $this->clock());

		$absence = new Absence();
		$absence->setId(99);
		$absence->setEmployeeId(1);
		$absence->setType(Absence::TYPE_VACATION);
		$absence->setStartDate(new \DateTime('2026-08-01'));
		$absence->setEndDate(new \DateTime('2026-08-05'));
		$service->notifyAbsenceCancelled($absence, $actor);

		$this->assertSame($byEmployee, $params['byEmployee'] ?? null);
	}

	/** @return array<string, array{string, ?bool}> */
	public static function cancellations(): array {
		return [
			'employee' => ['erika', true],
			'HR' => ['hanna', false],
			'supervisor cancels, no notice to self' => ['boss', null],
		];
	}

	public function testTimeEntriesSubmittedQueuesPushForSupervisor(): void {
		$this->stubEmployeeAndSupervisor();
		$this->notificationManager->expects($this->once())->method('notify');

		$this->jobList->expects($this->once())
			->method('add')
			->with(
				PushNotificationJob::class,
				$this->callback(static function (array $arg): bool {
					return $arg['userId'] === 'boss'
						&& $arg['subject'] === 'time_entries_submitted'
						&& ($arg['params']['month'] ?? null) === 8
						&& ($arg['params']['year'] ?? null) === 2026;
				})
			);

		$this->service->notifyTimeEntriesSubmitted(1, 2026, 8);
	}

	public function testNoSupervisorMeansNoPushForTimeEntries(): void {
		$this->stubEmployeeWithoutSupervisor();

		$this->notificationManager->expects($this->never())->method('notify');
		$this->jobList->expects($this->never())->method('add');

		$this->service->notifyTimeEntriesSubmitted(1, 2026, 8);
	}

	public function testNoSupervisorMeansNoPushForAbsence(): void {
		$this->stubEmployeeWithoutSupervisor();

		$this->notificationManager->expects($this->never())->method('notify');
		$this->jobList->expects($this->never())->method('add');

		$absence = new Absence();
		$absence->setId(99);
		$absence->setEmployeeId(1);
		$absence->setType(Absence::TYPE_VACATION);
		$absence->setStatus(Absence::STATUS_PENDING);
		$absence->setStartDate(new \DateTime('2026-08-01'));
		$absence->setEndDate(new \DateTime('2026-08-05'));

		$this->service->notifyAbsenceSubmitted($absence);
	}

	public function testAbsenceApprovedQueuesPushForEmployee(): void {
		$employee = new Employee();
		$employee->setId(1);
		$employee->setUserId('erika');
		$this->employeeMapper->method('find')->willReturn($employee);
		$this->notificationManager->expects($this->once())->method('notify');

		$this->jobList->expects($this->once())
			->method('add')
			->with(
				PushNotificationJob::class,
				$this->callback(static function (array $arg): bool {
					return $arg['userId'] === 'erika'
						&& $arg['subject'] === 'absence_approved'
						&& ($arg['params']['typeName'] ?? null) === 'Urlaub';
				})
			);

		$absence = new Absence();
		$absence->setId(99);
		$absence->setEmployeeId(1);
		$absence->setType(Absence::TYPE_VACATION);
		$absence->setStatus(Absence::STATUS_APPROVED);
		$absence->setStartDate(new \DateTime('2026-08-01'));
		$absence->setEndDate(new \DateTime('2026-08-05'));

		$this->service->notifyAbsenceApproved($absence);
	}

	public function testPunchPauseReminderQueuesPushForEmployee(): void {
		$employee = new Employee();
		$employee->setId(7);
		$employee->setUserId('erika');
		$this->employeeMapper->method('find')->willReturn($employee);
		$this->notificationManager->expects($this->once())->method('notify');

		$this->jobList->expects($this->once())
			->method('add')
			->with(
				PushNotificationJob::class,
				$this->callback(static function (array $arg): bool {
					return $arg['userId'] === 'erika'
						&& $arg['subject'] === 'punch_pause_reminder'
						&& ($arg['params']['maxPause'] ?? null) === 60;
				})
			);

		$punch = new ActivePunch();
		$punch->setId(3);
		$punch->setEmployeeId(7);

		$this->service->notifyPunchPauseTooLong($punch, new \DateTime('2026-08-24 12:00:00'), 60);
	}

	public function testReopenedNotifiesInAppButQueuesNoPush(): void {
		$employee = new Employee();
		$employee->setId(1);
		$employee->setUserId('erika');
		$this->employeeMapper->method('find')->willReturn($employee);

		// In-app notification is sent, but reopened has no push rendering, so no
		// job is queued (avoids a no-op job insert).
		$this->notificationManager->expects($this->once())->method('notify');
		$this->jobList->expects($this->never())->method('add');

		$this->service->notifyTimeEntriesReopened(1, 2026, 8, 'Bitte korrigieren');
	}

	public function testRejectedCarriesReason(): void {
		$employee = new Employee();
		$employee->setId(1);
		$employee->setUserId('erika');
		$this->employeeMapper->method('find')->willReturn($employee);

		$notification = $this->createMock(INotification::class);
		foreach (['setApp', 'setUser', 'setDateTime', 'setObject'] as $setter) {
			$notification->method($setter)->willReturnSelf();
		}
		$notification->expects($this->once())->method('setSubject')
			->with('time_entries_rejected', $this->callback(
				static fn (array $p): bool => ($p['reason'] ?? null) === 'Bitte 14.10. prüfen'
			))
			->willReturnSelf();
		$notificationManager = $this->createMock(INotificationManager::class);
		$notificationManager->method('createNotification')->willReturn($notification);
		$service = new NotificationService($notificationManager, $this->employeeMapper, $this->createMock(LoggerInterface::class), $this->jobList, $this->adminGroup(), $this->clock());

		$service->notifyTimeEntriesRejected(1, 2026, 10, 'Bitte 14.10. prüfen');
	}

	public function testRejectedPushOmitsReason(): void {
		$employee = new Employee();
		$employee->setId(1);
		$employee->setUserId('erika');
		$this->employeeMapper->method('find')->willReturn($employee);

		$this->jobList->expects($this->once())
			->method('add')
			->with(
				PushNotificationJob::class,
				$this->callback(static fn (array $arg): bool => $arg['subject'] === 'time_entries_rejected'
					&& !array_key_exists('reason', $arg['params']))
			);

		$this->service->notifyTimeEntriesRejected(1, 2026, 10, str_repeat('x', 5000));
	}

	private function stubEmployeeWithoutSupervisor(): void {
		$employee = new Employee();
		$employee->setId(1);
		$employee->setFirstName('Erika');
		$employee->setLastName('Muster');
		$employee->setUserId('erika');
		$employee->setSupervisorId(null);
		$this->employeeMapper->method('find')->willReturn($employee);
	}

	private function adminGroup(string ...$uids): IGroupManager {
		$users = array_map(function (string $uid): IUser {
			$user = $this->createMock(IUser::class);
			$user->method('getUID')->willReturn($uid);
			return $user;
		}, $uids);
		$group = $this->createMock(IGroup::class);
		$group->method('getUsers')->willReturn($users);
		$groupManager = $this->createMock(IGroupManager::class);
		$groupManager->method('get')->willReturnCallback(fn (string $gid) => $gid === 'admin' && $uids !== [] ? $group : null);
		return $groupManager;
	}

	private function clock(): ITimeFactory {
		$time = $this->createMock(ITimeFactory::class);
		$time->method('getTime')->willReturn(1_792_332_723);
		return $time;
	}

	public function testWerkPlusEndGoesToEachAdmin(): void {
		$recipients = [];
		$notification = $this->createMock(INotification::class);
		foreach (['setApp', 'setDateTime'] as $setter) {
			$notification->method($setter)->willReturnSelf();
		}
		$notification->method('setUser')->willReturnCallback(function (string $uid) use (&$recipients, $notification) {
			$recipients[] = $uid;
			return $notification;
		});
		$notification->expects($this->exactly(2))->method('setObject')->with(Notifier::OBJECT_WERKPLUS_END, '1796134323')->willReturnSelf();
		$notification->expects($this->exactly(2))->method('setSubject')
			->with(Notifier::SUBJECT_WERKPLUS_END, ['until' => 1796134323])->willReturnSelf();
		$notificationManager = $this->createMock(INotificationManager::class);
		$notificationManager->method('createNotification')->willReturn($notification);
		$notificationManager->expects($this->exactly(2))->method('notify');
		$this->jobList->expects($this->never())->method('add');

		$service = new NotificationService($notificationManager, $this->employeeMapper, $this->createMock(LoggerInterface::class), $this->jobList, $this->adminGroup('admin', 'zweitadmin'), $this->clock());
		$service->notifyAdminsAboutWerkPlusEnd(1796134323);

		$this->assertSame(['admin', 'zweitadmin'], $recipients);
	}

	public function testWerkPlusEndReachesTheNextAdminWhenOneDeliveryFails(): void {
		$notification = $this->createMock(INotification::class);
		foreach (['setApp', 'setUser', 'setDateTime', 'setObject', 'setSubject'] as $setter) {
			$notification->method($setter)->willReturnSelf();
		}
		$notificationManager = $this->createMock(INotificationManager::class);
		$notificationManager->method('createNotification')->willReturn($notification);
		$calls = 0;
		$notificationManager->expects($this->exactly(2))->method('notify')->willReturnCallback(function () use (&$calls): void {
			if (++$calls === 1) {
				throw new \RuntimeException('kaputt');
			}
		});
		$logger = $this->createMock(LoggerInterface::class);
		$logger->expects($this->once())->method('warning');

		$service = new NotificationService($notificationManager, $this->employeeMapper, $logger, $this->jobList, $this->adminGroup('admin', 'zweitadmin'), $this->clock());
		$service->notifyAdminsAboutWerkPlusEnd(1796134323);
	}

	public function testWerkPlusEndWithoutAdminGroupSendsNothing(): void {
		$notificationManager = $this->createMock(INotificationManager::class);
		$notificationManager->expects($this->never())->method('notify');

		(new NotificationService($notificationManager, $this->employeeMapper, $this->createMock(LoggerInterface::class), $this->jobList, $this->adminGroup(), $this->clock()))
			->notifyAdminsAboutWerkPlusEnd(1796134323);
	}

	public function testTrialReminderGoesToEachAdminWithStageAndTrialEnd(): void {
		$recipients = [];
		$notification = $this->createMock(INotification::class);
		foreach (['setApp', 'setDateTime'] as $setter) {
			$notification->method($setter)->willReturnSelf();
		}
		$notification->method('setUser')->willReturnCallback(function (string $uid) use (&$recipients, $notification) {
			$recipients[] = $uid;
			return $notification;
		});
		$notification->expects($this->exactly(2))->method('setObject')->with(Notifier::OBJECT_TRIAL, '1d')->willReturnSelf();
		$notification->expects($this->exactly(2))->method('setSubject')
			->with(Notifier::SUBJECT_TRIAL, ['stage' => '1d', 'trialEnd' => 1796134323])->willReturnSelf();
		$notificationManager = $this->createMock(INotificationManager::class);
		$notificationManager->method('createNotification')->willReturn($notification);
		$notificationManager->expects($this->exactly(2))->method('notify');

		$service = new NotificationService($notificationManager, $this->employeeMapper, $this->createMock(LoggerInterface::class), $this->jobList, $this->adminGroup('admin', 'zweitadmin'), $this->clock());
		$service->notifyAdminsAboutTrial('1d', 1796134323);

		$this->assertSame(['admin', 'zweitadmin'], $recipients);
	}

	public function testTrialReminderReachesTheNextAdminWhenOneDeliveryFails(): void {
		$notification = $this->createMock(INotification::class);
		foreach (['setApp', 'setUser', 'setDateTime', 'setObject', 'setSubject'] as $setter) {
			$notification->method($setter)->willReturnSelf();
		}
		$notificationManager = $this->createMock(INotificationManager::class);
		$notificationManager->method('createNotification')->willReturn($notification);
		$calls = 0;
		$notificationManager->expects($this->exactly(2))->method('notify')->willReturnCallback(function () use (&$calls): void {
			if (++$calls === 1) {
				throw new \RuntimeException('kaputt');
			}
		});
		$logger = $this->createMock(LoggerInterface::class);
		$logger->expects($this->once())->method('warning');

		(new NotificationService($notificationManager, $this->employeeMapper, $logger, $this->jobList, $this->adminGroup('admin', 'zweitadmin'), $this->clock()))
			->notifyAdminsAboutTrial('end', 1796134323);
	}
}
