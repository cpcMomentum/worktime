import { describe, expect, it } from 'vitest'
import { budgetLevel, budgetPayload, budgetPercent, emptyBudget, mayStoreBudget } from '../../src/utils/projectBudget.js'

describe('projectBudget', () => {
	it('builds the payload with numbers, trimmed PO and ISO dates', () => {
		const payload = budgetPayload({
			poNumber: '  PO-1 ',
			budgetHours: '12.5',
			budgetAmount: '',
			leadIds: [3],
			rates: [{ key: 1, employeeId: 2, hourlyRate: '95.5', validFrom: new Date(2026, 10, 1) }],
			surchargePercent: '15',
		})
		expect(payload).toEqual({
			poNumber: 'PO-1',
			budgetHours: 12.5,
			budgetAmount: null,
			leadIds: [3],
			rates: [{ employeeId: 2, hourlyRate: 95.5, validFrom: '2026-11-01' }],
			surchargePercent: 15,
		})
	})

	it('sends null for empty budget fields and 0 for an empty surcharge', () => {
		expect(budgetPayload(emptyBudget())).toEqual({ poNumber: null, budgetHours: null, budgetAmount: null, leadIds: [], rates: [], surchargePercent: 0 })
	})

	it('never stores a budget that was not loaded', () => {
		expect(mayStoreBudget({ licensed: true, loaded: false })).toBe(false)
		expect(mayStoreBudget({ licensed: false, loaded: true })).toBe(false)
		expect(mayStoreBudget({ licensed: true, loaded: true })).toBe(true)
	})

	it('takes the higher percentage and maps it to the notification levels', () => {
		expect(budgetPercent({ percentHours: 45, percentAmount: 81 })).toBe(81)
		expect(budgetPercent({ percentHours: null, percentAmount: null })).toBeNull()
		expect(budgetLevel(null)).toBe('none')
		expect(budgetLevel(79.9)).toBe('ok')
		expect(budgetLevel(80)).toBe('warn')
		expect(budgetLevel(100)).toBe('over')
	})
})
