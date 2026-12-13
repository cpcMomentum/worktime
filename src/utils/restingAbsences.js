import { getDialogBuilder } from '@nextcloud/dialogs'
import { translate as t } from '@nextcloud/l10n'
import { getLocale, parseISODate } from './dateUtils.js'

function formatDay(dateStr) {
    return parseISODate(dateStr).toLocaleDateString(getLocale(), { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function statusLabel(status) {
    return status === 'approved' ? t('worktime', 'genehmigt') : t('worktime', 'beantragt')
}

/**
 * Text for the notice about absences inside a resting spell
 * @param {Array<{typeLabel: string, status: string, startDate: string, endDate: string}>} absences
 * @returns {string}
 */
export function restingAbsencesText(absences) {
    const lines = absences.map((a) => {
        const range = a.startDate === a.endDate
            ? formatDay(a.startDate)
            : t('worktime', '{from} bis {to}', { from: formatDay(a.startDate), to: formatDay(a.endDate) })
        return `- ${a.typeLabel}: ${range} (${statusLabel(a.status)})`
    })
    return [
        t('worktime', 'Diese Abwesenheiten liegen im Ruhend-Zeitraum. Sie werden nicht verrechnet, Urlaubstage zählen aber weiter als genommen, bis sie storniert werden. Es wird nichts automatisch storniert.'),
        '',
        ...lines,
    ].join('\n')
}

/**
 * Show the absences inside a resting spell; does nothing for an empty list
 * @param {Array} absences
 */
export function showRestingAbsencesNotice(absences) {
    if (!Array.isArray(absences) || absences.length === 0) {
        return
    }
    getDialogBuilder(t('worktime', 'Abwesenheiten im Ruhend-Zeitraum'))
        .setText(restingAbsencesText(absences))
        .setSeverity('warning')
        .setButtons([{ label: t('worktime', 'OK'), variant: 'primary', callback: () => {} }])
        .build()
        .show()
        .catch(() => {})
}
