import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { showError } from '@nextcloud/dialogs'
import AbsenceService from '../../src/services/AbsenceService.js'
import HolidayService from '../../src/services/HolidayService.js'
import MonthCloseService from '../../src/services/MonthCloseService.js'
import OvertimePayoutService from '../../src/services/OvertimePayoutService.js'
import ProjectService from '../../src/services/ProjectService.js'
import ReportService from '../../src/services/ReportService.js'
import TimeEntryService from '../../src/services/TimeEntryService.js'
import WorkScheduleService from '../../src/services/WorkScheduleService.js'
import YearlyCarryoverService from '../../src/services/YearlyCarryoverService.js'
import AbsenceRow from '../../src/components/AbsenceRow.vue'
import ProjectSelect from '../../src/components/ProjectSelect.vue'
import AbsenceView from '../../src/views/AbsenceView.vue'
import ApprovalOverviewView from '../../src/views/ApprovalOverviewView.vue'
import EvaluationView from '../../src/views/EvaluationView.vue'
import SettingsView from '../../src/views/SettingsView.vue'
import TeamView from '../../src/views/TeamView.vue'
import TimeTrackingView from '../../src/views/TimeTrackingView.vue'
import { useAbsencesStore } from '../../src/stores/absences.ts'
import { usePermissionsStore } from '../../src/stores/permissions.ts'
import { usePunchStore } from '../../src/stores/punch.ts'
import { useTimeEntriesStore } from '../../src/stores/timeEntries.ts'
import { useWorkSchedulesStore } from '../../src/stores/workSchedules.ts'

vi.mock('@nextcloud/dialogs', async (original) => ({ ...await original(), showError: vi.fn(), showSuccess: vi.fn() }))

// Answers are held back so that a test can deliver them in any order.
function holdBack(service, method) {
	const calls = []
	vi.spyOn(service, method).mockImplementation((...args) => new Promise((resolve, reject) => {
		calls.push({ args, resolve, reject })
	}))
	return calls
}

const methodsOf = (view, state) => ({ ...view.methods, t: (app, text) => text, n: (app, text) => text, ...state })

async function newestAnswersFirst(calls, load, switchSelection, answers) {
	const older = load()
	await switchSelection()
	const newer = load()
	calls[1].resolve(answers.newer)
	await newer
	calls[0].resolve(answers.older)
	await older
}

beforeEach(() => {
	vi.stubGlobal('t', (app, text) => text)
	setActivePinia(createPinia())
	showError.mockClear()
	vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
	vi.useRealTimers()
})

describe('time tracking', () => {
	const view = () => methodsOf(TimeTrackingView, {
		activeEmployeeId: 1,
		overviewYear: 2026,
		selectedMonth: { year: 2026, month: 12 },
		monthCloseActive: true,
	})

	it('keeps the months of the selected year', async () => {
		const calls = holdBack(ReportService, 'getOvertime')
		const vm = view()
		await newestAnswersFirst(calls, () => vm.loadOvertime(), () => { vm.overviewYear = 2025 }, {
			newer: { monthly: ['2025'], totalOvertimeMinutes: 25 },
older: { monthly: ['2026'], totalOvertimeMinutes: 26 },
		})
		expect(vm.yearlyMonths).toEqual(['2025'])
		expect(vm.totalOvertimeMinutes).toBe(25)
	})

	it('keeps the statistics of the selected month', async () => {
		const calls = holdBack(ReportService, 'getMonthly')
		const vm = view()
		await newestAnswersFirst(calls, () => vm.loadStatistics(), () => { vm.selectedMonth = { year: 2026, month: 11 } }, {
			newer: { statistics: 'November' },
older: { statistics: 'Dezember' },
		})
		expect(vm.statistics).toBe('November')
	})

	it('keeps the vacation of the selected year', async () => {
		const calls = holdBack(AbsenceService, 'getVacationStats')
		const vm = view()
		await newestAnswersFirst(calls, () => vm.loadVacationStats(), () => { vm.selectedMonth = { year: 2025, month: 12 } }, {
			newer: { available: 25 },
older: { available: 26 },
		})
		expect(vm.vacationRemaining).toBe(25)
	})

	it('keeps the closing state of the selected month', async () => {
		const calls = holdBack(MonthCloseService, 'getStatus')
		const vm = view()
		await newestAnswersFirst(calls, () => vm.loadMonthClose(), () => { vm.selectedMonth = { year: 2026, month: 11 } }, {
			newer: { closed: true },
older: { closed: false },
		})
		expect(vm.monthClose).toEqual({ closed: true })
	})
})

