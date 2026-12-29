<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\TimeEntryController;
use OCA\WorkTime\Db\ArchiveQueueMapper;
use OCA\WorkTime\Db\TimeEntry;
use OCA\WorkTime\Service\ArchiveService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\EmployeeService;
use OCA\WorkTime\Service\OvertimeCalculationService;
use OCA\WorkTime\Service\PdfService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\ProjectService;
use OCA\WorkTime\Service\PunchOnlyService;
use OCA\WorkTime\Service\PunchService;
use OCA\WorkTime\Service\TimeEntryService;
use OCP\AppFramework\Http;
use OCP\IL10N;
use OCP\IRequest;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class TimeEntryControllerApproveEmergencyTest extends TestCase {

	private function controller(TimeEntryService $timeEntries, bool $canApprove): TimeEntryController {
		$entry = new TimeEntry();
		$entry->setEmployeeId(1);
		$timeEntries->method('find')->with(9)->willReturn($entry);
		$permissions = $this->createMock(PermissionService::class);
		$permissions->method('canApprove')->with('boss', 1)->willReturn($canApprove);

		return new TimeEntryController(
			$this->createMock(IRequest::class),
			'boss',
			$timeEntries,
			$permissions,
			$this->createMock(ArchiveQueueMapper::class),
			$this->createMock(CompanySettingsService::class),
			$this->createMock(PdfService::class),
			$this->createMock(EmployeeService::class),
			$this->createMock(ArchiveService::class),
			$this->createMock(PunchService::class),
			$this->createMock(ProjectService::class),
			$this->createMock(LoggerInterface::class),
			$this->createMock(PunchOnlyService::class),
			$this->createMock(IL10N::class),
			$this->createMock(OvertimeCalculationService::class),
		);
	}

	public function testPassesOnTheTimesTheApproverSaw(): void {
		$timeEntries = $this->createMock(TimeEntryService::class);
		$timeEntries->expects($this->once())->method('approveEmergency')
			->with(9, 'boss', '2026-12-28', '09:00', '12:00', 15)
			->willReturn(new TimeEntry());

		$response = $this->controller($timeEntries, true)->approveEmergency(9, '2026-12-28', '09:00', '12:00', 15);

		$this->assertSame(Http::STATUS_OK, $response->getStatus());
	}

	public function testDeniedWithoutApprovalPermission(): void {
		$timeEntries = $this->createMock(TimeEntryService::class);
		$timeEntries->expects($this->never())->method('approveEmergency');

		$response = $this->controller($timeEntries, false)->approveEmergency(9, '2026-12-28', '09:00', '12:00', 15);

		$this->assertSame(Http::STATUS_FORBIDDEN, $response->getStatus());
	}
}
