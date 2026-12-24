import { describe, it, expect } from 'vitest'
import { carryoverActuals, carryoverDeviation, carryoverExcessHours, forfeitedVacationDays, formatCarryoverDays, formatCarryoverHours, prefilledOvertimeHours, prefilledVacationDays, wasEmployedInYear } from '../../src/utils/carryoverActuals.js'

// Team-year row: 180 min previous carryover, months +960, payout 300 -> balance 840 (14 h).
const row = {
	carryoverMinutes: 180,
	paidOutMinutes: 300,
	totalOvertimeMinutes: 840,
	vacationStats: { remaining: 12.5, carryover: 2 },
}

describe('carryoverActuals', () => {
	it('end balance is previous carryover + year - payouts; year value is before payouts and without the carryover', () => {
		const a = carryoverActuals(row)
		expect(a.overtimeEndHours).toBe(14)
		expect(a.overtimeYearHours).toBe(16)
		expect(a.overtimePaidOutHours).toBe(5)
		expect(a.overtimeYearHours + 3 - a.overtimePaidOutHours).toBe(a.overtimeEndHours)
	})

	it('vacation end balance is the remaining days, year value excludes the carryover', () => {
		const a = carryoverActuals(row)
		expect(a.vacationEndDays).toBe(12.5)
		expect(a.vacationYearDays).toBe(10.5)
	})

	it('rounds to two decimals', () => {
		const a = carryoverActuals({ carryoverMinutes: 0, totalOvertimeMinutes: 100, vacationStats: {} })
		expect(a.overtimeEndHours).toBe(1.67)
		expect(a.overtimeYearHours).toBe(1.67)
	})

	it('handles a negative balance caused by payouts', () => {
		const a = carryoverActuals({ carryoverMinutes: 0, paidOutMinutes: 600, totalOvertimeMinutes: -120, vacationStats: {} })
		expect(a.overtimeEndHours).toBe(-2)
		expect(a.overtimeYearHours).toBe(8)
		expect(a.overtimePaidOutHours).toBe(10)
	})

	it('keeps vacation values null when the server sends none', () => {
		const a = carryoverActuals({ totalOvertimeMinutes: 0, carryoverMinutes: 0 })
		expect(a.vacationEndDays).toBeNull()
		expect(a.vacationYearDays).toBeNull()
	})

	it('takes the year value from the server when it sends the month sum', () => {
		// Server total also contains a deduction the back-calculation cannot see (here 120 min).
		const a = carryoverActuals({ carryoverMinutes: 180, paidOutMinutes: 300, monthsOvertimeMinutes: 960, totalOvertimeMinutes: 720, vacationStats: {} })
		expect(a.overtimeYearHours).toBe(16)
		expect(a.overtimeEndHours).toBe(12)
	})

	it('falls back to the back-calculation when the server sends no month sum', () => {
		const a = carryoverActuals({ ...row, monthsOvertimeMinutes: null })
		expect(a.overtimeYearHours).toBe(16)
	})

	it('keeps forfeited hours apart from payouts and lets the parts add up', () => {
		// months 960, carryover 180, payout 300, forfeit 120 -> 720
		const a = carryoverActuals({ carryoverMinutes: 180, paidOutMinutes: 300, forfeitedMinutes: 120, totalOvertimeMinutes: 720, vacationStats: {} })
		expect(a.overtimePaidOutHours).toBe(5)
		expect(a.overtimeForfeitedHours).toBe(2)
		expect(a.overtimeYearHours).toBe(16)
		expect(a.overtimeEarnedHours + a.overtimeCarryoverHours - a.overtimePaidOutHours - a.overtimeForfeitedHours).toBe(a.overtimeEndHours)
	})

	it('treats missing overtime fields as zero', () => {
		const a = carryoverActuals({})
		expect(a.overtimeEndHours).toBe(0)
		expect(a.overtimeYearHours).toBe(0)
		expect(a.overtimePaidOutHours).toBe(0)
		expect(a.overtimeForfeitedHours).toBe(0)
	})
})

describe('carryoverExcessHours', () => {
	it('is the part of the carryover above the cap', () => {
		expect(carryoverExcessHours(43, 40)).toBe(3)
		expect(carryoverExcessHours(40.25, 40)).toBe(0.25)
	})

	it('is zero at or below the cap and without a cap', () => {
		expect(carryoverExcessHours(40, 40)).toBe(0)
		expect(carryoverExcessHours(-5, 0)).toBe(0)
		expect(carryoverExcessHours(43, null)).toBe(0)
		expect(carryoverExcessHours('', 10)).toBe(0)
	})
})

