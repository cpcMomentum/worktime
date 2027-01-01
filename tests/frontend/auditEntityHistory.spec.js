import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

vi.mock('../../src/services/AuditService.js', () => ({ default: { getFiltered: vi.fn() } }))
vi.mock('../../src/services/api.js', () => {
	const reply = vi.fn().mockResolvedValue({ data: [] })
	return { default: { get: reply, put: reply, post: reply, delete: reply }, handleApiError: vi.fn() }
})

vi.mock('../../src/utils/errorHandler.js', () => ({ showErrorMessage: vi.fn() }))

const { showErrorMessage } = await import('../../src/utils/errorHandler.js')
const { default: AuditView } = await import('../../src/views/AuditView.vue')
const { default: AuditService } = await import('../../src/services/AuditService.js')
const { useEmployeesStore } = await import('../../src/stores/employees.ts')

const AT = '2026-12-03T09:00:00+00:00'
const CANCELLED = { id: 9, userId: 'hr', action: 'cancel', entityType: 'absence', entityId: 42, oldValues: { employeeId: 28 }, newValues: { employeeId: 28 }, createdAt: AT }
const CREATED = { id: 1, userId: 'tkittel', action: 'create', entityType: 'absence', entityId: 42, oldValues: null, newValues: { employeeId: 28 }, createdAt: '2026-03-03T09:00:00+00:00' }
const OTHER = { ...CANCELLED, id: 10, entityId: 43 }
const SETTING = { id: 5, userId: 'hr', action: 'update', entityType: 'setting', entityId: null, oldValues: { a: 1 }, newValues: { a: 2 }, createdAt: AT }

function render() {
	setActivePinia(createPinia())
	const store = useEmployeesStore()
	store.employees = [{ id: 28, userId: 'tkittel', displayName: 'Tim Kittel' }]
	store.fetchEmployees = vi.fn()
	return mount(AuditView, {
		attachTo: document.body,
		global: {
			config: { globalProperties: { t: (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k]) : s) } },
			stubs: {
				NcSelect: true,
				NcDateTimePicker: true,
				NcButton: { template: '<button><slot /></button>' },
				NcEmptyContent: { props: ['name'], template: '<div class="empty-stub">{{ name }}</div>' },
				ShieldIcon: true,
				AuditDetailModal: { template: '<div class="detail-stub" />' },
			},
		},
	})
}

async function openHistory() {
	AuditService.getFiltered.mockResolvedValueOnce([OTHER, CANCELLED, SETTING])
	const wrapper = render()
	await flushPromises()
	wrapper.vm.filterFrom = new Date(2026, 11, 1)
	AuditService.getFiltered.mockResolvedValueOnce([CANCELLED, CREATED])
	await wrapper.findAll('.entity-link')[1].trigger('click')
	await flushPromises()
	return wrapper
}

