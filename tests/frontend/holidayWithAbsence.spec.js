import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

vi.mock('@nextcloud/dialogs', () => ({ showSuccess: vi.fn(), showError: vi.fn() }))
vi.mock('../../src/components/TimeEntryForm.vue', () => ({ default: { render: () => null } }))
vi.mock('../../src/components/CorrectionReasonModal.vue', () => ({ default: { render: () => null } }))
vi.mock('../../src/services/api.js', () => ({ default: {}, handleApiError: (e) => { throw e } }))

const { default: DayList } = await import('../../src/components/DayList.vue')
const { default: MonthCalendar } = await import('../../src/components/MonthCalendar.vue')
const { default: DayDetailPanel } = await import('../../src/components/DayDetailPanel.vue')

const t = (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : s)
const global = { mocks: { t, $t: t }, stubs: { NcButton: true } }
const christmasEve = (absence, entries = []) => ({
	date: '2026-12-24',
	day: 24,
	dayOfWeek: 4,
	entries,
	totalMinutes: entries.length * 240,
	creditMinutes: absence ? 240 : 0,
	holiday: { name: 'Heiligabend' },
	absence,
	warnings: [],
})
const vacation = { type: 'vacation', typeName: 'Urlaub', scope: 1, absenceMinutes: null }
const views = {
	DayList: (day) => mount(DayList, { props: { days: [day], month: 12 }, global }).find('.dl-day').text(),
	MonthCalendar: (day) => mount(MonthCalendar, { props: { days: [day], year: 2026, month: 12 }, global }).find('.cell:not(.out)').text(),
	DayDetailPanel: (day) => mount(DayDetailPanel, { props: { day }, global }).text(),
}

describe.each(Object.entries(views))('%s an einem halben Feiertag', (name, text) => {
	beforeEach(() => setActivePinia(createPinia()))

	it('zeigt den Urlaub neben dem Feiertag', () => {
		const shown = text(christmasEve(vacation))
		expect(shown).toContain('Heiligab')
		expect(shown).toContain('Urlaub')
	})

	it('zeigt nach dem Stornieren nur noch den Feiertag', () => {
		const shown = text(christmasEve(null))
		expect(shown).toContain('Heiligab')
		expect(shown).not.toContain('Urlaub')
	})
})

describe('MonthCalendar', () => {
	it('zeigt die Stunden, wenn am Feiertag gearbeitet wurde', () => {
		expect(views.MonthCalendar(christmasEve(null, [{ id: 1 }]))).toContain('4:00')
	})
})
