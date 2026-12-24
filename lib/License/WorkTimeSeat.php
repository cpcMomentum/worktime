<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\License;

use OCA\WorkTime\License\Seat\MobileStatusResolver;
use OCA\WorkTime\License\Seat\SeatClient;
use OCA\WorkTime\License\Seat\SeatService;
use OCA\WorkTime\License\Seat\SeatStore;
use OCA\WorkTime\License\Seat\SeatTokenVerifier;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\Config\IUserConfig;
use OCP\Http\Client\IClientService;
use OCP\IConfig;
use Psr\Container\ContainerInterface;
use Psr\Log\LoggerInterface;

// Die einzige Stelle mit WorkTime-Besonderheiten fuer den Platz: Kennung, Flag und Bestandsnutzer. Alles unter Seat/ ist app-neutral.
final class WorkTimeSeat {

    public const APP = 'worktime';
    public const MOBILE_FLAG = 'wt_mobile';
    public const ALLOWS_EXISTING = true;

    /** @param array<string, string> $publicKeys kid => PEM; nur Tests reichen eine andere Liste herein */
    public static function create(ContainerInterface $container, array $publicKeys = EntitlementKeys::PUBLIC_KEYS): SeatService {
        $config = $container->get(IConfig::class);
        return new SeatService(
            new SeatStore($container->get(IUserConfig::class), self::APP),
            new SeatClient($container->get(IClientService::class)),
            new SeatTokenVerifier(self::APP, self::MOBILE_FLAG, self::ALLOWS_EXISTING, $publicKeys),
            new MobileStatusResolver(),
            $container->get(ITimeFactory::class),
            $container->get(LoggerInterface::class),
            static fn (): string => EntitlementService::deriveInstanceUuid($config->getSystemValueString('instanceid')),
            self::APP,
        );
    }
}
