import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

vi.mock('../../src/services/AuditService.js', () => ({ default: { getFiltered: vi.fn() } }))
vi.mock('../../src/services/api.js', () => {
	const reply = vi.fn().mockResolvedValue({ data: [] })
	return { default: { get: reply, put: reply, post: reply, delete: reply }, handleApiError: vi.fn() }
})

const { default: AuditView } = await import('../../src/views/AuditView.vue')
const { default: AuditService } = await import('../../src/services/AuditService.js')
const { useEmployeesStore } = await import('../../src/stores/employees.ts')

const EMPLOYEES = [
	{ id: 28, userId: 'tkittel', firstName: 'Tim', lastName: 'Kittel', displayName: 'Tim Kittel' },
	{ id: 3, userId: 'hr', firstName: 'Hanna', lastName: 'Roth', displayName: 'Hanna Roth' },
]

function render(entries = []) {
	setActivePinia(createPinia())
	const store = useEmployeesStore()
	store.employees = EMPLOYEES
	store.fetchEmployees = vi.fn()
	AuditService.getFiltered.mockResolvedValue(entries)
	return mount(AuditView, {
		global: {
			config: { globalProperties: { t: (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k]) : s) } },
			stubs: {
				NcSelect: { props: ['options', 'placeholder', 'modelValue'], template: '<div class="nc-select" :data-placeholder="placeholder" />' },
				NcDateTimePicker: true,
				NcButton: { template: '<button @click="$emit(\'click\')"><slot /></button>' },
				NcEmptyContent: true,
				ShieldIcon: true,
				AuditDetailModal: true,
			},
		},
	})
}

describe('AuditView person filters', () => {
	beforeEach(() => AuditService.getFiltered.mockReset())

	it('names the author filter and offers a filter for the affected person', async () => {
		const wrapper = render()
		await flushPromises()
		const placeholders = wrapper.findAll('.nc-select').map((s) => s.attributes('data-placeholder'))

		expect(placeholders).toContain('Geändert von: alle')
		expect(placeholders).toContain('Betroffene Person: alle')
		expect(placeholders).not.toContain('Alle Mitarbeiter')
	})

	it('sends the affected employee id', async () => {
		const wrapper = render()
		await flushPromises()
		wrapper.vm.filterAffected = wrapper.vm.affectedOptions.find((o) => o.label === 'Tim Kittel')
		await wrapper.vm.load()

		expect(AuditService.getFiltered).toHaveBeenLastCalledWith(expect.objectContaining({ employeeId: 28, userId: '' }))
	})

	it('shows whom an entry is about', async () => {
		const wrapper = render([
			{ id: 1, userId: 'hr', action: 'update', entityType: 'employee', entityId: 28, oldValues: { isActive: 1 }, newValues: { isActive: 0 }, createdAt: '2026-11-03T09:00:00+00:00' },
			{ id: 2, userId: 'hr', action: 'delete', entityType: 'work_schedule', entityId: 7, oldValues: { employeeId: 28, mondayHours: 0 }, newValues: null, createdAt: '2026-11-03T09:00:00+00:00' },
			{ id: 3, userId: 'hr', action: 'update', entityType: 'setting', entityId: null, oldValues: { a: 1 }, newValues: { a: 2 }, createdAt: '2026-11-03T09:00:00+00:00' },
		])
		await flushPromises()
		const rows = wrapper.findAll('tbody tr')

		expect(rows[0].text()).toContain('Tim Kittel')
		expect(rows[1].text()).toContain('Tim Kittel')
		expect(rows[2].text()).not.toContain('Tim Kittel')
	})
})
