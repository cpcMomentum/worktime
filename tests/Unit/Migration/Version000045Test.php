<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Migration;

use OCA\WorkTime\Migration\Version000045Date20261217000000;
use OCA\WorkTime\Service\AbsenceService;
use OCP\Migration\IOutput;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class Version000045Test extends TestCase {

	private function migration(AbsenceService $service, LoggerInterface $logger): Version000045Date20261217000000 {
		return new class ($service, $logger) extends Version000045Date20261217000000 {
			public function __construct(private AbsenceService $service, private LoggerInterface $logger) {
			}

			protected function absenceService(): AbsenceService {
				return $this->service;
			}

			protected function logger(): LoggerInterface {
				return $this->logger;
			}
		};
	}

	public function testReportsAddedHolidaysAndRecountedVacation(): void {
		$service = $this->createMock(AbsenceService::class);
		$service->expects($this->once())->method('backfillLegalHolidays')->willReturn(['added' => 3, 'recounted' => 2]);
		$output = $this->createMock(IOutput::class);
		$output->expects($this->once())->method('info')->with($this->logicalAnd($this->stringContains('3'), $this->stringContains('2')));
		$output->expects($this->never())->method('warning');

		$this->migration($service, $this->createMock(LoggerInterface::class))->postSchemaChange($output, fn () => null, []);
	}

	public function testFailureIsReportedAndDoesNotBlockTheUpgrade(): void {
		$service = $this->createMock(AbsenceService::class);
		$service->method('backfillLegalHolidays')->willThrowException(new \RuntimeException('db down'));
		$output = $this->createMock(IOutput::class);
		$output->expects($this->once())->method('warning');
		$logger = $this->createMock(LoggerInterface::class);
		$logger->expects($this->once())->method('error');

		$this->migration($service, $logger)->postSchemaChange($output, fn () => null, []);
	}
}
