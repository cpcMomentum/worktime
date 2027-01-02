import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

const calls = vi.hoisted(() => [])
const data = vi.hoisted(() => ({ teamYear: [], carryovers: [], employees: [], failLock: [], onUpsert: null, saveError: null, teamYearError: null, pending: [], pendingError: null }))
const saveOnce = vi.hoisted(() => (name) => (...args) => {
	calls.push([name, ...args])
	return data.saveError ? Promise.reject(new Error(data.saveError)) : Promise.resolve({})
})

const { nullStub, slotStub } = vi.hoisted(() => ({
	nullStub: () => ({ default: { render: () => null } }),
	slotStub: async () => {
		const { h } = await import('vue')
		return { default: { render() { return h('div', this.$slots.default?.()) } } }
	},
}))
vi.mock('@nextcloud/vue/components/NcLoadingIcon', nullStub)
vi.mock('@nextcloud/vue/components/NcSelect', nullStub)
vi.mock('@nextcloud/vue/components/NcCheckboxRadioSwitch', async () => {
	const { h } = await import('vue')
	return {
		default: {
			props: ['modelValue', 'indeterminate', 'disabled', 'ariaLabel', 'type', 'value'],
			emits: ['update:modelValue'],
			render() {
				if (this.type === 'radio') {
					return h('label', { class: 'radio-stub' }, [
						h('input', {
							type: 'radio',
							value: this.value,
							checked: this.modelValue === this.value,
							onChange: () => this.$emit('update:modelValue', this.value),
						}),
						this.$slots.default?.(),
					])
				}
				return h('input', {
					type: 'checkbox',
					class: 'checkbox-stub',
					checked: !!this.modelValue,
					disabled: this.disabled,
					'aria-label': this.ariaLabel,
					'data-indeterminate': String(!!this.indeterminate),
					onChange: (e) => this.$emit('update:modelValue', e.target.checked),
				})
			},
		},
	}
})
vi.mock('@nextcloud/vue/components/NcDialog', async () => {
	const { h } = await import('vue')
	return { default: { props: ['name'], render() { return h('div', { class: 'dialog-stub' }, [h('h2', this.name), this.$slots.default?.(), this.$slots.actions?.()]) } } }
})
vi.mock('@nextcloud/vue/components/NcNoteCard', async () => {
	const { h } = await import('vue')
	return { default: { props: ['type'], render() { return h('div', { class: ['notecard-stub', 'notecard-stub--' + this.type] }, this.$slots.default?.()) } } }
})
vi.mock('@nextcloud/vue/components/NcModal', nullStub)
vi.mock('@nextcloud/vue/components/NcDateTimePicker', nullStub)
vi.mock('@nextcloud/vue/components/NcEmptyContent', nullStub)
vi.mock('@nextcloud/vue/components/NcButton', async () => {
	const { h } = await import('vue')
	return { default: { emits: ['click'], render() { return h('button', { onClick: (e) => this.$emit('click', e) }, this.$slots.default?.()) } } }
})
const dialogs = vi.hoisted(() => ({ showError: null, showSuccess: null }))
vi.mock('@nextcloud/dialogs', () => ({
	getFilePickerBuilder: vi.fn(),
FilePickerClosed: class {},
DialogBuilder: class {},
showError: (...a) => dialogs.showError(...a),
showSuccess: (...a) => dialogs.showSuccess(...a),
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
	cancel: saveOnce('cancel'),
	upsert: (...args) => { calls.push(['upsert', ...args]); data.onUpsert?.(); return Promise.resolve({ id: 76 + args[0], overtimeMinutes: args[2], vacationDays: args[3], note: args[4] }) },
	lock: (...args) => {
		calls.push(['lock', ...args])
		return data.failLock.includes(args[0]) ? Promise.reject(new Error('locked elsewhere')) : Promise.resolve({})
	},
}))
const confirmations = vi.hoisted(() => [])
vi.mock('../../src/utils/errorHandler.js', async (importOriginal) => ({
	...(await importOriginal()),
	confirmAction: (...args) => { confirmations.push(args); return Promise.resolve(false) },
}))
vi.mock('../../src/services/ReportService.js', () => proxyService({
	getTeamYear: () => (data.teamYearError ? Promise.reject(new Error(data.teamYearError)) : Promise.resolve(data.teamYear)),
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
vi.mock('../../src/services/AbsenceService.js', () => proxyService({
	getPending: () => (data.pendingError ? Promise.reject(new Error(data.pendingError)) : Promise.resolve(data.pending)),
}))
vi.mock('../../src/services/HolidayService.js', () => proxyService({ create: saveOnce('holiday') }))
vi.mock('../../src/services/OvertimePayoutService.js', () => proxyService({ create: saveOnce('payout') }))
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

const team = () => {
	data.employees = [
		{ id: 1, firstName: 'Lea', lastName: 'Test' },
		{ id: 2, firstName: 'Max', lastName: 'Probe' },
		{ id: 3, firstName: 'Ida', lastName: 'Fertig' },
	]
	data.teamYear = [1, 2, 3].map(id => ({ ...row, employee: { id, fullName: '' } }))
	data.carryovers = [{ id: 9, employeeId: 3, overtimeHours: 1, overtimeMinutes: 60, vacationDays: 2, note: '', isLocked: true }]
}

const rowCheckboxes = (wrapper) => wrapper.findAll('table.carryover-table tbody input.checkbox-stub')
const headerCheckbox = (wrapper) => wrapper.get('table.carryover-table thead input.checkbox-stub')
const bulkButton = (wrapper) => wrapper.get('button.carryover-bulk-button')
const selectRow = async (wrapper, index) => {
	await rowCheckboxes(wrapper)[index].setValue(true)
}
const transferSelected = async (wrapper) => {
	await bulkButton(wrapper).trigger('click')
	const confirm = wrapper.get('.dialog-stub').findAll('button').find(b => b.text() === 'Übertragen')
	await confirm.trigger('click')
	await flushPromises()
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
		data.failLock = []
		data.teamYearError = null
		data.pending = []
		data.pendingError = null
		data.onUpsert = null
		dialogs.showError = vi.fn()
		dialogs.showSuccess = vi.fn()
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
		expect(cells[0].text()).toBe('+14:00')
		expect(cells[1].text()).toBe('12,5')
		const inputs = wrapper.findAll('table.carryover-table input.carryover-input')
		expect(inputs[0].element.value).toBe('+14:00')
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

	it('locks the hours where the opening balance counts, keeps vacation editable and never prefills hours', async () => {
		const year = new Date().getFullYear()
		data.employees = [{ id: 1, firstName: 'Lea', lastName: 'Test', timeBalanceStartDate: `${year}-01-01` }]
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()

		const inputs = wrapper.findAll('table.carryover-table input.carryover-input')
		expect(inputs).toHaveLength(1)
		expect(wrapper.get('.carryover-opening').text()).toContain(`01.01.${year}`)
		await inputs[0].setValue('5')
		await inputs[0].trigger('change')
		await flushPromises()
		expect(calls.at(-1)).toEqual(['upsert', 1, year, 0, 5, null])
	})

	it('names the opening balance in the breakdown of the start year', async () => {
		const year = new Date().getFullYear()
		data.employees = [{ id: 1, firstName: 'Lea', lastName: 'Test', timeBalanceStartDate: `${year - 1}-09-01` }]
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await wrapper.get('.carryover-toggle').trigger('click')

		expect(wrapper.findAll('table.carryover-table input.carryover-input')).toHaveLength(2)
		expect(wrapper.get('.carryover-breakdown').text()).toContain(`Anfangsbestand ab 01.09.${year - 1}`)
	})

	it('keeps people with open requests from the old year out of the transfer', async () => {
		const year = new Date().getFullYear()
		team()
		data.pending = [
			{ id: 1, employeeId: 1, type: 'vacation', startDate: `${year - 1}-12-28`, endDate: `${year}-01-04` },
			{ id: 2, employeeId: 2, type: 'vacation', startDate: `${year}-01-02`, endDate: `${year}-01-04` },
		]
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()

		expect(rowCheckboxes(wrapper).map(b => b.element.disabled)).toEqual([true, false])
		expect(wrapper.findAll('.carryover-open-requests')).toHaveLength(1)
		expect(wrapper.get('.carryover-open-requests').text()).toContain(`28.12.${year - 1} – 04.01.${year}`)
		const editable = wrapper.findAll('table.carryover-table tbody tr.carryover-row').map(r => r.findAll('input.input-field:not(:disabled)').length)
		expect(editable[0]).toBe(0)
		expect(editable[1]).toBe(3)
		await headerCheckbox(wrapper).setValue(true)
		await transferSelected(wrapper)
		expect(calls.filter(c => c[0] === 'lock')).toEqual([['lock', 78]])
	})

	it('saves nothing for a request that arrives while the page is open', async () => {
		const year = new Date().getFullYear()
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await selectRow(wrapper, 0)
		data.pending = [{ id: 1, employeeId: 1, type: 'vacation', startDate: `${year - 1}-12-28`, endDate: `${year - 1}-12-28` }]
		await transferSelected(wrapper)

		expect(calls).toEqual([])
		expect(dialogs.showError).toHaveBeenCalledWith('Nicht übertragen: Lea Test (Erst über offene Anträge entscheiden)')
		expect(wrapper.findAll('.carryover-open-requests')).toHaveLength(1)
	})

	it('still shows the carryovers when the open requests cannot be loaded', async () => {
		data.pendingError = 'offline'
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		expect(rowCheckboxes(wrapper)).toHaveLength(1)
	})

	it('saves a prefilled unsaved row before locking it', async () => {
		data.carryovers = []
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await selectRow(wrapper, 0)
		await transferSelected(wrapper)

		expect(calls).toEqual([
			['upsert', 1, new Date().getFullYear(), 840, 12.5, null],
			['lock', 77],
		])
		expect(wrapper.vm.carryoverEmployees[0].isLocked).toBe(true)
	})

	it('shows no placeholder dash for an active employee without payout', async () => {
		data.carryovers = []
		data.teamYear = [{ ...row, paidOutMinutes: 0, totalOvertimeMinutes: 1140 }]
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		const cells = wrapper.findAll('table.carryover-table tbody tr td.carryover-actual')
		expect(cells[0].text()).toBe('+19:00')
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
		expect(text).toContain('+16:00')
		expect(text).toContain('+3:00')
		expect(text).toContain('−5:00')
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

	it('offers no row button but one transfer button that stays disabled without a selection', async () => {
		team()
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		const rowButtons = wrapper.findAll('table.carryover-table tbody button').filter(b => b.text() === 'Übertragen')
		expect(rowButtons).toHaveLength(0)
		expect(bulkButton(wrapper).attributes('disabled')).toBeDefined()
		expect(wrapper.find('.carryover-bulk-count').exists()).toBe(false)

		await selectRow(wrapper, 1)
		expect(bulkButton(wrapper).attributes('disabled')).toBeUndefined()
		expect(bulkButton(wrapper).text()).toBe('1 übertragen')
		expect(wrapper.get('.carryover-bulk-count').text()).toBe('1 von 2 ausgewählt')
	})

	it('offers no checkbox for a row that is already transferred', async () => {
		team()
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		expect(rowCheckboxes(wrapper)).toHaveLength(2)
		expect(rowCheckboxes(wrapper).map(c => c.attributes('aria-label'))).toEqual(['Lea Test auswählen', 'Max Probe auswählen'])
	})

	it('selects and clears all open rows from the header checkbox', async () => {
		team()
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		expect(headerCheckbox(wrapper).attributes('data-indeterminate')).toBe('false')

		await selectRow(wrapper, 0)
		expect(headerCheckbox(wrapper).attributes('data-indeterminate')).toBe('true')

		await headerCheckbox(wrapper).setValue(true)
		expect(rowCheckboxes(wrapper).every(c => c.element.checked)).toBe(true)
		expect(bulkButton(wrapper).text()).toBe('2 übertragen')

		await headerCheckbox(wrapper).setValue(false)
		expect(rowCheckboxes(wrapper).some(c => c.element.checked)).toBe(false)
	})

	it('transfers only the selected rows after the confirmation', async () => {
		team()
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await selectRow(wrapper, 1)
		await bulkButton(wrapper).trigger('click')
		expect(calls).toEqual([])
		expect(wrapper.get('.dialog-stub').text()).toContain('1 Übertrag durchführen?')
		expect(wrapper.get('.dialog-stub').text()).toContain('Max Probe')
		expect(wrapper.get('.dialog-stub').text()).not.toContain('Lea Test')

		await transferSelected(wrapper)

		expect(calls).toEqual([
			['upsert', 2, new Date().getFullYear(), 840, 12.5, null],
			['lock', 78],
		])
		const [lea, max] = wrapper.vm.carryoverEmployees
		expect(lea.isLocked).toBe(false)
		expect(max.isLocked).toBe(true)
		expect(wrapper.find('.dialog-stub').exists()).toBe(false)
		expect(dialogs.showSuccess).toHaveBeenCalledWith('1 Übertrag durchgeführt')
	})

	it('skips a row whose balance changed since the page was loaded and shows the new one', async () => {
		team()
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await selectRow(wrapper, 0)
		await selectRow(wrapper, 1)
		data.teamYear = data.teamYear.map(r => (r.employee.id === 1 ? { ...r, totalOvertimeMinutes: 900 } : r))
		await transferSelected(wrapper)
		expect(calls.filter(([name]) => name === 'lock').map(([, id]) => id)).toEqual([78])
		expect(dialogs.showError).toHaveBeenCalledTimes(1)
		expect(dialogs.showError.mock.calls[0][0]).toContain('Lea Test (Der Stand hat sich geändert')
		expect(calls.some(([name, id]) => name === 'upsert' && id === 1)).toBe(false)
		expect(wrapper.vm.carryoverEmployees[0].overtimeHours).toBe(15)
	})

	it('keeps the saved draft of a skipped row and shows the new balance next to it', async () => {
		data.carryovers = [{ id: 5, employeeId: 1, overtimeHours: 14, overtimeMinutes: 840, vacationDays: 12.5, note: '', isLocked: false }]
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await selectRow(wrapper, 0)
		data.teamYear = [{ ...row, totalOvertimeMinutes: 900 }]
		await transferSelected(wrapper)
		const [emp] = wrapper.vm.carryoverEmployees
		expect([emp.overtimeHours, emp.actualOvertimeHours, emp.selected]).toEqual([14, 15, false])
		expect(calls).toEqual([])
		expect(wrapper.get('table.carryover-table').text()).toContain('ggü. Stand')
	})

	it('skips a row whose vacation balance changed', async () => {
		team()
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await selectRow(wrapper, 0)
		data.teamYear = data.teamYear.map(r => (r.employee.id === 1 ? { ...r, vacationStats: { ...r.vacationStats, remaining: 11.5 } } : r))
		await transferSelected(wrapper)
		expect(calls.filter(([name]) => name === 'lock')).toEqual([])
		expect(wrapper.vm.carryoverEmployees[0].vacationDays).toBe(11.5)
	})

	it('transfers nothing when the current balances cannot be read', async () => {
		team()
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await selectRow(wrapper, 0)
		data.teamYearError = 'offline'
		await transferSelected(wrapper)
		expect(calls.filter(([name]) => name === 'lock')).toEqual([])
		expect(dialogs.showError).toHaveBeenCalledWith('Nicht übertragen: offline')
	})

	it('tells HR that December is closed for employees after the transfer', async () => {
		team()
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await selectRow(wrapper, 0)
		await bulkButton(wrapper).trigger('click')
		expect(wrapper.get('.dialog-stub').text()).toContain(`Dezember ${new Date().getFullYear() - 1} danach nicht mehr selbst ändern`)
	})

	it('transfers nothing when the confirmation is cancelled', async () => {
		team()
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await selectRow(wrapper, 0)
		await bulkButton(wrapper).trigger('click')
		const cancel = wrapper.get('.dialog-stub').findAll('button').find(b => b.text() === 'Abbrechen')
		await cancel.trigger('click')
		await flushPromises()
		expect(calls).toEqual([])
		expect(wrapper.find('.dialog-stub').exists()).toBe(false)
		expect(rowCheckboxes(wrapper)[0].element.checked).toBe(true)
	})

	it('names forfeited vacation in the confirmation', async () => {
		team()
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await wrapper.findAll('table.carryover-table input.carryover-input')[1].setValue('10')
		await selectRow(wrapper, 0)
		await selectRow(wrapper, 1)
		await bulkButton(wrapper).trigger('click')
		const warning = wrapper.get('.dialog-stub .notecard-stub--warning').text()
		expect(warning).toContain('Lea Test: 2,5 Urlaubstage verfallen')
		expect(warning).not.toContain('Max Probe')
	})

	it('keeps the other transfers and names the row that failed', async () => {
		team()
		data.failLock = [77]
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await headerCheckbox(wrapper).setValue(true)
		await transferSelected(wrapper)

		const [lea, max] = wrapper.vm.carryoverEmployees
		expect(lea.isLocked).toBe(false)
		expect(max.isLocked).toBe(true)
		expect(rowCheckboxes(wrapper)).toHaveLength(1)
		expect(rowCheckboxes(wrapper)[0].element.checked).toBe(true)
		expect(dialogs.showSuccess).toHaveBeenCalledWith('1 Übertrag durchgeführt')
		expect(dialogs.showError).toHaveBeenCalledWith('Nicht übertragen: Lea Test (locked elsewhere)')
	})

	it('shows the forfeiture hint as a warning note card', async () => {
		data.carryovers = []
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await wrapper.findAll('table.carryover-table input.carryover-input')[1].setValue('10')
		expect(wrapper.get('.carryover-forfeit').classes()).toContain('notecard-stub--warning')
	})

	it('locks into the year the dialog was opened for, even if the year changes meanwhile', async () => {
		team()
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		const year = wrapper.vm.carryoverYear
		await headerCheckbox(wrapper).setValue(true)
		data.onUpsert = () => { wrapper.vm.carryoverYear = year - 1 }
		await transferSelected(wrapper)

		expect(calls.filter(c => c[0] === 'upsert').map(c => c[2])).toEqual([year, year])
	})

	it('starts no second run while a transfer is running', async () => {
		team()
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await headerCheckbox(wrapper).setValue(true)
		await bulkButton(wrapper).trigger('click')
		await Promise.all([wrapper.vm.transferSelectedCarryovers(), wrapper.vm.transferSelectedCarryovers()])
		await flushPromises()

		expect(calls.filter(c => c[0] === 'upsert')).toHaveLength(2)
		expect(calls.filter(c => c[0] === 'lock')).toHaveLength(2)
	})

	it('keeps the dialog content fixed while the transfer runs', async () => {
		team()
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await headerCheckbox(wrapper).setValue(true)
		await bulkButton(wrapper).trigger('click')
		let title = null
		data.onUpsert = () => { if (calls.filter(c => c[0] === 'upsert').length === 2) title = wrapper.vm.transferQueue.length }
		const confirm = wrapper.get('.dialog-stub').findAll('button').find(b => b.text() === 'Übertragen')
		await confirm.trigger('click')
		await flushPromises()
		expect(title).toBe(2)
	})

	it('keeps the selection when the same year is reloaded and clears it for another year', async () => {
		team()
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await selectRow(wrapper, 1)
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		expect(rowCheckboxes(wrapper)[1].element.checked).toBe(true)

		wrapper.vm.carryoverYear -= 1
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		expect(wrapper.vm.carryoverEmployees.some(e => e.selected)).toBe(false)
	})

	it('drops a row from the selection when its values are cleared', async () => {
		team()
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		await selectRow(wrapper, 0)
		const [ot, days] = wrapper.findAll('table.carryover-table input.carryover-input')
		await ot.setValue('0')
		await days.setValue('0')
		await days.trigger('change')
		await flushPromises()
		expect(wrapper.vm.carryoverEmployees[0].selected).toBe(false)
		expect(rowCheckboxes(wrapper)).toHaveLength(1)
	})

	it('offers no checkbox for a row without values', async () => {
		data.carryovers = []
		data.teamYear = [{ ...row, totalOvertimeMinutes: 0, paidOutMinutes: 0, carryoverMinutes: 0, months: [{ month: 1, status: 'approved', overtimeMinutes: 0 }], vacationStats: { total: 0, used: 0, remaining: 0, carryover: 0 } }]
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		expect(rowCheckboxes(wrapper)).toHaveLength(0)
		expect(bulkButton(wrapper).attributes('disabled')).toBeDefined()
	})

	it('names the toggle after the employee and its purpose', async () => {
		data.carryovers = []
		const wrapper = await mountView()
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		expect(wrapper.get('button.carryover-toggle').attributes('aria-label')).toBe('Zusammensetzung für Lea Test anzeigen')
	})
})

describe('SettingsView carryover cap (WerkPlus)', () => {
	const year = new Date().getFullYear()
	const excessRow = (wrapper) => wrapper.find('.carryover-excess')
	const choose = async (wrapper, value) => {
		await wrapper.get(`.carryover-excess input[type=radio][value=${value}]`).setValue(true)
	}
	const mountCapped = async ({ licensed = true, cap = '10' } = {}) => {
		usePermissionsStore().permissions.licensedFlags = licensed ? ['wt_carryover_cap'] : []
		const wrapper = await mountView()
		wrapper.vm.settings.carryover_cap_hours = cap
		await wrapper.vm.loadCarryovers()
		await flushPromises()
		return wrapper
	}

	beforeEach(() => {
		setActivePinia(createPinia())
		document.documentElement.lang = 'de-DE'
		const permissions = usePermissionsStore().permissions
		permissions.canManageEmployees = true
		permissions.canManageSettings = true
		calls.length = 0
		data.failLock = []
		data.teamYearError = null
		data.onUpsert = null
		dialogs.showError = vi.fn()
		dialogs.showSuccess = vi.fn()
		data.teamYear = [row]
		data.carryovers = []
		data.employees = [{ id: 1, firstName: 'Lea', lastName: 'Test' }]
	})

	it('asks about the excess above the cap and blocks the row until HR decides', async () => {
		const wrapper = await mountCapped()
		expect(excessRow(wrapper).text()).toContain('4:00 h')
		expect(excessRow(wrapper).text()).toContain('10:00 h')
		expect(rowCheckboxes(wrapper)[0].attributes('disabled')).toBeDefined()
		expect(bulkButton(wrapper).attributes('disabled')).toBeDefined()

		await choose(wrapper, 'payout')
		expect(rowCheckboxes(wrapper)[0].attributes('disabled')).toBeUndefined()
		expect(wrapper.find('.carryover-capped').text()).toBe('+10:00')
	})

	it('pays out the excess through the lock and names it in the confirmation', async () => {
		const wrapper = await mountCapped()
		await choose(wrapper, 'payout')
		await selectRow(wrapper, 0)
		await bulkButton(wrapper).trigger('click')
		expect(wrapper.get('.dialog-stub').text()).toContain('Lea Test: Überhang 4:00 h wird ausgezahlt')
		expect(wrapper.find('.carryover-forfeit-confirm').exists()).toBe(false)

		const confirm = wrapper.get('.dialog-stub').findAll('button').find(b => b.text() === 'Übertragen')
		await confirm.trigger('click')
		await flushPromises()

		expect(calls).toEqual([
			['upsert', 1, year, 840, 12.5, null],
			['lock', 77, 'payout', false],
		])
	})

	it('forfeits only with the notice in the row and the confirmation', async () => {
		const wrapper = await mountCapped()
		await choose(wrapper, 'forfeit')
		expect(excessRow(wrapper).text()).toContain('Betriebs- oder Dienstvereinbarung')
		await selectRow(wrapper, 0)
		await bulkButton(wrapper).trigger('click')
		expect(wrapper.get('.dialog-stub').text()).toContain('wird ausgebucht')
		expect(wrapper.get('.carryover-forfeit-confirm').text()).toContain('Mit „Übertragen“ bestätigst du das.')

		await transferSelected(wrapper)

		expect(calls.at(-1)).toEqual(['lock', 77, 'forfeit', true])
	})

	it('carries the full value over when the cap shall not apply', async () => {
		const wrapper = await mountCapped()
		await choose(wrapper, 'carry')
		expect(wrapper.find('.carryover-capped').exists()).toBe(false)
		await selectRow(wrapper, 0)
		await transferSelected(wrapper)

		expect(calls.at(-1)).toEqual(['lock', 77, 'carry', false])
	})

	it('locks as today below the cap, without a cap and without the flag', async () => {
		for (const options of [{ cap: '20' }, { cap: '' }, { licensed: false }]) {
			calls.length = 0
			const wrapper = await mountCapped(options)
			expect(excessRow(wrapper).exists()).toBe(false)
			await selectRow(wrapper, 0)
			await transferSelected(wrapper)
			expect(calls.at(-1)).toEqual(['lock', 77])
			wrapper.unmount()
		}
	})

	it('keeps the cap visible but locked without the flag', async () => {
		const wrapper = await mountCapped({ licensed: false, cap: '40' })
		const input = wrapper.get('#carryoverCap')
		expect(input.element.value).toBe('40')
		expect(input.attributes('disabled')).toBeDefined()
		expect(wrapper.get('.carryover-cap').text()).toContain('Die Begrenzung beim Jahresübertrag ist Teil von WerkPlus')
	})

	it('lets only settings managers change the cap', async () => {
		usePermissionsStore().permissions.canManageSettings = false
		const wrapper = await mountCapped()
		expect(wrapper.get('#carryoverCap').attributes('disabled')).toBeDefined()
	})

	it('lists forfeited hours in the breakdown', async () => {
		data.teamYear = [{ ...row, forfeitedMinutes: 90, totalOvertimeMinutes: 750 }]
		const wrapper = await mountCapped({ cap: '' })
		await wrapper.get('button.carryover-toggle').trigger('click')
		expect(wrapper.get('.carryover-breakdown').text()).toContain('Ausgebucht')
		expect(wrapper.get('.carryover-breakdown').text()).toContain('−1:30')
	})

	it('asks again after the value was changed', async () => {
		const wrapper = await mountCapped()
		await choose(wrapper, 'carry')
		const input = wrapper.get('.carryover-input')
		await input.setValue('9')
		await input.trigger('change')
		await flushPromises()
		await input.setValue('14')
		await input.trigger('change')
		await flushPromises()

		expect(excessRow(wrapper).find('input[type=radio]:checked').exists()).toBe(false)
		expect(rowCheckboxes(wrapper)[0].attributes('disabled')).toBeDefined()
	})

	it('names a forfeit when it is about to be deleted', async () => {
		const wrapper = await mountCapped({ cap: '' })
		confirmations.length = 0
		await wrapper.vm.deletePayout({ id: 3, kind: 'forfeit' })
		await wrapper.vm.deletePayout({ id: 4, kind: 'payout' })

		expect(confirmations[0][0]).toContain('Diese Ausbuchung löschen?')
		expect(confirmations[0][1]).toBe('Ausbuchung löschen')
		expect(confirmations[1][0]).toContain('Diese Auszahlung löschen?')
	})
})

describe('SettingsView input dialogs', () => {
	beforeEach(() => {
		setActivePinia(createPinia())
		usePermissionsStore().permissions.canManageEmployees = true
		calls.length = 0
		data.saveError = null
		dialogs.showError = vi.fn()
		dialogs.showSuccess = vi.fn()
		data.teamYear = [row]
		data.carryovers = []
		data.employees = [{ id: 1, firstName: 'Lea', lastName: 'Test' }]
	})

	const DIALOGS = [
		['payout', 'showPayoutModal', 'submitPayout', (vm) => {
			vm.openPayoutModal({ employeeId: 1, saldoMinutes: 600 })
			vm.payoutForm.hours = '2:30'
			vm.payoutForm.note = 'Auszahlung mit dem Gehalt'
		}],
		['cancel', 'showCancelModal', 'submitCancel', (vm) => {
			vm.openCancelModal({ carryoverId: 7, overtimeHours: 12.5, vacationDays: 3 })
			vm.cancelForm.reason = 'Zahlendreher'
		}],
		['holiday', 'showHolidayForm', 'saveHoliday', (vm) => {
			vm.openHolidayForm(null)
			vm.holidayFormData.date = new Date(2026, 5, 5)
			vm.holidayFormData.name = 'Brückentag'
		}],
	]

	it.each(DIALOGS)('saves %s once on a double click', async (name, flag, submit, fill) => {
		const { vm } = await mountView()
		fill(vm)
		vm[submit]()
		vm[submit]()
		await flushPromises()
		expect(calls.filter(([call]) => call === name)).toHaveLength(1)
		expect(vm[flag]).toBe(false)
		expect(vm.dialogSaving).toBe(false)
	})

	it.each(DIALOGS)('keeps the %s dialog open with the reason when saving fails', async (name, flag, submit, fill) => {
		data.saveError = 'Der Monat ist abgeschlossen.'
		const { vm } = await mountView()
		fill(vm)
		await vm[submit]()
		expect(vm[flag]).toBe(true)
		expect(vm.dialogError).toBe('Der Monat ist abgeschlossen.')
		expect(vm.dialogSaving).toBe(false)
	})

	it('does not replace a carryover while the hours are unreadable', async () => {
		const { vm } = await mountView()
		vm.openCancelModal({ carryoverId: 7, overtimeHours: -12.5, vacationDays: 3 })
		expect(vm.cancelForm.overtime).toBe('−12:30')
		vm.cancelForm.reason = 'Zahlendreher'
		vm.cancelForm.overtime = '12:75'
		await vm.submitCancel()
		expect(calls.filter(([call]) => call === 'cancel')).toEqual([])
		expect(vm.dialogError).toBe('Bitte gültige Stunden eingeben.')

		vm.cancelForm.overtime = '−8:20'
		await vm.submitCancel()
		expect(calls.find(([call]) => call === 'cancel')).toEqual(['cancel', 7, -500, 3, 'Zahlendreher'])
	})
})