describe('prefilledOvertimeHours', () => {
	const actuals = { overtimeEndHours: 14 }

	it('prefills the end balance for an active employee without a saved carryover', () => {
		expect(prefilledOvertimeHours(null, actuals, true)).toBe(14)
	})

	it('keeps a saved carryover untouched', () => {
		expect(prefilledOvertimeHours({ overtimeHours: 3 }, actuals, true)).toBe(3)
	})

	it('does not prefill for an employee who was not active', () => {
		expect(prefilledOvertimeHours(null, actuals, false)).toBe(0)
	})

	it('falls back to 0 without actuals', () => {
		expect(prefilledOvertimeHours(null, {}, true)).toBe(0)
	})
})

describe('prefilledVacationDays', () => {
	const actuals = { vacationEndDays: 12.5 }

	it('prefills the end balance for an active employee without a saved carryover', () => {
		expect(prefilledVacationDays(null, actuals, true)).toBe(12.5)
	})

	it('keeps a saved carryover untouched', () => {
		expect(prefilledVacationDays({ vacationDays: 4 }, actuals, true)).toBe(4)
	})

	it('does not prefill for an employee who was not active', () => {
		expect(prefilledVacationDays(null, actuals, false)).toBe(0)
	})

	it('falls back to 0 without a balance and never prefills a negative value', () => {
		expect(prefilledVacationDays(null, { vacationEndDays: null }, true)).toBe(0)
		expect(prefilledVacationDays(null, { vacationEndDays: -1 }, true)).toBe(0)
	})
})

describe('wasEmployedInYear', () => {
	it('counts an employee who joined before the year ended and has not left', () => {
		expect(wasEmployedInYear({ entryDate: '2026-10-01', exitDate: null }, 2026)).toBe(true)
		expect(wasEmployedInYear({ entryDate: '2026-12-31' }, 2026)).toBe(true)
	})

	it('counts an employee without an entry date', () => {
		expect(wasEmployedInYear({ entryDate: null, exitDate: null }, 2026)).toBe(true)
	})

	it('counts an employee who left during the year', () => {
		expect(wasEmployedInYear({ entryDate: '2020-01-01', exitDate: '2026-01-01' }, 2026)).toBe(true)
	})

	it('does not count an employee who joined after the year', () => {
		expect(wasEmployedInYear({ entryDate: '2027-01-01' }, 2026)).toBe(false)
	})

	it('does not count an employee who left before the year', () => {
		expect(wasEmployedInYear({ entryDate: '2020-01-01', exitDate: '2025-12-31' }, 2026)).toBe(false)
	})
})

