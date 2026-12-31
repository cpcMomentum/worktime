import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

const settingsService = vi.hoisted(() => ({ get: vi.fn(), getProfileDefaults: vi.fn() }))
vi.mock('../../src/services/SettingsService.js', () => ({ default: settingsService }))
vi.mock('../../src/services/api.js', () => {
	const reply = vi.fn().mockResolvedValue({ data: [] })
	return { default: { get: reply, put: reply, post: reply, delete: reply }, handleApiError: vi.fn() }
})
vi.mock('../../src/services/EmployeeService.js', () => ({ default: new Proxy({}, { get: () => vi.fn().mockResolvedValue([]) }) }))
const scheduleService = vi.hoisted(() => ({ getAll: vi.fn(), getByEmployee: vi.fn() }))
vi.mock('../../src/services/WorkScheduleService.js', () => ({
	default: new Proxy(scheduleService, { get: () => scheduleService.getAll }),
}))

const { default: EmployeeForm } = await import('../../src/components/EmployeeForm.vue')
const { default: WorkScheduleEditor } = await import('../../src/components/WorkScheduleEditor.vue')

const global = {
	config: { globalProperties: { t: (app, s, vars) => s.replace(/\{(\w+)\}/g, (m, k) => vars?.[k] ?? m) } },
	mocks: { t: (app, s, vars) => s.replace(/\{(\w+)\}/g, (m, k) => vars?.[k] ?? m) },
	stubs: {
		NcSelect: true,
		NcDateTimePicker: true,
		NcCheckboxRadioSwitch: true,
		NcDialog: true,
		NcLoadingIcon: true,
		InfoIcon: true,
		NcModal: { template: '<section><slot /></section>' },
		NcButton: { template: '<button @click="$emit(\'click\')"><slot /><slot name="icon" /></button>', emits: ['click'] },
	},
}
const company = (overrides = {}) => ({
	vacationDays: 22,
weeklyHours: 40,
workingDays: 5,
vacationDaysSet: true,
workingDaysSet: true,
...overrides,
})

beforeEach(() => {
	setActivePinia(createPinia())
	settingsService.get.mockResolvedValue('10')
	settingsService.getProfileDefaults.mockResolvedValue(company())
	scheduleService.getAll.mockResolvedValue([])
})

describe('EmployeeForm: vacation of a new employee', () => {
	const field = wrapper => wrapper.find('#vacationDays')
	const day = (wrapper, index) => wrapper.findAll('.input-day')[index]

	it('starts with the company values', async () => {
		settingsService.getProfileDefaults.mockResolvedValue(company({ weeklyHours: 35 }))
		const wrapper = mount(EmployeeForm, { global })
		await flushPromises()

		expect(field(wrapper).element.value).toBe('22')
		expect(day(wrapper, 0).element.value).toBe('7')
	})

	it('converts to the working days and rounds up', async () => {
		const wrapper = mount(EmployeeForm, { global })
		await flushPromises()
		await day(wrapper, 4).setValue('0')

		expect(field(wrapper).element.value).toBe('18')
		expect(wrapper.text()).toContain('Vorschlag 18 Tage: 22 × 4 ÷ 5')
	})

	it('keeps what was typed when the company values arrive later', async () => {
		let answer
		settingsService.getProfileDefaults.mockReturnValue(new Promise((resolve) => { answer = resolve }))
		const wrapper = mount(EmployeeForm, { global })
		await flushPromises()
		await field(wrapper).setValue('27')
		await day(wrapper, 0).setValue('4')
		answer(company())
		await flushPromises()

		expect(field(wrapper).element.value).toBe('27')
		expect(day(wrapper, 0).element.value).toBe('4')
	})

	it('falls back to 30 days and 40 hours when the values cannot be read', async () => {
		settingsService.getProfileDefaults.mockRejectedValue(new Error('offline'))
		const wrapper = mount(EmployeeForm, { global })
		await flushPromises()

		expect(field(wrapper).element.value).toBe('30')
		expect(day(wrapper, 0).element.value).toBe('8')
	})
})

