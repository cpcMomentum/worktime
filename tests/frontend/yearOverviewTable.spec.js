import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'

vi.mock('../../src/components/InfoIcon.vue', () => ({ default: { render: () => null } }))

const { default: YearOverviewTable } = await import('../../src/components/YearOverviewTable.vue')

const t = (app, s) => s

const months = [
	{ month: 1, targetMinutes: 9600, actualMinutes: 9900, overtimeMinutes: 300 },
	{ month: 2, targetMinutes: 9600, actualMinutes: 9780, overtimeMinutes: 180 },
]

const render = (props) => mount(YearOverviewTable, {
	props: { months, year: 2025, ...props },
	global: { config: { globalProperties: { t } } },
})

const totalCell = (wrapper) => wrapper.get('tr.total-row td:last-child').text()

describe('YearOverviewTable total row', () => {
	it('shows the server balance (carryover 120, payout 300) instead of summing in the browser', () => {
		// months 300 + 180, carryover 120, payout 300 -> 300 (5h)
		const wrapper = render({ carryoverMinutes: 120, paidOutMinutes: 300, totalOvertimeMinutes: 300 })
		expect(totalCell(wrapper)).toContain('5:00')
		expect(totalCell(wrapper)).not.toContain('10:00')
	})

	it('shows the payout as its own row', () => {
		const wrapper = render({ carryoverMinutes: 120, paidOutMinutes: 300, totalOvertimeMinutes: 300 })
		expect(wrapper.find('tr.payout-row').exists()).toBe(true)
		expect(wrapper.get('tr.payout-row').text()).toContain('5:00')
	})

	it('shows forfeited hours as their own row next to the payout', () => {
		const wrapper = render({ carryoverMinutes: 120, paidOutMinutes: 300, forfeitedMinutes: 90, totalOvertimeMinutes: 210 })
		expect(wrapper.get('tr.forfeit-row').text()).toContain('Ausgebucht')
		expect(wrapper.get('tr.forfeit-row').text()).toContain('1:30')
		expect(wrapper.get('tr.payout-row').text()).toContain('5:00')
	})

	it('lists the single payouts and forfeits with their day', () => {
		const wrapper = render({
			paidOutMinutes: 900,
			forfeitedMinutes: 90,
			deductions: [
				{ date: '2025-11-30', minutes: 300, kind: 'payout' },
				{ date: '2025-12-31', minutes: 90, kind: 'forfeit' },
				{ date: '2025-03-15', minutes: 600, kind: 'payout' },
			],
		})
		const lines = (row) => wrapper.findAll(`tr.${row} .deduction-line`).map(l => l.text())
		expect(lines('payout-row')).toEqual([expect.stringContaining('5:00 h'), expect.stringContaining('10:00 h')])
		expect(lines('payout-row')[1]).toMatch(/15.*2025/)
		expect(lines('forfeit-row')).toEqual([expect.stringContaining('1:30 h')])
	})

	it('shows the payouts of a past year without recorded time', () => {
		const wrapper = render({
			months: [],
			paidOutMinutes: 300,
			deductions: [{ date: '2025-03-15', minutes: 300, kind: 'payout' }],
		})
		expect(wrapper.findAll('.deduction-line')).toHaveLength(1)
	})

	it('has no forfeit row without forfeited hours', () => {
		const wrapper = render({ carryoverMinutes: 0, paidOutMinutes: 300, totalOvertimeMinutes: 180 })
		expect(wrapper.find('tr.forfeit-row').exists()).toBe(false)
	})

	it('has no payout row without payouts', () => {
		const wrapper = render({ carryoverMinutes: 0, paidOutMinutes: 0, totalOvertimeMinutes: 480 })
		expect(wrapper.find('tr.payout-row').exists()).toBe(false)
		expect(totalCell(wrapper)).toContain('8:00')
	})

	it('shows a negative balance when payouts exceed the year', () => {
		const wrapper = render({ carryoverMinutes: 0, paidOutMinutes: 600, totalOvertimeMinutes: -120 })
		expect(totalCell(wrapper)).toContain('2:00')
		expect(wrapper.get('tr.total-row .negative').exists()).toBe(true)
	})
})

