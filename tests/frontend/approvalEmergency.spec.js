import { describe, it, expect, vi, beforeEach } from 'vitest'
import { shallowMount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

const PENDING = {
	id: 9,
	employeeId: 1,
	employeeName: 'Anna Beispiel',
	employeeUserId: 'anna',
	date: '2026-12-28',
	startTime: '09:00',
	endTime: '12:00',
	breakMinutes: 15,
	workMinutes: 165,
	description: 'Server aus',
}

const get = vi.fn()
const post = vi.fn()
const showError = vi.fn()

vi.mock('../../src/services/api.js', () => ({
	default: { get, post, put: vi.fn(), delete: vi.fn() },
	handleApiError: (error) => { throw error },
}))
vi.mock('@nextcloud/dialogs', () => ({ showSuccess: vi.fn(), showError }))

const t = (app, text, params = {}) => text.replace(/\{(\w+)\}/g, (match, key) => params[key] ?? match)
vi.stubGlobal('t', t)

const { default: ApprovalOverviewView } = await import('../../src/views/ApprovalOverviewView.vue')

const NcButton = { template: '<button class="nc-button" @click="$emit(\'click\')"><slot /></button>', emits: ['click'] }

async function render(pending = PENDING) {
	get.mockImplementation((url) => Promise.resolve({ data: url === '/time-entries/pending-emergency' ? [pending] : [] }))
	setActivePinia(createPinia())
	const wrapper = shallowMount(ApprovalOverviewView, {
		global: { config: { globalProperties: { t } }, stubs: { NcButton } },
	})
	await flushPromises()
	return wrapper
}

const listCalls = () => get.mock.calls.filter(([url]) => url === '/time-entries/pending-emergency').length

describe('Notarbeit in der Genehmigungsliste', () => {
	beforeEach(() => vi.clearAllMocks())

	it('zeigt Beginn, Ende und Pause', async () => {
		const text = (await render()).find('td.detail').text()
		expect(text).toContain('09:00 – 12:00')
		expect(text).toContain('15 Min Pause')
	})

	it('lässt die Pause weg, wenn es keine gab', async () => {
		const text = (await render({ ...PENDING, breakMinutes: 0 })).find('td.detail').text()
		expect(text).toContain('09:00 – 12:00')
		expect(text).not.toContain('Pause')
	})

	it('schickt beim Genehmigen die angezeigten Zeiten mit', async () => {
		post.mockResolvedValue({ data: {} })
		const wrapper = await render()
		await wrapper.find('td.actions-col .nc-button').trigger('click')
		await flushPromises()
		expect(post).toHaveBeenCalledWith('/time-entries/9/approve-emergency', {
			date: '2026-12-28',
			startTime: '09:00',
			endTime: '12:00',
			breakMinutes: 15,
		})
	})

	it('lädt die Liste neu, wenn der Server ablehnt', async () => {
		post.mockRejectedValue(new Error('inzwischen geändert'))
		const wrapper = await render()
		const before = listCalls()
		await wrapper.find('td.actions-col .nc-button').trigger('click')
		await flushPromises()
		expect(showError).toHaveBeenCalledWith('inzwischen geändert')
		expect(listCalls()).toBe(before + 1)
	})
})
