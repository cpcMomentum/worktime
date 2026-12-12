/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/**
 * Whether a sick range touches approved vacation or company closure
 * (the server then splits it, valid only with a medical certificate).
 *
 * @param {Array} absences the employee's absences (ISO date strings)
 * @param {string|null} startISO first sick day (YYYY-MM-DD)
 * @param {string|null} endISO last sick day (YYYY-MM-DD)
 * @return {boolean}
 */
export function overlapsApprovedVacation(absences, startISO, endISO) {
	if (!absences || !startISO || !endISO) return false
	return absences.some(a => a.status === 'approved'
		&& (a.type === 'vacation' || a.type === 'company_closure')
		&& String(a.startDate).slice(0, 10) <= endISO
		&& String(a.endDate).slice(0, 10) >= startISO)
}
