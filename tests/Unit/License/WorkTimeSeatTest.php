<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\License;

use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\License\Seat\CompanyBasis;
use OCA\WorkTime\License\Seat\SeatService;
use OCA\WorkTime\License\WorkTimeSeat;
use OCA\WorkTime\Tests\Unit\License\Seat\InMemoryUserConfig;
use OCA\WorkTime\Tests\Unit\License\Seat\SeatTokenFactory;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\Config\IUserConfig;
use OCP\Http\Client\IClient;
use OCP\Http\Client\IClientService;
use OCP\Http\Client\IResponse;
use OCP\IConfig;
use PHPUnit\Framework\TestCase;
use Psr\Container\ContainerInterface;
use Psr\Log\LoggerInterface;

class WorkTimeSeatTest extends TestCase {
    use SeatTokenFactory;
    use InMemoryUserConfig;

    private function service(?array &$captured = null): SeatService {
        $config = $this->createMock(IConfig::class);
        $config->method('getSystemValueString')->willReturnCallback(fn (string $key, string $default = '') => $key === 'instanceid' ? self::INSTANCE_ID : $default);
        $time = $this->createMock(ITimeFactory::class);
        $time->method('getTime')->willReturn(self::NOW);
        $response = $this->createMock(IResponse::class);
        $response->method('getStatusCode')->willReturn(200);
        $response->method('getBody')->willReturn('{"binding":"' . self::BINDING . '"}');
        $http = $this->createMock(IClient::class);
        $http->method('post')->willReturnCallback(function (string $uri, array $options) use ($response, &$captured): IResponse {
            $captured = ['uri' => $uri, 'json' => $options['json']];
            return $response;
        });
        $clients = $this->createMock(IClientService::class);
        $clients->method('newClient')->willReturn($http);

        $services = [
            IUserConfig::class => $this->userConfig(),
            IClientService::class => $clients,
            ITimeFactory::class => $time,
            LoggerInterface::class => $this->createMock(LoggerInterface::class),
            IConfig::class => $config,
        ];
        $container = $this->createMock(ContainerInterface::class);
        $container->method('get')->willReturnCallback(fn (string $id) => $services[$id] ?? throw new \LogicException("unexpected $id"));

        return WorkTimeSeat::create($container, [self::TEST_KID => self::testKey()['public']]);
    }

    public function testTheSeatIsBuiltForWorktimeUnderItsOwnAppIdWithItsInstance(): void {
        $service = $this->service($captured);

        $this->assertSame(self::BINDING, $service->binding('anna'));
        $this->assertSame('https://api.werkwolke.de/store/seats', $captured['uri']);
        $this->assertSame('worktime', $captured['json']['app']);
        $this->assertSame(EntitlementService::deriveInstanceUuid(self::INSTANCE_ID), $captured['json']['instanceUuid']);
        $this->assertSame(['anna/worktime/seat_ref', 'anna/worktime/seat_binding'], array_keys($this->userValues));
    }

    public function testItAcceptsAWorktimeTokenWithItsOwnFlagAndRefusesTheOthers(): void {
        $service = $this->service();
        $service->binding('anna');
        $uuid = EntitlementService::deriveInstanceUuid(self::INSTANCE_ID);

        $this->userValues['anna/worktime/seat_token'] = $this->token($this->seatClaims(['sub' => $uuid]));
        $this->assertSame('store', $service->status('anna', CompanyBasis::none(), false)['state']);

        $this->userValues['anna/worktime/seat_token'] = $this->token($this->seatClaims(['sub' => $uuid, 'app' => 'projektwerk', 'features' => ['pw_mobile']]));
        $this->assertSame('unreachable', $this->service()->status('anna', CompanyBasis::none(), false)['state']);
    }

    public function testExistingUsersAreAllowedInWorktime(): void {
        $service = $this->service();
        $service->binding('anna');
        $this->userValues['anna/worktime/seat_token'] = $this->token($this->seatClaims([
            'sub' => EntitlementService::deriveInstanceUuid(self::INSTANCE_ID), 'state' => 'existing',
        ]));

        $this->assertSame('existing', $service->status('anna', CompanyBasis::none(), false)['state']);
    }
}
