import { t as ncT } from '@nextcloud/l10n'

// Literal t() calls so the l10n extraction finds every label.
const LABELS = {
    retention_over: (t) => t('worktime', 'Ausgeschieden, Aufbewahrung abgelaufen'),
    own_request: (t) => t('worktime', 'Wunsch der betroffenen Person'),
    created_by_mistake: (t) => t('worktime', 'Versehentlich oder doppelt angelegt'),
    test_data: (t) => t('worktime', 'Testdaten'),
    other: (t) => t('worktime', 'Sonstiger Grund'),
}

export const DELETION_REASONS = Object.keys(LABELS)

export function deletionReasonLabel(reason, t = ncT) {
    return LABELS[reason] ? LABELS[reason](t) : reason
}

export function deletionReasonOptions(t = ncT) {
    return DELETION_REASONS.map((id) => ({ id, label: deletionReasonLabel(id, t) }))
}
