/*!
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

export function markRestingDays(days, restingDates, t) {
	const resting = new Set(restingDates || [])
	return days.map((day) => {
		if (!resting.has(day.date)) {
			return { ...day, resting: false }
		}
		const warnings = day.entries.length
			? [...day.warnings, t('worktime', 'Ruhend: Für diesen Tag zählt kein Soll. Die erfasste Zeit zählt voll als Überstunden.')]
			: day.warnings
		return { ...day, resting: true, warnings }
	})
}
