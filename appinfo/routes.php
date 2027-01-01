<?php

declare(strict_types=1);

return [
    'routes' => [
        // Page routes
        ['name' => 'page#index', 'url' => '/', 'verb' => 'GET'],

        // Capabilities (#714): version + feature probe for clients (esp. mobile).
        ['name' => 'capabilities#index', 'url' => '/api/capabilities', 'verb' => 'GET'],

        // What's new (#730): unseen release notes for the current version + ack.
        ['name' => 'whats_new#index', 'url' => '/api/whatsnew', 'verb' => 'GET'],
        ['name' => 'whats_new#all', 'url' => '/api/whatsnew/all', 'verb' => 'GET'],
        ['name' => 'whats_new#seen', 'url' => '/api/whatsnew/seen', 'verb' => 'POST'],

        // WerkPlus-Lizenz (entitlement-v1)
        ['name' => 'license#show', 'url' => '/api/license', 'verb' => 'GET'],
        ['name' => 'license#publicStatus', 'url' => '/api/license/status', 'verb' => 'GET'],
        ['name' => 'license#activate', 'url' => '/api/license', 'verb' => 'PUT'],
        ['name' => 'license#trial', 'url' => '/api/license/trial', 'verb' => 'POST'],
        ['name' => 'license#refresh', 'url' => '/api/license/refresh', 'verb' => 'POST'],
        ['name' => 'license#storeBinding', 'url' => '/api/license/store/binding', 'verb' => 'POST'],
        ['name' => 'license#storeRefresh', 'url' => '/api/license/store/refresh', 'verb' => 'POST'],
        ['name' => 'license#destroy', 'url' => '/api/license', 'verb' => 'DELETE'],

        // Push (#593): device-token registration for APNs.
        ['name' => 'push#register', 'url' => '/api/push/register', 'verb' => 'POST'],
        ['name' => 'push#unregister', 'url' => '/api/push/token', 'verb' => 'DELETE'],

        // Time Entries API (specific routes before {id})
        ['name' => 'time_entry#suggestBreak', 'url' => '/api/time-entries/suggest-break', 'verb' => 'POST'],
        // Stopwatch (#584): server-authoritative open punch.
        ['name' => 'time_entry#active', 'url' => '/api/time-entries/active', 'verb' => 'GET'],
        ['name' => 'time_entry#punchIn', 'url' => '/api/time-entries/punch-in', 'verb' => 'POST'],
        ['name' => 'time_entry#punchPause', 'url' => '/api/time-entries/punch-pause', 'verb' => 'POST'],
        ['name' => 'time_entry#punchResume', 'url' => '/api/time-entries/punch-resume', 'verb' => 'POST'],
        ['name' => 'time_entry#punchOut', 'url' => '/api/time-entries/punch-out', 'verb' => 'POST'],
        ['name' => 'time_entry#punchDiscard', 'url' => '/api/time-entries/punch-discard', 'verb' => 'POST'],
        ['name' => 'time_entry#submitMonth', 'url' => '/api/time-entries/submit-month', 'verb' => 'POST'],
        ['name' => 'time_entry#approveMonth', 'url' => '/api/time-entries/approve-month', 'verb' => 'POST'],
        ['name' => 'time_entry#pendingEmergency', 'url' => '/api/time-entries/pending-emergency', 'verb' => 'GET'],
        ['name' => 'time_entry#approveEmergency', 'url' => '/api/time-entries/{id}/approve-emergency', 'verb' => 'POST', 'requirements' => ['id' => '\d+']],
        ['name' => 'time_entry#reopenMonth', 'url' => '/api/time-entries/reopen-month', 'verb' => 'POST'],
        ['name' => 'time_entry#rejectMonth', 'url' => '/api/time-entries/reject-month', 'verb' => 'POST'],
        ['name' => 'month_close#status', 'url' => '/api/month-close/status', 'verb' => 'GET'],
        ['name' => 'month_close#overview', 'url' => '/api/month-close/overview', 'verb' => 'GET'],
        ['name' => 'month_close#close', 'url' => '/api/month-close', 'verb' => 'POST'],
        ['name' => 'month_close#reopen', 'url' => '/api/month-close/reopen', 'verb' => 'POST'],
        ['name' => 'time_entry#archiveStatus', 'url' => '/api/time-entries/archive-status', 'verb' => 'GET'],
        ['name' => 'time_entry#archiveRetry', 'url' => '/api/time-entries/archive-retry/{id}', 'verb' => 'POST', 'requirements' => ['id' => '\d+']],
        ['name' => 'time_entry#archiveNow', 'url' => '/api/time-entries/archive-now', 'verb' => 'POST'],
        ['name' => 'time_entry#monthlyStats', 'url' => '/api/time-entries/stats/monthly', 'verb' => 'GET'],
        ['name' => 'time_entry#pendingMonths', 'url' => '/api/time-entries/pending-months', 'verb' => 'GET'],
        ['name' => 'time_entry#approvedMonths', 'url' => '/api/time-entries/approved-months', 'verb' => 'GET'],
        ['name' => 'time_entry#index', 'url' => '/api/time-entries', 'verb' => 'GET'],
        ['name' => 'time_entry#create', 'url' => '/api/time-entries', 'verb' => 'POST'],
        ['name' => 'time_entry#show', 'url' => '/api/time-entries/{id}', 'verb' => 'GET', 'requirements' => ['id' => '\d+']],
        ['name' => 'time_entry#update', 'url' => '/api/time-entries/{id}', 'verb' => 'PUT', 'requirements' => ['id' => '\d+']],
        ['name' => 'time_entry#destroy', 'url' => '/api/time-entries/{id}', 'verb' => 'DELETE', 'requirements' => ['id' => '\d+']],
        ['name' => 'time_entry#submit', 'url' => '/api/time-entries/{id}/submit', 'verb' => 'POST', 'requirements' => ['id' => '\d+']],
        ['name' => 'time_entry#approve', 'url' => '/api/time-entries/{id}/approve', 'verb' => 'POST', 'requirements' => ['id' => '\d+']],
        ['name' => 'time_entry#reject', 'url' => '/api/time-entries/{id}/reject', 'verb' => 'POST', 'requirements' => ['id' => '\d+']],

        // Absences API (static routes first, then {id} with numeric constraint)
        ['name' => 'absence#overview', 'url' => '/api/absences/overview', 'verb' => 'GET'],
        ['name' => 'absence#types', 'url' => '/api/absences/types', 'verb' => 'GET'],
        ['name' => 'absence#pending', 'url' => '/api/absences/pending', 'verb' => 'GET'],
        ['name' => 'absence#approved', 'url' => '/api/absences/approved', 'verb' => 'GET'],
        ['name' => 'absence#informational', 'url' => '/api/absences/informational', 'verb' => 'GET'],
        ['name' => 'absence#vacationStats', 'url' => '/api/absences/vacation-stats', 'verb' => 'GET'],
        ['name' => 'absence#previewDays', 'url' => '/api/absences/preview-days', 'verb' => 'GET'],
        ['name' => 'absence#centralAbsences', 'url' => '/api/absences/central', 'verb' => 'GET'],
        ['name' => 'absence#companyVacation', 'url' => '/api/absences/company-vacation', 'verb' => 'POST'],
        ['name' => 'absence#deleteCompanyVacation', 'url' => '/api/absences/company-vacation/delete', 'verb' => 'POST'],
        ['name' => 'absence#addCompanyVacationEmployees', 'url' => '/api/absences/company-vacation/{group}/employees', 'verb' => 'POST', 'requirements' => ['group' => '[0-9a-f]{32}']],
        ['name' => 'absence#removeCompanyVacationEmployee', 'url' => '/api/absences/company-vacation/{group}/employees/{employeeId}', 'verb' => 'DELETE', 'requirements' => ['group' => '[0-9a-f]{32}', 'employeeId' => '\d+']],
        ['name' => 'absence#paidReleases', 'url' => '/api/absences/paid-release', 'verb' => 'GET'],
        ['name' => 'absence#paidRelease', 'url' => '/api/absences/paid-release', 'verb' => 'POST'],
        ['name' => 'absence#deletePaidRelease', 'url' => '/api/absences/paid-release/delete', 'verb' => 'POST'],
        ['name' => 'absence#index', 'url' => '/api/absences', 'verb' => 'GET'],
        ['name' => 'absence#create', 'url' => '/api/absences', 'verb' => 'POST'],
        ['name' => 'absence#show', 'url' => '/api/absences/{id}', 'verb' => 'GET', 'requirements' => ['id' => '\d+']],
        ['name' => 'absence#update', 'url' => '/api/absences/{id}', 'verb' => 'PUT', 'requirements' => ['id' => '\d+']],
        ['name' => 'absence#destroy', 'url' => '/api/absences/{id}', 'verb' => 'DELETE', 'requirements' => ['id' => '\d+']],
        ['name' => 'absence#approve', 'url' => '/api/absences/{id}/approve', 'verb' => 'POST', 'requirements' => ['id' => '\d+']],
        ['name' => 'absence#reject', 'url' => '/api/absences/{id}/reject', 'verb' => 'POST', 'requirements' => ['id' => '\d+']],
        ['name' => 'absence#cancel', 'url' => '/api/absences/{id}/cancel', 'verb' => 'POST', 'requirements' => ['id' => '\d+']],

        // Employees API (specific routes before {id})
        ['name' => 'employee#me', 'url' => '/api/employees/me', 'verb' => 'GET'],
        ['name' => 'employee#updateMyDefaults', 'url' => '/api/employees/me/defaults', 'verb' => 'PUT'],
        ['name' => 'employee#updateMyDeputy', 'url' => '/api/employees/me/deputy', 'verb' => 'PUT'],
        ['name' => 'employee#selectableEmployees', 'url' => '/api/employees/selectable', 'verb' => 'GET'],
        ['name' => 'employee#team', 'url' => '/api/employees/team', 'verb' => 'GET'],
        ['name' => 'employee#federalStates', 'url' => '/api/employees/federal-states', 'verb' => 'GET'],
        ['name' => 'employee#availableUsers', 'url' => '/api/employees/available-users', 'verb' => 'GET'],
        ['name' => 'employee#index', 'url' => '/api/employees', 'verb' => 'GET'],
        ['name' => 'employee#create', 'url' => '/api/employees', 'verb' => 'POST'],
        ['name' => 'employee#deletionRequests', 'url' => '/api/employees/deletion-requests', 'verb' => 'GET'],
        ['name' => 'employee#confirmDeletion', 'url' => '/api/employees/deletion-requests/{requestId}/confirm', 'verb' => 'POST', 'requirements' => ['requestId' => '\d+']],
        ['name' => 'employee#withdrawDeletion', 'url' => '/api/employees/deletion-requests/{requestId}', 'verb' => 'DELETE', 'requirements' => ['requestId' => '\d+']],
        ['name' => 'employee#deletionImpact', 'url' => '/api/employees/{id}/deletion-impact', 'verb' => 'GET', 'requirements' => ['id' => '\d+']],
        ['name' => 'employee#restingImpact', 'url' => '/api/employees/{id}/resting-impact', 'verb' => 'GET', 'requirements' => ['id' => '\d+']],
        ['name' => 'employee#setResting', 'url' => '/api/employees/{id}/resting', 'verb' => 'PUT', 'requirements' => ['id' => '\d+']],
        ['name' => 'time_surcharge#index', 'url' => '/api/time-surcharges', 'verb' => 'GET'],
        ['name' => 'time_surcharge#update', 'url' => '/api/time-surcharges', 'verb' => 'PUT'],
        ['name' => 'resting_period#update', 'url' => '/api/employees/{id}/resting-period', 'verb' => 'PUT', 'requirements' => ['id' => '\d+']],
        ['name' => 'time_balance_start#preview', 'url' => '/api/employees/{id}/time-balance-start/preview', 'verb' => 'POST', 'requirements' => ['id' => '\d+']],
        ['name' => 'time_balance_start#update', 'url' => '/api/employees/{id}/time-balance-start', 'verb' => 'PUT', 'requirements' => ['id' => '\d+']],
        ['name' => 'employee#show', 'url' => '/api/employees/{id}', 'verb' => 'GET', 'requirements' => ['id' => '\d+']],
        ['name' => 'employee#update', 'url' => '/api/employees/{id}', 'verb' => 'PUT', 'requirements' => ['id' => '\d+']],
        ['name' => 'employee#destroy', 'url' => '/api/employees/{id}', 'verb' => 'DELETE', 'requirements' => ['id' => '\d+']],

        // Holidays API (specific routes before {id})
        ['name' => 'holiday#generate', 'url' => '/api/holidays/generate', 'verb' => 'POST'],
        ['name' => 'holiday#generateAll', 'url' => '/api/holidays/generate-all', 'verb' => 'POST'],
        ['name' => 'holiday#check', 'url' => '/api/holidays/check', 'verb' => 'GET'],
        ['name' => 'holiday#federalStates', 'url' => '/api/holidays/federal-states', 'verb' => 'GET'],
        ['name' => 'holiday#easter', 'url' => '/api/holidays/easter', 'verb' => 'GET'],
        ['name' => 'holiday#byYear', 'url' => '/api/holidays/by-year', 'verb' => 'GET'],
        ['name' => 'holiday#create', 'url' => '/api/holidays', 'verb' => 'POST'],
        ['name' => 'holiday#index', 'url' => '/api/holidays', 'verb' => 'GET'],
        ['name' => 'holiday#show', 'url' => '/api/holidays/{id}', 'verb' => 'GET', 'requirements' => ['id' => '\d+']],
        ['name' => 'holiday#update', 'url' => '/api/holidays/{id}', 'verb' => 'PUT', 'requirements' => ['id' => '\d+']],
        ['name' => 'holiday#destroy', 'url' => '/api/holidays/{id}', 'verb' => 'DELETE', 'requirements' => ['id' => '\d+']],

        // Projects API (specific routes before {id})
        ['name' => 'project#indexAll', 'url' => '/api/projects/all', 'verb' => 'GET'],
        ['name' => 'project#search', 'url' => '/api/projects/search', 'verb' => 'GET'],
        ['name' => 'project#index', 'url' => '/api/projects', 'verb' => 'GET'],
        ['name' => 'project#create', 'url' => '/api/projects', 'verb' => 'POST'],
        ['name' => 'project#show', 'url' => '/api/projects/{id}', 'verb' => 'GET', 'requirements' => ['id' => '\d+']],
        ['name' => 'project#update', 'url' => '/api/projects/{id}', 'verb' => 'PUT', 'requirements' => ['id' => '\d+']],
        ['name' => 'project#destroy', 'url' => '/api/projects/{id}', 'verb' => 'DELETE', 'requirements' => ['id' => '\d+']],
        ['name' => 'project_budget#overview', 'url' => '/api/project-budgets', 'verb' => 'GET'],
        ['name' => 'project_budget#usage', 'url' => '/api/projects/{id}/budget/usage', 'verb' => 'GET', 'requirements' => ['id' => '\d+']],
        ['name' => 'project_budget#csv', 'url' => '/api/projects/{id}/budget/csv', 'verb' => 'GET', 'requirements' => ['id' => '\d+']],
        ['name' => 'project_budget#settings', 'url' => '/api/projects/{id}/budget', 'verb' => 'GET', 'requirements' => ['id' => '\d+']],
        ['name' => 'project_budget#save', 'url' => '/api/projects/{id}/budget', 'verb' => 'PUT', 'requirements' => ['id' => '\d+']],
        // Personal project favourites (#710) — employee-scoped via session, not a request param
        ['name' => 'project#addFavorite', 'url' => '/api/projects/{id}/favorite', 'verb' => 'PUT', 'requirements' => ['id' => '\d+']],
        ['name' => 'project#removeFavorite', 'url' => '/api/projects/{id}/favorite', 'verb' => 'DELETE', 'requirements' => ['id' => '\d+']],

        // Departments API (#570) — specific routes before {id}
        ['name' => 'department#indexAll', 'url' => '/api/departments/all', 'verb' => 'GET'],
        ['name' => 'department#index', 'url' => '/api/departments', 'verb' => 'GET'],
        ['name' => 'department#create', 'url' => '/api/departments', 'verb' => 'POST'],
        ['name' => 'department#deletionImpact', 'url' => '/api/departments/{id}/deletion-impact', 'verb' => 'GET', 'requirements' => ['id' => '\d+']],
        ['name' => 'department#show', 'url' => '/api/departments/{id}', 'verb' => 'GET', 'requirements' => ['id' => '\d+']],
        ['name' => 'department#update', 'url' => '/api/departments/{id}', 'verb' => 'PUT', 'requirements' => ['id' => '\d+']],
        ['name' => 'department#destroy', 'url' => '/api/departments/{id}', 'verb' => 'DELETE', 'requirements' => ['id' => '\d+']],

        // Settings API (specific routes before {key})
        ['name' => 'settings#resetAll', 'url' => '/api/settings/reset-all', 'verb' => 'POST'],
        ['name' => 'settings#permissions', 'url' => '/api/settings/permissions', 'verb' => 'GET'],
        ['name' => 'settings#hrManagers', 'url' => '/api/settings/hr-managers', 'verb' => 'GET'],
        ['name' => 'settings#setHrManagers', 'url' => '/api/settings/hr-managers', 'verb' => 'PUT'],
        ['name' => 'settings#availablePrincipals', 'url' => '/api/settings/available-principals', 'verb' => 'GET'],
        ['name' => 'settings#profileDefaults', 'url' => '/api/settings/profile-defaults', 'verb' => 'GET'],
        ['name' => 'settings#index', 'url' => '/api/settings', 'verb' => 'GET'],
        ['name' => 'settings#updateMultiple', 'url' => '/api/settings', 'verb' => 'PUT'],
        ['name' => 'settings#show', 'url' => '/api/settings/{key}', 'verb' => 'GET'],
        ['name' => 'settings#update', 'url' => '/api/settings/{key}', 'verb' => 'PUT'],
        ['name' => 'settings#reset', 'url' => '/api/settings/{key}/reset', 'verb' => 'POST'],

        // Work Schedules API
        ['name' => 'work_schedule#index',   'url' => '/api/employees/{employeeId}/schedules',      'verb' => 'GET'],
        ['name' => 'work_schedule#create',  'url' => '/api/employees/{employeeId}/schedules',      'verb' => 'POST'],
        ['name' => 'work_schedule#update',  'url' => '/api/employees/{employeeId}/schedules/{id}', 'verb' => 'PUT', 'requirements' => ['id' => '\d+']],
        ['name' => 'work_schedule#destroy', 'url' => '/api/employees/{employeeId}/schedules/{id}', 'verb' => 'DELETE', 'requirements' => ['id' => '\d+']],

        // Yearly Carryover API
        ['name' => 'yearly_carryover#index', 'url' => '/api/carryover/{year}', 'verb' => 'GET', 'requirements' => ['year' => '\d+']],
        ['name' => 'yearly_carryover#show', 'url' => '/api/carryover/{year}/{employeeId}', 'verb' => 'GET', 'requirements' => ['year' => '\d+', 'employeeId' => '\d+']],
        ['name' => 'yearly_carryover#upsert', 'url' => '/api/carryover', 'verb' => 'PUT'],
        ['name' => 'yearly_carryover#lock', 'url' => '/api/carryover/{id}/lock', 'verb' => 'POST', 'requirements' => ['id' => '\d+']],
        ['name' => 'yearly_carryover#cancel', 'url' => '/api/carryover/{id}/cancel', 'verb' => 'POST', 'requirements' => ['id' => '\d+']],

        // Overtime Payout API
        ['name' => 'overtime_payout#index', 'url' => '/api/overtime-payouts/{year}', 'verb' => 'GET', 'requirements' => ['year' => '\d+']],
        ['name' => 'overtime_payout#create', 'url' => '/api/overtime-payouts', 'verb' => 'POST'],
        ['name' => 'overtime_payout#destroy', 'url' => '/api/overtime-payouts/{id}', 'verb' => 'DELETE', 'requirements' => ['id' => '\d+']],

        // Audit Log API
        ['name' => 'audit#index', 'url' => '/api/audit-logs', 'verb' => 'GET'],

        // Reports API
        ['name' => 'report#monthly', 'url' => '/api/reports/monthly', 'verb' => 'GET'],
        ['name' => 'report#pdf', 'url' => '/api/reports/pdf', 'verb' => 'GET'],
        ['name' => 'report#pdfRange', 'url' => '/api/reports/pdf-range', 'verb' => 'GET'],
        ['name' => 'report#team_year', 'url' => '/api/reports/team-year', 'verb' => 'GET'],
        ['name' => 'report#team', 'url' => '/api/reports/team', 'verb' => 'GET'],
        ['name' => 'report#overtime', 'url' => '/api/reports/overtime', 'verb' => 'GET'],
        ['name' => 'report#allEmployeesStatus', 'url' => '/api/reports/all-status', 'verb' => 'GET'],
        ['name' => 'report#projects', 'url' => '/api/reports/projects', 'verb' => 'GET'],
        ['name' => 'report#projectEntries', 'url' => '/api/reports/project-entries', 'verb' => 'GET'],
        ['name' => 'report#projectsCsv', 'url' => '/api/reports/projects-csv', 'verb' => 'GET'],
        ['name' => 'report#projectsPdf', 'url' => '/api/reports/projects-pdf', 'verb' => 'GET'],
    ]
];
