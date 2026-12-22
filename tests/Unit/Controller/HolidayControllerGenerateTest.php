<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\HolidayController;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Service\HolidayService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\VacationRecountService;
use OCP\IRequest;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

class HolidayControllerGenerateTest extends TestCase {

    private HolidayService&MockObject $holidays;
    private PermissionService&MockObject $permissions;
    private VacationRecountService&MockObject $recount;
    /** @var list<array{list<string>, string, string, string}> states, from, to, user */
    private array $recounted = [];

    protected function setUp(): void {
        $this->holidays = $this->createMock(HolidayService::class);
        $this->holidays->method('getFederalStates')->willReturn(['BW' => 'Baden-Württemberg', 'BY' => 'Bayern']);
        $this->permissions = $this->createMock(PermissionService::class);
        $this->permissions->method('canManageHolidays')->willReturn(true);
        $this->recount = $this->createMock(VacationRecountService::class);
        $this->recount->method('aroundHolidayChange')->willReturnCallback(
            function (array $states, \DateTime $from, \DateTime $to, string $user, callable $change): mixed {
                $this->recounted[] = [$states, $from->format('Y-m-d'), $to->format('Y-m-d'), $user];
                return $change();
            }
        );
    }

    private function controller(): HolidayController {
        return new HolidayController($this->createMock(IRequest::class), 'admin', $this->holidays, $this->permissions, $this->recount);
    }

    public function testGenerateAllKeepsOwnChangesByDefault(): void {
        $this->holidays->expects($this->exactly(2))->method('generateHolidays')
            ->with(2026, $this->anything(), 'admin', false)->willReturn([]);

        $this->controller()->generateAll(2026);
    }

    public function testGenerateAllResetsWhenAsked(): void {
        $this->holidays->expects($this->exactly(2))->method('generateHolidays')
            ->with(2026, $this->anything(), 'admin', true)->willReturn([]);

        $this->controller()->generateAll(2026, 'reset');
    }

    public function testUnknownModeKeepsOwnChanges(): void {
        $this->holidays->expects($this->exactly(2))->method('generateHolidays')
            ->with(2026, $this->anything(), 'admin', false)->willReturn([]);

        $this->controller()->generateAll(2026, 'bogus');
    }

    public function testGenerateForOneStateResetsWhenAsked(): void {
        $this->holidays->expects($this->once())->method('generateHolidays')
            ->with(2026, 'BY', 'admin', true)->willReturn([]);

        $this->controller()->generate(2026, 'BY', 'reset');
    }

    public function testGenerateForOneStateKeepsByDefault(): void {
        $this->holidays->expects($this->once())->method('generateHolidays')
            ->with(2026, 'BY', 'admin', false)->willReturn([]);

        $this->controller()->generate(2026, 'BY');
    }

    public function testWithoutPermissionNothingIsGenerated(): void {
        $permissions = $this->createMock(PermissionService::class);
        $permissions->method('canManageHolidays')->willReturn(false);
        $this->holidays->expects($this->never())->method('generateHolidays');

        $controller = new HolidayController($this->createMock(IRequest::class), 'admin', $this->holidays, $permissions, $this->recount);
        $controller->generateAll(2026, 'reset');
    }

    private function requestWith(array $params): HolidayController {
        $request = $this->createMock(IRequest::class);
        $request->method('getParam')->willReturnCallback(static fn (string $key, $default = null) => $params[$key] ?? $default);
        return new HolidayController($request, 'admin', $this->holidays, $this->permissions, $this->recount);
    }

    private function existing(string $date): void {
        $holiday = new Holiday();
        $holiday->setDate(new \DateTime($date));
        $holiday->setFederalState('BY');
        $this->holidays->method('find')->with(7)->willReturn($holiday);
    }

