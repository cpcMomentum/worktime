import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

const calls = vi.hoisted(() => [])
const data = vi.hoisted(() => ({ teamYear: [], carryovers: [], employees: [] }))

const { nullStub, slotStub } = vi.hoisted(() => ({
	nullStub: () => ({ default: { render: () => null } }),
	slotStub: async () => {
		const { h } = await import('vue')
		return { default: { render() { return h('div', this.$slots.default?.()) } } }
	},
}))
vi.mock('@nextcloud/vue/components/NcLoadingIcon', nullStub)
vi.mock('@nextcloud/vue/components/NcSelect', nullStub)
vi.mock('@nextcloud/vue/components/NcCheckboxRadioSwitch', nullStub)
vi.mock('@nextcloud/vue/components/NcModal', nullStub)
vi.mock('@nextcloud/vue/components/NcDateTimePicker', nullStub)
vi.mock('@nextcloud/vue/components/NcEmptyContent', nullStub)
vi.mock('@nextcloud/vue/components/NcButton', async () => {
	const { h } = await import('vue')
	return { default: { emits: ['click'], render() { return h('button', { onClick: (e) => this.$emit('click', e) }, this.$slots.default?.()) } } }
})
vi.mock('@nextcloud/dialogs', () => ({
	getFilePickerBuilder: vi.fn(),
FilePickerClosed: class {},
DialogBuilder: class {},
showError: vi.fn(),
showSuccess: vi.fn(),
}))
vi.mock('../../src/components/EmployeeForm.vue', nullStub)
vi.mock('../../src/components/EmployeeList.vue', nullStub)
vi.mock('../../src/components/BetriebsferienSettings.vue', nullStub)
vi.mock('../../src/components/ProjectForm.vue', nullStub)
vi.mock('../../src/components/ProjectList.vue', nullStub)
vi.mock('../../src/components/DepartmentForm.vue', nullStub)
vi.mock('../../src/components/DepartmentList.vue', nullStub)
vi.mock('../../src/components/WerkPlusSettings.vue', nullStub)
vi.mock('../../src/components/InfoIcon.vue', nullStub)
vi.mock('../../src/components/WerkPlusUnlockLink.vue', nullStub)
vi.mock('../../src/components/SettingsNav.vue', nullStub)
vi.mock('../../src/components/SettingsCard.vue', slotStub)

const proxyService = (impl) => ({
	default: new Proxy({}, {
		get: (_, key) => impl[key] ?? vi.fn().mockResolvedValue([]),
	}),
})
vi.mock('../../src/services/YearlyCarryoverService.js', () => proxyService({
	getByYear: () => Promise.resolve(data.carryovers),
	upsert: (...args) => { calls.push(['upsert', ...args]); return Promise.resolve({ id: 77, overtimeMinutes: args[2], vacationDays: args[3], note: args[4] }) },
	lock: (...args) => { calls.push(['lock', ...args]); return Promise.resolve({}) },
}))
vi.mock('../../src/services/ReportService.js', () => proxyService({
	getTeamYear: () => Promise.resolve(data.teamYear),
}))
vi.mock('../../src/services/SettingsService.js', () => proxyService({
	getSettings: () => Promise.resolve({}),
	getAll: () => Promise.resolve({}),
}))
vi.mock('../../src/services/EmployeeService.js', () => proxyService({
	getAll: () => Promise.resolve(data.employees),
}))
vi.mock('../../src/services/api.js', () => {
	const respond = () => Promise.resolve({ data: [] })
	return { default: { get: respond, post: respond, put: respond, delete: respond }, handleApiError: (e) => { throw e } }
})
vi.mock('../../src/services/HolidayService.js', () => proxyService({}))
vi.mock('../../src/services/OvertimePayoutService.js', () => proxyService({}))
vi.mock('../../src/services/TimeEntryService.js', () => proxyService({}))

const { default: SettingsView } = await import('../../src/views/SettingsView.vue')
const { usePermissionsStore } = await import('../../src/stores/permissions.ts')

const t = (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : s)

const row = {
	employee: { id: 1, fullName: 'Lea Test' },
	carryoverMinutes: 180,
	paidOutMinutes: 300,
	totalOvertimeMinutes: 840,
	vacationStats: { remaining: 12.5, carryover: 2 },
	months: [{ month: 1, status: 'approved', overtimeMinutes: 960 }],
}

