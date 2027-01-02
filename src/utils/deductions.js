import { formatDate } from './dateUtils.js'
import { formatHours } from './timeUtils.js'

/**
 * Display lines of the single payouts or forfeits of a year.
 *
 * @param {Array<{date: string, minutes: number, kind: string}>|undefined} deductions from the overtime report
 * @param {string} kind 'payout' or 'forfeit'
 * @return {string[]}
 */
export function deductionLines(deductions, kind) {
	return (deductions ?? [])
		.filter(d => d.kind === kind)
		.map(d => `${formatDate(d.date)} · ${formatHours(d.minutes)}`)
}
