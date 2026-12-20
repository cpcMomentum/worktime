import { formatDateISO, parseISODate } from './dateUtils.js'

/** Leere Budgetfelder für ein neues Projekt. */
export function emptyBudget() {
	return { poNumber: '', budgetHours: null, budgetAmount: null, rates: [], leadIds: [], surchargePercent: null }
}

const toNumber = (value) => (value === null || value === undefined || value === '' ? null : Number(value))

/**
 * Formularwerte in die Form, die der Server erwartet.
 *
 * @param {object} budget Formularzustand
 * @return {object}
 */
export function budgetPayload(budget) {
	return {
		poNumber: budget.poNumber?.trim() || null,
		budgetHours: toNumber(budget.budgetHours),
		budgetAmount: toNumber(budget.budgetAmount),
		leadIds: [...budget.leadIds],
		rates: budget.rates.map(r => ({
			employeeId: r.employeeId,
			hourlyRate: toNumber(r.hourlyRate),
			validFrom: r.validFrom ? formatDateISO(r.validFrom) : null,
		})),
		// An empty field removes the surcharge; null would keep the stored one.
		surchargePercent: toNumber(budget.surchargePercent) ?? 0,
	}
}

/**
 * Vorbelegung "Gültig ab": erster Buchungstag der Person im Projekt, sonst heute.
 *
 * @param {object} firstBookings Mitarbeiter-ID zu ISO-Datum
 * @param {?number} employeeId Mitarbeiter-ID
 * @param {Date} today Heutiges Datum
 * @return {Date}
 */
export function rateDefaultDate(firstBookings, employeeId, today = new Date()) {
	const first = firstBookings?.[employeeId]
	return first ? parseISODate(first) : today
}

/**
 * Neue Satzzeile; gespeicherte Zeilen haben dateEdited und werden nie überschrieben.
 *
 * @param {number} key Zeilenschlüssel
 * @param {Date} today Heutiges Datum
 * @return {object}
 */
export function newRate(key, today = new Date()) {
	return { key, employeeId: null, hourlyRate: null, validFrom: today, dateEdited: false }
}

/**
 * Setzt die Person und, solange das Datum nicht von Hand geändert wurde, die Vorbelegung.
 *
 * @param {object} rate Satzzeile
 * @param {?number} employeeId Mitarbeiter-ID
 * @param {object} firstBookings Mitarbeiter-ID zu ISO-Datum
 * @param {Date} today Heutiges Datum
 * @param {Array} rates Alle Zeilen des Formulars
 */
export function selectRateEmployee(rate, employeeId, firstBookings, today = new Date(), rates = []) {
	rate.employeeId = employeeId
	if (employeeId === null || rate.dateEdited) return
	const date = rateDefaultDate(firstBookings, employeeId, today)
	// One rate per person and day is allowed, so a second row must not start on the same day.
	const taken = rates.some(r => r !== rate && r.employeeId === employeeId && r.validFrom && formatDateISO(r.validFrom) === formatDateISO(date))
	rate.validFrom = taken ? today : date
}

/**
 * Gespeicherte Sätze als Formularzeilen; ihr Datum wird nie vorbelegt.
 *
 * @param {Array} rates Sätze vom Server
 * @param {Function} nextKey Liefert den nächsten Zeilenschlüssel
 * @return {Array}
 */
export function ratesFromServer(rates, nextKey) {
	return rates.map(r => ({ ...r, key: nextKey(), validFrom: parseISODate(r.validFrom), dateEdited: true }))
}

/**
 * @param {object} rate Satzzeile
 * @param {Date} date Von Hand gewähltes Datum
 */
export function setRateDate(rate, date) {
	rate.validFrom = date
	rate.dateEdited = true
}

/**
 * Nur speichern, was vorher vollständig geladen wurde; sonst überschreibt ein leeres Formular die gespeicherten Werte.
 *
 * @param {{licensed: boolean, loaded: boolean}} state Lizenz und Ladezustand
 * @return {boolean}
 */
export function mayStoreBudget({ licensed, loaded }) {
	return licensed && loaded
}

/**
 * Höherer Verbrauch aus Stunden und Euro in Prozent, oder null ohne Budget.
 *
 * @param {{percentHours: ?number, percentAmount: ?number}} usage Verbrauch
 * @return {?number}
 */
export function budgetPercent(usage) {
	const values = [usage.percentHours, usage.percentAmount].filter(v => v !== null && v !== undefined)
	return values.length ? Math.max(...values) : null
}

/**
 * Ampelstufe passend zu den Benachrichtigungen bei 80 und 100 Prozent.
 *
 * @param {?number} percent Verbrauch in Prozent
 * @return {'none'|'ok'|'warn'|'over'}
 */
export function budgetLevel(percent) {
	if (percent === null) return 'none'
	if (percent >= 100) return 'over'
	if (percent >= 80) return 'warn'
	return 'ok'
}
