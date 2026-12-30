import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

vi.mock('../../src/services/EmployeeService.js', () => ({ default: { previewTimeBalanceStart: vi.fn(), updateTimeBalanceStart: vi.fn() } }))
vi.mock('../../src/utils/errorHandler.js', () => ({ showErrorMessage: vi.fn(), showSuccessMessage: vi.fn() }))

const slots = async (tag, props = []) => {
	const { h } = await import('vue')
	return { default: { props, emits: ['click', 'update:modelValue'], render() { return h(tag, {}, [this.$slots.default?.(), this.$slots.actions?.()]) } } }
}
vi.mock('@nextcloud/vue/components/NcModal', () => slots('section', ['labelId', 'noClose']))
vi.mock('@nextcloud/vue/components/NcLoadingIcon', () => slots('i', ['size']))
vi.mock('@nextcloud/vue/components/NcDateTimePicker', async () => {
	const { h } = await import('vue')
	return { default: { props: ['modelValue'], emits: ['update:modelValue'], render() { return h('input', { name: 'startDate', onInput: (e) => this.$emit('update:modelValue', new Date(`${e.target.value}T00:00:00`)) }) } } }
})
vi.mock('@nextcloud/vue/components/NcNoteCard', () => slots('aside', ['type']))
vi.mock('@nextcloud/vue/components/NcButton', async () => {
	const { h } = await import('vue')
	return { default: { props: ['disabled', 'variant'], emits: ['click'], render() { return h('button', { disabled: this.disabled, onClick: () => this.$emit('click') }, this.$slots.default?.()) } } }
})
vi.mock('@nextcloud/vue/components/NcCheckboxRadioSwitch', async () => {
	const { h } = await import('vue')
	return { default: { props: ['modelValue'], emits: ['update:modelValue'], render() { return h('input', { type: 'checkbox', onChange: (e) => this.$emit('update:modelValue', e.target.checked) }) } } }
})

const { default: TimeBalanceStartDialog } = await import('../../src/components/TimeBalanceStartDialog.vue')
const { default: EmployeeService } = await import('../../src/services/EmployeeService.js')

const t = (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : s)
const employee = { id: 28, entryDate: '2020-03-01', timeBalanceStartDate: null, timeBalanceOpeningMinutes: null }
const balance = (total, more = {}) => ({ monthsOvertimeMinutes: total, carryoverMinutes: 0, carryoverIsOpeningBalance: false, paidOutMinutes: 0, forfeitedMinutes: 0, totalOvertimeMinutes: total, ...more })
const preview = (more = {}) => ({
	startDate: '2026-09-01',
	openingMinutes: 2400,
	startsInFuture: false,
	balanceBeforeStart: 2400,
	years: [{ year: 2026, old: balance(-42000), new: balance(2460, { monthsOvertimeMinutes: 60, carryoverMinutes: 2400, carryoverIsOpeningBalance: true }) }],
	carryovers: [],
	yearsWithoutCarryover: [],
	payouts: [],
	months: { locked: [], submitted: [] },
	token: 'abc',
	...more,
})

const render = (props = {}) => mount(TimeBalanceStartDialog, {
	props: { employee: { ...employee, ...props } },
	global: { config: { globalProperties: { t } } },
})
const button = (wrapper, label) => wrapper.findAll('button').find((b) => b.text() === label)
const disabled = (wrapper, label) => button(wrapper, label).attributes('disabled') !== undefined

async function settle() {
	await vi.advanceTimersByTimeAsync(400)
	await flushPromises()
}

async function show(wrapper, answer) {
	EmployeeService.previewTimeBalanceStart.mockResolvedValue(answer)
	await wrapper.find('input[name="startDate"]').setValue('2026-09-01')
	await wrapper.find('input[name="opening"]').setValue('40')
	await settle()
}

