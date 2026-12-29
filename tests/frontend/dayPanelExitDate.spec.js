import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

const { nullStub, buttonStub } = vi.hoisted(() => ({
	nullStub: () => ({ default: { render: () => null } }),
	buttonStub: async () => {
		const { h } = await import('vue')
		return { default: { render() { return h('button', this.$slots.default?.()) } } }
	},
}))

vi.mock('@nextcloud/vue/components/NcButton', buttonStub)
vi.mock('@nextcloud/dialogs', () => ({ showSuccess: vi.fn(), showError: vi.fn() }))
vi.mock('../../src/components/TimeEntryForm.vue', nullStub)
vi.mock('../../src/components/CorrectionReasonModal.vue', nullStub)
vi.mock('../../src/services/api.js', () => ({ default: {}, handleApiError: (e) => { throw e } }))

const { default: DayDetailPanel } = await import('../../src/components/DayDetailPanel.vue')
const { useEmployeesStore } = await import('../../src/stores/employees.ts')
const { usePermissionsStore } = await import('../../src/stores/permissions.ts')

const t = (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : s)
const entry = { id: 1, startTime: '08:00', endTime: '12:00', breakMinutes: 0, workMinutes: 240 }

function panel(date) {
	const wrapper = mount(DayDetailPanel, {
		props: { day: { date, entries: [entry] } },
		global: { mocks: { t, $t: t } },
	})
	return {
		add: wrapper.find('.dp-add').exists(),
		edit: wrapper.find('[aria-label="Bearbeiten"]').exists(),
		remove: wrapper.find('[aria-label="Löschen"]').exists(),
		locked: wrapper.text().includes('Nach dem Austrittsdatum'),
	}
}

describe('DayDetailPanel around the exit date', () => {
	beforeEach(() => {
		setActivePinia(createPinia())
		useEmployeesStore().currentEmployee = { id: 1, isActive: true, exitDate: '2026-06-15' }
	})

	it('keeps the exit date itself open', () => {
		expect(panel('2026-06-15')).toEqual({ add: true, edit: true, remove: true, locked: false })
	})

	it('only allows removing entries on the day after', () => {
		expect(panel('2026-06-16')).toEqual({ add: false, edit: false, remove: true, locked: true })
	})

	it('stays open for HR in correction mode', () => {
		usePermissionsStore().correction = { targetEmployeeId: 1 }
		expect(panel('2026-06-16')).toEqual({ add: true, edit: true, remove: true, locked: false })
	})

	it('stays open without an exit date', () => {
		useEmployeesStore().currentEmployee = { id: 1, isActive: true, exitDate: null }
		expect(panel('2026-06-16').add).toBe(true)
	})
})
