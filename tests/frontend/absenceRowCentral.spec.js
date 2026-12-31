import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

vi.mock('../../src/services/api.js', () => {
	const reply = vi.fn().mockResolvedValue({ data: {} })
	return { default: { get: reply, put: reply, post: reply, delete: reply }, handleApiError: vi.fn() }
})

const { default: AbsenceRow } = await import('../../src/components/AbsenceRow.vue')
const { usePermissionsStore } = await import('../../src/stores/permissions.ts')

const HINT = 'Zentral eingetragen'

function render({ isCentral = false, canManageEmployees, status = 'approved', type = 'vacation', startDate = '2099-12-24', hrOnly = false, originalStart = null, approvedAbsencesHrOnly = false }) {
	setActivePinia(createPinia())
	const store = usePermissionsStore()
	store.permissions = { ...store.permissions, canManageEmployees }
	store.setApprovedAbsencesHrOnly(approvedAbsencesHrOnly)
	return mount(AbsenceRow, {
		props: {
			absence: {
				id: 1,
				type,
				status,
				startDate,
				endDate: '2099-12-31',
				days: 5,
				note: '',
				isCentral,
				hrOnly,
				originalStart,
			},
			absenceTypes: { vacation: 'Urlaub' },
		},
		global: {
			config: { globalProperties: { t: (app, s) => s } },
			stubs: { NcButton: { template: '<button class="nc-button"><slot /></button>' } },
		},
	})
}

describe('AbsenceRow zentrale Einträge', () => {
	it('zeigt Mitarbeitenden ohne HR-Recht keine Knöpfe, sondern den Hinweis', () => {
		const wrapper = render({ isCentral: true, canManageEmployees: false })
		expect(wrapper.findAll('.nc-button')).toHaveLength(0)
		expect(wrapper.text()).toContain(HINT)
	})

	it('lässt HR und Admin die Knöpfe', () => {
		const wrapper = render({ isCentral: true, canManageEmployees: true })
		expect(wrapper.findAll('.nc-button')).toHaveLength(2)
		expect(wrapper.text()).not.toContain(HINT)
	})

	it('lässt Mitarbeitenden bei eigenen Einträgen die Knöpfe', () => {
		const wrapper = render({ isCentral: false, canManageEmployees: false })
		expect(wrapper.findAll('.nc-button')).toHaveLength(2)
		expect(wrapper.text()).not.toContain(HINT)
	})

	it('zeigt bei stornierten zentralen Einträgen keinen Hinweis', () => {
		const wrapper = render({ isCentral: true, canManageEmployees: false, status: 'cancelled' })
		expect(wrapper.findAll('.nc-button')).toHaveLength(0)
		expect(wrapper.text()).not.toContain(HINT)
	})
})

describe('AbsenceRow begonnene und gekürzte Abwesenheiten', () => {
	const HR_HINT = 'Änderung nur durch HR'
	const started = { startDate: '2020-01-06' }
	const buttons = (options) => render(options).findAll('.nc-button').length

	it('zeigt Mitarbeitenden bei begonnenem genehmigtem Urlaub keine Knöpfe, sondern den Hinweis', () => {
		const wrapper = render({ ...started, canManageEmployees: false })
		expect(wrapper.findAll('.nc-button')).toHaveLength(0)
		expect(wrapper.text()).toContain(HR_HINT)
	})

	it('sperrt ab dem ersten Tag', () => {
		const now = new Date()
		const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-')
		expect(buttons({ startDate: today, canManageEmployees: false })).toBe(0)
	})

	it('lässt HR, künftigen Urlaub, offene Anträge und Krankmeldungen frei', () => {
		expect(buttons({ ...started, canManageEmployees: true })).toBe(2)
		expect(buttons({ canManageEmployees: false })).toBe(2)
		expect(buttons({ ...started, canManageEmployees: false, status: 'pending' })).toBe(2)
		expect(buttons({ ...started, canManageEmployees: false, type: 'sick' })).toBe(2)
		expect(buttons({ ...started, canManageEmployees: false, type: 'child_sick' })).toBe(2)
	})

	it('sperrt den künftigen Rest eines begonnenen Urlaubs', () => {
		expect(buttons({ canManageEmployees: false, originalStart: '2020-01-06' })).toBe(0)
		expect(buttons({ canManageEmployees: false, originalStart: '2099-12-01' })).toBe(2)
		expect(buttons({ canManageEmployees: true, originalStart: '2020-01-06' })).toBe(2)
	})

	it('lässt bei einer Krankmeldung, die Urlaub gekürzt hat, nur das Bearbeiten zu', () => {
		const wrapper = render({ ...started, canManageEmployees: false, type: 'sick', hrOnly: true })
		expect(wrapper.findAll('.nc-button')).toHaveLength(1)
		expect(wrapper.find('[aria-label="Bearbeiten"]').exists()).toBe(true)
		expect(buttons({ ...started, canManageEmployees: true, type: 'sick', hrOnly: true })).toBe(2)
	})
})

describe('AbsenceRow, wenn nur HR genehmigte Abwesenheiten ändern darf', () => {
	const buttons = (options) => render({ approvedAbsencesHrOnly: true, canManageEmployees: false, ...options }).findAll('.nc-button').length

	it('sperrt künftigen genehmigten Urlaub mit Hinweis', () => {
		const wrapper = render({ approvedAbsencesHrOnly: true, canManageEmployees: false })
		expect(wrapper.findAll('.nc-button')).toHaveLength(0)
		expect(wrapper.text()).toContain('Änderung nur durch HR')
	})

	it('lässt offene Anträge, Krankmeldungen und HR unberührt', () => {
		expect(buttons({ status: 'pending' })).toBe(2)
		expect(buttons({ type: 'sick' })).toBe(2)
		expect(buttons({ canManageEmployees: true })).toBe(2)
	})
})
