<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Controller;

use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\Service\CarryoverCapService;
use OCA\WorkTime\Service\CompanySettingsService;
use OCA\WorkTime\Service\ExpenseAllowanceService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\MonthCloseService;
use OCA\WorkTime\Service\ProjectBudgetService;
use OCA\WorkTime\Service\PunchOnlyService;
use OCA\WorkTime\Service\VacationRecountService;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IGroupManager;
use OCP\IL10N;
use OCP\IRequest;
use OCP\IUserManager;

class SettingsController extends BaseController {

    /** Settings readable by any authenticated user (needed for validation in forms) */
    private const PUBLIC_SETTINGS = [
        CompanySetting::KEY_MIN_BREAK_MINUTES_6H,
        CompanySetting::KEY_MIN_BREAK_MINUTES_9H,
        CompanySetting::KEY_MAX_DAILY_HOURS,
        CompanySetting::KEY_REQUIRE_PROJECT,
        CompanySetting::KEY_REQUIRE_DESCRIPTION,
        CompanySetting::KEY_ALLOW_FUTURE_ENTRIES,
        CompanySetting::KEY_APPROVAL_REQUIRED,
        CompanySetting::KEY_CARRYOVER_CAP_HOURS,
    ];

    private const SPECIAL_DAY_SETTINGS = [
        CompanySetting::KEY_CHRISTMAS_EVE_HALF_DAY,
        CompanySetting::KEY_NEW_YEARS_EVE_HALF_DAY,
        CompanySetting::KEY_BAVARIA_ASSUMPTION_DAY,
    ];

    public function __construct(
        IRequest $request,
        ?string $userId,
        private CompanySettingsService $settingsService,
        private PermissionService $permissionService,
        private IUserManager $userManager,
        private IGroupManager $groupManager,
        private PunchOnlyService $punchOnlyService,
        private EntitlementService $entitlementService,
        private IL10N $l10n,
        private MonthCloseService $monthCloseService,
        private ProjectBudgetService $projectBudgetService,
        private ExpenseAllowanceService $expenseAllowanceService,
        private VacationRecountService $vacationRecount,
    ) {
        parent::__construct($request, $userId);
    }

    #[NoAdminRequired]
    public function index(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        // Non-admins only see public settings
        if (!$this->permissionService->canManageSettings($this->userId)) {
            $allSettings = $this->settingsService->getAll();
            $filtered = array_intersect_key($allSettings, array_flip(self::PUBLIC_SETTINGS));
            return $this->successResponse($filtered);
        }

        return $this->successResponse($this->settingsService->getAll());
    }

    #[NoAdminRequired]
    public function profileDefaults(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageEmployees($this->userId)) {
            return $this->forbiddenResponse();
        }

