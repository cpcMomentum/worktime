import { describe, it, expect } from 'vitest'
import { quotaAvailableDays } from '../../src/utils/vacationQuota.js'

describe('quotaAvailableDays', () => {
	it('uses the available value with pending requests already subtracted', () => {
		// Anzeige 5 minus 3 beantragt: neuer Antrag ueber 4 Tage passt nicht
		const stats = { total: 10, used: 5, pending: 3, remaining: 5, available: 2 }
		expect(quotaAvailableDays(stats)).toBe(2)
		expect(4 > quotaAvailableDays(stats)).toBe(true)
	})

	it('falls back to remaining when the server sends no available value', () => {
		expect(quotaAvailableDays({ remaining: 5 })).toBe(5)
	})

	it('gives an edited vacation its own days back', () => {
		const stats = { remaining: 5, available: 2 }
		expect(quotaAvailableDays(stats, { type: 'vacation', days: '3.00' })).toBe(5)
	})

	it('ignores the days of an edited non-vacation absence', () => {
		expect(quotaAvailableDays({ available: 2 }, { type: 'sick', days: '3.00' })).toBe(2)
	})

	it('is unlimited without stats', () => {
		expect(quotaAvailableDays(null)).toBe(Infinity)
	})
})
