import { t as ncT } from '@nextcloud/l10n'

// Literal t() calls so the l10n extraction finds every label.
const LABELS = {
    time_entry: (t) => t('worktime', 'Zeiteintrag'),
    absence: (t) => t('worktime', 'Abwesenheit'),
    employee: (t) => t('worktime', 'Mitarbeiter'),
    employee_deletion: (t) => t('worktime', 'Löschung einer Person'),
    project: (t) => t('worktime', 'Projekt'),
    setting: (t) => t('worktime', 'Einstellung'),
    yearly_carryover: (t) => t('worktime', 'Jahresübertrag'),
    overtime_payout: (t) => t('worktime', 'Überstunden-Auszahlung'),
    holiday: (t) => t('worktime', 'Feiertag'),
    work_schedule: (t) => t('worktime', 'Arbeitszeitprofil'),
    project_budget: (t) => t('worktime', 'Projektbudget'),
    department: (t) => t('worktime', 'Abteilung'),
    time_surcharge_rule: (t) => t('worktime', 'Zeitzuschlag'),
}

export const AUDIT_ENTITY_TYPES = Object.keys(LABELS).map((id) => ({ id }))

export function auditEntityTypeLabel(type, t = ncT) {
    return LABELS[type] ? LABELS[type](t) : type
}

export function auditEntityTypeOptions(t = ncT) {
    return AUDIT_ENTITY_TYPES.map(({ id }) => ({ id, label: auditEntityTypeLabel(id, t) }))
}
