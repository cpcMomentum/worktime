<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use DateTime;
use OCA\WorkTime\Controller\ProjectController;
use OCA\WorkTime\Db\Project;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\ProjectService;
use OCA\WorkTime\Service\UserTimeZone;
use OCP\IRequest;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

class ProjectControllerSearchTest extends TestCase {

    private ProjectService&MockObject $projectService;
    private ?string $filteredDay = null;

    private function controller(): ProjectController {
        $this->projectService = $this->createMock(ProjectService::class);
        $project = new Project();
        $project->setId(1);
        $project->setName('P1');
        $this->projectService->method('findAllActive')->willReturn([$project]);
        $this->projectService->method('filterBookableOn')->willReturnCallback(function (array $projects, DateTime $day): array {
            $this->filteredDay = $day->format('Y-m-d');
            return [];
        });
        $this->projectService->method('search')->willReturnArgument(0);

        $permissions = $this->createMock(PermissionService::class);
        $permissions->method('getEmployeeForUser')->willReturn(null);
        $tz = $this->createMock(UserTimeZone::class);
        $tz->method('getTimeZone')->willReturn(new \DateTimeZone('Europe/Berlin'));

        return new ProjectController($this->createMock(IRequest::class), 'admin', $this->projectService, $permissions, $tz);
    }

    public function testTheBookingDayDecidesWhichProjectsAreOffered(): void {
        $response = $this->controller()->search('', 20, '2026-07-01');

        $this->assertSame('2026-07-01', $this->filteredDay);
        $this->assertSame([], $response->getData());
    }

    public function testWithoutADayTodayInTheUserTimezoneIsUsed(): void {
        $this->controller()->search();

        $this->assertSame((new DateTime('now', new \DateTimeZone('Europe/Berlin')))->format('Y-m-d'), $this->filteredDay);
    }

    public function testAnInvalidDayFallsBackToToday(): void {
        $this->controller()->search('', 20, 'nicht-ein-datum');

        $this->assertSame((new DateTime('now', new \DateTimeZone('Europe/Berlin')))->format('Y-m-d'), $this->filteredDay);
    }
}
