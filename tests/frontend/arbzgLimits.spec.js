import { describe, it, expect } from 'vitest'
import { belowGermanLaw } from '../../src/utils/arbzgLimits.js'

describe('belowGermanLaw', () => {
    it.each([
        ['min_break_minutes_6h', 29, true],
        ['min_break_minutes_6h', 30, false],
        ['min_break_minutes_6h', 0, true],
        ['min_break_minutes_9h', 44, true],
        ['min_break_minutes_9h', 45, false],
        ['min_break_minutes_9h', 120, false],
        ['max_daily_hours', 10, false],
        ['max_daily_hours', 10.5, true],
        ['max_daily_hours', 24, true],
        ['max_daily_hours', 8, false],
    ])('%s = %s -> %s', (key, value, expected) => {
        expect(belowGermanLaw(key, value)).toBe(expected)
    })

    it('ignores empty, invalid and unknown values', () => {
        expect(belowGermanLaw('min_break_minutes_6h', '')).toBe(false)
        expect(belowGermanLaw('min_break_minutes_6h', null)).toBe(false)
        expect(belowGermanLaw('min_break_minutes_6h', 'abc')).toBe(false)
        expect(belowGermanLaw('other', 1)).toBe(false)
    })

    it('accepts numeric strings', () => {
        expect(belowGermanLaw('min_break_minutes_6h', '15')).toBe(true)
        expect(belowGermanLaw('max_daily_hours', '12')).toBe(true)
    })
})
