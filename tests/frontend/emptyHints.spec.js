import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

globalThis.t = (_app, text) => text
const AbsenceTimeline = (await import('../../src/components/AbsenceTimeline.vue')).default

const timeline = (absences, props = {}) => mount(AbsenceTimeline, {
	props: { employees: [{ employeeId: 1, employeeName: 'Anna', absences }], year: 2026, month: 12, ...props },
	global: { mocks: { t: globalThis.t } },
})

describe('legend of the team view', () => {
	it('is left out when nobody is absent', () => {
		expect(timeline([]).text()).not.toContain('Abwesenheitstypen')
	})

	it('explains the types that occur', () => {
		const text = timeline([{ id: 1, type: 'sick', startDate: '2026-12-02', endDate: '2026-12-03', status: 'approved' }]).text()
		expect(text).toContain('Abwesenheitstypen')
		expect(text).toContain('Krankheit')
	})
})

