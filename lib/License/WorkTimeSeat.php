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
use OCA\WorkTime\License\Seat\SoleAccountResolver;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\IConfig;
use Psr\Container\ContainerInterface;
use Psr\Log\LoggerInterface;

// Die einzige Stelle mit WorkTime-Besonderheiten fuer den Platz: Flag und Kennung beim Backend. Alles unter Seat/ ist app-neutral.
final class WorkTimeSeat {

    public const MOBILE_FLAG = 'wt_mobile';
    public const BACKEND_APP = 'worktime';

    public static function create(ContainerInterface $container): SeatService {
        $config = $container->get(IConfig::class);
        return new SeatService(
            $container->get(SeatStore::class),
            $container->get(SeatClient::class),
            $container->get(SeatTokenVerifier::class),
            $container->get(SoleAccountResolver::class),
            new MobileStatusResolver(self::MOBILE_FLAG),
            $container->get(ITimeFactory::class),
            $container->get(LoggerInterface::class),
            static fn (): string => EntitlementService::deriveInstanceUuid($config->getSystemValueString('instanceid')),
            self::BACKEND_APP,
        );
    }
}
