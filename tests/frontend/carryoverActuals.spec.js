import { describe, it, expect } from 'vitest'
import { carryoverActuals, prefilledOvertimeHours, prefilledVacationDays, wasEmployedInYear } from '../../src/utils/carryoverActuals.js'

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

	it('treats missing overtime fields as zero', () => {
		const a = carryoverActuals({})
		expect(a.overtimeEndHours).toBe(0)
		expect(a.overtimeYearHours).toBe(0)
		expect(a.overtimePaidOutHours).toBe(0)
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