describe('absences', () => {
	it('keeps the overtime of the selected year', async () => {
		const calls = holdBack(ReportService, 'getOvertime')
		const vm = methodsOf(AbsenceView, { activeEmployeeId: 1, currentYear: 2026 })
		await newestAnswersFirst(calls, () => vm.loadOvertime(), () => { vm.currentYear = 2025 }, { newer: '2025', older: '2026' })
		expect(vm.overtime).toBe('2025')
	})

	it('keeps the other year when an outdated request fails', async () => {
		const calls = holdBack(AbsenceService, 'getVacationStats')
		const vm = methodsOf(AbsenceRow, { employeeId: 1, otherStatsYear: 2026, otherStatsKey: '1-2026' })
		const older = vm.loadOtherYearStats()
		Object.assign(vm, { otherStatsYear: 2025, otherStatsKey: '1-2025' })
		const newer = vm.loadOtherYearStats()
		calls[1].resolve('2025')
		await newer
		calls[0].reject(new Error('timeout'))
		await older
		expect(vm.otherYearStats).toBe('2025')
	})
})

describe('team and evaluation', () => {
	it('keeps the team overview of the selected month', async () => {
		const calls = holdBack(AbsenceService, 'getOverview')
		vi.spyOn(HolidayService, 'getByYear').mockResolvedValue([])
		const vm = methodsOf(TeamView, { month: { year: 2026, month: 12 } })
		await newestAnswersFirst(calls, () => vm.load(), () => { vm.month = { year: 2026, month: 11 } }, { newer: ['November'], older: ['Dezember'] })
		expect(vm.overview).toEqual(['November'])
		expect(vm.loading).toBe(false)
	})

	it('keeps the team report of the selected year', async () => {
		const calls = holdBack(ReportService, 'getTeamYear')
		const vm = methodsOf(EvaluationView, { teamYear: 2026 })
		await newestAnswersFirst(calls, () => vm.loadTeamReport(), () => { vm.teamYear = 2025 }, { newer: ['2025'], older: ['2026'] })
		expect(vm.teamReport).toEqual(['2025'])
	})

	it('keeps the project evaluation of the selected period', async () => {
		const calls = holdBack(ReportService, 'getProjectEvaluation')
		const vm = methodsOf(EvaluationView, { year: 2026, month: 12, period: 'month' })
		await newestAnswersFirst(calls, () => vm.load(), () => { vm.month = 11 }, { newer: { rows: ['November'] }, older: { rows: ['Dezember'] } })
		expect(vm.rows).toEqual(['November'])
	})

	it('does not file bookings under a period that was selected meanwhile', async () => {
		const calls = holdBack(ReportService, 'getProjectEntries')
		vi.spyOn(ReportService, 'getProjectEvaluation').mockResolvedValue({ rows: [] })
		const vm = methodsOf(EvaluationView, { year: 2026, month: 12, period: 'month', tab: 'detail', entries: [], entriesLoadedKey: null })
		const older = vm.ensureEntries()
		vm.tab = 'agg'
		vm.shiftPeriod(-1)
		calls[0].resolve({ entries: ['Dezember'] })
		await older
		expect(vm.entries).toEqual([])
		expect(vm.entriesLoadedKey).toBeNull()
		expect(vm.entriesLoading).toBe(false)
	})
})

