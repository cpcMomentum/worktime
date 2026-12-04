import { formatDateISO } from './dateUtils.js'

export function buildAbsenceByDate(absences, year, month, workingDayValues, typeLabel = (type) => type) {
	const map = {}
	for (const absence of absences) {
		if (!absence.startDate || !absence.endDate) continue
		const [sy, sm, sd] = absence.startDate.split('-').map(Number)
		const [ey, em, ed] = absence.endDate.split('-').map(Number)
		const start = new Date(sy, sm - 1, sd)
		const end = new Date(ey, em - 1, ed)
		const typeName = typeLabel(absence.type)
		for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
			if (d.getFullYear() !== year || (d.getMonth() + 1) !== month) continue
			const iso = formatDateISO(d)
			if (!isWorkingDay(iso, d, workingDayValues)) continue
			map[iso] = {
				type: absence.type || '',
				typeName,
				status: absence.status,
				scope: absence.scope || 1,
				// null = ganzer oder halber Tag über scope
				absenceMinutes: absence.absenceMinutes ?? null,
			}
		}
	}
	return map
}

// Ohne geladene Karte bleibt nur Mo-Fr, damit Wochenenden nie als Abwesenheit erscheinen.
function isWorkingDay(iso, date, workingDayValues) {
	if (workingDayValues === null || workingDayValues === undefined) {
		const dow = date.getDay()
		return dow >= 1 && dow <= 5
	}
	return (workingDayValues[iso] ?? 0) > 0
}
