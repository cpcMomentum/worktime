import { describe, expect, it } from 'vitest'
import { termEndedBefore } from '../../src/utils/projectTerm.js'

describe('termEndedBefore', () => {
	it('keeps the last day of the term bookable', () => {
		expect(termEndedBefore('2026-06-30', '2026-06-30')).toBe(false)
	})

	it('reports the day after the term as ended', () => {
		expect(termEndedBefore('2026-06-30', '2026-07-01')).toBe(true)
	})

	it('treats a project without term as open', () => {
		expect(termEndedBefore(null, '2030-01-01')).toBe(false)
		expect(termEndedBefore(undefined, '2030-01-01')).toBe(false)
	})
})
