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

function render({ isCentral, canManageEmployees, status = 'approved' }) {
	setActivePinia(createPinia())
	const store = usePermissionsStore()
	store.permissions = { ...store.permissions, canManageEmployees }
	return mount(AbsenceRow, {
		props: {
			absence: {
				id: 1,
				type: 'vacation',
				status,
				startDate: '2026-12-24',
				endDate: '2026-12-31',
				days: 5,
				note: '',
				isCentral,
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
