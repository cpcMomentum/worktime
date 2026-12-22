const round2 = (value) => Math.round(value * 100) / 100

export function carryoverActuals(row) {
	const total = row?.totalOvertimeMinutes || 0
	const carryover = row?.carryoverMinutes || 0
	const paidOut = row?.paidOutMinutes || 0
	const remaining = row?.vacationStats?.remaining ?? null
	const vacationCarryover = row?.vacationStats?.carryover ?? 0
	const monthsTotal = Number.isFinite(row?.monthsOvertimeMinutes) ? row.monthsOvertimeMinutes : total - carryover + paidOut

	return {
		overtimeYearHours: round2(monthsTotal / 60),
		overtimePaidOutHours: round2(paidOut / 60),
		overtimeEndHours: round2(total / 60),
		vacationYearDays: remaining === null ? null : round2(remaining - vacationCarryover),
		vacationEndDays: remaining,
	}
}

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

export function wasEmployedInYear(employee, year) {
	if (employee?.entryDate && employee.entryDate > `${year}-12-31`) return false
	if (employee?.exitDate && employee.exitDate < `${year}-01-01`) return false
	return true
}
