import { describe, it, expect, vi, beforeEach } from 'vitest'

// Ohne Seitenzustand lieber kein Link als eine selbst gebaute Adresse.
const state = { value: undefined }
vi.mock('@nextcloud/initial-state', () => ({
	loadState: (app, key, fallback) => {
		expect([app, key]).toEqual(['worktime', 'werkplusLinks'])
		return state.value === undefined ? fallback : state.value
	},
}))

const { werkplusLink } = await import('../../src/werkplusLinks.js')

describe('werkplusLink', () => {
	beforeEach(() => {
		state.value = undefined
	})

	it('returns the address the backend provided', () => {
		state.value = { buy: 'https://werkwolke.de/preis?app=worktime', features: 'https://werkwolke.de/funktionen#worktime', trial: 'https://werkwolke.de/testen?app=worktime' }
		expect(werkplusLink('buy')).toBe('https://werkwolke.de/preis?app=worktime')
		expect(werkplusLink('features')).toBe('https://werkwolke.de/funktionen#worktime')
		expect(werkplusLink('trial')).toBe('https://werkwolke.de/testen?app=worktime')
	})

	it('returns nothing without page state instead of an address of its own', () => {
		expect(werkplusLink('buy')).toBe('')
	})

	it('ignores anything that is not an https address on werkwolke.de', () => {
		state.value = { buy: 'javascript:alert(1)', features: 'https://example.org/x' }
		expect(werkplusLink('buy')).toBe('')
		expect(werkplusLink('features')).toBe('')
	})
})
