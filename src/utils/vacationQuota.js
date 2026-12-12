/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

// Same number the server's quota check uses (approved and pending subtracted).
export function quotaAvailableDays(vacationStats, editedAbsence = null) {
	if (!vacationStats) return Infinity
	let available = vacationStats.available ?? vacationStats.remaining
	if (editedAbsence && editedAbsence.type === 'vacation') {
		available += parseFloat(editedAbsence.days || 0)
	}
	return available
}
