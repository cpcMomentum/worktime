import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const service = vi.hoisted(() => ({
	createPaidRelease: vi.fn(),
	getPaidReleases: vi.fn(),
	deletePaidRelease: vi.fn(),
}))
vi.mock('../../src/services/AbsenceService.js', () => ({ default: service }))
const dept = vi.hoisted(() => ({ getActive: vi.fn() }))
vi.mock('../../src/services/DepartmentService.js', () => ({ default: dept }))
vi.mock('@nextcloud/dialogs', () => ({ showSuccess: vi.fn(), showError: vi.fn() }))

const { default: PaidReleaseSettings } = await import('../../src/components/PaidReleaseSettings.vue')

const EMPLOYEES = [
	{ id: 1, firstName: 'Anna', lastName: 'Muster', isActive: true, departmentId: 5 },
	{ id: 2, firstName: 'Bea', lastName: 'Beispiel', isActive: true, departmentId: 6 },
	{ id: 3, firstName: 'Carl', lastName: 'Ruhend', isActive: false, departmentId: 5 },
]

function render() {
	return mount(PaidReleaseSettings, {
		props: { employees: EMPLOYEES },
		global: {
			config: { globalProperties: { t: (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k]) : s) } },
			stubs: {
				NcButton: { props: ['disabled'], template: '<button class="nc-button" :disabled="disabled" @click="$emit(\'click\')"><slot /></button>' },
				NcDateTimePicker: { props: ['modelValue'], template: '<div class="picker" />' },
				NcCheckboxRadioSwitch: { template: '<label><slot /></label>' },
				NcNoteCard: { template: '<div class="note"><slot /></div>' },
			},
		},
	})
}

async function fill(wrapper, { start = new Date(2026, 11, 22), end = new Date(2026, 11, 22), duration = '', mode = 'duration' } = {}) {
	wrapper.vm.form.startDate = start
	wrapper.vm.form.endDate = end
	wrapper.vm.form.mode = mode
	wrapper.vm.form.duration = duration
	await wrapper.vm.$nextTick()
}

