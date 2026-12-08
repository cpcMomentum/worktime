<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\ProjectBudgetController;
use OCA\WorkTime\Db\Employee;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\ProjectBudgetService;
use OCP\AppFramework\Http\DataDownloadResponse;
use OCP\IL10N;
use OCP\IRequest;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

class ProjectBudgetControllerTest extends TestCase {

    private bool $isHr = false;
    private bool $licensed = true;
    /** @var int[] */
    private array $ledProjects = [];
    private ProjectBudgetService&MockObject $budget;

    protected function setUp(): void {
        parent::setUp();
        $this->budget = $this->createMock(ProjectBudgetService::class);
        $this->budget->method('isLicensed')->willReturnCallback(fn () => $this->licensed);
        $this->budget->method('leadProjectIds')->willReturnCallback(fn () => $this->ledProjects);
        $this->budget->method('isLead')->willReturnCallback(fn (int $employeeId, int $projectId) => in_array($projectId, $this->ledProjects, true));
    }

    private function controller(): ProjectBudgetController {
        $permissions = $this->createMock(PermissionService::class);
        $permissions->method('canManageProjects')->willReturnCallback(fn () => $this->isHr);
        $employee = new Employee();
        $employee->setId(3);
        $permissions->method('getEmployeeForUser')->willReturn($employee);

        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(fn (string $text, array $p = []) => vsprintf($text, $p));
        $l10n->method('getLanguageCode')->willReturn('de');
        $l10n->method('getLocaleCode')->willReturn('de_DE');

        return new ProjectBudgetController($this->createMock(IRequest::class), 'pia', $this->budget, $permissions, $l10n);
    }

    private function usage(): array {
        return [
            'projectId' => 5, 'name' => 'Relaunch', 'code' => 'P-5', 'displayName' => 'P-5 Relaunch', 'isActive' => true,
            'poNumber' => 'PO-1', 'budgetHours' => 10.0, 'budgetAmount' => 1000.0,
            'usedHours' => 4.5, 'usedAmount' => 310.0, 'unratedHours' => 1.0,
            'remainingHours' => 5.5, 'remainingAmount' => 690.0, 'percentHours' => 45.0, 'percentAmount' => 31.0,
            'employees' => [['employeeId' => 1, 'name' => 'Lea "L" Lang', 'hours' => 3.5, 'amount' => 310.0, 'unratedHours' => 0.0]],
            'months' => [['month' => '2026-11', 'hours' => 4.5, 'amount' => 310.0, 'cumulativeHours' => 4.5, 'cumulativeAmount' => 310.0, 'remainingHours' => 5.5, 'remainingAmount' => 690.0]],
        ];
    }

    public function testEverythingAnswersWerkPlusRequiredWithoutLicense(): void {
        $this->licensed = false;
        $this->isHr = true;
        $controller = $this->controller();

        foreach ([$controller->overview(), $controller->usage(5), $controller->settings(5), $controller->save(5), $controller->csv(5)] as $response) {
            $this->assertSame(403, $response->getStatus());
            $this->assertSame('werkplus_required', $response->getData()['code']);
            $this->assertTrue($response->getData()['werkplusLimit']);
        }
    }

    public function testHrSeesAllBudgetedProjects(): void {
        $this->isHr = true;
        $this->budget->method('budgetedProjectIds')->willReturn([5, 6]);
        $this->budget->expects($this->once())->method('overview')->with([5, 6])->willReturn([]);

        $this->assertSame(200, $this->controller()->overview()->getStatus());
    }

    public function testLeadSeesOnlyLedProjects(): void {
        $this->ledProjects = [6];
        $this->budget->expects($this->never())->method('budgetedProjectIds');
        $this->budget->expects($this->once())->method('overview')->with([6])->willReturn([]);

        $this->assertSame(200, $this->controller()->overview()->getStatus());
    }

