<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\License;

use OCA\WorkTime\License\WorkTimeSeat;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\License\Seat\SeatClient;
use OCA\WorkTime\License\Seat\SeatService;
use OCA\WorkTime\License\Seat\SeatStore;
use OCA\WorkTime\License\Seat\SeatTokenVerifier;
use OCA\WorkTime\License\Seat\SoleAccountResolver;
use OCA\WorkTime\Tests\Unit\License\Seat\InMemoryUserConfig;
use OCA\WorkTime\Tests\Unit\License\Seat\SeatTokenFactory;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\IConfig;
use PHPUnit\Framework\TestCase;
use Psr\Container\ContainerInterface;
use Psr\Log\LoggerInterface;

class WorkTimeSeatTest extends TestCase {
    use SeatTokenFactory;
    use InMemoryUserConfig;

    public function testTheSeatServiceIsBuiltForWorktimeWithItsOwnFlagAndInstance(): void {
        $config = $this->createMock(IConfig::class);
        $config->method('getSystemValueString')->willReturnCallback(fn (string $key, string $default = '') => $key === 'instanceid' ? self::INSTANCE_ID : $default);
        $time = $this->createMock(ITimeFactory::class);
        $time->method('getTime')->willReturn(self::NOW);
        $sole = $this->createMock(SoleAccountResolver::class);
        $sole->method('soleActiveUser')->willReturn(null);
        $client = $this->createMock(SeatClient::class);
        $client->expects($this->once())->method('binding')->with(
            EntitlementService::deriveInstanceUuid(self::INSTANCE_ID),
            $this->anything(),
            'worktime',
        )->willReturn(self::BINDING);

        $services = [
            SeatStore::class => new SeatStore($this->userConfig()),
            SeatClient::class => $client,
            SeatTokenVerifier::class => $this->seatVerifier(),
            SoleAccountResolver::class => $sole,
            ITimeFactory::class => $time,
            LoggerInterface::class => $this->createMock(LoggerInterface::class),
            IConfig::class => $config,
        ];
        $container = $this->createMock(ContainerInterface::class);
        $container->method('get')->willReturnCallback(fn (string $id) => $services[$id] ?? throw new \LogicException("unexpected $id"));

        /** @var SeatService $service */
        $service = WorkTimeSeat::create($container);

        $this->assertInstanceOf(SeatService::class, $service);
        $this->assertSame(self::BINDING, $service->binding('anna'));
        $this->userValues['anna/werkwolke/seat_token'] = $this->token($this->seatClaims(['sub' => EntitlementService::deriveInstanceUuid(self::INSTANCE_ID), 'features' => ['wt_mobile']]));
        $this->assertSame('store', $service->status('anna', \OCA\WorkTime\License\Seat\CompanyBasis::none(), false)['state']);
    }
}