const mountView = async () => {
	const wrapper = mount(SettingsView, {
		global: { config: { globalProperties: { t, n: t } } },
	})
	await flushPromises()
	return wrapper
}

describe('SettingsView carryover dialog', () => {
	beforeEach(() => {
		setActivePinia(createPinia())
		usePermissionsStore().permissions.canManageEmployees = true
		calls.length = 0
		data.teamYear = [row]
		data.carryovers = []
		data.employees = [{ id: 1, firstName: 'Lea', lastName: 'Test' }]
	})

	it('prefills overtime and vacation with the end balance and shows year value and payout', async () => {
		data.carryovers = []
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		const emp = wrapper.vm.carryoverEmployees[0]
		expect(emp.overtimeHours).toBe(14)
		expect(emp.vacationDays).toBe(12.5)
		const text = wrapper.get('table.carryover-table tbody tr').text()
		expect(text).toContain('Jahr: +16.0')
		expect(text).toContain('Ausgezahlt: -5.0')
		expect(text).toContain('Jahr: 10.5')
		const inputs = wrapper.findAll('table.carryover-table input.carryover-input')
		expect(inputs[0].element.value).toBe('14')
		expect(inputs[1].element.value).toBe('12.5')
	})

	it('keeps a saved carryover instead of prefilling', async () => {
		data.carryovers = [{ id: 5, employeeId: 1, overtimeHours: 3, overtimeMinutes: 180, vacationDays: 4, note: '', isLocked: false }]
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		const emp = wrapper.vm.carryoverEmployees[0]
		expect(emp.overtimeHours).toBe(3)
		expect(emp.vacationDays).toBe(4)
	})

	it('saves a prefilled unsaved row before locking it', async () => {
		data.carryovers = []
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		const lockButton = wrapper.findAll('table.carryover-table button').find(b => b.attributes('aria-label') === 'Übertrag durchführen')
		expect(lockButton).toBeTruthy()
		expect(lockButton.text()).toBe('Durchführen')

		await lockButton.trigger('click')
		await flushPromises()

		expect(calls).toEqual([
			['upsert', 1, new Date().getFullYear(), 840, 12.5, null],
			['lock', 77],
		])
	})

	it('shows no placeholder dash for an active employee without payout', async () => {
		data.carryovers = []
		data.teamYear = [{ ...row, paidOutMinutes: 0, totalOvertimeMinutes: 1140 }]
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		const cells = wrapper.findAll('table.carryover-table tbody tr td.carryover-actual')
		expect(cells[0].text()).toContain('Jahr: +16.0')
		expect(cells[0].text()).not.toContain('Ausgezahlt')
		expect(cells[0].text()).not.toContain('–')
		expect(cells[1].text()).not.toContain('–')
	})

	it('prefills and shows the end balance when no month was submitted', async () => {
		data.carryovers = []
		data.teamYear = [{ ...row, months: [{ month: 12, status: 'draft', overtimeMinutes: 960 }] }]
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		const emp = wrapper.vm.carryoverEmployees[0]
		expect(emp.wasActive).toBe(true)
		expect(emp.overtimeHours).toBe(14)
		expect(emp.vacationDays).toBe(12.5)
		const cells = wrapper.findAll('table.carryover-table tbody tr td.carryover-actual')
		expect(cells[1].text()).toContain('12.5')
		expect(cells[1].text()).not.toBe('–')
	})

	it('shows only the placeholder dash for an employee without a team-year row', async () => {
		data.carryovers = []
		data.teamYear = []
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		const emp = wrapper.vm.carryoverEmployees[0]
		expect(emp.wasActive).toBe(false)
		const cells = wrapper.findAll('table.carryover-table tbody tr td.carryover-actual')
		expect(cells[0].text()).toBe('–')
		expect(cells[1].text()).toBe('–')
	})

	it('shows only the placeholder dash for an employee who joined after the source year', async () => {
		data.carryovers = []
		data.employees = [{ id: 1, firstName: 'Lea', lastName: 'Test', entryDate: `${new Date().getFullYear()}-01-01` }]
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		const cells = wrapper.findAll('table.carryover-table tbody tr td.carryover-actual')
		expect(cells[0].text()).toBe('–')
		expect(cells[1].text()).toBe('–')
	})
})
