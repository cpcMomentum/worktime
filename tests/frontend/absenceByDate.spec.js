import { describe, it, expect } from 'vitest'
import { buildAbsenceByDate } from '../../src/utils/absenceByDate.js'

const vacation = (startDate, endDate, extra = {}) => ({ type: 'vacation', status: 'approved', startDate, endDate, ...extra })

describe('buildAbsenceByDate', () => {
	// Mo 07.12. bis So 13.12.2026
	const week = { '2026-12-07': 1, '2026-12-08': 1, '2026-12-09': 1, '2026-12-10': 1, '2026-12-11': 1 }

	it('leaves out weekend days of an absence spanning Mon-Sun', () => {
		const map = buildAbsenceByDate([vacation('2026-12-07', '2026-12-13')], 2026, 12, week)
		expect(Object.keys(map)).toEqual(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'])
	})

	it('leaves out a weekday that is free in the schedule', () => {
		const map = buildAbsenceByDate([vacation('2026-12-07', '2026-12-13')], 2026, 12, { ...week, '2026-12-11': 0 })
		expect(map['2026-12-10']).toBeDefined()
		expect(map['2026-12-11']).toBeUndefined()
	})

	it('keeps a half holiday (value 0.5) and drops a full holiday (value 0)', () => {
		const values = { ...week, '2026-12-09': 0.5, '2026-12-10': 0 }
		const map = buildAbsenceByDate([vacation('2026-12-07', '2026-12-13')], 2026, 12, values)
		expect(map['2026-12-09']).toBeDefined()
		expect(map['2026-12-10']).toBeUndefined()
	})

	it('works for Saturday work when the map says so', () => {
		const map = buildAbsenceByDate([vacation('2026-12-11', '2026-12-13')], 2026, 12, { '2026-12-11': 1, '2026-12-12': 1 })
		expect(Object.keys(map)).toEqual(['2026-12-11', '2026-12-12'])
	})

	it('falls back to Mon-Fri while the map is not loaded', () => {
		for (const missing of [null, undefined]) {
			const map = buildAbsenceByDate([vacation('2026-12-07', '2026-12-13')], 2026, 12, missing)
			expect(Object.keys(map)).toEqual(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'])
		}
	})

	it('treats an empty map as "no working days", not as "not loaded"', () => {
		expect(buildAbsenceByDate([vacation('2026-12-07', '2026-12-13')], 2026, 12, {})).toEqual({})
		expect(buildAbsenceByDate([vacation('2026-12-07', '2026-12-13')], 2026, 12, [])).toEqual({})
	})

	it('only returns days of the selected month', () => {
		const values = { '2026-11-30': 1, '2026-12-01': 1, '2026-12-02': 1 }
		const map = buildAbsenceByDate([vacation('2026-11-28', '2026-12-02')], 2026, 12, values)
		expect(Object.keys(map)).toEqual(['2026-12-01', '2026-12-02'])
	})

	it('fallback also respects the month boundary', () => {
		// Sa 28.11. - Di 01.12.2026
		const map = buildAbsenceByDate([vacation('2026-11-28', '2026-12-01')], 2026, 12, null)
		expect(Object.keys(map)).toEqual(['2026-12-01'])
	})

	it('carries type, label, status, scope and minutes', () => {
		const map = buildAbsenceByDate(
			[vacation('2026-12-07', '2026-12-07', { scope: 0.5, absenceMinutes: 120 })],
			2026,
			12,
			week,
			() => 'Urlaub',
		)
		expect(map['2026-12-07']).toEqual({
			type: 'vacation', typeName: 'Urlaub', status: 'approved', scope: 0.5, absenceMinutes: 120,
		})
	})

	it('skips entries without dates', () => {
		expect(buildAbsenceByDate([{ type: 'vacation' }], 2026, 12, week)).toEqual({})
	})
})