describe('AuditView record history', () => {
	beforeEach(() => {
		AuditService.getFiltered.mockReset()
		showErrorMessage.mockReset()
		document.body.innerHTML = ''
	})

	it('loads every entry of the record, whatever filters are set', async () => {
		const wrapper = await openHistory()

		expect(AuditService.getFiltered).toHaveBeenLastCalledWith({ entityType: 'absence', entityId: 42, limit: 500 })
		expect(wrapper.findAll('tbody tr')).toHaveLength(2)
		expect(wrapper.find('.history-title').text()).toContain('Abwesenheit 42')
		expect(wrapper.find('.history-title').text()).toContain('Tim Kittel')
		expect(wrapper.find('.view-toolbar').exists()).toBe(false)
		expect(document.activeElement).toBe(wrapper.find('.history-title').element)
	})

	it('does not open the details as well', async () => {
		const wrapper = await openHistory()

		expect(wrapper.find('.detail-stub').exists()).toBe(false)
		await wrapper.find('tbody tr').trigger('click')
		expect(wrapper.find('.detail-stub').exists()).toBe(true)
	})

	it('keeps Enter and Space on the ID away from the row', async () => {
		AuditService.getFiltered.mockResolvedValue([CANCELLED])
		const wrapper = render()
		await flushPromises()
		for (const key of ['enter', 'space']) {
			const event = new KeyboardEvent('keydown', { key: key === 'enter' ? 'Enter' : ' ', code: key, bubbles: true, cancelable: true })
			wrapper.find('.entity-link').element.dispatchEvent(event)
			await flushPromises()
			expect(event.defaultPrevented).toBe(false)
			expect(wrapper.find('.detail-stub').exists()).toBe(false)
		}
	})

	it('returns to the same list, filters and position', async () => {
		const wrapper = await openHistory()
		const requests = AuditService.getFiltered.mock.calls.length
		await wrapper.find('.history-bar button').trigger('click')
		await flushPromises()

		expect(AuditService.getFiltered.mock.calls).toHaveLength(requests)
		expect(wrapper.vm.filterFrom).toEqual(new Date(2026, 11, 1))
		expect(wrapper.findAll('tbody tr')).toHaveLength(3)
		expect(wrapper.text()).toContain('Einstellung')
		expect(document.activeElement).toBe(wrapper.findAll('.entity-link')[1].element)
		expect(wrapper.find('.history-bar').exists()).toBe(false)
		expect(wrapper.find('.view-toolbar').exists()).toBe(true)
	})

	it('offers no history for entries without a record ID', async () => {
		AuditService.getFiltered.mockResolvedValue([SETTING])
		const wrapper = render()
		await flushPromises()

		expect(wrapper.find('.entity-link').exists()).toBe(false)
	})

	it('ignores a slower answer to an earlier request', async () => {
		AuditService.getFiltered.mockResolvedValueOnce([CANCELLED])
		const wrapper = render()
		await flushPromises()
		let answerHistory
		AuditService.getFiltered.mockReturnValueOnce(new Promise((resolve) => { answerHistory = resolve }))
		await wrapper.find('.entity-link').trigger('click')
		await wrapper.find('.history-bar button').trigger('click')
		await flushPromises()
		answerHistory([CANCELLED, CREATED])
		await flushPromises()

		expect(wrapper.findAll('tbody tr')).toHaveLength(1)
		expect(wrapper.find('.loading-hint').exists()).toBe(false)
	})

	it('says so when the history cannot be loaded', async () => {
		AuditService.getFiltered.mockResolvedValueOnce([CANCELLED])
		const wrapper = render()
		await flushPromises()
		AuditService.getFiltered.mockRejectedValueOnce(new Error('offline'))
		await wrapper.find('.entity-link').trigger('click')
		await flushPromises()

		expect(showErrorMessage).toHaveBeenCalledWith('offline')
		expect(wrapper.find('.loading-hint').exists()).toBe(false)
		expect(wrapper.find('.empty-stub').text()).toBe('Fehler beim Laden')
	})

	it('stays quiet when an abandoned request fails', async () => {
		AuditService.getFiltered.mockResolvedValueOnce([CANCELLED])
		const wrapper = render()
		await flushPromises()
		let failHistory
		AuditService.getFiltered.mockReturnValueOnce(new Promise((resolve, reject) => { failHistory = reject }))
		await wrapper.find('.entity-link').trigger('click')
		await wrapper.find('.history-bar button').trigger('click')
		failHistory(new Error('offline'))
		await flushPromises()

		expect(showErrorMessage).not.toHaveBeenCalled()
		expect(wrapper.findAll('tbody tr')).toHaveLength(1)
	})

	it('says when the history is cut off', async () => {
		AuditService.getFiltered.mockResolvedValueOnce([CANCELLED])
		const wrapper = render()
		await flushPromises()
		AuditService.getFiltered.mockResolvedValueOnce(Array.from({ length: 500 }, (_, i) => ({ ...CANCELLED, id: i + 1 })))
		await wrapper.find('.entity-link').trigger('click')
		await flushPromises()

		expect(wrapper.find('.limit-hint').text()).toBe('Es werden nur die neuesten 500 Einträge angezeigt.')
	})
})