describe('PaidReleaseSettings', () => {
	beforeEach(() => {
		service.createPaidRelease.mockReset().mockResolvedValue({ group: 'g', booked: [], skipped: [] })
		service.getPaidReleases.mockReset().mockResolvedValue([])
		service.deletePaidRelease.mockReset().mockResolvedValue({ removed: 1 })
		dept.getActive.mockReset().mockResolvedValue([{ id: 5, name: 'Wohngruppe' }, { id: 6, name: 'Verwaltung' }])
	})

	it('löst eine Abteilung beim Eintragen in ihre aktiven Mitarbeitenden auf', async () => {
		const wrapper = render()
		await flushPromises()
		await fill(wrapper, { mode: 'whole' })
		wrapper.vm.form.target = 'department'
		wrapper.vm.selectedDepartmentIds = ['5']
		await wrapper.vm.$nextTick()

		expect(wrapper.text()).toContain('Wohngruppe')
		await wrapper.vm.submit()

		expect(service.createPaidRelease).toHaveBeenCalledWith(expect.objectContaining({ employeeIds: [1] }))
	})

	it('sperrt das Absenden, solange keine Abteilung mit aktiven Mitarbeitenden gewählt ist', async () => {
		const wrapper = render()
		await flushPromises()
		await fill(wrapper, { mode: 'whole' })
		wrapper.vm.form.target = 'department'
		await wrapper.vm.$nextTick()

		expect(wrapper.vm.canSubmit).toBe(false)
		await wrapper.vm.submit()
		expect(service.createPaidRelease).not.toHaveBeenCalled()
	})

	it('sendet die Dauer in Minuten an alle aktiven Mitarbeitenden', async () => {
		const wrapper = render()
		await flushPromises()
		await fill(wrapper, { duration: '2:15' })

		await wrapper.vm.submit()

		expect(service.createPaidRelease).toHaveBeenCalledWith({
			startDate: '2026-12-22',
			endDate: '2026-12-22',
			absenceMinutes: 135,
			employeeIds: null,
			note: null,
		})
	})

	it('sendet für ganze Tage keine Minuten und die Auswahl der Mitarbeitenden', async () => {
		const wrapper = render()
		await flushPromises()
		await fill(wrapper, { mode: 'whole', end: new Date(2026, 11, 24) })
		wrapper.vm.form.target = 'selected'
		wrapper.vm.selectedEmployeeIds = ['2']
		wrapper.vm.form.note = 'Brückentage'

		await wrapper.vm.submit()

		expect(service.createPaidRelease).toHaveBeenCalledWith({
			startDate: '2026-12-22',
			endDate: '2026-12-24',
			absenceMinutes: null,
			employeeIds: [2],
			note: 'Brückentage',
		})
	})

	it('lässt kein Absenden zu bei ungültiger Dauer, Dauer über mehrere Tage oder leerer Auswahl', async () => {
		const wrapper = render()
		await flushPromises()

		await fill(wrapper, { duration: '' })
		expect(wrapper.vm.canSubmit).toBe(false)
		await fill(wrapper, { duration: '1:75' })
		expect(wrapper.vm.canSubmit).toBe(false)
		await fill(wrapper, { duration: '2:15', end: new Date(2026, 11, 23) })
		expect(wrapper.vm.canSubmit).toBe(false)
		await fill(wrapper, { duration: '2:15' })
		expect(wrapper.vm.canSubmit).toBe(true)
		wrapper.vm.form.target = 'selected'
		expect(wrapper.vm.canSubmit).toBe(false)
	})

	it('listet übersprungene Mitarbeitende mit Grund auf', async () => {
		service.createPaidRelease.mockResolvedValue({
			group: 'g',
			booked: [{ employeeId: 1, name: 'Anna Muster', days: 0.3, minutes: 135 }],
			skipped: [{ employeeId: 2, name: 'Bea Beispiel', reason: 'absence_conflict' }],
		})
		const wrapper = render()
		await flushPromises()
		await fill(wrapper, { duration: '2:15' })

		await wrapper.vm.submit()
		await flushPromises()

		expect(wrapper.text()).toContain('Bea Beispiel')
		expect(wrapper.text()).toContain('Abwesenheit')
		expect(wrapper.text()).toContain('1 Mitarbeiter eingetragen')
	})

	it('führt Vorgänge nach Gruppe zusammen und entfernt sie per Gruppen-ID', async () => {
		service.getPaidReleases.mockResolvedValue([
			{ id: 1, employeeId: 1, centralGroup: 'g1', startDate: '2026-12-22', endDate: '2026-12-22', absenceMinutes: 135, note: 'Fest' },
			{ id: 2, employeeId: 2, centralGroup: 'g1', startDate: '2026-12-22', endDate: '2026-12-22', absenceMinutes: 135, note: 'Fest' },
		])
		const wrapper = render()
		await flushPromises()

		expect(wrapper.vm.groups).toHaveLength(1)
		expect(wrapper.vm.groups[0].count).toBe(2)
		expect(wrapper.text()).toContain('2:15')

		await wrapper.vm.remove(wrapper.vm.groups[0])
		expect(service.deletePaidRelease).toHaveBeenCalledWith('g1')
	})

	it('zeigt beim Entfernen übersprungene Einträge mit Grund an', async () => {
		service.getPaidReleases.mockResolvedValue([
			{ id: 1, employeeId: 1, centralGroup: 'g1', startDate: '2026-12-22', endDate: '2026-12-22', absenceMinutes: 135, note: null },
		])
		service.deletePaidRelease.mockResolvedValue({
			removed: 0,
			skipped: [{ employeeId: 1, name: 'Anna Muster', reason: 'month_closed' }],
		})
		const wrapper = render()
		await flushPromises()

		await wrapper.vm.remove(wrapper.vm.groups[0])
		await flushPromises()

		expect(wrapper.text()).toContain('Nicht entfernt')
		expect(wrapper.text()).toContain('Anna Muster')
		expect(wrapper.text()).toContain('Monat abgeschlossen')
	})
})
