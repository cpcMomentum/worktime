<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\CompanySettingMapper;
use OCP\AppFramework\Db\DoesNotExistException;

class CompanySettingsService {

    public function __construct(
        private CompanySettingMapper $settingMapper,
        private AuditLogService $auditLogService,
    ) {
    }

    /**
     * Get all settings as an associative array
     *
     * @return array<string, string|null>
     */
    public function getAll(): array {
        return $this->settingMapper->getAllAsArray();
    }

    /**
     * Get a single setting value
     */
    public function get(string $key, ?string $default = null): ?string {
        return $this->settingMapper->getValue($key, $default);
    }

    /**
     * Get a setting value as boolean
     */
    public function getBool(string $key): bool {
        return $this->settingMapper->getValueAsBool($key);
    }

    /**
     * Get a setting value as integer
     */
    public function getInt(string $key): int {
        return $this->settingMapper->getValueAsInt($key);
    }

    /**
     * Get a setting value as float
     */
    public function getFloat(string $key): float {
        return $this->settingMapper->getValueAsFloat($key);
    }

    /**
     * Set a setting value
     */
    public function set(string $key, ?string $value, string $currentUserId = ''): CompanySetting {
        $oldValue = $this->get($key);

        try {
            $setting = $this->settingMapper->findByKey($key);
            $setting->setSettingValue($value);
            $setting->setUpdatedAt(new DateTime());
            $setting = $this->settingMapper->update($setting);
        } catch (DoesNotExistException) {
            $setting = new CompanySetting();
            $setting->setSettingKey($key);
            $setting->setSettingValue($value);
            $setting->setUpdatedAt(new DateTime());
            $setting = $this->settingMapper->insert($setting);
        }

        // Audit log
        if ($currentUserId) {
            $this->auditLogService->logUpdate(
                $currentUserId,
                'setting',
                $setting->getId(),
                ['key' => $key, 'value' => $oldValue],
                ['key' => $key, 'value' => $value]
            );
        }

        return $setting;
    }

    /**
     * Set multiple settings at once
     *
     * @param array<string, string|null> $settings
     */
    public function setMultiple(array $settings, string $currentUserId = ''): void {
        foreach ($settings as $key => $value) {
            $this->set($key, $value, $currentUserId);
        }
    }

    /**
     * Reset a setting to its default value
     */
    public function reset(string $key, string $currentUserId = ''): ?CompanySetting {
        $default = CompanySetting::DEFAULTS[$key] ?? null;

        if ($default !== null) {
            return $this->set($key, $default, $currentUserId);
        }

        return null;
    }

    /**
     * Reset all settings to defaults
     */
    public function resetAll(string $currentUserId = ''): void {
        foreach (CompanySetting::DEFAULTS as $key => $value) {
            $this->set($key, $value, $currentUserId);
        }
    }

    /**
     * Get company name
     */
    public function getCompanyName(): string {
        return $this->get(CompanySetting::KEY_COMPANY_NAME) ?? '';
    }

    /**
     * Get default federal state
     */
    public function getDefaultFederalState(): string {
        return $this->get(CompanySetting::KEY_DEFAULT_FEDERAL_STATE) ?? 'BY';
    }

    /**
     * Get default weekly hours
     */
    public function getDefaultWeeklyHours(): float {
        return $this->getFloat(CompanySetting::KEY_DEFAULT_WEEKLY_HOURS);
    }

    /**
     * Get default vacation days
     */
    public function getDefaultVacationDays(): int {
        return $this->getInt(CompanySetting::KEY_DEFAULT_VACATION_DAYS);
    }

    /**
     * Start values for new work schedules. A value counts as set once an admin saved it, not while the built-in default applies.
     *
     * @return array{vacationDays: int, weeklyHours: float, workingDays: int, vacationDaysSet: bool, workingDaysSet: bool}
     */
    public function getProfileDefaults(): array {
        $vacationDays = $this->storedWholeNumber(CompanySetting::KEY_DEFAULT_VACATION_DAYS, 0, 365);
        $workingDays = $this->storedWholeNumber(CompanySetting::KEY_DEFAULT_WORKING_DAYS, 1, 7);
        $weeklyHours = $this->getDefaultWeeklyHours();

        return [
            'vacationDays' => $vacationDays ?? (int)CompanySetting::DEFAULTS[CompanySetting::KEY_DEFAULT_VACATION_DAYS],
            'weeklyHours' => $weeklyHours > 0.0 ? $weeklyHours : (float)CompanySetting::DEFAULTS[CompanySetting::KEY_DEFAULT_WEEKLY_HOURS],
            'workingDays' => $workingDays ?? (int)CompanySetting::DEFAULTS[CompanySetting::KEY_DEFAULT_WORKING_DAYS],
            'vacationDaysSet' => $vacationDays !== null,
            'workingDaysSet' => $workingDays !== null,
        ];
    }

    private function storedWholeNumber(string $key, int $min, int $max): ?int {
        try {
            $value = $this->settingMapper->findByKey($key)->getSettingValue();
        } catch (DoesNotExistException) {
            return null;
        }
        $number = filter_var($value, FILTER_VALIDATE_INT, ['options' => ['min_range' => $min, 'max_range' => $max]]);
        return $number === false ? null : $number;
    }

    /**
     * Check if project is required for time entries
     */
    public function isProjectRequired(): bool {
        return $this->getBool(CompanySetting::KEY_REQUIRE_PROJECT);
    }

    /**
     * Check if description is required for time entries
     */
    public function isDescriptionRequired(): bool {
        return $this->getBool(CompanySetting::KEY_REQUIRE_DESCRIPTION);
    }

    /**
     * Check if approval is required for time entries
     */
    public function isApprovalRequired(): bool {
        return $this->getBool(CompanySetting::KEY_APPROVAL_REQUIRED);
    }

    /**
     * #625: stundenweise Krankheit fuer Einzeltage erlaubt.
     */
    public function isHourlySickEnabled(): bool {
        return $this->getBool(CompanySetting::KEY_HOURLY_SICK_ENABLED);
    }

    /**
     * #626-1: Notarbeit an genehmigten vollen Urlaubstagen erlaubt.
     */
    public function isEmergencyWorkEnabled(): bool {
        return $this->getBool(CompanySetting::KEY_EMERGENCY_WORK_ENABLED);
    }

    /**
     * #626-1: Notarbeit muss vor Wirksamkeit freigegeben werden.
     */
    public function emergencyWorkRequiresApproval(): bool {
        return $this->getBool(CompanySetting::KEY_EMERGENCY_WORK_REQUIRES_APPROVAL);
    }

    public function areApprovedAbsencesHrOnly(): bool {
        return !$this->getBool(CompanySetting::KEY_APPROVED_ABSENCE_SELF_CHANGE);
    }

    /**
     * Get minimum break minutes for >6h work
     */
    public function getMinBreakMinutes6h(): int {
        return $this->getInt(CompanySetting::KEY_MIN_BREAK_MINUTES_6H);
    }

    /**
     * Get minimum break minutes for >9h work
     */
    public function getMinBreakMinutes9h(): int {
        return $this->getInt(CompanySetting::KEY_MIN_BREAK_MINUTES_9H);
    }

    /**
     * Get maximum daily hours
     */
    public function getMaxDailyHours(): float {
        return $this->getFloat(CompanySetting::KEY_MAX_DAILY_HOURS);
    }
}
