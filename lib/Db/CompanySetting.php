<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Db;

use DateTime;
use JsonSerializable;
use OCP\AppFramework\Db\Entity;

/**
 * @method int getId()
 * @method void setId(int $id)
 * @method string getSettingKey()
 * @method void setSettingKey(string $settingKey)
 * @method string|null getSettingValue()
 * @method void setSettingValue(?string $settingValue)
 * @method DateTime getUpdatedAt()
 * @method void setUpdatedAt(DateTime $updatedAt)
 */
class CompanySetting extends Entity implements JsonSerializable {

    public const KEY_COMPANY_NAME = 'company_name';
    public const KEY_DEFAULT_FEDERAL_STATE = 'default_federal_state';
    public const KEY_DEFAULT_WEEKLY_HOURS = 'default_weekly_hours';
    public const KEY_DEFAULT_VACATION_DAYS = 'default_vacation_days';
    public const KEY_DEFAULT_WORKING_DAYS = 'default_working_days';
    public const KEY_REQUIRE_PROJECT = 'require_project';
    public const KEY_REQUIRE_DESCRIPTION = 'require_description';
    public const KEY_ALLOW_FUTURE_ENTRIES = 'allow_future_entries';
    public const KEY_MAX_DAILY_HOURS = 'max_daily_hours';
    public const KEY_MIN_BREAK_MINUTES_6H = 'min_break_minutes_6h';
    public const KEY_MIN_BREAK_MINUTES_9H = 'min_break_minutes_9h';
    // Stopwatch reminders (#588): pause considered "too long" beyond this.
    public const KEY_MAX_PAUSE_MINUTES = 'max_pause_minutes';
    public const KEY_APPROVAL_REQUIRED = 'approval_required';
    public const KEY_PDF_ARCHIVE_PATH = 'pdf_archive_path';
    public const KEY_PDF_ARCHIVE_USER = 'pdf_archive_user';
    public const KEY_CHRISTMAS_EVE_HALF_DAY = 'christmas_eve_half_day';
    public const KEY_NEW_YEARS_EVE_HALF_DAY = 'new_years_eve_half_day';
    public const KEY_BAVARIA_ASSUMPTION_DAY = 'bavaria_assumption_day';
    // Teiltages-Absenzen (#625/#626): stundenweise Krank + Notarbeit im Urlaub.
    public const KEY_HOURLY_SICK_ENABLED = 'hourly_sick_enabled';
    public const KEY_EMERGENCY_WORK_ENABLED = 'emergency_work_enabled';
    public const KEY_EMERGENCY_WORK_REQUIRES_APPROVAL = 'emergency_work_requires_approval';
    // Off = only HR/Admin may change or cancel an approved absence; sick notes stay open to the employee.
    public const KEY_APPROVED_ABSENCE_SELF_CHANGE = 'approved_absence_self_change';
    // Leer = automatisch (default_timezone des Servers, sonst Europe/Berlin)
    public const KEY_TIMEZONE = 'timezone';
    public const KEY_PUNCH_ONLY = 'punch_only';
    public const KEY_MONTH_SELF_CLOSE = 'month_self_close';
    public const KEY_EXPENSE_ALLOWANCE = 'expense_allowance';
    public const KEY_WORKING_TIME_CHECK_LEVEL = 'working_time_check_level';
    public const KEY_CARRYOVER_CAP_HOURS = 'carryover_cap_hours';
    // 'up' | 'half' | 'none' - rounding of partial-year vacation entitlements.
    public const KEY_VACATION_ROUNDING = 'vacation_rounding';
    // Partial-year vacation by Bundesurlaubsgesetz (§ 4, § 5); off = by working days only.
    public const KEY_VACATION_BURLG = 'vacation_burlg';
    // Internal, set by migration on existing installations: earlier years keep the old vacation rules. Not in DEFAULTS.
    public const KEY_VACATION_RULES_FROM_YEAR = 'vacation_rules_from_year';

    public const DEFAULTS = [
        self::KEY_COMPANY_NAME => '',
        self::KEY_DEFAULT_FEDERAL_STATE => 'BY',
        self::KEY_DEFAULT_WEEKLY_HOURS => '40',
        self::KEY_DEFAULT_VACATION_DAYS => '30',
        self::KEY_DEFAULT_WORKING_DAYS => '5',
        self::KEY_REQUIRE_PROJECT => '0',
        self::KEY_REQUIRE_DESCRIPTION => '0',
        self::KEY_ALLOW_FUTURE_ENTRIES => '0',
        self::KEY_MAX_DAILY_HOURS => '10',
        self::KEY_MIN_BREAK_MINUTES_6H => '30',
        self::KEY_MIN_BREAK_MINUTES_9H => '45',
        self::KEY_MAX_PAUSE_MINUTES => '60',
        self::KEY_APPROVAL_REQUIRED => '0',
        self::KEY_PDF_ARCHIVE_PATH => '/WorkTime/Archiv',
        self::KEY_PDF_ARCHIVE_USER => '',
        // #569: 'none' | 'half' | 'full'. Legacy boolean values are still read
        // ('1' = half, '0' = none), so existing instances need no migration.
        self::KEY_CHRISTMAS_EVE_HALF_DAY => 'half',
        self::KEY_NEW_YEARS_EVE_HALF_DAY => 'half',
        // '1' = Assumption Day applies in Bavaria, '0' = it does not
        self::KEY_BAVARIA_ASSUMPTION_DAY => '1',
        // Teiltages-Absenzen: standardmaessig aus, bis der Admin sie freischaltet.
        self::KEY_HOURLY_SICK_ENABLED => '0',
        self::KEY_EMERGENCY_WORK_ENABLED => '0',
        self::KEY_EMERGENCY_WORK_REQUIRES_APPROVAL => '0',
        self::KEY_APPROVED_ABSENCE_SELF_CHANGE => '1',
        self::KEY_TIMEZONE => '',
        self::KEY_PUNCH_ONLY => '0',
        self::KEY_MONTH_SELF_CLOSE => '0',
        self::KEY_EXPENSE_ALLOWANCE => '',
        self::KEY_CARRYOVER_CAP_HOURS => '',
        self::KEY_WORKING_TIME_CHECK_LEVEL => 'warning',
        self::KEY_VACATION_ROUNDING => 'up',
        self::KEY_VACATION_BURLG => '1',
    ];

    protected string $settingKey = '';
    protected ?string $settingValue = null;
    protected ?DateTime $updatedAt = null;

    public function __construct() {
        $this->addType('id', 'integer');
        $this->addType('updatedAt', 'datetime');
    }

    public function getValueAsBool(): bool {
        return $this->settingValue === '1' || $this->settingValue === 'true';
    }

    public function getValueAsInt(): int {
        return (int)$this->settingValue;
    }

    public function getValueAsFloat(): float {
        return (float)$this->settingValue;
    }

    public function jsonSerialize(): array {
        return [
            'id' => $this->id,
            'key' => $this->settingKey,
            'value' => $this->settingValue,
            'updatedAt' => $this->updatedAt?->format('c'),
        ];
    }
}
