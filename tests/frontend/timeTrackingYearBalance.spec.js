import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

const { nullStub, buttonStub } = vi.hoisted(() => ({
	nullStub: () => ({ default: { render: () => null } }),
	buttonStub: async () => {
		const { h } = await import('vue')
		return { default: { render() { return h('button', this.$slots.default?.()) } } }
	},
}))
const summary = vi.hoisted(() => ({ props: null }))

vi.mock('@nextcloud/vue/components/NcButton', buttonStub)
vi.mock('@nextcloud/vue/components/NcActions', nullStub)
vi.mock('@nextcloud/vue/components/NcActionButton', nullStub)
vi.mock('@nextcloud/vue/components/NcLoadingIcon', nullStub)
vi.mock('@nextcloud/vue/components/NcModal', nullStub)
vi.mock('@nextcloud/vue/components/NcDateTimePicker', nullStub)
vi.mock('@nextcloud/dialogs', () => ({ showSuccess: vi.fn(), showError: vi.fn() }))
vi.mock('../../src/components/InfoIcon.vue', nullStub)
vi.mock('../../src/components/MonthPicker.vue', nullStub)
vi.mock('../../src/components/YearPicker.vue', nullStub)
vi.mock('../../src/components/DayList.vue', () => ({ default: { methods: { scrollToDate() {} }, render: () => null } }))
vi.mock('../../src/components/MonthCalendar.vue', nullStub)
vi.mock('../../src/components/DayDetailPanel.vue', nullStub)
vi.mock('../../src/components/PunchPanel.vue', nullStub)
vi.mock('../../src/components/OvertimeSummary.vue', () => ({
	default: {
		props: ['overtimeMinutes', 'period'],
		setup(props) { summary.props = props },
		render: () => null,
	},
}))

const overtime = vi.hoisted(() => ({ value: null }))
vi.mock('../../src/services/ReportService.js', () => ({
	default: {
		getOvertime: () => Promise.resolve(overtime.value),
		getMonthly: () => Promise.resolve({ statistics: null, absences: [], holidays: [] }),
	},
}))
vi.mock('../../src/services/api.js', () => {
	const respond = () => Promise.resolve({ data: [] })
	return { default: { get: respond, post: respond, put: respond, delete: respond }, handleApiError: (e) => { throw e } }
})
vi.mock('../../src/services/AbsenceService.js', () => ({ default: new Proxy({}, { get: () => vi.fn().mockResolvedValue({}) }) }))
vi.mock('../../src/services/MonthCloseService.js', () => ({ default: new Proxy({}, { get: () => vi.fn().mockResolvedValue({}) }) }))
vi.mock('../../src/services/TimeEntryService.js', () => ({ default: new Proxy({}, { get: () => vi.fn().mockResolvedValue([]) }) }))

const { default: TimeTrackingView } = await import('../../src/views/TimeTrackingView.vue')
const { usePermissionsStore } = await import('../../src/stores/permissions.ts')

const t = (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : s)

const storage = new Map()
vi.stubGlobal('localStorage', {
	getItem: (k) => (storage.has(k) ? storage.get(k) : null),
	setItem: (k, v) => storage.set(k, String(v)),
	removeItem: (k) => storage.delete(k),
})

describe('TimeTrackingView year balance', () => {
	beforeEach(() => {
		setActivePinia(createPinia())
		usePermissionsStore().permissions.employeeId = 1
		usePermissionsStore().permissions.isEmployee = true
		localStorage.setItem('worktime_tracking_layout', 'year')
		summary.props = null
		overtime.value = {
			monthly: [
				{ month: 1, targetMinutes: 9600, actualMinutes: 9900, overtimeMinutes: 300 },
				{ month: 2, targetMinutes: 9600, actualMinutes: 9780, overtimeMinutes: 180 },
			],
			carryoverMinutes: 120,
			paidOutMinutes: 300,
			totalOvertimeMinutes: 300,
		}
	})

	it('shows the single payouts from the server in the year view', async () => {
		overtime.value.deductions = [{ date: '2025-03-15', minutes: 300, kind: 'payout' }]
		const wrapper = mount(TimeTrackingView, {
			global: { config: { globalProperties: { t, n: t } } },
		})
		wrapper.vm.overviewYear = 2025
		await wrapper.vm.loadOvertime()
		await flushPromises()

		expect(wrapper.get('.deduction-line').text()).toContain('5:00 h')
	})

	it('takes the year balance for the KPI and the total row from the server, not from the browser sum', async () => {
		const wrapper = mount(TimeTrackingView, {
			global: { config: { globalProperties: { t, n: t } } },
		})
		wrapper.vm.overviewYear = 2025
		await wrapper.vm.loadOvertime()
		await flushPromises()

		// browser sum would be 300 + 180 + 120 = 600
		expect(summary.props.period).toBe('year')
		expect(summary.props.overtimeMinutes).toBe(300)
		expect(wrapper.vm.yearOvertimeMinutes).toBe(300)
		expect(wrapper.get('tr.total-row td:last-child').text()).toContain('5:00')
	})

	it('shows the same balance in the month view', async () => {
		localStorage.setItem('worktime_tracking_layout', 'list')
		const wrapper = mount(TimeTrackingView, {
			global: { config: { globalProperties: { t, n: t } } },
		})
		await wrapper.vm.loadOvertime()
		await flushPromises()

		expect(wrapper.vm.totalOvertimeMinutes).toBe(300)
		expect(wrapper.vm.yearOvertimeMinutes).toBe(wrapper.vm.totalOvertimeMinutes)
	})
})
