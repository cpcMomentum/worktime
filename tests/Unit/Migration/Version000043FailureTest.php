<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Migration;

use OCA\WorkTime\Migration\Version000043Date20261212000000;
use OCA\WorkTime\Service\HolidayService;
use OCP\Migration\IOutput;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class Version000043FailureTest extends TestCase {

	private function migration(HolidayService $service, LoggerInterface $logger): Version000043Date20261212000000 {
		return new class ($service, $logger) extends Version000043Date20261212000000 {
			public function __construct(private HolidayService $service, private LoggerInterface $logger) {
			}

			protected function holidayService(): HolidayService {
				return $this->service;
			}

			protected function logger(): LoggerInterface {
				return $this->logger;
			}
		};
	}

	public function testDataFailureDoesNotBlockTheUpgrade(): void {
		$service = $this->createMock(HolidayService::class);
		$service->method('addOneOffHolidaysToGeneratedYears')->willThrowException(new \RuntimeException('db down'));
		$output = $this->createMock(IOutput::class);
		$output->expects($this->once())->method('warning');
		$logger = $this->createMock(LoggerInterface::class);
		$logger->expects($this->once())->method('error');

		$this->migration($service, $logger)->postSchemaChange($output, fn () => null, []);
	}

	public function testSuccessReportsTheCount(): void {
		$service = $this->createMock(HolidayService::class);
		$service->method('addOneOffHolidaysToGeneratedYears')->willReturn(2);
		$output = $this->createMock(IOutput::class);
		$output->expects($this->once())->method('info');
		$output->expects($this->never())->method('warning');

		$this->migration($service, $this->createMock(LoggerInterface::class))->postSchemaChange($output, fn () => null, []);
	}
}
