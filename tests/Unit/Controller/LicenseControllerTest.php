<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\LicenseController;
use OCA\WorkTime\License\WerkPlusApiException;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\License\Seat\CompanyBasis;
use OCA\WorkTime\License\Seat\SeatService;
use OCA\WorkTime\License\FeatureMonths;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\License\WerkPlusClient;
use OCP\AppFramework\Http;
use OCP\IL10N;
use OCP\IRequest;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class LicenseControllerTest extends TestCase {

    private EntitlementService&MockObject $entitlement;
    private FeatureMonths&MockObject $featureMonths;
    private LoggerInterface&MockObject $logger;
    private SeatService&MockObject $seat;

    protected function setUp(): void {
        parent::setUp();
        $this->entitlement = $this->createMock(EntitlementService::class);
        $this->featureMonths = $this->createMock(FeatureMonths::class);
        $this->logger = $this->createMock(LoggerInterface::class);
        $this->seat = $this->createMock(SeatService::class);
        $this->entitlement->method('mobileBasis')->willReturn(CompanyBasis::none());
        $this->entitlement->method('getStatus')->willReturn(['keySet' => true, 'lastError' => null]);
    }

    private function controller(?string $userId = 'admin', bool $nextcloudAdmin = true, bool $hr = true): LicenseController {
        $permissions = $this->createMock(PermissionService::class);
        $permissions->method('isAdmin')->willReturn($nextcloudAdmin);
        $permissions->method('canManageEmployees')->willReturn($nextcloudAdmin || $hr);
        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(fn (string $text) => $text);
        return new LicenseController(
            $this->createMock(IRequest::class),
            $userId,
            $permissions,
            $this->entitlement,
            $l10n,
            $this->logger,
            $this->seat,
            $this->featureMonths,
        );
    }

    public function testHrSeesTheStatusButCannotManageIt(): void {
        $response = $this->controller('hr', false)->show();

        $this->assertSame(Http::STATUS_OK, $response->getStatus());
        $this->assertFalse($response->getData()['canManage']);
    }

    public function testEmployeesDoNotSeeTheAdminStatus(): void {
        $this->assertSame(Http::STATUS_FORBIDDEN, $this->controller('lea', false, false)->show()->getStatus());
    }

    public function testOnlyNextcloudAdminsChangeTheKey(): void {
        $this->entitlement->expects($this->never())->method('activate');
        $this->entitlement->expects($this->never())->method('removeKey');
        $controller = $this->controller('hr', false);
        foreach ([$controller->activate('wp_X'), $controller->trial(), $controller->refresh(), $controller->destroy()] as $response) {
            $this->assertSame(Http::STATUS_FORBIDDEN, $response->getStatus());
            $this->assertStringContainsString('Nextcloud-Admins', $response->getData()['error']);
        }
    }

    public function testEveryLoggedInUserGetsThePublicStatus(): void {
        $this->entitlement->method('getPublicStatus')->willReturn(['licensed' => true, 'tier' => 'werkplus', 'state' => 'valid', 'graceUntil' => null]);
        $response = $this->controller('lea', false, false)->publicStatus();

        $this->assertSame(Http::STATUS_OK, $response->getStatus());
        $this->assertTrue($response->getData()['licensed']);
    }

    public function testPublicStatusNeverFailsWithAServerError(): void {
        $this->entitlement->method('getPublicStatus')->willThrowException(new \RuntimeException('kaputt'));
        $this->logger->expects($this->once())->method('warning')->with($this->anything(), ['reason' => 'RuntimeException: kaputt']);
        $response = $this->controller('lea', false, false)->publicStatus();

        $this->assertSame(Http::STATUS_OK, $response->getStatus());
        $this->assertFalse($response->getData()['licensed']);
    }

    public function testWithoutLoginEveryActionIsRefused(): void {
        $controller = $this->controller(null);
        foreach ([$controller->show(), $controller->publicStatus(), $controller->refresh(), $controller->activate('wp_X'), $controller->trial(), $controller->destroy(), $controller->storeBinding(), $controller->storeRefresh()] as $response) {
            $this->assertSame(Http::STATUS_UNAUTHORIZED, $response->getStatus());
        }
    }

    public function testStatusCarriesTheLastErrorWithItsOwnText(): void {
        $this->entitlement = $this->createMock(EntitlementService::class);
        $this->entitlement->method('getStatus')->willReturn([
            'keySet' => true,
            'lastError' => ['code' => 'KEY_REVOKED', 'serverMessage' => 'Servertext', 'at' => 1_792_332_723],
        ]);
        $error = $this->controller()->show()->getData()['lastError'];

        $this->assertSame('KEY_REVOKED', $error['code']);
        $this->assertStringContainsString('gesperrt', $error['message']);
        $this->assertSame(gmdate('Y-m-d\\TH:i:s\\Z', 1_792_332_723), $error['at']);
    }

    public function testActivateReturnsTheStatus(): void {
        $this->entitlement->expects($this->once())->method('activate')->with('wp_X');
        $response = $this->controller()->activate('wp_X');

        $this->assertSame(Http::STATUS_OK, $response->getStatus());
        $this->assertTrue($response->getData()['canManage']);
    }

    public function testANewTokenMarksTheCurrentMonthRightAway(): void {
        $this->featureMonths->expects($this->exactly(3))->method('recordCurrentMonth');
        $this->entitlement->method('startTrial')->willReturn('wp_X');

        $this->controller()->activate('wp_X');
        $this->controller()->trial();
        $this->controller()->refresh();
    }

    public function testAFailedActivationMarksNoMonth(): void {
        $this->featureMonths->expects($this->never())->method('recordCurrentMonth');
        $this->entitlement->method('activate')->willThrowException(new WerkPlusApiException('KEY_UNKNOWN'));

        $this->controller()->activate('wp_X');
    }

    public function testInvalidKeyGetsAnInputError(): void {
        $this->entitlement->method('activate')->willThrowException(new \InvalidArgumentException('key'));
        $response = $this->controller()->activate('wp_<');

        $this->assertSame(Http::STATUS_BAD_REQUEST, $response->getStatus());
        $this->assertSame('INPUT_INVALID', $response->getData()['code']);
    }

    public function testRefreshWithoutKeyGetsAnInputError(): void {
        $this->entitlement->method('refresh')->willThrowException(new \InvalidArgumentException('key'));

        $this->assertSame('INPUT_INVALID', $this->controller()->refresh()->getData()['code']);
    }

    public function testDestroyRemovesTheKey(): void {
        $this->entitlement->expects($this->once())->method('removeKey');

        $this->assertSame(Http::STATUS_OK, $this->controller()->destroy()->getStatus());
    }

    /**
     * @return array<string, array{string, string}>
     */
    public static function errorTexts(): array {
        return [
            'REQUEST_INVALID' => ['REQUEST_INVALID', 'fehlerhaft'],
            'KEY_UNKNOWN' => ['KEY_UNKNOWN', 'nicht bekannt'],
            'KEY_REVOKED' => ['KEY_REVOKED', 'gesperrt'],
            'KEY_EXPIRED' => ['KEY_EXPIRED', 'abgelaufen'],
            'INSTANCE_LIMIT_REACHED' => ['INSTANCE_LIMIT_REACHED', 'einer anderen Nextcloud zugeordnet'],
            'RATE_LIMITED' => ['RATE_LIMITED', 'Zu viele Versuche'],
            'UNREACHABLE' => [WerkPlusClient::UNREACHABLE, 'nicht erreichbar'],
            'TOKEN_REJECTED' => [EntitlementService::TOKEN_REJECTED, 'ließ sich nicht prüfen'],
            'SERVER_ERROR' => ['SERVER_ERROR', 'Fehler gemeldet'],
            'unbekannt mit Servertext' => ['NEW_CODE', 'Servertext'],
        ];
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('errorTexts')]
    public function testServerErrorsAreTranslatedByCodeNotByMessage(string $code, string $text): void {
        $this->entitlement->method('refresh')->willThrowException(new WerkPlusApiException($code, 'Servertext'));
        $response = $this->controller()->refresh();

        $this->assertSame(Http::STATUS_BAD_REQUEST, $response->getStatus());
        $this->assertSame($code, $response->getData()['code']);
        $this->assertStringContainsString($text, $response->getData()['error']);
    }

    public function testUnknownCodeWithoutServerTextFallsBackToAGeneralText(): void {
        $this->entitlement->method('refresh')->willThrowException(new WerkPlusApiException('NEW_CODE', ''));

        $this->assertStringContainsString('Fehler gemeldet', $this->controller()->refresh()->getData()['error']);
    }

    public function testDestroyWithANewerStoreFormatIsAnInputError(): void {
        $this->entitlement->method('removeKey')->willThrowException(new \InvalidArgumentException('storeTooNew'));
        $response = $this->controller()->destroy();

        $this->assertSame(Http::STATUS_BAD_REQUEST, $response->getStatus());
        $this->assertStringContainsString('neueren Format', $response->getData()['error']);
    }

    // Handy-Abo (store-entitlement-v1)

    private const MOBILE = ['contract' => 1, 'access' => true, 'state' => 'store', 'via' => 'store', 'until' => '2027-01-01T00:00:00Z', 'billingIssue' => false, 'storeActive' => true, 'canPurchase' => false, 'refreshDue' => false];

    public function testPublicStatusKeepsTodaysFieldsByteForByteAndAddsMobile(): void {
        $today = ['licensed' => true, 'tier' => 'werkplus', 'state' => 'valid', 'graceUntil' => null];
        $this->entitlement->method('getPublicStatus')->willReturn($today);
        $this->seat->method('status')->willReturn(self::MOBILE);

        $data = $this->controller('lea', false, false)->publicStatus()->getData();

        $this->assertSame(array_keys($today), array_slice(array_keys($data), 0, 4));
        $this->assertSame(json_encode($today), json_encode(array_slice($data, 0, 4)));
        $this->assertSame(self::MOBILE, $data['mobile']);
        $this->assertSame(['licensed', 'tier', 'state', 'graceUntil', 'mobile'], array_keys($data));
    }

    public function testMobileIsComputedForTheCallerWithTheCompanyBasis(): void {
        $basis = CompanyBasis::paid(null);
        $entitlement = $this->createMock(EntitlementService::class);
        $entitlement->method('getPublicStatus')->willReturn(['licensed' => true, 'tier' => 'werkplus', 'state' => 'valid', 'graceUntil' => null]);
        $entitlement->method('mobileBasis')->willReturn($basis);
        $this->entitlement = $entitlement;
        $this->seat->expects($this->once())->method('status')->with('lea', $basis, false)->willReturn(self::MOBILE);

        $this->controller('lea', false, false)->publicStatus();
    }

    public function testPublicStatusNeverCallsTheBackend(): void {
        $this->entitlement->method('getPublicStatus')->willReturn(['licensed' => false, 'tier' => 'free', 'state' => 'none', 'graceUntil' => null]);
        $this->seat->expects($this->never())->method('refresh');
        $this->seat->expects($this->never())->method('binding');
        $this->seat->method('status')->willReturn(self::MOBILE);

        $this->controller('lea', false, false)->publicStatus();
    }

    public function testTheErrorFallbackAlsoCarriesMobile(): void {
        $this->entitlement->method('getPublicStatus')->willThrowException(new \RuntimeException('kaputt'));
        $this->seat->method('status')->willReturn(self::MOBILE);

        $data = $this->controller('lea', false, false)->publicStatus()->getData();

        $this->assertSame(['licensed' => false, 'tier' => 'free', 'state' => 'invalid', 'graceUntil' => null, 'mobile' => self::MOBILE], $data);
    }

    public function testWhenTheCompanyBasisCannotBeReadTheAnswerIsUnreachableNotNone(): void {
        $entitlement = $this->createMock(EntitlementService::class);
        $entitlement->method('getPublicStatus')->willReturn(['licensed' => false, 'tier' => 'free', 'state' => 'none', 'graceUntil' => null]);
        $entitlement->method('mobileBasis')->willThrowException(new \RuntimeException('db weg'));
        $this->entitlement = $entitlement;
        $this->seat->expects($this->never())->method('status');

        $response = $this->controller('lea', false, false)->publicStatus();
        $mobile = $response->getData()['mobile'];

        $this->assertSame(Http::STATUS_OK, $response->getStatus());
        $this->assertSame('unreachable', $mobile['state']);
        $this->assertFalse($mobile['access']);
        $this->assertFalse($mobile['canPurchase']);
    }

    public function testWhenEverythingFailsMobileIsStillThereAsUnreachableAndNeverOffersAPurchase(): void {
        $this->entitlement->method('getPublicStatus')->willThrowException(new \RuntimeException('kaputt'));
        $this->seat->method('status')->willThrowException(new \RuntimeException('auch kaputt'));

        $response = $this->controller('lea', false, false)->publicStatus();
        $mobile = $response->getData()['mobile'];

        $this->assertSame(Http::STATUS_OK, $response->getStatus());
        $this->assertSame(1, $mobile['contract']);
        $this->assertFalse($mobile['access']);
        $this->assertSame('unreachable', $mobile['state']);
        $this->assertFalse($mobile['canPurchase']);
        $this->assertSame(['contract', 'access', 'state', 'via', 'until', 'billingIssue', 'storeActive', 'canPurchase', 'refreshDue'], array_keys($mobile));
    }

    public function testStoreBindingReturnsTheBindingOfTheCaller(): void {
        $this->seat->expects($this->once())->method('binding')->with('lea')->willReturn('3f2b8c1e-6d4a-4b7e-9a10-5c2d8e7f1a93');

        $response = $this->controller('lea', false, false)->storeBinding();

        $this->assertSame(Http::STATUS_OK, $response->getStatus());
        $this->assertSame(['binding' => '3f2b8c1e-6d4a-4b7e-9a10-5c2d8e7f1a93'], $response->getData());
    }

    /** @return array<string, array{string, int}> */
    public static function bindingFailures(): array {
        return [
            'rate limited' => ['RATE_LIMITED', Http::STATUS_TOO_MANY_REQUESTS],
            'seat moved twice' => ['SEAT_MOVED', Http::STATUS_CONFLICT],
            'store unavailable' => ['STORE_UNAVAILABLE', Http::STATUS_SERVICE_UNAVAILABLE],
            'unreachable' => ['UNREACHABLE', Http::STATUS_SERVICE_UNAVAILABLE],
            'server error' => ['SERVER_ERROR', Http::STATUS_SERVICE_UNAVAILABLE],
            'invalid answer' => ['INVALID_RESPONSE', Http::STATUS_SERVICE_UNAVAILABLE],
        ];
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('bindingFailures')]
    public function testStoreBindingFailuresCarryOnlyTheCode(string $code, int $status): void {
        $this->seat->method('binding')->willThrowException(new WerkPlusApiException($code, 'Servertext mit seatRef'));

        $response = $this->controller('lea', false, false)->storeBinding();

        $this->assertSame($status, $response->getStatus());
        $this->assertSame($code, $response->getData()['code']);
        $this->assertStringNotContainsString('Servertext', json_encode($response->getData()));
    }

    public function testStoreBindingSaysWhenTheStoredValueHasAnUnknownFormat(): void {
        $this->seat->method('binding')->willThrowException(new \OCA\WorkTime\License\Seat\SeatStoreException('Unbekanntes Format: seat_ref'));

        $response = $this->controller('lea', false, false)->storeBinding();

        $this->assertSame(Http::STATUS_SERVICE_UNAVAILABLE, $response->getStatus());
        $this->assertSame('SEAT_STORE_UNREADABLE', $response->getData()['code']);
        $this->assertStringNotContainsString('seat_ref', json_encode($response->getData()));
    }

    public function testStoreBindingSurvivesAnUnexpectedError(): void {
        $this->seat->method('binding')->willThrowException(new \RuntimeException('db weg'));

        $response = $this->controller('lea', false, false)->storeBinding();

        $this->assertSame(Http::STATUS_SERVICE_UNAVAILABLE, $response->getStatus());
        $this->assertSame('SERVER_ERROR', $response->getData()['code']);
    }

    public function testStoreRefreshRefreshesThenAnswersLikeStatus(): void {
        $this->entitlement->method('getPublicStatus')->willReturn(['licensed' => false, 'tier' => 'free', 'state' => 'none', 'graceUntil' => null]);
        $order = [];
        $this->seat->method('refresh')->willReturnCallback(function (string $user) use (&$order): void {
            $order[] = "refresh:$user";
        });
        $this->seat->method('status')->willReturnCallback(function () use (&$order): array {
            $order[] = 'status';
            return self::MOBILE;
        });

        $response = $this->controller('lea', false, false)->storeRefresh();

        $this->assertSame(['refresh:lea', 'status'], $order);
        $this->assertSame(Http::STATUS_OK, $response->getStatus());
        $this->assertSame(self::MOBILE, $response->getData()['mobile']);
        $this->assertSame(['licensed', 'tier', 'state', 'graceUntil', 'mobile'], array_keys($response->getData()));
    }

    public function testAnUnsettledRefreshNeverAnswersNoneWithAPurchase(): void {
        $this->entitlement->method('getPublicStatus')->willReturn(['licensed' => false, 'tier' => 'free', 'state' => 'none', 'graceUntil' => null]);
        $this->seat->method('refresh')->willReturn(false);
        $this->seat->method('status')->willReturn(['state' => 'none', 'access' => false, 'canPurchase' => true, 'refreshDue' => false] + self::MOBILE);

        $mobile = $this->controller('lea', false, false)->storeRefresh()->getData()['mobile'];

        $this->assertSame('unreachable', $mobile['state']);
        $this->assertFalse($mobile['canPurchase']);
        $this->assertFalse($mobile['access']);
        $this->assertTrue($mobile['refreshDue']);
    }

    public function testAnUnsettledRefreshKeepsEveryOtherAnswer(): void {
        $this->entitlement->method('getPublicStatus')->willReturn(['licensed' => false, 'tier' => 'free', 'state' => 'none', 'graceUntil' => null]);
        $this->seat->method('refresh')->willReturn(false);
        $this->seat->method('status')->willReturn(self::MOBILE);

        $this->assertSame(self::MOBILE, $this->controller('lea', false, false)->storeRefresh()->getData()['mobile']);
    }

    public function testASettledRefreshMayAnswerNone(): void {
        $this->entitlement->method('getPublicStatus')->willReturn(['licensed' => false, 'tier' => 'free', 'state' => 'none', 'graceUntil' => null]);
        $this->seat->method('refresh')->willReturn(true);
        $none = ['state' => 'none', 'access' => false, 'canPurchase' => true] + self::MOBILE;
        $this->seat->method('status')->willReturn($none);

        $this->assertSame($none, $this->controller('lea', false, false)->storeRefresh()->getData()['mobile']);
    }

    public function testStoreRefreshNeverFailsWithAServerError(): void {
        $this->entitlement->method('getPublicStatus')->willThrowException(new \RuntimeException('kaputt'));
        $this->seat->method('refresh')->willThrowException(new \RuntimeException('boom'));
        $this->seat->method('status')->willThrowException(new \RuntimeException('boom'));

        $response = $this->controller('lea', false, false)->storeRefresh();

        $this->assertSame(Http::STATUS_OK, $response->getStatus());
        $this->assertArrayHasKey('mobile', $response->getData());
    }

    public function testTheStoreCallsNeedNoAdminButAreThrottledPerUser(): void {
        foreach (['storeBinding', 'storeRefresh'] as $method) {
            $reflection = new \ReflectionMethod(LicenseController::class, $method);
            $names = array_map(fn (\ReflectionAttribute $a) => $a->getName(), $reflection->getAttributes());
            $this->assertContains(\OCP\AppFramework\Http\Attribute\NoAdminRequired::class, $names, $method);
            $this->assertContains(\OCP\AppFramework\Http\Attribute\UserRateLimit::class, $names, $method);
            $limit = $reflection->getAttributes(\OCP\AppFramework\Http\Attribute\UserRateLimit::class)[0]->newInstance();
            $this->assertSame([10, 60], [$limit->getLimit(), $limit->getPeriod()], $method);
        }
    }
}
