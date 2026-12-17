import { describe, it, expect } from 'vitest'
import { sum } from '../../src/utils/dayHours.js'
import {
	defaultDayHours, profileDefaults, suggestionBase, suggestVacationDays, unconvertedVacationHint,
} from '../../src/utils/vacationSuggestion.js'

const week = (days) => Object.fromEntries(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d, i) => [d, i < days ? 8 : 0]))

describe('suggestVacationDays', () => {
	it.each([
		[22, 4, 5, 18],
		[30, 5, 6, 25],
		[30, 5, 5, 30],
		[30, 4, 5, 24],
		[28, 1, 5, 6],
		[24, 3, 6, 12],
		[30, 0, 5, 0],
	])('%i days at %i of %i working days', (base, days, standard, expected) => {
		expect(suggestVacationDays(base, days, standard)).toBe(expected)
	})

	it('never rounds an exact result up', () => {
		for (let base = 0; base <= 365; base++) {
			for (let standard = 1; standard <= 7; standard++) {
				expect(suggestVacationDays(base, standard, standard)).toBe(base)
			}
		}
	})
})

describe('defaultDayHours', () => {
	it('spreads 40 hours over five days', () => {
		expect(defaultDayHours({ weeklyHours: 40, workingDays: 5 })).toEqual(week(5))
	})

	it.each([[40, 6], [38.5, 5], [39, 7], [20, 3], [35, 4]])('keeps the weekly sum of %f hours on %i days', (weeklyHours, workingDays) => {
		expect(sum(defaultDayHours({ weeklyHours, workingDays }))).toBe(weeklyHours)
	})
})

describe('profileDefaults', () => {
	it('falls back to the built-in values', () => {
		const builtIn = { vacationDays: 30, weeklyHours: 40, workingDays: 5, vacationDaysSet: false, workingDaysSet: false }
		expect(profileDefaults(undefined)).toEqual(builtIn)
		expect(profileDefaults({ vacationDays: -1, weeklyHours: 0, workingDays: 0 })).toEqual(builtIn)
	})

	it('keeps zero vacation days', () => {
		expect(profileDefaults({ vacationDays: 0, weeklyHours: 20, workingDays: 6 })).toMatchObject({ vacationDays: 0, weeklyHours: 20, workingDays: 6 })
	})
})

describe('suggestionBase', () => {
	const defaults = { vacationDays: 22, workingDays: 5 }
	const schedules = [
		{ validFrom: '2027-01-01', vacationDays: 12, workingDaysPerWeek: 2 },
		{ validFrom: '2025-01-01', vacationDays: 30, workingDaysPerWeek: 5 },
		{ validFrom: '2026-01-01', vacationDays: 24, workingDaysPerWeek: 4 },
	]

	it('converts from the profile that is replaced', () => {
		expect(suggestionBase(schedules, '2026-06-01', defaults)).toEqual({ vacationDays: 24, workingDays: 4 })
	})

	it('uses the company values without an earlier profile', () => {
		expect(suggestionBase(schedules, '2024-06-01', defaults)).toEqual(defaults)
		expect(suggestionBase([], '2026-06-01', defaults)).toEqual(defaults)
	})

	it('uses the company values when the earlier profile has no working days', () => {
		expect(suggestionBase([{ validFrom: '2025-01-01', vacationDays: 30, workingDaysPerWeek: 0 }], '2026-06-01', defaults)).toEqual(defaults)
	})

	it('leaves the list it got in order', () => {
		const before = [...schedules]
		suggestionBase(schedules, '2026-06-01', defaults)
		expect(schedules).toEqual(before)
	})
})

describe('unconvertedVacationHint', () => {
	const set = { vacationDays: 22, workingDays: 5, vacationDaysSet: true, workingDaysSet: true }

	it('names the converted days for a part-time profile with the company value', () => {
		expect(unconvertedVacationHint({ vacationDays: 22, dayHours: week(4) }, set)).toBe(18)
	})

	it.each([
		['vacation days not entered', { ...set, vacationDaysSet: false }, 22, 4],
		['working days not entered', { ...set, workingDaysSet: false }, 22, 4],
		['another value in the profile', set, 18, 4],
		['the standard week', set, 22, 5],
		['no working days', set, 22, 0],
	])('stays silent with %s', (_, defaults, vacationDays, days) => {
		expect(unconvertedVacationHint({ vacationDays, dayHours: week(days) }, defaults)).toBeNull()
	})
})
