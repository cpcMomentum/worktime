import { describe, expect, it } from 'vitest'
import { includedOvertimeForm, includedOvertimePayload, includedOvertimeValid } from '../../src/utils/includedOvertime.js'

describe('includedOvertime', () => {
	it('reads hours from a stored profile', () => {
		expect(includedOvertimeForm({ includedOvertimeMinutes: 600, includedOvertimePercent: 0 }))
			.toEqual({ mode: 'hours', hours: 10, percent: null })
	})

	it('reads a percentage from a stored profile', () => {
		expect(includedOvertimeForm({ includedOvertimeMinutes: 0, includedOvertimePercent: 12.5 }))
			.toEqual({ mode: 'percent', hours: null, percent: 12.5 })
	})

	it('treats a profile without values as no rule', () => {
		expect(includedOvertimeForm({})).toEqual({ mode: 'none', hours: null, percent: null })
		expect(includedOvertimeForm(null)).toEqual({ mode: 'none', hours: null, percent: null })
	})

	it('sends hours as whole minutes and clears the other mode', () => {
		expect(includedOvertimePayload({ mode: 'hours', hours: 7.75, percent: 10 }))
			.toEqual({ includedOvertimeMinutes: 465, includedOvertimePercent: 0 })
	})

	it('sends a percentage and clears the hours', () => {
		expect(includedOvertimePayload({ mode: 'percent', hours: 10, percent: 12.5 }))
			.toEqual({ includedOvertimeMinutes: 0, includedOvertimePercent: 12.5 })
	})

	it('sends zero for both when no rule is chosen', () => {
		expect(includedOvertimePayload({ mode: 'none', hours: 10, percent: 5 }))
			.toEqual({ includedOvertimeMinutes: 0, includedOvertimePercent: 0 })
	})

	it('accepts only values inside the allowed range', () => {
		expect(includedOvertimeValid({ mode: 'none' })).toBe(true)
		expect(includedOvertimeValid({ mode: 'hours', hours: 10 })).toBe(true)
		expect(includedOvertimeValid({ mode: 'hours', hours: 0 })).toBe(false)
		expect(includedOvertimeValid({ mode: 'hours', hours: 200.5 })).toBe(false)
		expect(includedOvertimeValid({ mode: 'hours', hours: '' })).toBe(false)
		expect(includedOvertimeValid({ mode: 'percent', percent: 12.5 })).toBe(true)
		expect(includedOvertimeValid({ mode: 'percent', percent: 100.5 })).toBe(false)
		expect(includedOvertimeValid({ mode: 'percent', percent: 10.125 })).toBe(false)
	})
})