describe('WorkScheduleEditor', () => {
	const profile = (overrides = {}) => ({
		id: 1,
validFrom: '2020-01-01',
monHours: 4,
tueHours: 4,
wedHours: 4,
thuHours: 3,
friHours: 0,
satHours: 0,
sunHours: 0,
		weeklyHours: 15,
vacationDays: 22,
workingDaysPerWeek: 4,
...overrides,
	})
	const vacation = wrapper => wrapper.find('#schedule-vacation')

	async function open(schedules, button) {
		scheduleService.getAll.mockResolvedValue(schedules)
		const wrapper = mount(WorkScheduleEditor, { props: { employeeId: 1 }, global })
		await flushPromises()
		await wrapper.findAll('button').find(b => b.text().includes(button) || b.attributes('aria-label') === button).trigger('click')
		return wrapper
	}

	it('asks to check a part-time profile that still has the company value', async () => {
		const wrapper = await open([profile()], 'Bearbeiten')

		expect(wrapper.find('.hint--check').text()).toBe('Bei 4 Arbeitstagen ergibt der Firmenstandard 18 Tage, eingetragen sind 22. Bitte prüfen.')
		expect(vacation(wrapper).element.value).toBe('22')
	})

	it('stays silent while the company has not entered its values', async () => {
		settingsService.getProfileDefaults.mockResolvedValue(company({ workingDaysSet: false }))
		const wrapper = await open([profile()], 'Bearbeiten')

		expect(wrapper.find('.hint--check').exists()).toBe(false)
	})

	it('converts a follow-up profile from the previous one, not from the company value', async () => {
		const wrapper = await open([profile({ vacationDays: 24 })], 'Neues Profil')

		expect(vacation(wrapper).element.value).toBe('30')
		await wrapper.findAll('.input-day')[4].setValue('0')
		await wrapper.findAll('.input-day')[3].setValue('0')
		expect(vacation(wrapper).element.value).toBe('18')
	})

	it('keeps a typed value when the day pattern changes', async () => {
		const wrapper = await open([profile()], 'Neues Profil')
		await vacation(wrapper).setValue('26')
		await wrapper.findAll('.input-day')[4].setValue('0')

		expect(vacation(wrapper).element.value).toBe('26')
	})

	it('cannot be saved with an emptied vacation field', async () => {
		const wrapper = await open([profile()], 'Bearbeiten')
		await vacation(wrapper).setValue('')

		expect(wrapper.vm.isFormValid).toBe(false)
	})

	it('does not gain a day each time someone switches between full and part time', async () => {
		const wrapper = await open([profile({ vacationDays: 18 })], 'Neues Profil')

		expect(vacation(wrapper).element.value).toBe('22')
	})

	it('takes over the company week that arrives after the form was opened', async () => {
		let answer
		settingsService.getProfileDefaults.mockReturnValue(new Promise((resolve) => { answer = resolve }))
		const wrapper = await open([], 'Neues Profil')
		answer(company({ weeklyHours: 35 }))
		await flushPromises()

		expect(wrapper.findAll('.input-day')[0].element.value).toBe('7')
		expect(vacation(wrapper).element.value).toBe('22')
	})

	it('keeps typed hours when the company week arrives later', async () => {
		let answer
		settingsService.getProfileDefaults.mockReturnValue(new Promise((resolve) => { answer = resolve }))
		const wrapper = await open([], 'Neues Profil')
		await wrapper.findAll('.input-day')[0].setValue('3')
		answer(company({ weeklyHours: 35 }))
		await flushPromises()

		expect(wrapper.findAll('.input-day')[0].element.value).toBe('3')
	})

	it('never changes the hours of a profile being edited', async () => {
		let answer
		settingsService.getProfileDefaults.mockReturnValue(new Promise((resolve) => { answer = resolve }))
		const wrapper = await open([profile()], 'Bearbeiten')
		answer(company({ weeklyHours: 35 }))
		await flushPromises()

		expect(wrapper.findAll('.input-day')[0].element.value).toBe('4')
		expect(vacation(wrapper).element.value).toBe('22')
	})
})
