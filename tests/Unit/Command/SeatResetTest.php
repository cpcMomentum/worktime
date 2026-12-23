<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\Command;

use OCA\WorkTime\Command\SeatReset;
use OCA\WorkTime\License\Seat\SeatService;
use OCP\IUser;
use OCP\IUserManager;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Console\Input\ArrayInput;
use Symfony\Component\Console\Output\BufferedOutput;

class SeatResetTest extends TestCase {

    protected function setUp(): void {
        if (!class_exists(\Symfony\Component\Console\Command\Command::class)) {
            $this->markTestSkipped('symfony/console wird erst von der Nextcloud-Installation geliefert');
        }
    }

    private function users(bool $exists = true): IUserManager {
        $users = $this->createMock(IUserManager::class);
        $account = $this->createMock(IUser::class);
        $account->method('getUID')->willReturn('anna');
        $users->method('get')->willReturn($exists ? $account : null);
        return $users;
    }

    private function exec(SeatReset $command, string $user, ?BufferedOutput &$output = null): int {
        $output = new BufferedOutput();
        return $command->run(new ArrayInput(['user' => $user]), $output);
    }

    public function testItResetsTheSeatOfTheGivenUser(): void {
        $seat = $this->createMock(SeatService::class);
        $seat->expects($this->once())->method('reset')->with('anna');

        $this->assertSame(0, $this->exec(new SeatReset($seat, $this->users()), 'anna', $output));
        $this->assertStringContainsString('anna', $output->fetch());
    }

    public function testItRefusesAnEmptyUserId(): void {
        $seat = $this->createMock(SeatService::class);
        $seat->expects($this->never())->method('reset');

        $this->assertSame(1, $this->exec(new SeatReset($seat, $this->users()), ''));
    }

    public function testItResetsUnderTheIdNextcloudKnows(): void {
        $seat = $this->createMock(SeatService::class);
        $seat->expects($this->once())->method('reset')->with('anna');

        $this->assertSame(0, $this->exec(new SeatReset($seat, $this->users()), 'Anna'));
    }

    public function testItRefusesAnUnknownUserAndResetsNothing(): void {
        $seat = $this->createMock(SeatService::class);
        $seat->expects($this->never())->method('reset');

        $this->assertSame(1, $this->exec(new SeatReset($seat, $this->users(false)), 'nobody'));
    }

    public function testItIsRegisteredInTheAppInfo(): void {
        $this->addToAssertionCount(0);
        $this->assertStringContainsString('OCA\WorkTime\Command\SeatReset', (string)file_get_contents(__DIR__ . '/../../../appinfo/info.xml'));
    }
}
