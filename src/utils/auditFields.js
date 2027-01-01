import { t as ncT } from '@nextcloud/l10n'
import { formatDate, getLocale } from './dateUtils.js'
import { deletionReasonLabel } from './deletionReasons.js'
import { getAbsenceTypeLabel, getStatusLabel } from './formatters.js'
import { formatMinutes } from './timeUtils.js'
import { surchargeCategoryLabel } from './timeSurcharges.js'

// Literal t() calls so the l10n extraction finds every label.
const LABELS = {
    absenceDetail: (t) => t('worktime', 'Sichtbare Angaben zu Abwesenheiten'),
    absenceMinutes: (t) => t('worktime', 'Abwesenheit (Min.)'),
    absenceVisibility: (t) => t('worktime', 'Abwesenheiten sichtbar für'),
    allEmployees: (t) => t('worktime', 'Für alle Mitarbeitenden'),
    approvedAt: (t) => t('worktime', 'Genehmigt am'),
    approvedBy: (t) => t('worktime', 'Genehmigt von (ID)'),
    breakMinutes: (t) => t('worktime', 'Pause (Min.)'),
    budgetAmount: (t) => t('worktime', 'Budget (Betrag)'),
    budgetHours: (t) => t('worktime', 'Budget (h)'),
    causedBySickAbsenceId: (t) => t('worktime', 'Ausgelöst durch Krankmeldung (ID)'),
    cancelledAt: (t) => t('worktime', 'Storniert am'),
    cancelledBy: (t) => t('worktime', 'Storniert von'),
    category: (t) => t('worktime', 'Kategorie'),
    centralGroup: (t) => t('worktime', 'Zentrale Gruppe'),
    closedAt: (t) => t('worktime', 'Abgeschlossen am'),
    closedBy: (t) => t('worktime', 'Abgeschlossen von'),
    code: (t) => t('worktime', 'Projektcode'),
    color: (t) => t('worktime', 'Farbe'),
    confirmedBy: (t) => t('worktime', 'Bestätigt von'),
    count: (t) => t('worktime', 'Anzahl'),
    createdBy: (t) => t('worktime', 'Erstellt von'),
    customer: (t) => t('worktime', 'Kunde'),
    date: (t) => t('worktime', 'Datum'),
    days: (t) => t('worktime', 'Tage'),
    defaultBreakMinutes: (t) => t('worktime', 'Übliche Pause (Min.)'),
    defaultEndTime: (t) => t('worktime', 'Übliches Arbeitsende'),
    defaultStartTime: (t) => t('worktime', 'Üblicher Arbeitsbeginn'),
    deletedAt: (t) => t('worktime', 'Gelöscht am'),
    deletionDueAt: (t) => t('worktime', 'Löschung am'),
    deletionReason: (t) => t('worktime', 'Grund der Löschung'),
    departmentId: (t) => t('worktime', 'Abteilung (ID)'),
    deputyId: (t) => t('worktime', 'Vertretung (ID)'),
    description: (t) => t('worktime', 'Beschreibung'),
    displayName: (t) => t('worktime', 'Anzeigename'),
    email: (t) => t('worktime', 'E-Mail'),
    emergencyApproved: (t) => t('worktime', 'Notarbeit freigegeben'),
    endDate: (t) => t('worktime', 'Bis'),
    endTime: (t) => t('worktime', 'Ende'),
    entryDate: (t) => t('worktime', 'Eintrittsdatum'),
    exitDate: (t) => t('worktime', 'Austrittsdatum'),
    federalState: (t) => t('worktime', 'Bundesland'),
    federalStateName: (t) => t('worktime', 'Bundesland'),
    federalStates: (t) => t('worktime', 'Bundesländer'),
    firstBookings: (t) => t('worktime', 'Erste Buchung je Mitarbeiter (ID)'),
    firstName: (t) => t('worktime', 'Vorname'),
    friHours: (t) => t('worktime', 'Stunden Fr'),
    fullName: (t) => t('worktime', 'Name'),
    hours: (t) => t('worktime', 'Stunden'),
    hrOnly: (t) => t('worktime', 'Änderung nur durch HR'),
    includedOvertimeMinutes: (t) => t('worktime', 'Abgegoltene Überstunden (Min.)'),
    includedOvertimePercent: (t) => t('worktime', 'Abgegoltene Überstunden (%)'),
    isActive: (t) => t('worktime', 'Aktiv'),
    isBillable: (t) => t('worktime', 'Abrechenbar'),
    isCancelled: (t) => t('worktime', 'Storniert'),
    isCentral: (t) => t('worktime', 'Zentral eingetragen'),
    isEmergency: (t) => t('worktime', 'Notarbeit'),
    isLocked: (t) => t('worktime', 'Übertrag durchgeführt'),
    isManual: (t) => t('worktime', 'Manuell'),
    isOffSite: (t) => t('worktime', 'Auswärts'),
    key: (t) => t('worktime', 'Einstellung'),
    kind: (t) => t('worktime', 'Art'),
    lastName: (t) => t('worktime', 'Nachname'),
    leadIds: (t) => t('worktime', 'Projektleitung (IDs)'),
    lockedAt: (t) => t('worktime', 'Übertragen am'),
    lockedReason: (t) => t('worktime', 'Grund für Ruhend'),
    minutes: (t) => t('worktime', 'Minuten'),
    monHours: (t) => t('worktime', 'Stunden Mo'),
    month: (t) => t('worktime', 'Monat'),
    name: (t) => t('worktime', 'Name'),
    note: (t) => t('worktime', 'Bemerkung'),
    offSiteAllowanceCents: (t) => t('worktime', 'Auswärtszulage (Cent)'),
    originalStart: (t) => t('worktime', 'Ursprünglicher Beginn'),
    overtimeHours: (t) => t('worktime', 'Überstunden (h)'),
    overtimeMinutes: (t) => t('worktime', 'Überstunden (Min.)'),
    payoutDate: (t) => t('worktime', 'Auszahlungsdatum'),
    percent: (t) => t('worktime', 'Satz in %'),
    personnelNumber: (t) => t('worktime', 'Personalnummer'),
    poNumber: (t) => t('worktime', 'PO-Nummer'),
    projectId: (t) => t('worktime', 'Projekt (ID)'),
    rateCount: (t) => t('worktime', 'Anzahl Stundensätze'),
    reason: (t) => t('worktime', 'Begründung'),
    removedRecords: (t) => t('worktime', 'Gelöschte Datensätze'),
    replacesId: (t) => t('worktime', 'Ersetzt Eintrag (ID)'),
    requestedAt: (t) => t('worktime', 'Beantragt am'),
    requestedByAffectedPerson: (t) => t('worktime', 'Von der betroffenen Person beantragt'),
    requestedBy: (t) => t('worktime', 'Beantragt von'),
    reset: (t) => t('worktime', 'Eigene Änderungen verworfen'),
    restingFrom: (t) => t('worktime', 'Ruhend ab'),
    restingUntil: (t) => t('worktime', 'Ruhend bis'),
    satHours: (t) => t('worktime', 'Stunden Sa'),
    scope: (t) => t('worktime', 'Umfang'),
    startDate: (t) => t('worktime', 'Von'),
    startTime: (t) => t('worktime', 'Beginn'),
    status: (t) => t('worktime', 'Status'),
    submittedAt: (t) => t('worktime', 'Eingereicht am'),
    submittedBy: (t) => t('worktime', 'Eingereicht von (ID)'),
    sunHours: (t) => t('worktime', 'Stunden So'),
    supervisorId: (t) => t('worktime', 'Vorgesetzter (ID)'),
    surchargePercent: (t) => t('worktime', 'Aufschlag (%)'),
    surchargesAsTime: (t) => t('worktime', 'Zuschläge als Zeit gutschreiben'),
    termEnd: (t) => t('worktime', 'Projektlaufzeit bis'),
    thuHours: (t) => t('worktime', 'Stunden Do'),
    timeBalanceOpeningMinutes: (t) => t('worktime', 'Anfangsbestand Stundenkonto (Min.)'),
    timeBalanceStartDate: (t) => t('worktime', 'Beginn des Stundenkontos'),
    tueHours: (t) => t('worktime', 'Stunden Di'),
    type: (t) => t('worktime', 'Art'),
    vacationDays: (t) => t('worktime', 'Urlaubstage'),
    vacationDaysUsed: (t) => t('worktime', 'Anderswo genommene Urlaubstage'),
    vacationTransferred: (t) => t('worktime', 'Resturlaub übernommen'),
    validFrom: (t) => t('worktime', 'Gültig ab'),
    value: (t) => t('worktime', 'Wert'),
    wedHours: (t) => t('worktime', 'Stunden Mi'),
    weeklyHours: (t) => t('worktime', 'Wochenstunden'),
    windowEnd: (t) => t('worktime', 'Zeitfenster bis'),
    windowStart: (t) => t('worktime', 'Zeitfenster von'),
    workHours: (t) => t('worktime', 'Arbeitszeit (h)'),
    workMinutes: (t) => t('worktime', 'Arbeitszeit (Min.)'),
    workingDaysPerWeek: (t) => t('worktime', 'Arbeitstage pro Woche'),
    year: (t) => t('worktime', 'Jahr'),
}