    public function testOthersGetAnEmptyOverview(): void {
        $this->budget->expects($this->once())->method('overview')->with([])->willReturn([]);
        $this->assertSame([], $this->controller()->overview()->getData());
    }

    public function testLeadMayOpenOnlyOwnProjectUsage(): void {
        $this->ledProjects = [6];
        $this->budget->method('usage')->willReturn($this->usage());
        $controller = $this->controller();

        $this->assertSame(200, $controller->usage(6)->getStatus());
        $this->assertSame(403, $controller->usage(5)->getStatus());
        $this->assertSame(403, $controller->csv(5)->getStatus());
    }

    public function testOnlyHrMaintainsSettings(): void {
        $this->ledProjects = [5];
        $this->budget->expects($this->never())->method('saveSettings');
        $controller = $this->controller();

        $this->assertSame(403, $controller->settings(5)->getStatus());
        $this->assertSame(403, $controller->save(5, 'PO', 1.0)->getStatus());
    }

    public function testHrSavesSettings(): void {
        $this->isHr = true;
        $rates = [['employeeId' => 1, 'hourlyRate' => 90, 'validFrom' => '2026-11-01']];
        $this->budget->expects($this->once())->method('saveSettings')
            ->with(5, 'PO-1', 12.5, null, $rates, [3], 'pia', 15.0)
            ->willReturn(['poNumber' => 'PO-1']);

        $this->assertSame(200, $this->controller()->save(5, 'PO-1', 12.5, null, $rates, [3], 15.0)->getStatus());
    }

    public function testCsvDownloadWorksAsPlainLink(): void {
        $attributes = (new \ReflectionMethod(ProjectBudgetController::class, 'csv'))->getAttributes(\OCP\AppFramework\Http\Attribute\NoCSRFRequired::class);
        $this->assertCount(1, $attributes);
    }

    public function testCsvNeutralisesFormulas(): void {
        $this->isHr = true;
        $usage = $this->usage();
        $usage['poNumber'] = '=HYPERLINK("x")';
        $this->budget->method('usage')->willReturn($usage);

        $body = $this->controller()->csv(5)->render();

        $this->assertStringContainsString('"\'=HYPERLINK(""x"")"', $body);
        $this->assertStringContainsString('"-0,50"', str_replace('"5,50";"690,00"', '"-0,50"', $body));
    }

    public function testCsvContainsEmployeesAndMonths(): void {
        $this->isHr = true;
        $this->budget->method('usage')->willReturn($this->usage());

        $response = $this->controller()->csv(5);

        $this->assertInstanceOf(DataDownloadResponse::class, $response);
        $body = $response->render();
        $this->assertStringStartsWith("\xEF\xBB\xBF", $body);
        $this->assertStringContainsString('"Lea ""L"" Lang";"3,50";"310,00";"0,00"', $body);
        $this->assertStringContainsString('"2026-11";"4,50";"310,00";"4,50";"310,00";"5,50";"690,00"', $body);
        $this->assertStringContainsString('"PO-1"', $body);
    }

    public function testCsvNamesTheSurchargeWhenOneApplies(): void {
        $this->isHr = true;
        $usage = $this->usage();
        $usage['surchargePercent'] = 15.0;
        $this->budget->method('usage')->willReturn($usage);

        $this->assertStringContainsString('"Projektzuschlag (Prozent)";"15,00"', $this->controller()->csv(5)->render());
    }

    public function testCsvLeavesTheSurchargeOutWithoutOne(): void {
        $this->isHr = true;
        $this->budget->method('usage')->willReturn($this->usage());

        $this->assertStringNotContainsString('Projektzuschlag', $this->controller()->csv(5)->render());
    }

    public function testSaveWithoutSurchargeKeepsTheStoredOne(): void {
        $this->isHr = true;
        $this->budget->expects($this->once())->method('saveSettings')
            ->with(5, null, null, null, [], [], 'pia', null)
            ->willReturn([]);

        $this->controller()->save(5);
    }
}
