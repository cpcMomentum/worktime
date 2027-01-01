import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }))
vi.mock('../../src/services/api.js', () => ({ default: api, handleApiError: (e) => { throw e } }))

const { default: EmployeeList } = await import('../../src/components/EmployeeList.vue')
const { useEmployeesStore } = await import('../../src/stores/employees.ts')
const { DELETION_REASONS } = await import('../../src/utils/deletionReasons.js')

const t = (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : s)
const n = (app, one, many, count, vars) => t(app, (count === 1 ? one : many).replace('%n', count), vars)
const person = { id: 7, fullName: 'Jane Doe', isActive: 1 }
const request = { id: 3, employeeId: 7, reason: 'retention_over', requestedByName: 'Hanna', requestedAt: '2027-01-01T12:00:00+00:00', dueAt: '2027-01-31T12:00:00+00:00', canConfirm: true }
const impact = { counts: { timeEntries: 12 }, deputyFor: [], supervisorOf: [], immediate: false, suggestedYears: 8, archivePath: '/Archiv', recentYears: [{ year: 2027, count: 2 }, { year: 2026, count: 10 }] }

async function render({ requests = [], fail = false, ...changes } = {}) {
	api.get.mockImplementation((url) => fail && url.endsWith('deletion-impact') ? Promise.reject(new Error('x')) : Promise.resolve({ data: url.endsWith('deletion-impact') ? { ...impact, ...changes } : url.endsWith('deletion-requests') ? requests : [] }))
	setActivePinia(createPinia())
	useEmployeesStore().employees = [person]
	const wrapper = mount(EmployeeList, {
		props: { employees: [person] },
		global: {
			config: { globalProperties: { t, n } },
			stubs: {
				NcModal: { template: '<div class="modal"><slot /></div>' },
				NcButton: { props: ['disabled'], emits: ['click'], template: '<button :disabled="disabled" @click="$emit(\'click\')"><slot /></button>' },
				NcNoteCard: { template: '<div><slot /></div>' },
				NcSelect: { name: 'NcSelect', props: ['modelValue', 'options'], emits: ['update:modelValue'], template: '<div />' },
				NcEmptyContent: true,
				InfoIcon: true,
			},
		},
	})
	await flushPromises()
	await wrapper.find('[aria-label="Löschen"], [aria-label="Löschantrag ansehen"]').trigger('click')
	await flushPromises()
	return wrapper
}
const button = (wrapper, text) => wrapper.findAll('.modal button').find((b) => b.text() === text)

beforeEach(() => vi.clearAllMocks())

describe('deleting an employee', () => {
	it('offers the reasons the server knows', () => {
		const php = readFileSync(join(__dirname, '../../lib/Db/DeletionRequest.php'), 'utf8')
		expect([...php.match(/REASONS = \[(.*)\]/)[1].matchAll(/'(\w+)'/g)].map((m) => m[1])).toEqual(DELETION_REASONS)
	})

	it('files a request with a reason and marks the person', async () => {
		const wrapper = await render()
		expect(wrapper.text()).toContain('12 Datensätze sind jünger als 8 Jahre (2027: 2, 2026: 10).')
		expect(wrapper.text()).toContain('/Archiv')
		expect(button(wrapper, 'Löschung beantragen').attributes('disabled')).toBeDefined()

		const select = wrapper.findComponent({ name: 'NcSelect' })
		await select.vm.$emit('update:modelValue', select.props('options')[0])
		api.delete.mockResolvedValue({ data: { status: 'requested', request } })
		await button(wrapper, 'Löschung beantragen').trigger('click')
		await flushPromises()

		expect(api.delete).toHaveBeenCalledWith('/employees/7', { data: { reason: 'retention_over' } })
		expect(wrapper.find('.modal').exists()).toBe(false)
		expect(wrapper.text()).toContain('Löschung am 01/31/2027')
		expect(useEmployeesStore().employees).toHaveLength(1)
	})

	it('deletes someone without data at once', async () => {
		const wrapper = await render({ immediate: true, recentYears: [], counts: {} })
		expect(wrapper.findComponent({ name: 'NcSelect' }).exists()).toBe(false)
		api.delete.mockResolvedValue({ data: { status: 'deleted' } })
		await button(wrapper, 'Löschen').trigger('click')
		await flushPromises()
		expect(useEmployeesStore().employees).toEqual([])
	})

	it('lets a second person confirm', async () => {
		const wrapper = await render({ requests: [request] })
		api.post.mockResolvedValue({})
		await button(wrapper, 'Jetzt endgültig löschen').trigger('click')
		await flushPromises()
		expect(api.post).toHaveBeenCalledWith('/employees/deletion-requests/3/confirm')
		expect(useEmployeesStore().employees).toEqual([])
	})

	it('lets the requester only withdraw', async () => {
		const wrapper = await render({ requests: [{ ...request, canConfirm: false }] })
		expect(button(wrapper, 'Jetzt endgültig löschen')).toBeUndefined()
		api.delete.mockResolvedValue({})
		await button(wrapper, 'Antrag widerrufen').trigger('click')
		await flushPromises()
		expect(api.delete).toHaveBeenCalledWith('/employees/deletion-requests/3')
		expect(useEmployeesStore().deletionRequests).toEqual([])
		expect(useEmployeesStore().employees).toHaveLength(1)
	})

	it('asks for a reason when data came in while the dialog was open', async () => {
		const wrapper = await render({ immediate: true, recentYears: [], counts: {} })
		api.get.mockResolvedValue({ data: impact })
		api.delete.mockRejectedValue(new Error('Bitte einen Grund für die Löschung auswählen.'))
		await button(wrapper, 'Löschen').trigger('click')
		await flushPromises()
		expect(wrapper.findComponent({ name: 'NcSelect' }).exists()).toBe(true)
		expect(wrapper.find('.modal').text()).toContain('Bitte einen Grund')
	})

	it('allows only withdrawing when the preview cannot be loaded', async () => {
		const wrapper = await render({ requests: [request], fail: true })
		expect(button(wrapper, 'Jetzt endgültig löschen').attributes('disabled')).toBeDefined()
		expect(button(wrapper, 'Antrag widerrufen').attributes('disabled')).toBeUndefined()
	})

	it('keeps the dialog open when the server refuses', async () => {
		const wrapper = await render({ requests: [request] })
		api.post.mockRejectedValue(new Error('Dieser Löschantrag besteht nicht mehr.'))
		await button(wrapper, 'Jetzt endgültig löschen').trigger('click')
		await flushPromises()
		expect(wrapper.find('.modal').text()).toContain('Dieser Löschantrag besteht nicht mehr.')
		expect(useEmployeesStore().employees).toHaveLength(1)
	})
})