const VALUES = {
    absenceDetail: {
        hidden: (t) => t('worktime', 'Nur „Abwesend" anzeigen'),
        detailed: (t) => t('worktime', 'Grund anzeigen (Urlaub, Fortbildung, …)'),
    },
    absenceVisibility: {
        none: (t) => t('worktime', 'Niemand'),
        team: (t) => t('worktime', 'Mein Team'),
        all: (t) => t('worktime', 'Alle Mitarbeiter'),
    },
    kind: {
        payout: (t) => t('worktime', 'Ausgezahlt'),
        forfeit: (t) => t('worktime', 'Ausgebucht'),
    },
}

const REMOVED_RECORDS = {
    supervisorLinksCleared: (t) => t('worktime', 'Zuordnungen als Vorgesetzter'),
    deputyLinksCleared: (t) => t('worktime', 'Zuordnungen als Vertretung'),
    timeEntries: (t) => t('worktime', 'Zeiteinträge'),
    absences: (t) => t('worktime', 'Abwesenheiten'),
    workSchedules: (t) => t('worktime', 'Arbeitszeitprofile'),
    carryovers: (t) => t('worktime', 'Jahresübertrag'),
    payouts: (t) => t('worktime', 'Überstunden-Auszahlung'),
    projectAssignments: (t) => t('worktime', 'Projektzuordnungen'),
    favoriteProjects: (t) => t('worktime', 'Favorisierte Projekte'),
    archiveJobs: (t) => t('worktime', 'PDF-Archiv'),
    monthCloses: (t) => t('worktime', 'Monatsabschluss'),
    projectRates: (t) => t('worktime', 'Stundensätze'),
    projectLeads: (t) => t('worktime', 'Projektleitung'),
    activePunches: (t) => t('worktime', 'Laufende Stempeluhr'),
    pushTokens: (t) => t('worktime', 'Angemeldete Handys'),
    auditLogs: (t) => t('worktime', 'Audit-Log'),
}

