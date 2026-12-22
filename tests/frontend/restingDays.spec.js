import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'

vi.mock('@nextcloud/vue/components/NcButton', () => ({ default: { render: () => null } }))
vi.mock('../../src/components/InfoIcon.vue', () => ({ default: { render: () => null } }))

const { markRestingDays } = await import('../../src/utils/restingDays.js')
const { default: OvertimeSummary } = await import('../../src/components/OvertimeSummary.vue')
const { default: DayList } = await import('../../src/components/DayList.vue')

const t = (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : s)
const day = (date, entries = []) => ({ date, day: Number(date.slice(8)), entries, warnings: [], isWeekend: false, totalMinutes: 0 })

describe('markRestingDays', () => {
	it('flags resting days and warns when time was recorded on one', () => {
		const days = markRestingDays(
			[day('2026-11-02'), day('2026-11-03', [{ id: 1 }]), day('2026-11-04')],
			['2026-11-03', '2026-11-04'],
			t,
		)

		expect(days.map((d) => d.resting)).toEqual([false, true, true])
		expect(days[1].warnings).toEqual(['Ruhend: Für diesen Tag zählt kein Soll. Die erfasste Zeit zählt voll als Überstunden.'])
		expect(days[2].warnings).toEqual([])
		expect(days[0].warnings).toEqual([])
	})

	it('keeps the server warnings', () => {
		const withWarning = { ...day('2026-11-03', [{ id: 1 }]), warnings: ['Pause fehlt'] }
		const [marked] = markRestingDays([withWarning], ['2026-11-03'], t)

		expect(marked.warnings).toHaveLength(2)
		expect(marked.warnings[0]).toBe('Pause fehlt')
	})

	it('changes nothing without resting dates', () => {
		const days = [day('2026-11-03', [{ id: 1 }])]
		expect(markRestingDays(days, undefined, t)[0].resting).toBe(false)
	})
})

describe('resting days in the month view', () => {
	it('names the resting days in the target calculation', async () => {
		const wrapper = mount(OvertimeSummary, {
			props: { year: 2026, month: 11, statistics: { targetMinutes: 5688, monthlyTargetMinutes: 5688, workingDays: 12, restingDays: 4 } },
			global: { config: { globalProperties: { t } } },
		})
		wrapper.vm.showDetails = true
		await wrapper.vm.$nextTick()

		expect(wrapper.text()).toContain('Ruhend, ohne Soll (4 Tage)')
	})

	it('shows no resting line without resting days', async () => {
		const wrapper = mount(OvertimeSummary, {
			props: { year: 2026, month: 11, statistics: { targetMinutes: 7584, monthlyTargetMinutes: 7584, workingDays: 16, restingDays: 0 } },
			global: { config: { globalProperties: { t } } },
		})
		wrapper.vm.showDetails = true
		await wrapper.vm.$nextTick()

		expect(wrapper.text()).not.toContain('Ruhend')
	})

	it('marks a resting day in the day list', () => {
		const wrapper = mount(DayList, {
			props: { days: [{ ...day('2026-11-03'), resting: true }, day('2026-11-02')], selectedDate: null, year: 2026, month: 11 },
			global: { config: { globalProperties: { t } } },
		})
		const rows = wrapper.findAll('.dl-day')

		expect(rows[0].text()).toContain('Ruhend, kein Soll')
		expect(rows[1].text()).not.toContain('Ruhend')
	})
})
