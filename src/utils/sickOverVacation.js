/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

// The server splits such vacation; the sick days then count only with a medical certificate.
export function overlapsApprovedVacation(absences, startISO, endISO) {
	if (!absences || !startISO || !endISO) return false
	return absences.some(a => a.status === 'approved'
		&& (a.type === 'vacation' || a.type === 'company_closure')
		&& String(a.startDate).slice(0, 10) <= endISO
		&& String(a.endDate).slice(0, 10) >= startISO)
}
