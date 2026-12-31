import { t as ncT } from '@nextcloud/l10n'

// Literal t() calls so the l10n extraction finds every label.
const LABELS = {
    create: (t) => t('worktime', 'Erstellt'),
    update: (t) => t('worktime', 'Bearbeitet'),
    delete: (t) => t('worktime', 'Gelöscht'),
    submit: (t) => t('worktime', 'Eingereicht'),
    approve: (t) => t('worktime', 'Genehmigt'),
    approve_emergency: (t) => t('worktime', 'Notarbeit freigegeben'),
    reject: (t) => t('worktime', 'Abgelehnt'),
    cancel: (t) => t('worktime', 'Storniert'),
    reopen: (t) => t('worktime', 'Wieder geöffnet'),
    close_month: (t) => t('worktime', 'Monat abgeschlossen'),
    reopen_month: (t) => t('worktime', 'Monat wieder geöffnet'),
}

const TONES = {
    create: 'success',
    update: 'info',
    delete: 'error',
    submit: 'warning',
    approve: 'success',
    approve_emergency: 'success',
    reject: 'error',
    cancel: 'error',
    reopen: 'warning',
    close_month: 'success',
    reopen_month: 'warning',
}

export function auditActionTone(action) {
    return TONES[action] ?? 'neutral'
}

export const AUDIT_ACTIONS = Object.keys(LABELS).map((id) => ({ id }))

export function auditActionLabel(action, t = ncT) {
    return LABELS[action] ? LABELS[action](t) : action
}

export function auditActionOptions(t = ncT) {
    return AUDIT_ACTIONS.map(({ id }) => ({ id, label: auditActionLabel(id, t) }))
}
