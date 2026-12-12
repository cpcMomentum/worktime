import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

const settingsService = vi.hoisted(() => ({
	getAll: vi.fn(),
	update: vi.fn().mockResolvedValue({}),
}))
vi.mock('../../src/services/SettingsService.js', () => ({ default: settingsService }))
vi.mock('../../src/services/api.js', () => {
	const reply = vi.fn().mockResolvedValue({ data: [] })
	return { default: { get: reply, put: reply, post: reply, delete: reply }, handleApiError: vi.fn() }
})
vi.mock('../../src/services/HolidayService.js', () => ({ default: new Proxy({}, { get: () => vi.fn().mockResolvedValue([]) }) }))
vi.mock('../../src/services/EmployeeService.js', () => ({ default: new Proxy({}, { get: () => vi.fn().mockResolvedValue([]) }) }))
vi.mock('../../src/utils/errorHandler.js', () => ({
	showSuccessMessage: vi.fn(),
	showErrorMessage: vi.fn(),
	confirmAction: vi.fn(),
}))

const { default: SettingsView } = await import('../../src/views/SettingsView.vue')
const { usePermissionsStore } = await import('../../src/stores/permissions.ts')

const RadioStub = {
	props: ['modelValue', 'value', 'type', 'name'],
	emits: ['update:modelValue'],
	template: '<label><input :type="type || \'checkbox\'" :name="name" :value="value" :checked="type === \'radio\' ? modelValue === value : !!modelValue" @change="$emit(\'update:modelValue\', type === \'radio\' ? value : !modelValue)"><slot /></label>',
}

async function render(settings) {
	setActivePinia(createPinia())
	usePermissionsStore().permissions.canManageSettings = true
	settingsService.getAll.mockResolvedValue(settings)
	const wrapper = mount(SettingsView, {
		global: {
			config: { globalProperties: { t: (app, s, vars) => s.replace(/\{(\w+)\}/g, (m, k) => vars?.[k] ?? m) } },
			stubs: {
				NcCheckboxRadioSwitch: RadioStub,
				SettingsCard: { template: '<section><slot /></section>' },
				InfoIcon: { template: '<span class="info"><slot /></span>' },
				SettingsNav: true,
				NcSelect: true,
				NcModal: true,
				NcButton: true,
				NcLoadingIcon: true,
				NcDateTimePicker: true,
				NcEmptyContent: true,
				EmployeeForm: true,
				EmployeeList: true,
				BetriebsferienSettings: true,
				ProjectForm: true,
				ProjectList: true,
				DepartmentForm: true,
				DepartmentList: true,
				WerkPlusSettings: true,
				WerkPlusUnlockLink: true,
			},
		},
	})
	await flushPromises()
	return wrapper
}

describe('SettingsView vacation settings', () => {
	beforeEach(() => {
		settingsService.update.mockClear()
	})

	it('saves each rounding mode under vacation_rounding', async () => {
		const wrapper = await render({ vacation_rounding: 'up' })
		for (const mode of ['half', 'none', 'up']) {
			await wrapper.get(`input[name="vacation-rounding"][value="${mode}"]`).setValue()
			await flushPromises()
			expect(settingsService.update).toHaveBeenLastCalledWith('vacation_rounding', mode)
		}
	})

	it('names the start year of the new rules in both hints', async () => {
		const wrapper = await render({ vacation_rules_from_year: '2025' })
		const hints = wrapper.findAll('.info').filter((h) => h.text().includes('Gilt für alle Jahre ab'))
		expect(hints).toHaveLength(2)
		hints.forEach((h) => expect(h.text()).toContain('Gilt für alle Jahre ab 2025.'))
	})

	it('names the current year when no start year is set', async () => {
		const wrapper = await render({})
		const year = String(new Date().getFullYear())
		expect(wrapper.text()).toContain(`Gilt für alle Jahre ab ${year}.`)
	})
})
