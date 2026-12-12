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