describe('month closing overview', () => {
	const view = () => methodsOf(ApprovalOverviewView, { closeMonth: { year: 2026, month: 12 }, closeRows: [], closeCanReopen: false })

	it('keeps the employees of the selected month', async () => {
		const calls = holdBack(MonthCloseService, 'getOverview')
		const vm = view()
		await newestAnswersFirst(calls, () => vm.loadMonthClose(), () => { vm.closeMonth = { year: 2026, month: 11 } }, {
			newer: { employees: ['November'] },
older: { employees: ['Dezember'] },
		})
		expect(vm.closeRows).toEqual(['November'])
	})

	it('does not offer the previous month for reopening when loading fails', async () => {
		vi.spyOn(MonthCloseService, 'getOverview').mockRejectedValue(new Error('timeout'))
		const vm = view()
		vm.closeRows = ['Dezember']
		await vm.loadMonthClose()
		expect(vm.closeRows).toEqual([])
	})
})

describe('administration', () => {
	const employee = { id: 1, firstName: 'Mia', lastName: 'Muster', entryDate: '2020-01-01', isActive: true }
	const view = () => methodsOf(SettingsView, {
		employees: [employee],
		carryoverYear: 2026,
		carryoverLoadedYear: null,
		carryoverEmployees: [],
		holidayYear: 2026,
		payoutYear: 2026,
	})
	const carryover = (hours) => [{ id: hours, employeeId: 1, overtimeHours: hours, overtimeMinutes: hours * 60, vacationDays: 0, isLocked: false }]

	it('keeps the holidays of the selected year', async () => {
		const calls = holdBack(HolidayService, 'getByYear')
		const vm = view()
		await newestAnswersFirst(calls, () => vm.loadHolidays(), () => { vm.holidayYear = 2025 }, { newer: ['2025'], older: ['2026'] })
		expect(vm.holidays).toEqual(['2025'])
	})

	it('keeps the payouts of the newest request', async () => {
		const calls = holdBack(OvertimePayoutService, 'getByYear')
		vi.spyOn(ReportService, 'getTeamYear').mockResolvedValue([])
		const vm = view()
		await newestAnswersFirst(calls, () => vm.loadPayouts(), () => {}, { newer: [{ id: 2 }], older: [{ id: 1 }] })
		expect(vm.payoutHistory.map((p) => p.id)).toEqual([2])
	})

	it('keeps the carryovers of the selected year', async () => {
		const calls = holdBack(YearlyCarryoverService, 'getByYear')
		vi.spyOn(ReportService, 'getTeamYear').mockResolvedValue([])
		vi.spyOn(AbsenceService, 'getPending').mockResolvedValue([])
		const vm = view()
		await newestAnswersFirst(calls, () => vm.loadCarryovers(), () => { vm.carryoverYear = 2025 }, { newer: carryover(25), older: carryover(26) })
		expect(vm.carryoverEmployees[0].overtimeHours).toBe(25)
		expect(vm.carryoverLoadedYear).toBe(2025)
	})

	it('never saves the rows of one year into another', async () => {
		const calls = holdBack(YearlyCarryoverService, 'getByYear')
		vi.spyOn(ReportService, 'getTeamYear').mockResolvedValue([])
		vi.spyOn(AbsenceService, 'getPending').mockResolvedValue([])
		const upsert = vi.spyOn(YearlyCarryoverService, 'upsert').mockResolvedValue({ id: 26 })
		const vm = view()
		const first = vm.loadCarryovers()
		calls[0].resolve(carryover(26))
		await first
		const row = vm.carryoverEmployees[0]

		vm.carryoverYear = 2025
		const second = vm.loadCarryovers()
		await vm.autoSaveCarryover(row)
		expect(upsert.mock.calls[0][1]).toBe(2026)
		expect(vm.carryoverEmployees).toEqual([])

		calls[1].reject(new Error('timeout'))
		await second
		expect(vm.carryoverEmployees).toEqual([])
	})
})

