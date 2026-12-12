import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

vi.mock('../../src/services/api.js', () => {
	const reply = vi.fn().mockResolvedValue({ data: [] })
	return { default: { get: reply, put: reply, post: reply, delete: reply }, handleApiError: vi.fn() }
})
vi.mock('../../src/services/ReportService.js', () => ({ default: new Proxy({}, { get: () => vi.fn().mockResolvedValue({}) }) }))

const { default: AbsenceView } = await import('../../src/views/AbsenceView.vue')
const { useAbsencesStore } = await import('../../src/stores/absences.ts')

const HINT = 'Beim Austritt wird zu viel genommener Urlaub nicht zurückgefordert.'

function render(stats) {
	setActivePinia(createPinia())
	const store = useAbsencesStore()
	store.vacationStats = stats
	store.fetchAbsences = vi.fn()
	store.fetchVacationStats = vi.fn()
	return mount(AbsenceView, {
		global: {
			config: { globalProperties: { t: (app, s) => s } },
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
}

describe('AbsenceView exit year hint', () => {
	it('shows the hint when the overdrawn balance is not reclaimed', async () => {
		const wrapper = render({ total: 8, used: 20, pending: 0, remaining: 0, exitNoRefund: true })
		await flushPromises()
		expect(wrapper.text()).toContain(HINT)
	})

	it('hides the hint otherwise', async () => {
		const wrapper = render({ total: 8, used: 3, pending: 0, remaining: 5, exitNoRefund: false })
		await flushPromises()
		expect(wrapper.text()).not.toContain(HINT)
	})
})
