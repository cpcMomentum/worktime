import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

vi.mock('../../src/services/HolidayService.js', () => ({ default: {
	generateAll: vi.fn(), generate: vi.fn(), getAll: vi.fn(), check: vi.fn(),
} }))

const { default: HolidayService } = await import('../../src/services/HolidayService.js')
const { useHolidaysStore } = await import('../../src/stores/holidays.ts')

beforeEach(() => {
	setActivePinia(createPinia())
	vi.clearAllMocks()
})

describe('generateAllHolidays', () => {
	it('keeps own changes unless told otherwise', async () => {
		HolidayService.generateAll.mockResolvedValue({ totalHolidays: 3 })

		await useHolidaysStore().generateAllHolidays(2026)

		expect(HolidayService.generateAll).toHaveBeenCalledWith(2026, 'keep')
	})

	it('passes the reset mode through', async () => {
		HolidayService.generateAll.mockResolvedValue({ totalHolidays: 3 })

		await useHolidaysStore().generateAllHolidays(2026, 'reset')

		expect(HolidayService.generateAll).toHaveBeenCalledWith(2026, 'reset')
	})
})