describe('YearOverviewTable credited surcharges', () => {
	const credited = [
		{ month: 1, targetMinutes: 9600, actualMinutes: 9900, includedOvertimeMinutes: 60, surchargeCreditedMinutes: 90, overtimeMinutes: 330 },
		{ month: 2, targetMinutes: 9600, actualMinutes: 9780, overtimeMinutes: 180 },
	]

	it('shows credited surcharges as their own column with the year total', () => {
		const wrapper = render({ months: credited, totalOvertimeMinutes: 510 })
		expect(wrapper.get('thead').text()).toContain('Zeitzuschläge gutgeschrieben')
		expect(wrapper.findAll('tbody tr')[0].text()).toContain('+1:30')
		expect(wrapper.get('tr.total-row').text()).toContain('+1:30')
	})

	it.each([
		['with the covered-overtime column', credited],
		['without it', credited.map((m) => ({ ...m, includedOvertimeMinutes: 0 }))],
	])('keeps every row as wide as the header %s', (label, months) => {
		const wrapper = render({ months, carryoverMinutes: 120, paidOutMinutes: 60, forfeitedMinutes: 30, totalOvertimeMinutes: 540 })
		const columns = wrapper.findAll('thead th').length
		for (const row of wrapper.findAll('tbody tr, tfoot tr')) {
			expect(row.findAll('td').length).toBe(columns)
		}
		expect(wrapper.findAll('tbody tr')[1].text()).toContain('–')
	})

	it('has no surcharge column without credited surcharges', () => {
		const wrapper = render({ totalOvertimeMinutes: 480 })
		expect(wrapper.get('thead').text()).not.toContain('Zeitzuschläge gutgeschrieben')
	})
})

describe('YearOverviewTable time balance start', () => {
	const started = [
		{ month: 1, targetMinutes: 0, actualMinutes: 0, overtimeMinutes: 0, beforeTimeBalance: true, minutesBeforeTimeBalance: 6000 },
		{ month: 2, targetMinutes: 4800, actualMinutes: 4860, overtimeMinutes: 60, beforeTimeBalance: false, minutesBeforeTimeBalance: 1200 },
	]
	const props = { months: started, carryoverIsOpeningBalance: true, timeBalanceStartDate: '2025-02-15', carryoverMinutes: 0, totalOvertimeMinutes: 60 }

	it('shows hours before the start in their own column and no balance for the month before', () => {
		const wrapper = render(props)
		expect(wrapper.get('thead').text()).toContain('Vor Beginn erfasst')
		const [january, february] = wrapper.findAll('tbody tr')
		expect(january.text()).toContain('100:00')
		expect(january.findAll('td').at(-1).text()).toBe('–')
		expect(february.text()).toContain('20:00')
		expect(wrapper.get('tr.total-row').text()).toContain('120:00')
	})

	it('names the start even when nothing was recorded before it', () => {
		const months = [{ month: 3, targetMinutes: 5760, actualMinutes: 5760, overtimeMinutes: 0, startsWithinPeriod: true, minutesBeforeTimeBalance: 0 }]
		const wrapper = render({ ...props, months })
		expect(wrapper.get('.year-foot-note--start').text()).toContain('Das Stundenkonto beginnt am')
		expect(wrapper.get('thead').text()).not.toContain('Vor Beginn erfasst')
		expect(render({ ...props, months: [{ ...months[0], startsWithinPeriod: false }] }).find('.year-foot-note--start').exists()).toBe(false)
	})

	it('names the opening balance even when it is 0', () => {
		expect(render(props).get('tr.carryover-row').text()).toContain('Anfangsbestand')
	})

	it('keeps every row as wide as the header', () => {
		const wrapper = render({ ...props, paidOutMinutes: 60, forfeitedMinutes: 30 })
		const columns = wrapper.findAll('thead th').length
		for (const row of wrapper.findAll('tbody tr, tfoot tr')) {
			expect(row.findAll('td').length).toBe(columns)
		}
	})

	it('is not an empty year when only hours before the start exist', () => {
		expect(render({ ...props, months: [started[0]] }).find('.empty-year').exists()).toBe(false)
	})
})
