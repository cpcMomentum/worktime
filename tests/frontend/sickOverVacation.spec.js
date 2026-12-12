import { describe, it, expect } from 'vitest'
import { overlapsApprovedVacation } from '../../src/utils/sickOverVacation.js'

const vac = (start, end, extra = {}) => ({ type: 'vacation', status: 'approved', startDate: start, endDate: end, ...extra })

describe('overlapsApprovedVacation', () => {
	const list = [vac('2026-06-01', '2026-06-12')]

	it('is false without overlap', () => {
		expect(overlapsApprovedVacation(list, '2026-06-15', '2026-06-16')).toBe(false)
		expect(overlapsApprovedVacation(list, '2026-05-29', '2026-05-31')).toBe(false)
	})

	it('is true for partial overlap at either edge', () => {
		expect(overlapsApprovedVacation(list, '2026-05-30', '2026-06-01')).toBe(true)
		expect(overlapsApprovedVacation(list, '2026-06-12', '2026-06-14')).toBe(true)
	})

	it('is true for a sick range inside or covering the vacation', () => {
		expect(overlapsApprovedVacation(list, '2026-06-03', '2026-06-05')).toBe(true)
		expect(overlapsApprovedVacation(list, '2026-05-01', '2026-06-30')).toBe(true)
	})

	it('treats company closure like vacation', () => {
		expect(overlapsApprovedVacation([vac('2026-06-01', '2026-06-05', { type: 'company_closure' })], '2026-06-02', '2026-06-02')).toBe(true)
	})

	it('ignores pending, cancelled and other types', () => {
		expect(overlapsApprovedVacation([vac('2026-06-01', '2026-06-12', { status: 'pending' })], '2026-06-03', '2026-06-03')).toBe(false)
		expect(overlapsApprovedVacation([vac('2026-06-01', '2026-06-12', { status: 'cancelled' })], '2026-06-03', '2026-06-03')).toBe(false)
		expect(overlapsApprovedVacation([vac('2026-06-01', '2026-06-12', { type: 'training' })], '2026-06-03', '2026-06-03')).toBe(false)
	})

	it('is false for missing input', () => {
		expect(overlapsApprovedVacation(null, '2026-06-03', '2026-06-03')).toBe(false)
		expect(overlapsApprovedVacation(list, null, null)).toBe(false)
	})
})