        return $this->successResponse($this->settingsService->getProfileDefaults());
    }

    #[NoAdminRequired]
    public function show(string $key): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        // Non-admins can only read public settings
        if (!in_array($key, self::PUBLIC_SETTINGS, true) && !$this->permissionService->canManageSettings($this->userId)) {
            return $this->forbiddenResponse();
        }

        $value = $this->settingsService->get($key);

        return $this->successResponse(['key' => $key, 'value' => $value]);
    }

    #[NoAdminRequired]
    public function update(string $key, ?string $value): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageSettings($this->userId)) {
            return $this->forbiddenResponse();
        }

        if ($resp = $this->rangeError([$key => $value]) ?? $this->rejectInvalidVacationSettings([$key => $value])) {
            return $resp;
        }

        $normalized = $this->normalizeSettings([$key => $value]);
        if ($normalized === null) {
            return $this->invalidAllowanceResponse();
        }
        $value = $normalized[$key];
        if ($resp = $this->refuseWerkPlusSettingWithoutLicense([$key => $value])) {
            return $resp;
        }

        // When setting the archive path, also save the user who configured it
        // This user's folder will be used for storing archived PDFs
        if ($key === CompanySetting::KEY_PDF_ARCHIVE_PATH) {
            $this->settingsService->set(
                CompanySetting::KEY_PDF_ARCHIVE_USER,
                $this->userId,
                $this->userId
            );
        }

        $before = $this->specialDayValues();
        $setting = $this->settingsService->set($key, $value, $this->userId);
        if ($error = $this->applySpecialDayChanges([$key], $before)) {
            return $error;
        }

        return $this->successResponse($setting);
    }

    #[NoAdminRequired]
    public function updateMultiple(array $settings): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageSettings($this->userId)) {
            return $this->forbiddenResponse();
        }

        if ($resp = $this->rangeError($settings) ?? $this->rejectInvalidVacationSettings($settings)) {
            return $resp;
        }

        $settings = $this->normalizeSettings($settings);
        if ($settings === null) {
            return $this->invalidAllowanceResponse();
        }
        if ($resp = $this->refuseWerkPlusSettingWithoutLicense($settings)) {
            return $resp;
        }

        $before = $this->specialDayValues();
        $this->settingsService->setMultiple($settings, $this->userId);
        if ($error = $this->applySpecialDayChanges(array_keys($settings), $before)) {
            return $error;
        }

        return $this->successResponse($this->settingsService->getAll());
    }

    #[NoAdminRequired]
    public function reset(string $key): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageSettings($this->userId)) {
            return $this->forbiddenResponse();
        }

        $before = $this->specialDayValues();
        $setting = $this->settingsService->reset($key, $this->userId);
        if ($error = $this->applySpecialDayChanges([$key], $before)) {
            return $error;
        }

        if ($setting) {
            return $this->successResponse($setting);
        }

        return $this->successResponse(['error' => 'Setting not found'], Http::STATUS_NOT_FOUND);
    }

    #[NoAdminRequired]
    public function resetAll(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageSettings($this->userId)) {
            return $this->forbiddenResponse();
        }

        $before = $this->specialDayValues();
        $this->settingsService->resetAll($this->userId);
        if ($error = $this->applySpecialDayChanges(self::SPECIAL_DAY_SETTINGS, $before)) {
            return $error;
        }

        return $this->successResponse($this->settingsService->getAll());
    }

    #[NoAdminRequired]
    public function permissions(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        $permissions = $this->permissionService->getPermissionInfo($this->userId)
            + $this->punchOnlyService->permissionFields($this->userId)
            + $this->monthCloseService->permissionFields()
            + $this->projectBudgetService->permissionFields($this->userId)
            + ['licensedFlags' => $this->entitlementService->licensedFlags()];

        return $this->successResponse($permissions);
    }

    #[NoAdminRequired]
    public function hrManagers(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageSettings($this->userId)) {
            return $this->forbiddenResponse();
        }

        $hrManagers = $this->permissionService->getHrManagers();

        return $this->successResponse($hrManagers);
    }

    #[NoAdminRequired]
    public function setHrManagers(array $entries): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageSettings($this->userId)) {
            return $this->forbiddenResponse();
        }

        $this->permissionService->setHrManagers($entries);

        return $this->successResponse($this->permissionService->getHrManagers());
    }

    #[NoAdminRequired]
    public function availablePrincipals(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageSettings($this->userId)) {
            return $this->forbiddenResponse();
        }

        $principals = [];

        // Add users
        $this->userManager->callForAllUsers(function ($user) use (&$principals) {
            $principals[] = [
                'id' => 'user:' . $user->getUID(),
                'type' => 'user',
                'label' => $user->getDisplayName(),
                'sublabel' => $user->getUID(),
            ];
        });

        // Add groups
        $groups = $this->groupManager->search('');
        foreach ($groups as $group) {
            $principals[] = [
                'id' => 'group:' . $group->getGID(),
                'type' => 'group',
                'label' => $group->getDisplayName(),
                'sublabel' => $group->getGID(),
            ];
        }

        // Sort by label
        usort($principals, fn($a, $b) => strcasecmp($a['label'], $b['label']));

        return $this->successResponse($principals);
    }

    /**
     * Saving again repairs a failed run; only a changed value overrides edited holidays.
     *
     * @param list<string> $keys
     * @param array<string, string> $before
     */
    private function applySpecialDayChanges(array $keys, array $before): ?JSONResponse {
        $touched = array_values(array_intersect(self::SPECIAL_DAY_SETTINGS, $keys));
        if ($touched === []) {
            return null;
        }
        $after = $this->specialDayValues();
        $changed = array_values(array_filter($touched, static fn (string $key): bool => ($before[$key] ?? null) !== ($after[$key] ?? null)));
        try {
            $this->vacationRecount->applySpecialDaySettings($changed, $this->userId);
        } catch (\Exception $e) {
            return $this->handleException($e, 'apply special days');
        }
        return null;
    }

    /** @return array<string, string> */
    private function specialDayValues(): array {
        $values = [];
        foreach (self::SPECIAL_DAY_SETTINGS as $key) {
            $value = (string)$this->settingsService->get($key, CompanySetting::DEFAULTS[$key] ?? null);
            $values[$key] = $key === CompanySetting::KEY_BAVARIA_ASSUMPTION_DAY
                ? (in_array($value, ['0', 'false'], true) ? '0' : '1')
                : match ($value) {
                    'full' => 'full',
                    'half', '1' => 'half',
                    default => 'none',
                };
        }
        return $values;
    }

    // Ausschalten geht immer, Einschalten nur mit WerkPlus; eine Höchstgrenze von 0 ist eine Grenze, kein Aus.
    /** @param array<string, mixed> $settings */
    private function refuseWerkPlusSettingWithoutLicense(array $settings): ?JSONResponse {
        $gates = [
            CompanySetting::KEY_PUNCH_ONLY => fn(): bool => $this->punchOnlyService->isLicensed(),
            CompanySetting::KEY_MONTH_SELF_CLOSE => fn(): bool => $this->monthCloseService->isLicensed(),
            CompanySetting::KEY_EXPENSE_ALLOWANCE => fn(): bool => $this->expenseAllowanceService->isLicensed(),
            CompanySetting::KEY_CARRYOVER_CAP_HOURS => fn(): bool => $this->entitlementService->hasFeature(CarryoverCapService::FLAG),
        ];
        $refused = false;
        foreach ($gates as $key => $isLicensed) {
            $value = trim((string)($settings[$key] ?? ''));
            $off = $value === '' || ($value === '0' && $key !== CompanySetting::KEY_CARRYOVER_CAP_HOURS);
            if (!$off && !$isLicensed()) {
                $refused = true;
            }
        }
        if (!$refused) {
            return null;
        }
        return new JSONResponse(
            ['error' => $this->l10n->t('Diese Einstellung ist nur mit WerkPlus verfügbar.'), 'code' => 'werkplus_required', 'werkplusLimit' => true],
            Http::STATUS_FORBIDDEN,
        );
    }

    /**
     * @param array<string, mixed> $settings
     * @return array<string, mixed>|null null when the expense allowance is not a valid amount
     */
    private function normalizeSettings(array $settings): ?array {
        if (!array_key_exists(CompanySetting::KEY_EXPENSE_ALLOWANCE, $settings)) {
            return $settings;
        }
        $raw = $settings[CompanySetting::KEY_EXPENSE_ALLOWANCE];
        if ($raw !== null && !is_scalar($raw)) {
            return null;
        }
        try {
            $cents = ExpenseAllowanceService::parseEuro((string)$raw);
        } catch (\InvalidArgumentException) {
            return null;
        }
        // Null und 0 bedeuten beide: keine Pauschale; so bleibt Abschalten auch ohne Lizenz möglich.
        $settings[CompanySetting::KEY_EXPENSE_ALLOWANCE] = $cents ? number_format($cents / 100, 2, '.', '') : '';
        return $settings;
    }

    /** @param array<string, mixed> $settings */
    private function rangeError(array $settings): ?JSONResponse {
        foreach ([CompanySetting::KEY_MIN_BREAK_MINUTES_6H, CompanySetting::KEY_MIN_BREAK_MINUTES_9H] as $key) {
            if (array_key_exists($key, $settings) && !$this->isNumberInRange($settings[$key], 0, 120, true)) {
                return $this->badRequest($this->l10n->t('Die Mindestpause muss eine ganze Zahl zwischen 0 und 120 Minuten sein.'));
            }
        }
        if (array_key_exists(CompanySetting::KEY_MAX_DAILY_HOURS, $settings)
            && !$this->isNumberInRange($settings[CompanySetting::KEY_MAX_DAILY_HOURS], 1, 24, false)) {
            return $this->badRequest($this->l10n->t('Die maximale tägliche Arbeitszeit muss zwischen 1 und 24 Stunden liegen.'));
        }
        if (array_key_exists(CompanySetting::KEY_DEFAULT_VACATION_DAYS, $settings)
            && !$this->isNumberInRange($settings[CompanySetting::KEY_DEFAULT_VACATION_DAYS], 0, 365, true)) {
            return $this->badRequest($this->l10n->t('Die Standard-Urlaubstage müssen eine ganze Zahl zwischen 0 und 365 sein.'));
        }
        if (array_key_exists(CompanySetting::KEY_DEFAULT_WORKING_DAYS, $settings)
            && !$this->isNumberInRange($settings[CompanySetting::KEY_DEFAULT_WORKING_DAYS], 1, 7, true)) {
            return $this->badRequest($this->l10n->t('Die Arbeitstage der Standardwoche müssen eine ganze Zahl zwischen 1 und 7 sein.'));
        }
        if (array_key_exists(CompanySetting::KEY_DEFAULT_WEEKLY_HOURS, $settings)
            && !$this->isNumberInRange($settings[CompanySetting::KEY_DEFAULT_WEEKLY_HOURS], 1, 168, false)) {
            return $this->badRequest($this->l10n->t('Die Standard-Wochenstunden müssen zwischen 1 und 168 liegen.'));
        }
        if (array_key_exists(CompanySetting::KEY_CARRYOVER_CAP_HOURS, $settings)
            && ($settings[CompanySetting::KEY_CARRYOVER_CAP_HOURS] ?? '') !== ''
            && !$this->isNumberInRange($settings[CompanySetting::KEY_CARRYOVER_CAP_HOURS], 0, 10000, false)) {
            return $this->badRequest($this->l10n->t('Die Höchstgrenze für den Übertrag muss zwischen 0 und 10000 Stunden liegen.'));
        }
        if (array_key_exists(CompanySetting::KEY_WORKING_TIME_CHECK_LEVEL, $settings)
            && !in_array($settings[CompanySetting::KEY_WORKING_TIME_CHECK_LEVEL], ['off', 'warning', 'block'], true)) {
            return $this->badRequest($this->l10n->t('Die Prüfstufe muss aus, Warnung oder Sperre sein.'));
        }
        return null;
    }

    private function isNumberInRange(mixed $value, int $min, int $max, bool $integerOnly): bool {
        if (!is_string($value) && !is_int($value) && !is_float($value)) {
            return false;
        }
        $text = trim((string)$value);
        $pattern = $integerOnly ? '/^\d+$/' : '/^\d+(\.\d+)?$/';
        if (!preg_match($pattern, $text)) {
            return false;
        }
        $number = (float)$text;
        return $number >= $min && $number <= $max;
    }

    private function badRequest(string $message): JSONResponse {
        return new JSONResponse(['error' => $message], Http::STATUS_BAD_REQUEST);
    }

    private function rejectInvalidVacationSettings(array $settings): ?JSONResponse {
        $allowed = [
            CompanySetting::KEY_VACATION_ROUNDING => ['up', 'half', 'none'],
            CompanySetting::KEY_VACATION_BURLG => ['0', '1'],
        ];
        $invalid = array_key_exists(CompanySetting::KEY_VACATION_RULES_FROM_YEAR, $settings);
        foreach ($allowed as $key => $values) {
            if (array_key_exists($key, $settings) && !in_array($settings[$key], $values, true)) {
                $invalid = true;
            }
        }
        if (!$invalid) {
            return null;
        }
        return new JSONResponse(
            ['error' => $this->l10n->t('Ungültiger Wert für die Urlaubseinstellung.')],
            Http::STATUS_BAD_REQUEST,
        );
    }

    private function invalidAllowanceResponse(): JSONResponse {
        return new JSONResponse(
            ['error' => $this->l10n->t('Die Spesenpauschale muss ein Betrag zwischen 0 und %s Euro sein.', [ExpenseAllowanceService::MAX_CENTS / 100])],
            Http::STATUS_BAD_REQUEST,
        );
    }
}
