const round2 = (value) => Math.round(value * 100) / 100

/**
 * Jahreswert und Endstand je Mitarbeiter aus einer Zeile des Team-Jahresberichts.
 * Der Endstand ist der Wert, der ins neue Jahr übertragen wird (Überstunden:
 * Vorjahresübertrag plus Jahr minus Auszahlungen, so liefert ihn der Server).
 */
export function carryoverActuals(row) {
	const total = row?.totalOvertimeMinutes || 0
	const carryover = row?.carryoverMinutes || 0
	const remaining = row?.vacationStats?.remaining ?? null
	const vacationCarryover = row?.vacationStats?.carryover ?? 0

	return {
		overtimeYearHours: round2((total - carryover) / 60),
		overtimeEndHours: round2(total / 60),
		vacationYearDays: remaining === null ? null : round2(remaining - vacationCarryover),
		vacationEndDays: remaining,
	}
}

/**
 * Vorbelegung des Überstunden-Übertrags: ein gespeicherter Übertrag bleibt,
 * sonst der Endstand des Vorjahres (nur für Mitarbeiter, die aktiv waren).
 */
export function prefilledOvertimeHours(existing, actuals, wasActive) {
	if (existing) return existing.overtimeHours
	if (!wasActive) return 0
	return actuals?.overtimeEndHours ?? 0
}

export function prefilledVacationDays(existing, actuals, wasActive) {
	if (existing) return existing.vacationDays
	if (!wasActive) return 0
	return Math.max(0, actuals?.vacationEndDays ?? 0)
}
