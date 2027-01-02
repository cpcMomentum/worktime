import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

vi.mock('../../src/services/api.js', () => {
	const reply = vi.fn().mockResolvedValue({ data: [] })
	return { default: { get: reply, put: reply, post: reply, delete: reply }, handleApiError: vi.fn() }
})
vi.mock('../../src/services/ReportService.js', () => ({
	default: {
		getOvertime: vi.fn().mockResolvedValue({
			paidOutMinutes: 930,
			forfeitedMinutes: 90,
			totalOvertimeMinutes: 0,
			deductions: [
				{ date: '2026-12-31', minutes: 330, kind: 'payout' },
				{ date: '2026-12-31', minutes: 90, kind: 'forfeit' },
				{ date: '2026-03-15', minutes: 600, kind: 'payout' },
			],
		}),
	},
}))

const { default: AbsenceView } = await import('../../src/views/AbsenceView.vue')
const { usePermissionsStore } = await import('../../src/stores/permissions.ts')

describe('AbsenceView time account', () => {
	it('lists the single payouts and forfeits with their day', async () => {
		setActivePinia(createPinia())
		usePermissionsStore().permissions.employeeId = 1
		const wrapper = mount(AbsenceView, {
			global: {
				config: { globalProperties: { t: (app, s) => s } },
				stubs: { YearPicker: true, AbsenceRow: true, CorrectionReasonModal: true, NcButton: true, NcLoadingIcon: true, NcEmptyContent: true, NcCheckboxRadioSwitch: true, InfoIcon: true },
			},
		})
		await flushPromises()

		expect(wrapper.findAll('.deduction-line').map(l => l.text())).toEqual([
			expect.stringMatching(/31.*2026 · 5:30 h/),
			expect.stringMatching(/15.*2026 · 10:00 h/),
			expect.stringMatching(/31.*2026 · 1:30 h/),
		])
	})
})
