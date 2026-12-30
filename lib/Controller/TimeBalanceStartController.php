<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Controller;

use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\StalePreviewException;
use OCA\WorkTime\Service\TimeBalanceStartService;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IL10N;
use OCP\IRequest;

class TimeBalanceStartController extends BaseController {

    public function __construct(
        IRequest $request,
        ?string $userId,
        private TimeBalanceStartService $service,
        private PermissionService $permissionService,
        private IL10N $l,
    ) {
        parent::__construct($request, $userId);
    }

    #[NoAdminRequired]
    public function preview(int $id, ?string $startDate = null, ?int $openingMinutes = null): JSONResponse {
        return $this->asHr(fn () => $this->service->preview($id, $startDate, $openingMinutes));
    }

    #[NoAdminRequired]
    public function update(int $id, ?string $startDate = null, ?int $openingMinutes = null, string $previewToken = ''): JSONResponse {
        return $this->asHr(fn () => $this->service->save($id, $startDate, $openingMinutes, $previewToken, (string)$this->userId));
    }

    private function asHr(callable $action): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }
        // Nextcloud casts "abc" to 0, which would silently become a valid opening balance.
        $openingMinutes = $this->request->getParam('openingMinutes');
        if ($openingMinutes !== null && filter_var($openingMinutes, FILTER_VALIDATE_INT) === false) {
            return new JSONResponse(['error' => $this->l->t('Bitte den Anfangsbestand angeben. Gibt es keinen, bitte 0 eintragen.')], Http::STATUS_BAD_REQUEST);
        }
        try {
            return $this->successResponse($action());
        } catch (StalePreviewException $e) {
            return new JSONResponse(['error' => $e->getMessage()], Http::STATUS_CONFLICT);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }
}
