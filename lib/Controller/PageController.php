<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Controller;

use OCA\WorkTime\AppInfo\Application;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\License\WerkPlusLinks;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\MonthCloseService;
use OCA\WorkTime\Service\ProjectBudgetService;
use OCA\WorkTime\Service\PunchOnlyService;
use OCP\App\IAppManager;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\AppFramework\Services\IInitialState;
use OCP\IRequest;
use OCP\Util;

class PageController extends Controller {

    public function __construct(
        IRequest $request,
        private ?string $userId,
        private PermissionService $permissionService,
        private CompanySettingsService $settingsService,
        private IInitialState $initialState,
        private PunchOnlyService $punchOnlyService,
        private EntitlementService $entitlementService,
        private MonthCloseService $monthCloseService,
        private ProjectBudgetService $projectBudgetService,
        private IAppManager $appManager,
    ) {
        parent::__construct(Application::APP_ID, $request);
    }

    /**
     * @NoAdminRequired
     * @NoCSRFRequired
     */
    public function index(): TemplateResponse {
        Util::addScript(Application::APP_ID, 'worktime-main');
        Util::addStyle(Application::APP_ID, 'worktime-main');

        // Provide permission info via Initial State API
        if ($this->userId !== null) {
            $permissions = $this->permissionService->getPermissionInfo($this->userId)
                + $this->punchOnlyService->permissionFields($this->userId)
                + $this->monthCloseService->permissionFields()
                + $this->projectBudgetService->permissionFields($this->userId)
                + ['licensedFlags' => $this->entitlementService->licensedFlags()];
            $this->initialState->provideInitialState('permissions', $permissions);
        }

        // Whether the approval workflow is active for this instance
        // Self-close mode replaces the approval workflow; the stored approval setting stays.
        $this->initialState->provideInitialState('approvalRequired', $this->settingsService->isApprovalRequired() && !$this->monthCloseService->isActive());

        // Company rules for required fields on time entries (#329)
        $this->initialState->provideInitialState('requireProject', $this->settingsService->isProjectRequired());
        $this->initialState->provideInitialState('requireDescription', $this->settingsService->isDescriptionRequired());

        // #625: whether hourly sick leave for a single day is offered in the form.
        $this->initialState->provideInitialState('hourlySickEnabled', $this->settingsService->isHourlySickEnabled());

        // #626: whether emergency work during an approved vacation day is offered.
        $this->initialState->provideInitialState('emergencyWorkEnabled', $this->settingsService->isEmergencyWorkEnabled());

        $this->initialState->provideInitialState('approvedAbsencesHrOnly', $this->settingsService->areApprovedAbsencesHrOnly());

        $this->initialState->provideInitialState('werkplusLinks', WerkPlusLinks::forPage($this->appManager->getAppVersion(Application::APP_ID)));

        return new TemplateResponse(
            Application::APP_ID,
            'main'
        );
    }
}
