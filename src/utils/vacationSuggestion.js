import { DAY_KEYS, countWorkingDays } from './dayHours.js'

const BUILT_IN = { vacationDays: 30, weeklyHours: 40, workingDays: 5, vacationDaysSet: false, workingDaysSet: false }

/**
 * Company values for new profiles, with the built-in value for everything missing or unusable.
 * @param {object|null|undefined} raw answer of /settings/profile-defaults
 * @returns {{vacationDays: number, weeklyHours: number, workingDays: number, vacationDaysSet: boolean, workingDaysSet: boolean}}
 */
export function profileDefaults(raw) {
	const within = (value, min, max, fallback) => Number.isFinite(value) && value >= min && value <= max ? value : fallback
	return {
		vacationDays: within(raw?.vacationDays, 0, 365, BUILT_IN.vacationDays),
		weeklyHours: within(raw?.weeklyHours, 0.01, 168, BUILT_IN.weeklyHours),
		workingDays: within(raw?.workingDays, 1, 7, BUILT_IN.workingDays),
		vacationDaysSet: raw?.vacationDaysSet === true,
		workingDaysSet: raw?.workingDaysSet === true,
	}
}

/**
 * Full-year entitlement converted to another number of working days, always rounded up.
 * @param {number} baseDays entitlement at baseWorkingDays
 * @param {number} workingDays
 * @param {number} baseWorkingDays
 * @returns {number}
 */
export function suggestVacationDays(baseDays, workingDays, baseWorkingDays) {
	return Math.ceil(baseDays * workingDays / baseWorkingDays)
}

/**
 * Standard week as a day pattern. The last working day takes the rounding rest, so the sum is exact.
 * @param {{weeklyHours: number, workingDays: number}} defaults
 * @returns {Object<string, number>}
 */
export function defaultDayHours({ weeklyHours, workingDays }) {
	const perDay = Math.round(weeklyHours / workingDays * 100) / 100
	const last = Math.round((weeklyHours - perDay * (workingDays - 1)) * 100) / 100
	return Object.fromEntries(DAY_KEYS.map((day, i) => {
		if (i >= workingDays) {
			return [day, 0]
		}
		return [day, i === workingDays - 1 ? last : perDay]
	}))
}

/**
 * What a new profile is converted from: the profile it replaces, otherwise the company values.
 * A previous profile that is itself the converted company value does not count, or every switch would round up again.
 * @param {Array<{validFrom: string, vacationDays: number, workingDaysPerWeek: number}>} schedules
 * @param {string} validFrom Y-m-d
 * @param {{vacationDays: number, workingDays: number}} defaults
 * @returns {{vacationDays: number, workingDays: number}}
 */
export function suggestionBase(schedules, validFrom, { vacationDays, workingDays }) {
	const previous = schedules
		.filter(s => s.validFrom < validFrom)
		.sort((a, b) => a.validFrom < b.validFrom ? 1 : -1)[0]
	const individual = previous?.workingDaysPerWeek > 0
		&& previous.vacationDays !== suggestVacationDays(vacationDays, previous.workingDaysPerWeek, workingDays)
	return individual
		? { vacationDays: previous.vacationDays, workingDays: previous.workingDaysPerWeek }
		: { vacationDays, workingDays }
}

/**
 * Existing profile that looks like the company value was never converted to its working days.
 * Only when the company entered both values itself.
 * @param {{vacationDays: number, dayHours: Object<string, number>}} profile
 * @param {ReturnType<typeof profileDefaults>} defaults
 * @returns {number|null} converted days, null when there is nothing to check
 */
export function unconvertedVacationHint({ vacationDays, dayHours }, defaults) {
	const workingDays = countWorkingDays(dayHours)
	if (!defaults.vacationDaysSet || !defaults.workingDaysSet
		|| vacationDays !== defaults.vacationDays
		|| workingDays === 0 || workingDays === defaults.workingDays) {
		return null
	}
	return suggestVacationDays(defaults.vacationDays, workingDays, defaults.workingDays)
}
