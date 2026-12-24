<?php

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Controller;

use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\TimeSurchargeRuleService;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;

class TimeSurchargeController extends BaseController {

    public function __construct(
        IRequest $request,
        ?string $userId,
        private TimeSurchargeRuleService $ruleService,
        private PermissionService $permissionService,
    ) {
        parent::__construct($request, $userId);
    }

    #[NoAdminRequired]
    public function index(): JSONResponse {
        if ($error = $this->guard()) {
            return $error;
        }
        return $this->successResponse($this->ruleService->list());
    }

    /** @param list<array<string, mixed>> $rules */
    #[NoAdminRequired]
    public function update(array $rules = []): JSONResponse {
        if ($error = $this->guard()) {
            return $error;
        }
        try {
            $this->ruleService->save($this->userId, $rules);
            return $this->successResponse($this->ruleService->list());
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    private function guard(): ?JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }
        if (!$this->permissionService->canManageSettings($this->userId)) {
            return $this->forbiddenResponse();
        }
        return null;
    }
}
