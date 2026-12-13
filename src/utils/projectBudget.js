import { formatDateISO } from './dateUtils.js'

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
