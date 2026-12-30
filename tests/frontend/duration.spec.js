import { describe, it, expect } from 'vitest'
import { formatDuration, formatSignedDuration, parseDuration, parseSignedHours } from '../../src/utils/duration.js'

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

describe('parseSignedHours', () => {
	it.each([['0', 0], ['-0', 0], ['12:30', 750], ['+12:30', 750], ['-8', -480], ['−7,5', -450], [' 1.25 ', 75], ['1000', 60000]])('reads %s', (text, minutes) => {
		expect(parseSignedHours(text)).toBe(minutes)
	})

	it.each(['', '-', 'abc', '1:75', '--1', null])('rejects %s', (text) => {
		expect(parseSignedHours(text)).toBeNull()
	})

	it('reads back what formatSignedDuration writes', () => {
		for (const minutes of [0, 75, -605]) expect(parseSignedHours(formatSignedDuration(minutes))).toBe(minutes)
	})
})
