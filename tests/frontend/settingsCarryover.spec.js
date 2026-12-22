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
	vacationStats: { total: 32, used: 19.5, remaining: 12.5, carryover: 2 },
	months: [{ month: 1, status: 'approved', overtimeMinutes: 960 }],
}

const mountView = async () => {
	const wrapper = mount(SettingsView, {
		global: { config: { globalProperties: { t, n: (app, one, many, count, vars) => t(app, count === 1 ? one : many, vars) } } },
	})
	await flushPromises()
	return wrapper
}

describe('SettingsView carryover dialog', () => {
	beforeEach(() => {
		setActivePinia(createPinia())
		document.documentElement.lang = 'de-DE'
		usePermissionsStore().permissions.canManageEmployees = true
		calls.length = 0
		data.teamYear = [row]
		data.carryovers = []
		data.employees = [{ id: 1, firstName: 'Lea', lastName: 'Test' }]
	})

	it('prefills overtime and vacation with the end balance in the locale format', async () => {
		data.carryovers = []
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		const emp = wrapper.vm.carryoverEmployees[0]
		expect(emp.overtimeHours).toBe(14)
		expect(emp.vacationDays).toBe(12.5)
		const cells = wrapper.findAll('table.carryover-table tbody tr td.carryover-actual')
		expect(cells[0].text()).toBe('+14,00')
		expect(cells[1].text()).toBe('12,5')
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
		const lockButton = wrapper.findAll('table.carryover-table button').find(b => b.text() === 'Übertragen')
		expect(lockButton).toBeTruthy()
		expect(lockButton.attributes('aria-label')).toBeUndefined()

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
		expect(cells[0].text()).toBe('+19,00')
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
		expect(cells[1].text()).toBe('12,5')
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

	it('shows how the balances are made up when the breakdown is opened', async () => {
		data.carryovers = []
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		expect(wrapper.find('.carryover-breakdown').exists()).toBe(false)
		const toggle = wrapper.get('button.carryover-toggle')
		expect(toggle.attributes('aria-expanded')).toBe('false')
		await toggle.trigger('click')
		expect(toggle.attributes('aria-expanded')).toBe('true')
		const text = wrapper.get('.carryover-breakdown').text()
		expect(text).toContain('Erarbeitet')
		expect(text).toContain('+16,00')
		expect(text).toContain('+3,00')
		expect(text).toContain('-5,00')
		expect(text).toContain('30')
		expect(text).toContain('19,5')
	})

	it('shows the forfeiture hint only while less vacation is carried over than the balance', async () => {
		data.carryovers = []
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		expect(wrapper.find('.carryover-forfeit').exists()).toBe(false)

		const daysInput = wrapper.findAll('table.carryover-table input.carryover-input')[1]
		await daysInput.setValue('10')
		const hint = wrapper.get('.carryover-forfeit')
		expect(hint.text()).toContain('Hier verfallen 2,5 Urlaubstage')
		expect(hint.text()).toContain('Lea Test')
		expect(wrapper.get('.carryover-deviation').text()).toContain('-2,5')

		await daysInput.setValue('12.5')
		expect(wrapper.find('.carryover-forfeit').exists()).toBe(false)
		expect(wrapper.find('.carryover-deviation').exists()).toBe(false)
	})

	it('shows no forfeiture hint on a locked row', async () => {
		data.carryovers = [{ id: 5, employeeId: 1, overtimeHours: 14, overtimeMinutes: 840, vacationDays: 4, note: '', isLocked: true }]
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		expect(wrapper.find('.carryover-forfeit').exists()).toBe(false)
	})

	it('lists days taken before entry and the exit adjustment only when they exist', async () => {
		data.carryovers = []
		data.teamYear = [{ ...row, vacationStats: { total: 10, carryover: 0, used: 12, remaining: 0, usedBeforeEntry: 3, baseEntitlement: 13, exitNoRefund: true } }]
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await wrapper.get('button.carryover-toggle').trigger('click')
		const text = wrapper.get('.carryover-breakdown').text()
		expect(text).toContain('Anderswo bereits genommen')
		expect(text).toContain('Ausgleich bei Austritt')

		data.teamYear = [row]
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await wrapper.get('button.carryover-toggle').trigger('click')
		const plain = wrapper.get('.carryover-breakdown').text()
		expect(plain).not.toContain('Anderswo bereits genommen')
		expect(plain).not.toContain('Ausgleich bei Austritt')
	})

	it('offers no breakdown for an employee who was not active in the source year', async () => {
		data.carryovers = []
		data.teamYear = []
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		expect(wrapper.find('button.carryover-toggle').exists()).toBe(false)
	})
})
