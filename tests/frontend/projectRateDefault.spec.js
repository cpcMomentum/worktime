import { describe, expect, it } from 'vitest'
import { formatDateISO } from '../../src/utils/dateUtils.js'
import { newRate, ratesFromServer, rateDefaultDate, selectRateEmployee, setRateDate } from '../../src/utils/projectBudget.js'

const today = new Date(2026, 11, 20)
const iso = (d) => formatDateISO(d)

describe('rateDefaultDate', () => {
	it('uses the first booking day of the employee', () => {
		expect(iso(rateDefaultDate({ 4: '2026-03-02' }, 4, today))).toBe('2026-03-02')
	})

	it('falls back to today without a booking', () => {
		expect(iso(rateDefaultDate({ 4: '2026-03-02' }, 9, today))).toBe('2026-12-20')
		expect(iso(rateDefaultDate({}, 9, today))).toBe('2026-12-20')
		expect(iso(rateDefaultDate(undefined, 9, today))).toBe('2026-12-20')
	})
})

describe('selectRateEmployee', () => {
	it('presets the date when the employee is chosen', () => {
		const rate = newRate(1, today)
		selectRateEmployee(rate, 4, { 4: '2026-03-02' }, today)
		expect(rate.employeeId).toBe(4)
		expect(iso(rate.validFrom)).toBe('2026-03-02')
	})

	it('follows a changed employee while the date is untouched', () => {
		const rate = newRate(1, today)
		selectRateEmployee(rate, 4, { 4: '2026-03-02', 5: '2026-06-01' }, today)
		selectRateEmployee(rate, 5, { 4: '2026-03-02', 5: '2026-06-01' }, today)
		expect(iso(rate.validFrom)).toBe('2026-06-01')
	})

	it('keeps a date the user set by hand', () => {
		const rate = newRate(1, today)
		setRateDate(rate, new Date(2026, 8, 1))
		selectRateEmployee(rate, 4, { 4: '2026-03-02' }, today)
		expect(iso(rate.validFrom)).toBe('2026-09-01')
	})

	it('never touches a saved rate', () => {
		const rate = { key: 1, employeeId: 4, hourlyRate: 50, validFrom: new Date(2026, 0, 1), dateEdited: true }
		selectRateEmployee(rate, 5, { 5: '2026-06-01' }, today)
		expect(iso(rate.validFrom)).toBe('2026-01-01')
	})

	it('clears the employee without changing the date', () => {
		const rate = newRate(1, today)
		selectRateEmployee(rate, null, {}, today)
		expect(rate.employeeId).toBeNull()
		expect(iso(rate.validFrom)).toBe('2026-12-20')
	})
})

describe('same person twice', () => {
	it('falls back to today when another row of that person already has the first booking day', () => {
		const first = newRate(1, today)
		const second = newRate(2, today)
		const bookings = { 4: '2026-03-02' }
		selectRateEmployee(first, 4, bookings, today, [first, second])
		selectRateEmployee(second, 4, bookings, today, [first, second])
		expect(iso(first.validFrom)).toBe('2026-03-02')
		expect(iso(second.validFrom)).toBe('2026-12-20')
	})
})

describe('ratesFromServer', () => {
	const saved = [{ employeeId: 4, hourlyRate: 50, validFrom: '2026-01-01' }]

	it('parses the date and marks saved rows as edited', () => {
		const [rate] = ratesFromServer(saved, () => 7)
		expect(rate.key).toBe(7)
		expect(iso(rate.validFrom)).toBe('2026-01-01')
		expect(rate.dateEdited).toBe(true)
	})

	it('keeps the date of a saved rate when the employee is changed', () => {
		const [rate] = ratesFromServer(saved, () => 7)
		selectRateEmployee(rate, 5, { 5: '2026-06-01' }, today, [rate])
		expect(iso(rate.validFrom)).toBe('2026-01-01')
	})
})
