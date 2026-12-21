import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

vi.mock('../../src/services/api.js', () => {
	const reply = vi.fn().mockResolvedValue({ data: [] })
	return { default: { get: reply, put: reply, post: reply, delete: reply }, handleApiError: vi.fn() }
})
vi.mock('../../src/services/ReportService.js', () => ({ default: new Proxy({}, { get: () => vi.fn().mockResolvedValue({}) }) }))
vi.mock('../../src/services/AbsenceService.js', () => ({
	default: {
		getVacationStats: vi.fn(),
		previewDays: vi.fn(),
	},
}))

const { default: AbsenceView } = await import('../../src/views/AbsenceView.vue')
const { default: AbsenceRow } = await import('../../src/components/AbsenceRow.vue')
const { default: AbsenceService } = await import('../../src/services/AbsenceService.js')
const { useAbsencesStore } = await import('../../src/stores/absences.ts')
const { getCurrentYear } = await import('../../src/utils/dateUtils.js')

const t = (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k]) : s)

function renderView() {
	setActivePinia(createPinia())
	const store = useAbsencesStore()
	store.fetchAbsences = vi.fn()
	store.fetchVacationStats = vi.fn()
	store.createAbsence = vi.fn().mockResolvedValue({})
	store.updateAbsence = vi.fn().mockResolvedValue({})
	const wrapper = mount(AbsenceView, {
		global: {
			config: { globalProperties: { t } },
			stubs: {
				YearPicker: true,
				AbsenceRow: true,
				CorrectionReasonModal: true,
				NcButton: true,
				NcLoadingIcon: true,
				NcEmptyContent: true,
				NcCheckboxRadioSwitch: true,
				InfoIcon: true,
			},
		},
	})
	return { wrapper, store }
}

describe('AbsenceView after saving an absence in another year', () => {
	const nextYear = getCurrentYear() + 1

	it('switches to the year of a new absence so it stays visible', async () => {
		const { wrapper, store } = renderView()
		await flushPromises()
		store.fetchAbsences.mockClear()

		await wrapper.vm.doCreate({ type: 'vacation', startDate: `${nextYear}-06-07`, endDate: `${nextYear}-06-11`, scope: 1 })
		await flushPromises()

		expect(wrapper.vm.currentYear).toBe(nextYear)
		expect(store.fetchAbsences).toHaveBeenCalledWith(nextYear)
	})

	it('switches to the new year when an edit moves the absence', async () => {
		const { wrapper, store } = renderView()
		await flushPromises()
		store.fetchAbsences.mockClear()

		await wrapper.vm.doUpdate(5, { type: 'vacation', startDate: `${nextYear}-01-04`, endDate: `${nextYear}-01-05`, scope: 1 })
		await flushPromises()

		expect(wrapper.vm.currentYear).toBe(nextYear)
		expect(store.fetchAbsences).toHaveBeenCalledWith(nextYear)
	})

	it('passes the shown year to the rows for the quota hint', async () => {
		const { wrapper } = renderView()
		await flushPromises()
		wrapper.vm.isCreating = true
		await wrapper.vm.$nextTick()

		expect(wrapper.findComponent({ name: 'AbsenceRow' }).props('statsYear')).toBe(wrapper.vm.currentYear)
	})

	it('stays in the shown year when the absence lies in it', async () => {
		const { wrapper } = renderView()
		await flushPromises()
		const year = wrapper.vm.currentYear

		await wrapper.vm.doCreate({ type: 'vacation', startDate: `${year}-03-02`, endDate: `${year}-03-03`, scope: 1 })
		await flushPromises()

		expect(wrapper.vm.currentYear).toBe(year)
	})
})

describe('AbsenceRow quota hint for a request in another year', () => {
	beforeEach(() => {
		AbsenceService.getVacationStats.mockReset()
		AbsenceService.previewDays.mockReset()
		AbsenceService.previewDays.mockResolvedValue({ days: 5 })
	})

	async function settle() {
		await flushPromises()
		await new Promise((resolve) => setTimeout(resolve, 400))
		await flushPromises()
	}

	function renderRow(statsYear, { mode = 'create', absence = null } = {}) {
		return mount(AbsenceRow, {
			props: {
				absence,
				mode,
				absenceTypes: { vacation: 'Urlaub' },
				employeeId: 1,
				vacationStats: { total: 30, used: 30, pending: 0, remaining: 0, available: 0 },
				statsYear,
			},
			global: {
				config: { globalProperties: { t } },
				stubs: {
					NcButton: { template: '<button><slot /></button>' },
					NcDateTimePicker: { template: '<div class="picker" />' },
					NcSelect: { template: '<div class="nc-select" />' },
				},
			},
		})
	}

	it('uses the vacation balance of the year the request starts in', async () => {
		const year = getCurrentYear()
		AbsenceService.getVacationStats.mockResolvedValue({ total: 30, used: 0, pending: 0, remaining: 30, available: 30 })
		const wrapper = renderRow(year)
		wrapper.vm.form.startDate = new Date(year + 1, 5, 7)
		wrapper.vm.form.endDate = new Date(year + 1, 5, 11)
		await settle()

		expect(AbsenceService.getVacationStats).toHaveBeenCalledWith(1, year + 1)
		expect(wrapper.vm.showQuotaHint).toBe(false)
	})

	it('keeps the hint for an overdrawn request in the shown year', async () => {
		const year = getCurrentYear()
		const wrapper = renderRow(year)
		wrapper.vm.form.startDate = new Date(year, 5, 7)
		wrapper.vm.form.endDate = new Date(year, 5, 11)
		await settle()

		expect(AbsenceService.getVacationStats).not.toHaveBeenCalled()
		expect(wrapper.vm.showQuotaHint).toBe(true)
	})

	it('loads the balance of the edited absence\'s year in edit mode', async () => {
		const year = getCurrentYear()
		AbsenceService.getVacationStats.mockResolvedValue({ total: 30, used: 0, pending: 5, remaining: 30, available: 25 })
		const absence = { id: 9, type: 'vacation', status: 'pending', startDate: `${year + 1}-06-07`, endDate: `${year + 1}-06-11`, days: 5, scope: 1, note: '' }
		const wrapper = renderRow(year, { mode: 'edit', absence })
		await settle()

		expect(AbsenceService.getVacationStats).toHaveBeenCalledWith(1, year + 1)
		expect(wrapper.vm.showQuotaHint).toBe(false)
	})

	it('shows no hint when the other year\'s balance cannot be loaded', async () => {
		const year = getCurrentYear()
		AbsenceService.getVacationStats.mockRejectedValue(new Error('offline'))
		const wrapper = renderRow(year)
		wrapper.vm.form.startDate = new Date(year + 1, 5, 7)
		wrapper.vm.form.endDate = new Date(year + 1, 5, 11)
		await settle()

		expect(wrapper.vm.showQuotaHint).toBe(false)
	})
})