describe('carryover breakdown', () => {
	// Vacation as the team-year report sends it: total = entitlement + carryover, used = approved days.
	const vacationRow = { ...row, vacationStats: { total: 33, carryover: 3, used: 27, remaining: 6, exitNoRefund: false } }

	it('overtime parts add up to the end balance', () => {
		const a = carryoverActuals(row)
		expect(a.overtimeCarryoverHours).toBe(3)
		expect(a.overtimeEarnedHours).toBe(16)
		expect(a.overtimeEarnedHours + a.overtimeCarryoverHours - a.overtimePaidOutHours).toBe(a.overtimeEndHours)
	})

	it('vacation parts add up to the end balance', () => {
		const a = carryoverActuals(vacationRow)
		expect(a.vacationEntitlementDays).toBe(30)
		expect(a.vacationCarryoverDays).toBe(3)
		expect(a.vacationUsedDays).toBe(27)
		expect(a.vacationExitAdjustmentDays).toBe(0)
		expect(a.vacationEntitlementDays + a.vacationCarryoverDays - a.vacationUsedDays).toBe(a.vacationEndDays)
	})

	it('shows no deduction when days used elsewhere stay below the Teilurlaub cap', () => {
		// Full year 30, used elsewhere 5, Teilurlaub 10: min(10, 30 - 5) leaves the 10 untouched.
		const a = carryoverActuals({ ...row, vacationStats: { total: 10, carryover: 0, used: 0, remaining: 10, usedBeforeEntry: 5, baseEntitlement: 10, exitNoRefund: false } })
		expect(a.vacationEntitlementDays).toBe(10)
		expect(a.vacationUsedBeforeEntryDays).toBe(0)
	})

	it('never shows more taken elsewhere than was actually entered', () => {
		// Legacy rules: base is the full year 30, the total is the prorated Teilurlaub 15, nothing taken elsewhere.
		const a = carryoverActuals({ ...row, vacationStats: { total: 15, carryover: 0, used: 0, remaining: 15, usedBeforeEntry: 0, baseEntitlement: 30 } })
		expect(a.vacationUsedBeforeEntryDays).toBe(0)
		expect(a.vacationEntitlementDays).toBe(15)
	})

	it('falls back to total minus carryover when the server sends no base entitlement', () => {
		const a = carryoverActuals({ ...row, vacationStats: { total: 33, carryover: 3, used: 27, remaining: 6 } })
		expect(a.vacationEntitlementDays).toBe(30)
		expect(a.vacationUsedBeforeEntryDays).toBe(0)
	})

	it('uses the months sum as earned value when the parts do not match the server balance', () => {
		const a = carryoverActuals({ carryoverMinutes: 180, paidOutMinutes: 300, monthsOvertimeMinutes: 960, totalOvertimeMinutes: 720 })
		expect(a.overtimeEarnedHours).toBe(16)
	})

	it('shows the exit clamp as its own part so the sum still matches', () => {
		const a = carryoverActuals({ ...row, vacationStats: { total: 10, carryover: 0, used: 12, remaining: 0, exitNoRefund: true } })
		expect(a.vacationExitAdjustmentDays).toBe(2)
		expect(a.vacationEntitlementDays + a.vacationCarryoverDays - a.vacationUsedDays + a.vacationExitAdjustmentDays).toBe(a.vacationEndDays)
	})

	it('overtime parts still add up after rounding minutes to hours', () => {
		const a = carryoverActuals({ monthsOvertimeMinutes: 10, carryoverMinutes: 10, paidOutMinutes: 0, totalOvertimeMinutes: 20 })
		expect(a.overtimeCarryoverHours).toBe(0.17)
		expect(Math.round((a.overtimeEarnedHours + a.overtimeCarryoverHours - a.overtimePaidOutHours) * 100) / 100).toBe(a.overtimeEndHours)
	})

	it('shows days taken before entry as their own part instead of hiding them in the entitlement', () => {
		const a = carryoverActuals({ ...row, vacationStats: { total: 25, carryover: 0, used: 10, remaining: 15, usedBeforeEntry: 5, baseEntitlement: 30, exitNoRefund: false } })
		expect(a.vacationEntitlementDays).toBe(30)
		expect(a.vacationUsedBeforeEntryDays).toBe(5)
		expect(a.vacationEntitlementDays + a.vacationCarryoverDays - a.vacationUsedBeforeEntryDays - a.vacationUsedDays).toBe(a.vacationEndDays)
	})

	it('has no vacation breakdown when the server sends no vacation figures', () => {
		const a = carryoverActuals({ totalOvertimeMinutes: 0 })
		expect(a.vacationEntitlementDays).toBeNull()
		expect(a.vacationUsedDays).toBeNull()
	})
})

describe('carryover formatting', () => {
	it('formats hours with the locale separator, two decimals and a sign', () => {
		expect(formatCarryoverHours(12.5, 'de-DE')).toBe('+12,50')
		expect(formatCarryoverHours(-453.07, 'de-DE')).toBe('-453,07')
		expect(formatCarryoverHours(12.5, 'en')).toBe('+12.50')
		expect(formatCarryoverHours(0, 'de-DE')).toBe('0,00')
	})

	it('formats days with the locale separator and no trailing zeros', () => {
		expect(formatCarryoverDays(4, 'de-DE')).toBe('4')
		expect(formatCarryoverDays(12.5, 'de-DE')).toBe('12,5')
		expect(formatCarryoverDays(12.5, 'en')).toBe('12.5')
	})

	it('shows a dash for a missing value', () => {
		expect(formatCarryoverHours(null, 'de-DE')).toBe('–')
		expect(formatCarryoverDays(undefined, 'de-DE')).toBe('–')
	})
})

describe('carryoverDeviation', () => {
	it('is the entered value minus the balance', () => {
		expect(carryoverDeviation(10, 5)).toBe(-5)
		expect(carryoverDeviation(12.5, 14)).toBe(1.5)
	})

	it('is zero for an unchanged value or a missing balance', () => {
		expect(carryoverDeviation(10, 10)).toBe(0)
		expect(carryoverDeviation(null, 5)).toBe(0)
	})

	it('treats an empty field as 0, because that is what gets saved', () => {
		expect(carryoverDeviation(10, '')).toBe(-10)
	})
})

describe('forfeitedVacationDays', () => {
	it('counts the days that are not carried over', () => {
		expect(forfeitedVacationDays(10, 5)).toBe(5)
		expect(forfeitedVacationDays(4, 3.5)).toBe(0.5)
	})

	it('is zero when everything or more is carried over', () => {
		expect(forfeitedVacationDays(10, 10)).toBe(0)
		expect(forfeitedVacationDays(4, 6)).toBe(0)
	})

	it('is zero without a positive balance or without a value', () => {
		expect(forfeitedVacationDays(-2, 0)).toBe(0)
		expect(forfeitedVacationDays(null, 0)).toBe(0)
	})

	it('treats an empty field as 0, because that is what gets saved', () => {
		expect(forfeitedVacationDays(10, '')).toBe(10)
	})
})
