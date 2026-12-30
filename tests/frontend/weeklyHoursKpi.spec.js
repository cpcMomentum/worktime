import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'

vi.mock('@nextcloud/vue/components/NcButton', () => ({ default: { render: () => null } }))
vi.mock('../../src/components/InfoIcon.vue', () => ({ default: { render: () => null } }))
const locale = vi.hoisted(() => ({ value: 'de-DE' }))
vi.mock('../../src/utils/dateUtils.js', async (original) => ({ ...await original(), getLocale: () => locale.value }))

const { default: OvertimeSummary } = await import('../../src/components/OvertimeSummary.vue')

const t = (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : s)
const card = (weeklyHours, props = {}) => mount(OvertimeSummary, {
	props: { year: 2026, month: 12, statistics: { targetMinutes: 9600, weeklyHours }, ...props },
	global: { config: { globalProperties: { t } } },
}).get('.kpi-card--main').text()

describe('weekly hours in the Ist/Soll card', () => {
	it('shows the weekly hours without opening the calculation', () => {
		expect(card([40])).toContain('40 Std./Woche')
	})

	it('uses the decimal separator of the locale and no trailing zeros', () => {
		expect(card([38.5])).toContain('38,5 Std./Woche')
		expect(card([38.25])).toContain('38,25 Std./Woche')
		locale.value = 'en-GB'
		expect(card([38.5])).toContain('38.5 Std./Woche')
		locale.value = 'de-DE'
	})

	it('shows a change within the month', () => {
		expect(card([40, 32])).toContain('40 → 32 Std./Woche')
	})

	it('shows nothing without a value and in the year view', () => {
		expect(card(undefined)).not.toContain('Std./Woche')
		expect(card([])).not.toContain('Std./Woche')
		expect(card([40], { period: 'year' })).not.toContain('Std./Woche')
	})
})

describe('time balance start in the Ist/Soll card', () => {
	const statistics = { targetMinutes: 0, timeBalanceStartDate: '2026-12-15', beforeTimeBalance: true, minutesBeforeTimeBalance: 6000 }

	it('shows no percentage and no plan for a month before the start', () => {
		const text = card([40], { month: 11, statistics })
		expect(text).toContain('100:00')
		expect(text).toContain('Zählt nicht')
		expect(text).not.toContain('%')
		expect(text).not.toContain('im Plan')
	})

	it('names the start when nothing was recorded before it', () => {
		const text = card([40], { statistics: { ...statistics, targetMinutes: 5760, beforeTimeBalance: false, startsWithinPeriod: true, minutesBeforeTimeBalance: 0 } })
		expect(text).toContain('Soll zählt ab')
		expect(card([40])).not.toContain('Soll zählt ab')
	})

	it('shows no percentage and no plan for a whole year before the start', () => {
		const text = card([40], { period: 'year', yearBeforeStart: true })
		expect(text).not.toContain('%')
		expect(text).not.toContain('im Plan')
	})

	it('names the hours before the start within the start month', () => {
		const text = card([40], { statistics: { ...statistics, targetMinutes: 4800, beforeTimeBalance: false } })
		expect(text).toContain('100:00 h vor Beginn des Stundenkontos')
		expect(text).toContain('%')
	})
})