export const AUDIT_REMOVED_RECORDS = Object.keys(REMOVED_RECORDS)

// typeName repeats type in the language of the server.
export const AUDIT_HIDDEN_FIELDS = ['id', 'employeeId', 'createdAt', 'updatedAt', 'userId', 'typeName']

export const AUDIT_KNOWN_FIELDS = Object.keys(LABELS)

const HOUR_FIELDS = ['budgetHours', 'overtimeHours', 'workHours']

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const DATETIME = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}(?::\d{2})?)(?:\.\d+)?(Z|[+-]\d{2}:\d{2})?$/
const EMPTY = '—'

export function auditFieldLabel(key, t = ncT) {
    return LABELS[key] ? LABELS[key](t) : key
}

export function auditFieldValue(key, value, t = ncT) {
    if (value === null || value === undefined || value === '') return EMPTY
    if (typeof value === 'boolean') return value ? t('worktime', 'Ja') : t('worktime', 'Nein')
    if (key === 'status') return getStatusLabel(value)
    if (key === 'type') return getAbsenceTypeLabel(value)
    if (key === 'category') return surchargeCategoryLabel(value, t)
    if (key === 'deletionReason') return deletionReasonLabel(value, t)
    if (VALUES[key]?.[value]) return VALUES[key][value](t)
    if (key === 'year' || /(Id|By)$/.test(key)) return String(value)
    if (HOUR_FIELDS.includes(key)) return formatMinutes(value * 60)
    if (typeof value === 'number') return value.toLocaleString(getLocale(), { maximumFractionDigits: 2 })
    if (typeof value === 'object' && Object.keys(value).length === 0) return EMPTY
    if (key === 'removedRecords') return Object.entries(value).map(([k, n]) => `${REMOVED_RECORDS[k]?.(t) ?? k}: ${n}`).join(', ')
    if (key === 'firstBookings') return Object.entries(value).map(([id, day]) => `${id}: ${formatDate(day)}`).join(', ')
    if (Array.isArray(value) && value.every((v) => typeof v !== 'object')) return value.join(', ')
    if (typeof value === 'object') return JSON.stringify(value, null, 2)
    const text = String(value)
    if (ISO_DATE.test(text)) return formatDate(text)
    const [, day, time, zone] = (/At$/.test(key) && text.match(DATETIME)) || []
    if (day) {
        // The server stores UTC, some fields come without a zone.
        return new Date(`${day}T${time}${zone ?? 'Z'}`).toLocaleString(getLocale(), { dateStyle: 'short', timeStyle: 'short' })
    }
    return text
}

function visibleKeys(...sources) {
    const keys = [...new Set(sources.flatMap((s) => Object.keys(s)))]
    const emergency = sources.some((s) => s.isEmergency)
    return keys.filter((k) => !AUDIT_HIDDEN_FIELDS.includes(k)
        // The approval flag is set on every regular entry, too.
        && !(k === 'emergencyApproved' && !emergency && keys.includes('isEmergency'))
        && !(k === 'federalState' && keys.includes('federalStateName')))
}

// String() turns every object into "[object Object]", so compare objects as JSON.
function comparable(value) {
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) return JSON.stringify(value)
    return String(value ?? '')
}

export function auditChanges(entry, t = ncT) {
    const before = entry.oldValues || {}
    const after = entry.newValues || {}
    return visibleKeys(before, after)
        .filter((k) => comparable(before[k]) !== comparable(after[k]))
        .map((k) => ({ key: k, label: auditFieldLabel(k, t), old: auditFieldValue(k, before[k], t), new: auditFieldValue(k, after[k], t) }))
}

export function auditValues(values, t = ncT) {
    if (!values || typeof values !== 'object') return []
    return visibleKeys(values)
        .filter((k) => values[k] !== null && values[k] !== '')
        .map((k) => ({ key: k, label: auditFieldLabel(k, t), value: auditFieldValue(k, values[k], t) }))
}