describe('an outdated request that fails', () => {
	const evaluation = { year: 2026, month: 12, period: 'month', teamYear: 2026 }
	const settings = { employees: [], carryoverYear: 2026, carryoverLoadedYear: 2026, carryoverEmployees: 'loaded', holidayYear: 2026, payoutYear: 2026 }
	const loaders = [
		['team overview', TeamView, 'load', AbsenceService, 'getOverview', 'overview', 'loading', { month: { year: 2026, month: 12 }, filterDepartmentId: 1 }],
		['team report', EvaluationView, 'loadTeamReport', ReportService, 'getTeamYear', 'teamReport', 'teamLoading', evaluation],
		['project evaluation', EvaluationView, 'load', ReportService, 'getProjectEvaluation', 'rows', 'loading', evaluation],
		['bookings', EvaluationView, 'ensureEntries', ReportService, 'getProjectEntries', 'entries', 'entriesLoading', evaluation],
		['month closing', ApprovalOverviewView, 'loadMonthClose', MonthCloseService, 'getOverview', 'closeRows', 'closeLoading', { closeMonth: { year: 2026, month: 12 } }],
		['holidays', SettingsView, 'loadHolidays', HolidayService, 'getByYear', 'holidays', 'loadingHolidays', settings],
		['carryovers', SettingsView, 'loadCarryovers', YearlyCarryoverService, 'getByYear', 'carryoverEmployees', null, settings],
		['project list', ProjectSelect, 'loadInitial', ProjectService, 'search', 'options', 'loading', {}],
	]

	it.each(loaders)('leaves the %s alone', async (name, view, load, service, method, data, flag, state) => {
		vi.spyOn(HolidayService, 'getByYear').mockResolvedValue([])
		vi.spyOn(ReportService, 'getTeamYear').mockResolvedValue([])
		vi.spyOn(AbsenceService, 'getPending').mockResolvedValue([])
		const calls = holdBack(service, method)
		const vm = methodsOf(view, { ...state, [data]: 'loaded', $emit: vi.fn() })
		const older = vm[load]()
		const newer = vm[load]()
		calls[0].reject(new Error('timeout'))
		await older
		expect(vm[data]).toBe('loaded')
		expect(showError).not.toHaveBeenCalled()
		if (flag) expect(vm[flag]).toBe(true)
		calls[1].resolve([])
		await newer
		if (flag) expect(vm[flag]).toBe(false)
	})

	it.each([
		['absences', useAbsencesStore, 'fetchAbsences', AbsenceService, 'getByEmployee'],
		['schedules', useWorkSchedulesStore, 'fetchSchedules', WorkScheduleService, 'getAll'],
	])('leaves the %s store alone', async (name, useStore, load, service, method) => {
		usePermissionsStore().permissions.employeeId = 1
		const calls = holdBack(service, method)
		const store = useStore()
		const older = store[load](1)
		const newer = store[load](1)
		calls[0].reject(new Error('timeout'))
		await older
		expect(store.loading).toBe(true)
		expect(store.error).toBeNull()
		calls[1].resolve([])
		await newer
		expect(store.loading).toBe(false)
	})
})

describe('export of the evaluation', () => {
	const nothingToExport = (state) => EvaluationView.computed.nothingToExport.call(state)

	it('is blocked when the selected department has no rows, which would mean everyone', () => {
		const download = vi.spyOn(ReportService, 'downloadProjectExport').mockImplementation(() => {})
		const state = { projectFilterDepartmentId: 3, filteredRows: [] }
		methodsOf(EvaluationView, { ...state, nothingToExport: nothingToExport(state) }).exportData('csv')
		expect(download).not.toHaveBeenCalled()
	})

	it('waits for the rows of the newly selected period', () => {
		expect(nothingToExport({ projectFilterDepartmentId: 3, filteredRows: [{}], loading: true })).toBe(true)
	})

	it('still names the selected department when it has no rows', () => {
		const selected = (id) => EvaluationView.computed.selectedProjectDepartment.get.call({
			projectFilterDepartmentId: id,
projectDepartmentOptions: [],
departmentName: () => 'Vertrieb',
t: (app, text) => text,
		})
		expect(selected(3)).toEqual({ id: 3, label: 'Vertrieb' })
		expect(selected(0)).toEqual({ id: 0, label: 'Ohne Abteilung' })
		expect(selected(null)).toBeNull()
	})

	it('stays available without a department and for a department with rows', () => {
		expect(nothingToExport({ projectFilterDepartmentId: null, filteredRows: [] })).toBe(false)
		expect(nothingToExport({ projectFilterDepartmentId: 3, filteredRows: [{}] })).toBe(false)
	})
})

