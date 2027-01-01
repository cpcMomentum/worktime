import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

vi.mock('../../src/services/api.js', () => {
	const reply = vi.fn().mockResolvedValue({ data: {} })
	return { default: { get: reply, put: reply, post: reply, delete: reply }, handleApiError: vi.fn() }
})

const { default: AbsenceRow } = await import('../../src/components/AbsenceRow.vue')
const { usePermissionsStore } = await import('../../src/stores/permissions.ts')

const TYPES = { vacation: 'Urlaub', sick: 'Krank', paid_release: 'Bezahlte Freistellung', company_closure: 'Betriebsschließung' }

function render({ canManageEmployees, mode = 'create', absence = null, hourlySickEnabled = false }) {
	setActivePinia(createPinia())
	const store = usePermissionsStore()
	store.permissions = { ...store.permissions, canManageEmployees }
	return mount(AbsenceRow, {
		props: { absence, mode, absenceTypes: TYPES, employeeId: 1, hourlySickEnabled },
		global: {
			config: { globalProperties: { t: (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k]) : s) } },
			stubs: {
				NcButton: { template: '<button class="nc-button" @click="$emit(\'click\')"><slot /></button>' },
				NcDateTimePicker: { template: '<div class="picker" />' },
				NcSelect: { props: ['options', 'modelValue'], template: '<div class="nc-select" />' },
			},
		},
	})
}

const optionLabels = (wrapper) => wrapper.vm.typeOptions.map((o) => o.id)

describe('AbsenceRow Bezahlte Freistellung', () => {
	it('bietet Mitarbeitenden die Art nicht an', () => {
		expect(optionLabels(render({ canManageEmployees: false }))).not.toContain('paid_release')
	})

	it('bietet HR und Admin die Art an, die Betriebsschließung bleibt verborgen', () => {
		const ids = optionLabels(render({ canManageEmployees: true }))
		expect(ids).toContain('paid_release')
		expect(ids).not.toContain('company_closure')
	})

	it('zeigt die Dauer eines gespeicherten Eintrags als Stunden und Minuten', () => {
		const wrapper = render({
			canManageEmployees: true,
			mode: 'view',
			absence: { id: 1, type: 'paid_release', status: 'approved', startDate: '2026-12-22', endDate: '2026-12-22', days: 0.32, absenceMinutes: 135, note: '', isCentral: true },
		})
		expect(wrapper.text()).toContain('2:15')
	})

	it('sendet die Dauer als Minuten beim Speichern', async () => {
		const wrapper = render({
			canManageEmployees: true,
			mode: 'edit',
			absence: { id: 1, type: 'paid_release', status: 'approved', startDate: '2026-12-22', endDate: '2026-12-22', days: 0.32, absenceMinutes: 135, note: '', scope: 1, isCentral: true },
		})
		const input = wrapper.find('input.duration-input')
		expect(input.element.value).toBe('2:15')
		await input.setValue('1:30')
		await wrapper.find('button.nc-button').trigger('click')
		const [payload] = wrapper.emitted('save')[0]
		expect(payload.data).toMatchObject({ type: 'paid_release', absenceMinutes: 90, scope: 1 })
	})

	it('speichert ohne Dauer einen ganzen Tag', async () => {
		const wrapper = render({
			canManageEmployees: true,
			mode: 'edit',
			absence: { id: 1, type: 'paid_release', status: 'approved', startDate: '2026-12-22', endDate: '2026-12-22', days: 1, absenceMinutes: null, note: '', scope: 1, isCentral: true },
		})
		await wrapper.find('button.nc-button').trigger('click')
		const [payload] = wrapper.emitted('save')[0]
		expect(payload.data.absenceMinutes).toBeUndefined()
	})

	it.each([['2:15', 135], ['2,25', 135], ['', undefined]])('sendet Krank-Stunden %s als Minuten', async (text, minutes) => {
		const wrapper = render({
			canManageEmployees: true,
			hourlySickEnabled: true,
			mode: 'edit',
			absence: { id: 1, type: 'sick', status: 'approved', startDate: '2026-12-22', endDate: '2026-12-22', days: 1, absenceMinutes: 90, note: '', scope: 1 },
		})
		const input = wrapper.find('input.duration-input')
		expect(input.element.value).toBe('1:30')
		// The numeric keypad of iPhones has neither a colon nor a comma.
		expect(input.attributes('inputmode')).toBeUndefined()
		await input.setValue(text)
		await wrapper.find('button.nc-button').trigger('click')
		expect(wrapper.emitted('save')[0][0].data.absenceMinutes).toBe(minutes)
	})
})