describe('TimeBalanceStartDialog', () => {
	afterEach(() => vi.useRealTimers())
	beforeEach(() => {
		vi.useFakeTimers()
		EmployeeService.previewTimeBalanceStart.mockReset()
		EmployeeService.updateTimeBalanceStart.mockReset()
	})

	it('loads the preview only once both date and opening balance are there', async () => {
		EmployeeService.previewTimeBalanceStart.mockResolvedValue(preview())
		const wrapper = render()
		await wrapper.find('input[name="startDate"]').setValue('2026-09-01')
		await settle()
		expect(EmployeeService.previewTimeBalanceStart).not.toHaveBeenCalled()
		await wrapper.find('input[name="opening"]').setValue('1')
		await wrapper.find('input[name="opening"]').setValue('12:30')
		expect(disabled(wrapper, 'Speichern')).toBe(true)
		await settle()
		expect(EmployeeService.previewTimeBalanceStart).toHaveBeenCalledTimes(1)
		expect(EmployeeService.previewTimeBalanceStart).toHaveBeenCalledWith(28, '2026-09-01', 750)
		expect(disabled(wrapper, 'Speichern')).toBe(false)
	})

	it('shows old and new balance and saves exactly the previewed values', async () => {
		EmployeeService.updateTimeBalanceStart.mockResolvedValue({ id: 28, timeBalanceStartDate: '2026-09-01' })
		const wrapper = render()
		await show(wrapper, preview())

		expect(EmployeeService.previewTimeBalanceStart).toHaveBeenCalledWith(28, '2026-09-01', 2400)
		expect(wrapper.get('tfoot').text()).toContain('-700:00')
		expect(wrapper.get('tfoot').text()).toContain('+41:00')
		expect(wrapper.get('tbody').text()).toContain('Anfangsbestand')

		await button(wrapper, 'Speichern').trigger('click')
		await flushPromises()
		expect(EmployeeService.updateTimeBalanceStart).toHaveBeenCalledWith(28, '2026-09-01', 2400, 'abc')
		expect(wrapper.emitted('saved')).toHaveLength(1)
	})

	it('drops the preview as soon as an input changes', async () => {
		const wrapper = render()
		await show(wrapper, preview())
		await wrapper.find('input[name="opening"]').setValue('41')
		expect(disabled(wrapper, 'Speichern')).toBe(true)
	})

	it('ignores a preview that arrives after the input changed', async () => {
		let answer
		EmployeeService.previewTimeBalanceStart.mockReturnValue(new Promise((resolve) => { answer = resolve }))
		const wrapper = render({ timeBalanceStartDate: '2026-09-01', timeBalanceOpeningMinutes: 0 })
		await wrapper.find('input[name="opening"]').setValue('4')
		await settle()
		await wrapper.find('input[name="opening"]').setValue('5')
		answer(preview())
		await flushPromises()
		expect(disabled(wrapper, 'Speichern')).toBe(true)
	})

	it('names every affected booking and asks for confirmation', async () => {
		const wrapper = render()
		await show(wrapper, preview({
			carryovers: [
				{ year: 2026, overtimeMinutes: -6000, counts: false, countedBefore: true, deviates: false, expectedMinutes: null },
				{ year: 2027, overtimeMinutes: -42000, counts: true, countedBefore: true, deviates: true, expectedMinutes: 2460 },
			],
			yearsWithoutCarryover: [2028],
			payouts: [
				{ date: '2026-06-30', minutes: 600, kind: 'payout', counts: false, countedBefore: true, isYearEnd: false },
				{ date: '2026-12-31', minutes: 300, kind: 'forfeit', counts: true, countedBefore: true, isYearEnd: true },
			],
			months: { locked: ['2026-08'], submitted: ['2026-07'] },
		}))

		const text = wrapper.text()
		expect(text).toContain('Übertrag nach 2026 über -100:00 Std. zählt nicht mehr')
		expect(text).toContain('Übertrag nach 2027: -700:00 Std. gebucht, der Stand Ende 2026 ist jetzt +41:00 Std.')
		expect(text).toContain('Für 2028 gibt es keinen Übertrag')
		expect(text).toContain('Auszahlung vom')
		expect(text).toContain('nach dem alten Stand gebucht und zählt weiter')
		expect(text).toContain('Juli 2026, August 2026')
		expect(disabled(wrapper, 'Speichern')).toBe(true)
		await wrapper.find('input[type="checkbox"]').setValue(true)
		expect(disabled(wrapper, 'Speichern')).toBe(false)
	})

	it('offers the previous balance without taking it over by itself', async () => {
		const wrapper = render()
		await show(wrapper, preview({ balanceBeforeStart: -90 }))
		expect(wrapper.find('input[name="opening"]').element.value).toBe('40')
		await button(wrapper, 'Übernehmen').trigger('click')
		await flushPromises()
		expect(EmployeeService.previewTimeBalanceStart).toHaveBeenLastCalledWith(28, '2026-09-01', -90)
	})

	it('clears the stored opening balance when only the date moves', async () => {
		const wrapper = render({ timeBalanceStartDate: '2026-09-01', timeBalanceOpeningMinutes: 2400 })
		await wrapper.find('input[name="startDate"]').setValue('2026-01-01')
		expect(wrapper.find('input[name="opening"]').element.value).toBe('')
		await settle()
		expect(EmployeeService.previewTimeBalanceStart).not.toHaveBeenCalled()
		expect(disabled(wrapper, 'Speichern')).toBe(true)
	})

	it('removes a stored start after a preview', async () => {
		EmployeeService.previewTimeBalanceStart.mockResolvedValue(preview({ startDate: null, openingMinutes: null, balanceBeforeStart: null }))
		EmployeeService.updateTimeBalanceStart.mockResolvedValue({ id: 28 })
		const wrapper = render({ timeBalanceStartDate: '2026-09-01', timeBalanceOpeningMinutes: 0 })
		await button(wrapper, 'Beginn entfernen').trigger('click')
		await flushPromises()
		await button(wrapper, 'Speichern').trigger('click')
		await flushPromises()
		expect(EmployeeService.updateTimeBalanceStart).toHaveBeenCalledWith(28, null, null, 'abc')
	})

	it('keeps the preview when the date picker reports the same date again', async () => {
		const wrapper = render()
		await show(wrapper, preview())
		await wrapper.find('input[name="startDate"]').setValue('2026-09-01')
		expect(disabled(wrapper, 'Speichern')).toBe(false)
		await settle()
		expect(EmployeeService.previewTimeBalanceStart).toHaveBeenCalledTimes(1)
	})

	it('names the date and opening balance the preview belongs to', async () => {
		const wrapper = render()
		await show(wrapper, preview())
		expect(wrapper.text()).toMatch(/Stundenkonto ab .*2026 mit \+40:00 Std\./)
	})

	it('locks both fields while saving', async () => {
		let finish
		EmployeeService.updateTimeBalanceStart.mockReturnValue(new Promise((resolve) => { finish = resolve }))
		const wrapper = render()
		await show(wrapper, preview())
		const locked = () => wrapper.find('.balance-dialog__fields').attributes('inert') !== undefined
		expect(locked()).toBe(false)
		await button(wrapper, 'Speichern').trigger('click')
		expect(locked()).toBe(true)
		finish({})
		await flushPromises()
	})

	it('shows the reason and offers a new preview when the figures changed', async () => {
		EmployeeService.updateTimeBalanceStart.mockRejectedValue(new Error('Die Zahlen haben sich geändert'))
		const wrapper = render()
		await show(wrapper, preview())
		await button(wrapper, 'Speichern').trigger('click')
		await flushPromises()
		expect(wrapper.text()).toContain('Die Zahlen haben sich geändert')
		expect(disabled(wrapper, 'Speichern')).toBe(true)
		expect(wrapper.emitted('saved')).toBeUndefined()

		await button(wrapper, 'Vorschau neu laden').trigger('click')
		await flushPromises()
		expect(EmployeeService.previewTimeBalanceStart).toHaveBeenLastCalledWith(28, '2026-09-01', 2400)
		expect(wrapper.text()).not.toContain('Die Zahlen haben sich geändert')
		expect(disabled(wrapper, 'Speichern')).toBe(false)
	})
})