describe('the newest request that fails', () => {
	it('clears the evaluation of the previous period and says so', async () => {
		vi.spyOn(ReportService, 'getProjectEvaluation').mockRejectedValue(new Error('timeout'))
		const vm = methodsOf(EvaluationView, { year: 2026, month: 11, period: 'month', rows: ['Dezember'] })
		await vm.load()
		expect(vm.rows).toEqual([])
		expect(showError).toHaveBeenCalledOnce()
	})

	it('says that the carryovers could not be loaded', async () => {
		vi.spyOn(YearlyCarryoverService, 'getByYear').mockRejectedValue(new Error('timeout'))
		vi.spyOn(ReportService, 'getTeamYear').mockResolvedValue([])
		vi.spyOn(AbsenceService, 'getPending').mockResolvedValue([])
		const vm = methodsOf(SettingsView, { employees: [], carryoverYear: 2026, carryoverLoadedYear: null })
		await vm.loadCarryovers()
		expect(showError).toHaveBeenCalledOnce()
	})
})

describe('stores', () => {
	const activeEmployee = (id) => usePermissionsStore().$patch((state) => { state.permissions.employeeId = id })

	it('keeps the time entries of the selected month', async () => {
		const calls = holdBack(TimeEntryService, 'getByEmployee')
		activeEmployee(1)
		const store = useTimeEntriesStore()
		store.setSelectedMonth({ year: 2026, month: 12 })
		store.setSelectedMonth({ year: 2026, month: 11 })
		calls[1].resolve(['November'])
		await flushPromises()
		calls[0].resolve(['Dezember'])
		await flushPromises()
		expect(store.timeEntries).toEqual(['November'])
	})

	it('stays in the loading state until the newest answer arrives', async () => {
		const calls = holdBack(TimeEntryService, 'getByEmployee')
		activeEmployee(1)
		const store = useTimeEntriesStore()
		const older = store.fetchTimeEntries()
		const newer = store.fetchTimeEntries()
		calls[0].reject(new Error('timeout'))
		await older
		expect(store.loading).toBe(true)
		expect(store.error).toBeNull()
		calls[1].resolve([])
		await newer
		expect(store.loading).toBe(false)
	})

	it('keeps the absences and the vacation of the selected year', async () => {
		activeEmployee(1)
		const store = useAbsencesStore()
		let year = 2026
		const absences = holdBack(AbsenceService, 'getByEmployee')
		await newestAnswersFirst(absences, () => store.fetchAbsences(year), () => { year = 2025 }, { newer: ['2025'], older: ['2026'] })
		expect(store.absences).toEqual(['2025'])
		const stats = holdBack(AbsenceService, 'getVacationStats')
		year = 2026
		await newestAnswersFirst(stats, () => store.fetchVacationStats(year), () => { year = 2025 }, { newer: '2025', older: '2026' })
		expect(store.vacationStats).toBe('2025')
	})

	it('keeps the schedules and the running clock of the selected employee', async () => {
		let id = 1
		const schedules = holdBack(WorkScheduleService, 'getAll')
		const scheduleStore = useWorkSchedulesStore()
		await newestAnswersFirst(schedules, () => scheduleStore.fetchSchedules(id), () => { id = 2 }, { newer: ['B'], older: ['A'] })
		expect(scheduleStore.schedules).toEqual(['B'])
		const punches = holdBack(TimeEntryService, 'getActivePunch')
		const punchStore = usePunchStore()
		id = 1
		await newestAnswersFirst(punches, () => punchStore.fetchActivePunch(id), () => { id = 2 }, { newer: { id: 2 }, older: { id: 1 } })
		expect(punchStore.activePunch).toEqual({ id: 2 })
	})
})

