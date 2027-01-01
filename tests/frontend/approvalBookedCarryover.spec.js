import { describe, it, expect, vi, beforeEach } from 'vitest'
import { shallowMount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

const REQUEST = {
	id: 7,
	employeeId: 1,
	employeeName: 'Anna Beispiel',
	employeeUserId: 'anna',
	type: 'vacation',
	startDate: '2026-12-28',
	endDate: '2026-12-28',
	days: 1,
	note: '',
	createdAt: '2027-01-10',
	bookedCarryoverYear: 2027,
}

const get = vi.fn()

vi.mock('../../src/services/api.js', () => ({
	default: { get, post: vi.fn(), put: vi.fn(), delete: vi.fn() },
	handleApiError: (error) => { throw error },
}))
vi.mock('@nextcloud/dialogs', () => ({ showSuccess: vi.fn(), showError: vi.fn() }))

const t = (app, text, params = {}) => text.replace(/\{(\w+)\}/g, (match, key) => params[key] ?? match)
vi.stubGlobal('t', t)

const { default: ApprovalOverviewView } = await import('../../src/views/ApprovalOverviewView.vue')
const { usePermissionsStore } = await import('../../src/stores/permissions.ts')

const NcButton = { template: '<button class="nc-button"><slot /></button>' }

async function render(request, isHr) {
	get.mockImplementation((url) => Promise.resolve({ data: url === '/absences/pending' ? [request] : [] }))
	setActivePinia(createPinia())
	usePermissionsStore().permissions.canManageEmployees = isHr
	const wrapper = shallowMount(ApprovalOverviewView, {
		global: { config: { globalProperties: { t } }, stubs: { NcButton } },
	})
	await flushPromises()
	return wrapper
}
const buttons = (wrapper) => wrapper.findAll('td.actions-col .nc-button').map(b => b.text())

describe('Antrag aus einem Jahr mit durchgeführtem Übertrag', () => {
	beforeEach(() => vi.clearAllMocks())

	it('lässt Vorgesetzte nur ablehnen und sagt warum', async () => {
		const wrapper = await render(REQUEST, false)
		expect(buttons(wrapper)).toEqual(['Ablehnen'])
		expect(wrapper.find('td.detail').text()).toContain('Genehmigen kann nur noch HR oder Admin.')
	})

	it('erinnert HR an die Korrektur des Übertrags', async () => {
		const wrapper = await render(REQUEST, true)
		expect(buttons(wrapper)).toEqual(['Genehmigen', 'Ablehnen'])
		expect(wrapper.find('td.detail').text()).toContain('Nach dem Genehmigen bitte unter Jahresübertrag die Werte korrigieren.')
	})

	it('zeigt ohne durchgeführten Übertrag keinen Hinweis', async () => {
		const wrapper = await render({ ...REQUEST, bookedCarryoverYear: null }, false)
		expect(buttons(wrapper)).toEqual(['Genehmigen', 'Ablehnen'])
		expect(wrapper.find('td.detail').text()).not.toContain('Übertrag')
	})
})
