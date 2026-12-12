/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/**
 * Vacation days that can still be requested. Uses the server's `available`
 * (approved and pending already subtracted), the same number the quota check
 * applies; a vacation being edited gets its own days back.
 *
 * @param {object|null} vacationStats stats from the vacation-stats endpoint
 * @param {object|null} editedAbsence the absence being edited, if any
 * @return {number}
 */
export function quotaAvailableDays(vacationStats, editedAbsence = null) {
	if (!vacationStats) return Infinity
	let available = vacationStats.available ?? vacationStats.remaining
	if (editedAbsence && editedAbsence.type === 'vacation') {
		available += parseFloat(editedAbsence.days || 0)
	}
	return available
}
