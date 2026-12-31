import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { formatContractHours, formatHours, formatMinutes, formatSignedHours } from '../../src/utils/timeUtils.js'
import { formatSignedDuration, parseSignedHours } from '../../src/utils/duration.js'

describe('hours notation', () => {
	it('writes hours and minutes with the unit and a true minus sign', () => {
		expect(formatMinutes(-76905)).toBe('−1281:45')
		expect(formatHours(510)).toBe('8:30 h')
		expect(formatHours(-5)).toBe('−0:05 h')
		expect(formatHours(null)).toBe('0:00 h')
	})

	it('adds a plus only to a positive balance', () => {
		expect(formatSignedHours(750)).toBe('+12:30 h')
		expect(formatSignedHours(-750)).toBe('−12:30 h')
		expect(formatSignedHours(0)).toBe('0:00 h')
		expect(formatSignedDuration(-750)).toBe('−12:30')
	})

	it('never shows 60 minutes for a fractional value', () => {
		expect(formatMinutes(119.7)).toBe('2:00')
		expect(formatMinutes(-0.2)).toBe('0:00')
	})

	it('reads back what it writes into an input', () => {
		for (const minutes of [0, 75, -605, 118485]) expect(parseSignedHours(formatSignedDuration(minutes))).toBe(minutes)
	})

	it('keeps contract hours decimal, with the separator of the language', () => {
		document.documentElement.lang = 'de'
		expect(formatContractHours('38.50')).toBe('38,5')
		expect(formatContractHours(40)).toBe('40')
		expect(formatContractHours(null)).toBe('')
	})

	it('uses no other unit than h in the interface', () => {
		const files = execSync('git ls-files src', { encoding: 'utf8' }).split('\n').filter((f) => /\.(vue|js|ts)$/.test(f))
		const texts = files.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/t\('worktime', '((?:[^'\\]|\\.)*)'/g)].map((m) => `${f}: ${m[1]}`))
		expect(texts.length).toBeGreaterThan(500)
		expect(texts.filter((text) => /\bStd\./.test(text))).toEqual([])
	})
})
