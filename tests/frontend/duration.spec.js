import { describe, it, expect } from 'vitest'
import { formatDuration, parseDuration } from '../../src/utils/duration.js'

describe('parseDuration', () => {
	it('reads hours and minutes', () => {
		expect(parseDuration('2:15')).toBe(135)
		expect(parseDuration('0:45')).toBe(45)
		expect(parseDuration(' 7:00 ')).toBe(420)
	})

	it('reads decimal hours with comma or dot', () => {
		expect(parseDuration('2,25')).toBe(135)
		expect(parseDuration('1.5')).toBe(90)
		expect(parseDuration('2')).toBe(120)
	})

	it('returns null for empty or invalid input', () => {
		expect(parseDuration('')).toBeNull()
		expect(parseDuration('   ')).toBeNull()
		expect(parseDuration('abc')).toBeNull()
		expect(parseDuration('1:75')).toBeNull()
		expect(parseDuration('-1:00')).toBeNull()
		expect(parseDuration('0:00')).toBeNull()
		expect(parseDuration('25:00')).toBeNull()
	})
})

describe('formatDuration', () => {
	it('writes hours and two-digit minutes', () => {
		expect(formatDuration(135)).toBe('2:15')
		expect(formatDuration(60)).toBe('1:00')
		expect(formatDuration(5)).toBe('0:05')
	})
})
