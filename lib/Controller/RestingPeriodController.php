<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Controller;

use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\RestingPeriodService;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;

class RestingPeriodController extends BaseController {

    public function __construct(
        IRequest $request,
        ?string $userId,
        private RestingPeriodService $restingPeriodService,
        private PermissionService $permissionService,
    ) {
        parent::__construct($request, $userId);
    }

    #[NoAdminRequired]
    public function update(int $id, ?string $restingFrom = null, ?string $restingUntil = null): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        try {
            $employee = $this->restingPeriodService->update(
                $id,
                $restingFrom !== '' ? $restingFrom : null,
                $restingUntil !== '' ? $restingUntil : null,
                $this->userId,
            );
            return $this->successResponse($employee->jsonSerialize());
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }
}
