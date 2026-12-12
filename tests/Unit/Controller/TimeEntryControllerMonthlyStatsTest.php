<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\TimeEntryController;
use OCA\WorkTime\Db\ArchiveQueueMapper;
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
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class TimeEntryControllerMonthlyStatsTest extends TestCase {

	private function controller(OvertimeCalculationService $calc, bool $canView): TimeEntryController {
		$permissions = $this->createMock(PermissionService::class);
		$permissions->method('canViewEmployee')->willReturn($canView);

		return new TimeEntryController(
			$this->createMock(IRequest::class),
			'lea',
			$this->createMock(TimeEntryService::class),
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
			$calc,
		);
	}

	public function testMonthlyStatsReturnsTheCalculationServiceSummary(): void {
		$summary = ['totalWorkMinutes' => 9600, 'totalWorkHours' => 160.0, 'entryCount' => 22];
		$calc = $this->createMock(OvertimeCalculationService::class);
		$calc->expects($this->once())->method('getMonthWorkSummary')->with(1, 2026, 1)->willReturn($summary);

		$response = $this->controller($calc, true)->monthlyStats(1, 2026, 1);

		$this->assertSame(Http::STATUS_OK, $response->getStatus());
		$this->assertSame($summary, $response->getData());
	}

	public function testMonthlyStatsDeniedWithoutViewPermission(): void {
		$calc = $this->createMock(OvertimeCalculationService::class);
		$calc->expects($this->never())->method('getMonthWorkSummary');

		$response = $this->controller($calc, false)->monthlyStats(1, 2026, 1);

		$this->assertSame(Http::STATUS_FORBIDDEN, $response->getStatus());
	}

	#[DataProvider('invalidPeriods')]
	public function testMonthlyStatsRejectsInvalidPeriod(int $year, int $month): void {
		$calc = $this->createMock(OvertimeCalculationService::class);
		$calc->expects($this->never())->method('getMonthWorkSummary');

		$response = $this->controller($calc, true)->monthlyStats(1, $year, $month);

		$this->assertSame(Http::STATUS_BAD_REQUEST, $response->getStatus());
		$this->assertArrayHasKey('error', $response->getData());
	}

	public static function invalidPeriods(): array {
		return [
			'month 0' => [2026, 0],
			'month 13' => [2026, 13],
			'negative month' => [2026, -1],
			'year 0' => [0, 5],
			'negative year' => [-2026, 5],
		];
	}
}
