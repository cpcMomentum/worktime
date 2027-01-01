const round2 = (value) => Math.round(value * 100) / 100

export function carryoverActuals(row) {
	const total = row?.totalOvertimeMinutes || 0
	const carryover = row?.carryoverMinutes || 0
	const paidOut = row?.paidOutMinutes || 0
	const forfeited = row?.forfeitedMinutes || 0
	const deducted = paidOut + forfeited
	const vacation = row?.vacationStats || {}
	const remaining = vacation.remaining ?? null
	const vacationCarryover = vacation.carryover ?? 0
	const hasBreakdown = Number.isFinite(vacation.total) && Number.isFinite(vacation.used) && remaining !== null
	const ownEntitlement = round2((vacation.total ?? 0) - vacationCarryover)
	const usedElsewhere = Number.isFinite(vacation.usedBeforeEntry) ? vacation.usedBeforeEntry : 0
	// Days used elsewhere reduce a Teilurlaub only down to the cap; never show more than was entered.
	const deductedElsewhere = Number.isFinite(vacation.baseEntitlement)
		? Math.min(usedElsewhere, Math.max(0, round2(vacation.baseEntitlement - ownEntitlement)))
		: 0
	const monthsTotal = Number.isFinite(row?.monthsOvertimeMinutes) ? row.monthsOvertimeMinutes : total - carryover + deducted

	return {
		overtimeYearHours: round2(monthsTotal / 60),
		overtimeCarryoverHours: round2(carryover / 60),
		overtimePaidOutHours: round2(paidOut / 60),
		overtimeForfeitedHours: round2(forfeited / 60),
		overtimeEndHours: round2(total / 60),
		vacationYearDays: remaining === null ? null : round2(remaining - vacationCarryover),
		vacationEntitlementDays: hasBreakdown ? round2(ownEntitlement + deductedElsewhere) : null,
		vacationCarryoverDays: vacationCarryover,
		vacationUsedBeforeEntryDays: hasBreakdown ? deductedElsewhere : 0,
		vacationUsedDays: hasBreakdown ? vacation.used : null,
		// In the exit year the server clamps an overdrawn remainder to 0 (AbsenceService::getVacationStats).
		vacationExitAdjustmentDays: hasBreakdown ? round2(remaining - (vacation.total - vacation.used)) : 0,
		vacationEndDays: remaining,
	}
}

// Differences are taken in minutes, because hours come rounded to two decimals.
export const hoursToMinutes = (hours) => Math.round((hours || 0) * 60)

const toNumber = (value) => (value === '' || value === null || value === undefined ? 0 : Number(value))

export function carryoverDeviation(balance, entered) {
	if (!Number.isFinite(balance)) return 0
	return round2(toNumber(entered) - balance)
}

export function carryoverExcessHours(enteredHours, capHours) {
	if (capHours === null || capHours === undefined || !Number.isFinite(capHours)) return 0
	return Math.max(0, round2(toNumber(enteredHours) - capHours))
}

export function forfeitedVacationDays(balanceDays, enteredDays) {
	if (!Number.isFinite(balanceDays) || balanceDays <= 0) return 0
	return Math.max(0, round2(balanceDays - toNumber(enteredDays)))
}

export function formatCarryoverDays(value, locale, signed = false) {
	if (value === null || value === undefined) return '–'
	return new Intl.NumberFormat(locale, { maximumFractionDigits: 2, signDisplay: signed ? 'exceptZero' : 'auto' }).format(value)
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

export function isReplacedByOpeningBalance(employee, year) {
	return !!employee?.timeBalanceStartDate && year <= Number(employee.timeBalanceStartDate.slice(0, 4))
}

/**
 * Open absence requests that touch a year, grouped by employee.
 *
 * @param {Array<{employeeId: number, startDate: string, endDate: string}>} requests pending absences
 * @param {number} year calendar year
 * @return {Map<number, Array>} employee id to requests
 */
export function openRequestsByEmployee(requests, year) {
	const byEmployee = new Map()
	for (const request of requests || []) {
		if (Number(request.startDate.slice(0, 4)) > year || Number(request.endDate.slice(0, 4)) < year) continue
		byEmployee.set(request.employeeId, [...(byEmployee.get(request.employeeId) || []), request])
	}
	return byEmployee
}
