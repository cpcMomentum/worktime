<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Migration;

use OCA\WorkTime\Migration\Version000049Date20261228000000;
use OCA\WorkTime\Service\AbsenceService;
use OCP\Migration\IOutput;
use PHPUnit\Framework\TestCase;

class Version000049Test extends TestCase {

	public function testRepeatsTheHolidayBackfill(): void {
		$service = $this->createMock(AbsenceService::class);
		$service->expects($this->once())->method('backfillLegalHolidays')->willReturn(['added' => 1, 'recounted' => 1]);
		$migration = new class ($service) extends Version000049Date20261228000000 {
			public function __construct(private AbsenceService $service) {
			}

			protected function absenceService(): AbsenceService {
				return $this->service;
			}
		};

		$migration->postSchemaChange($this->createMock(IOutput::class), fn () => null, []);
	}
}