describe('punch clock', () => {
	it('stays punched in when an older answer says otherwise', async () => {
		const calls = holdBack(TimeEntryService, 'getActivePunch')
		vi.spyOn(TimeEntryService, 'punchIn').mockResolvedValue({ id: 7 })
		const store = usePunchStore()
		const older = store.fetchActivePunch(1)
		await store.punchIn({ employeeId: 1 })
		expect(store.punchLoading).toBe(false)
		calls[0].resolve(null)
		await older
		expect(store.activePunch).toEqual({ id: 7 })
	})
})

describe('project picker', () => {
	it('keeps the hits of the latest search', async () => {
		vi.useFakeTimers()
		const calls = holdBack(ProjectService, 'search')
		const vm = methodsOf(ProjectSelect, { options: [], selected: null })
		vm.onSearch('a')
		await vi.advanceTimersByTimeAsync(250)
		vm.onSearch('ab')
		await vi.advanceTimersByTimeAsync(250)
		calls[1].resolve([{ id: 2, name: 'ab' }])
		calls[0].resolve([{ id: 1, name: 'a' }])
		await vi.advanceTimersByTimeAsync(0)
		expect(vm.options.map((o) => o.id)).toEqual([2])
	})

	it('falls back to the first list when a search that overtook it fails', async () => {
		vi.useFakeTimers()
		const calls = holdBack(ProjectService, 'search')
		const vm = methodsOf(ProjectSelect, { options: [], selected: null, $emit: vi.fn() })
		vm.loadInitial()
		vm.onSearch('ab')
		await vi.advanceTimersByTimeAsync(250)
		calls[1].reject(new Error('timeout'))
		await vi.advanceTimersByTimeAsync(0)
		calls[2].resolve([{ id: 1, name: 'a' }])
		await vi.advanceTimersByTimeAsync(0)
		expect(vm.options.map((o) => o.id)).toEqual([1])
	})

	it('keeps the hits when a later search fails', async () => {
		vi.useFakeTimers()
		const calls = holdBack(ProjectService, 'search')
		const vm = methodsOf(ProjectSelect, { options: [], selected: null, $emit: vi.fn() })
		vm.loadInitial()
		calls[0].resolve([{ id: 1, name: 'a' }])
		await vi.advanceTimersByTimeAsync(0)
		vm.onSearch('ab')
		await vi.advanceTimersByTimeAsync(250)
		calls[1].reject(new Error('timeout'))
		await vi.advanceTimersByTimeAsync(0)
		expect(calls).toHaveLength(2)
		expect(vm.options.map((o) => o.id)).toEqual([1])
	})

	it('reports whether there are projects even if a search overtakes the first list', async () => {
		vi.useFakeTimers()
		const calls = holdBack(ProjectService, 'search')
		const emit = vi.fn()
		const vm = methodsOf(ProjectSelect, { options: [], selected: null, $emit: emit })
		vm.loadInitial()
		vm.onSearch('ab')
		await vi.advanceTimersByTimeAsync(250)
		calls[1].resolve([{ id: 2, name: 'ab' }])
		await vi.advanceTimersByTimeAsync(0)
		calls[0].resolve([{ id: 1, name: 'a' }, { id: 2, name: 'ab' }])
		await vi.advanceTimersByTimeAsync(0)
		expect(vm.options.map((o) => o.id)).toEqual([2])
		expect(emit).toHaveBeenCalledWith('loaded', 2)
	})

	it('shows the project that is selected now', async () => {
		const calls = holdBack(ProjectService, 'getById')
		const vm = methodsOf(ProjectSelect, { options: [], selected: null, modelValue: 1 })
		await newestAnswersFirst(calls, () => vm.syncSelected(), () => { vm.modelValue = 2 }, { newer: { id: 2, name: 'B' }, older: { id: 1, name: 'A' } })
		expect(vm.selected.id).toBe(2)
	})
})
