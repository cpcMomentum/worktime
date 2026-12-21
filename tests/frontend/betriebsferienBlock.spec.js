import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const svc = vi.hoisted(() => ({
	getCentralAbsences: vi.fn(),
	createCompanyVacation: vi.fn(),
	deleteCompanyVacation: vi.fn(),
	addCompanyVacationEmployees: vi.fn(),
	removeCompanyVacationEmployee: vi.fn(),
}))
const dept = vi.hoisted(() => ({ getActive: vi.fn() }))

vi.mock('../../src/services/AbsenceService.js', () => ({ default: svc }))
vi.mock('../../src/services/DepartmentService.js', () => ({ default: dept }))
vi.mock('@nextcloud/dialogs', () => ({ showSuccess: vi.fn(), showError: vi.fn() }))
vi.mock('../../src/utils/errorHandler.js', () => ({ showErrorMessage: vi.fn() }))

const { default: BetriebsferienSettings } = await import('../../src/components/BetriebsferienSettings.vue')

const employees = [
	{ id: 1, firstName: 'Anna', lastName: 'Alt', isActive: true, departmentId: 5 },
	{ id: 2, firstName: 'Bea', lastName: 'Bauer', isActive: true, departmentId: 5 },
	{ id: 3, firstName: 'Carl', lastName: 'Chef', isActive: true, departmentId: 6 },
	{ id: 4, firstName: 'Dora', lastName: 'Dach', isActive: false, departmentId: 5 },
]

const entry = (id, employeeId) => ({
	id,
	employeeId,
	centralGroup: 'g1',
	startDate: '2026-08-03',
	endDate: '2026-08-07',
	note: 'Sommer',
})

function render() {
	return mount(BetriebsferienSettings, {
		props: { employees },
		global: {
			config: {
				globalProperties: {
					t: (app, s, vars = {}) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k]),
				},
			},
			stubs: { NcDateTimePicker: true },
		},
	})
}

const byText = (wrapper, selector, text) => wrapper.findAll(selector).find(el => el.text().includes(text))

describe('Betriebsferien block maintenance', () => {
	beforeEach(() => {
		vi.clearAllMocks()
		svc.getCentralAbsences.mockResolvedValue([entry(11, 1), entry(12, 2)])
		svc.addCompanyVacationEmployees.mockResolvedValue({ group: 'g1', booked: [], skipped: [] })
		svc.removeCompanyVacationEmployee.mockResolvedValue({ removed: 1 })
		svc.createCompanyVacation.mockResolvedValue({ group: 'g2', booked: [], skipped: [] })
		dept.getActive.mockResolvedValue([{ id: 5, name: 'Werkstatt' }, { id: 6, name: 'Büro' }])
	})

	it('lists the names of the employees of a block', async () => {
		const wrapper = render()
		await flushPromises()
		const row = wrapper.find('.bf-table tbody tr')
		expect(row.text()).toContain('Anna Alt')
		expect(row.text()).toContain('Bea Bauer')
	})

	it('removes a single employee from the block', async () => {
		const wrapper = render()
		await flushPromises()
		await byText(wrapper, '.bf-table button', 'Bearbeiten').trigger('click')
		await wrapper.find('[data-member="2"] button').trigger('click')
		await flushPromises()
		expect(svc.removeCompanyVacationEmployee).toHaveBeenCalledWith('g1', 2)
		expect(svc.deleteCompanyVacation).not.toHaveBeenCalled()
	})

	it('adds selected employees to the block, offering only active non-members', async () => {
		const wrapper = render()
		await flushPromises()
		await byText(wrapper, '.bf-table button', 'Bearbeiten').trigger('click')
		const panel = wrapper.find('.bf-add')
		expect(panel.text()).toContain('Carl Chef')
		expect(panel.text()).not.toContain('Anna Alt')
		expect(panel.text()).not.toContain('Dora Dach')
		await panel.find('input[type="checkbox"]').setValue(true)
		await byText(panel, 'button', 'Hinzufügen').trigger('click')
		await flushPromises()
		expect(svc.addCompanyVacationEmployees).toHaveBeenCalledWith('g1', {
			employeeIds: [3],
			startDate: '2026-08-03',
			endDate: '2026-08-07',
			overageHandling: 'skip',
		})
	})

	it('resolves a department to its active employees at entry time', async () => {
		const wrapper = render()
		await flushPromises()
		await wrapper.find('input[type="radio"][value="department"]').setValue(true)
		await wrapper.find('.bf-departments input[value="5"]').setValue(true)
		wrapper.vm.form.startDate = new Date(2026, 7, 3)
		wrapper.vm.form.endDate = new Date(2026, 7, 7)
		await wrapper.vm.$nextTick()
		await byText(wrapper, 'button', 'Betriebsferien eintragen').trigger('click')
		await flushPromises()
		expect(svc.createCompanyVacation.mock.calls[0][0].employeeIds).toEqual([1, 2])
	})

	it('does not allow submitting with no department selected', async () => {
		const wrapper = render()
		await flushPromises()
		await wrapper.find('input[type="radio"][value="department"]').setValue(true)
		wrapper.vm.form.startDate = new Date(2026, 7, 3)
		wrapper.vm.form.endDate = new Date(2026, 7, 7)
		await wrapper.vm.$nextTick()
		expect(wrapper.vm.canSubmit).toBe(false)
	})

	it('sends the edited range when adding employees', async () => {
		const wrapper = render()
		await flushPromises()
		await byText(wrapper, '.bf-table button', 'Bearbeiten').trigger('click')
		wrapper.vm.addForm.startDate = new Date(2026, 7, 1)
		wrapper.vm.addForm.endDate = new Date(2026, 7, 9)
		await wrapper.vm.$nextTick()
		const panel = wrapper.find('.bf-add')
		await panel.find('input[type="checkbox"]').setValue(true)
		await byText(panel, 'button', 'Hinzufügen').trigger('click')
		await flushPromises()
		expect(svc.addCompanyVacationEmployees.mock.calls[0][1]).toMatchObject({ startDate: '2026-08-01', endDate: '2026-08-09' })
	})

	it('shows no edit button for a legacy entry without a group', async () => {
		svc.getCentralAbsences.mockResolvedValue([{ ...entry(21, 1), centralGroup: null }])
		const wrapper = render()
		await flushPromises()
		expect(byText(wrapper, '.bf-table button', 'Bearbeiten')).toBeUndefined()
		expect(byText(wrapper, '.bf-table button', 'Entfernen')).toBeDefined()
	})
})