    public function testGeneratingRecountsVacationOfTheWholeYear(): void {
        $this->holidays->method('generateHolidays')->willReturn([new Holiday()]);

        $response = $this->controller()->generateAll(2026);

        $this->assertSame([[['BW', 'BY'], '2026-01-01', '2026-12-31', 'admin']], $this->recounted);
        $this->assertSame(2, $response->getData()['totalHolidays']);
    }

    public function testCreatingRecountsVacationOnThatDay(): void {
        $this->holidays->expects($this->once())->method('createManual')->willReturn([]);

        $response = $this->requestWith(['date' => '2026-10-07', 'name' => 'Fest', 'federalStates' => ['BY']])->create();

        $this->assertSame(201, $response->getStatus());
        $this->assertSame([[['BY'], '2026-10-07', '2026-10-07', 'admin']], $this->recounted);
    }

    /** @return array<string, array{string, string}> */
    public static function moves(): array {
        return ['later' => ['2026-10-07', '2026-10-14'], 'earlier' => ['2026-10-14', '2026-10-07']];
    }

    /** @dataProvider moves */
    public function testMovingRecountsVacationOnBothDays(string $old, string $new): void {
        $this->existing($old);
        $this->holidays->expects($this->once())->method('update')->willReturn(new Holiday());

        $this->requestWith(['date' => $new, 'name' => 'Fest'])->update(7);

        $this->assertSame([[['BY'], '2026-10-07', '2026-10-14', 'admin']], $this->recounted);
    }

    public function testDeletingRecountsVacationOnThatDay(): void {
        $this->existing('2026-10-07');
        $this->holidays->expects($this->once())->method('delete')->with(7, 'admin');

        $this->assertSame(200, $this->controller()->destroy(7)->getStatus());
        $this->assertSame([[['BY'], '2026-10-07', '2026-10-07', 'admin']], $this->recounted);
    }

    public function testResetAlsoCoversEditedHolidaysMovedToAnotherYear(): void {
        $this->holidays->method('generateHolidays')->willReturn([]);

        $this->controller()->generate(2026, 'BY', 'reset');
        $this->controller()->generateAll(2026, 'reset');

        foreach ($this->recounted as [, $from, $to]) {
            $this->assertLessThan('2000-01-01', $from);
            $this->assertGreaterThan('2100-12-31', $to);
        }
        $this->assertCount(2, $this->recounted);
    }

    public function testYearsOutOfRangeAndUnknownStatesAreRejected(): void {
        $this->holidays->expects($this->never())->method('generateHolidays');

        $this->assertSame(400, $this->controller()->generateAll(1999)->getStatus());
        $this->assertSame(400, $this->controller()->generateAll(2101)->getStatus());
        $this->assertSame(400, $this->controller()->generate(-5, 'BY')->getStatus());
        $this->assertSame(400, $this->controller()->generate(2026, 'XX')->getStatus());
    }

    /** @return array<string, array{array<string, mixed>}> */
    public static function badRequests(): array {
        return [
            'unknown state' => [['federalStates' => ['BY', 'XX']]],
            'states as text' => [['federalStates' => 'BY']],
            'nested states' => [['federalStates' => [['BY']]]],
            'date as list' => [['date' => ['2026-10-07']]],
            'name as list' => [['name' => ['Fest']]],
        ];
    }

    /** @dataProvider badRequests */
    public function testMalformedHolidayIsRejected(array $params): void {
        $this->holidays->expects($this->never())->method('createManual');

        $controller = $this->requestWith($params + ['date' => '2026-10-07', 'name' => 'Fest', 'federalStates' => ['BY']]);

        $this->assertSame(400, $controller->create()->getStatus());
    }

    public function testRepeatedStatesAreCreatedOnce(): void {
        $this->holidays->expects($this->once())->method('createManual')
            ->with('2026-10-07', 'Fest', ['BY', 'BW'], 1.0, 'admin')->willReturn([]);

        $this->requestWith(['date' => '2026-10-07', 'name' => 'Fest', 'federalStates' => ['BY', 'BY', 'BW']])->create();
    }
}
