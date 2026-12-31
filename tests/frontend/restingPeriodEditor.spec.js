import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

vi.mock('../../src/services/EmployeeService.js', () => ({ default: { updateRestingPeriod: vi.fn() } }))
vi.mock('../../src/utils/errorHandler.js', () => ({ showErrorMessage: vi.fn(), showSuccessMessage: vi.fn() }))

const { default: RestingPeriodEditor } = await import('../../src/components/RestingPeriodEditor.vue')
const { default: EmployeeService } = await import('../../src/services/EmployeeService.js')
const { showErrorMessage } = await import('../../src/utils/errorHandler.js')

const t = (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : s)

const picker = { props: ['modelValue'], emits: ['update:modelValue'], template: '<div><input @input="$emit(\'update:modelValue\', new Date(`${$event.target.value}T00:00:00`))" :value="modelValue?.toLocaleDateString(\'en-CA\')"></div>' }

function render(employee) {
	return mount(RestingPeriodEditor, {
		props: { employee },
		global: {
			config: { globalProperties: { t } },
			stubs: { NcDateTimePicker: picker, NcButton: { emits: ['click'], template: '<button class="nc-button" @click="$emit(\'click\')"><slot /></button>' } },
		},
	})
}

const button = (wrapper, label) => wrapper.findAll('button').find((b) => b.text() === label)

describe('RestingPeriodEditor', () => {
	beforeEach(() => {
		EmployeeService.updateRestingPeriod.mockReset()
		showErrorMessage.mockReset()
	})

	it('shows nothing without a stored spell', () => {
		expect(render({ id: 28, isActive: 1, restingFrom: null, restingUntil: null }).html()).not.toContain('Ruhezeitraum')
	})

	it('shows a past spell and saves a changed end', async () => {
		EmployeeService.updateRestingPeriod.mockResolvedValue({ id: 28, restingFrom: '2026-11-03', restingUntil: '2026-11-05' })
		const wrapper = render({ id: 28, isActive: 1, restingFrom: '2026-11-03', restingUntil: '2026-11-06' })

		expect(wrapper.text()).toContain('Ruhezeitraum')
		expect(wrapper.find('#edit-resting-from').element.value).toBe('2026-11-03')
		await wrapper.find('#edit-resting-until').setValue('2026-11-05')
		await button(wrapper, 'Zeitraum speichern').trigger('click')
		await flushPromises()

		expect(EmployeeService.updateRestingPeriod).toHaveBeenCalledWith(28, '2026-11-03', '2026-11-05')
		expect(wrapper.emitted('updated')[0][0]).toMatchObject({ restingUntil: '2026-11-05' })
	})

	it('removes a past spell', async () => {
		EmployeeService.updateRestingPeriod.mockResolvedValue({ id: 28, restingFrom: null, restingUntil: null })
		const wrapper = render({ id: 28, isActive: 1, restingFrom: '2026-11-03', restingUntil: '2026-11-06' })

		await button(wrapper, 'Zeitraum entfernen').trigger('click')
		await flushPromises()

		expect(EmployeeService.updateRestingPeriod).toHaveBeenCalledWith(28, null, null)
		expect(wrapper.emitted('updated')).toHaveLength(1)
	})

	it('keeps the end open and offers no removal while the employee rests', () => {
		const wrapper = render({ id: 28, isActive: 0, restingFrom: '2026-11-03', restingUntil: null })

		expect(wrapper.find('#edit-resting-until').exists()).toBe(false)
		expect(button(wrapper, 'Zeitraum entfernen')).toBeUndefined()
	})

	it('shows the server message when the change is refused', async () => {
		EmployeeService.updateRestingPeriod.mockRejectedValue(new Error('Die Änderung betrifft abgeschlossene oder genehmigte Monate (11/2026). Diese zuerst wieder öffnen.'))
		const wrapper = render({ id: 28, isActive: 1, restingFrom: '2026-11-03', restingUntil: '2026-11-06' })

		await button(wrapper, 'Zeitraum entfernen').trigger('click')
		await flushPromises()

		expect(showErrorMessage).toHaveBeenCalledWith(expect.stringContaining('11/2026'))
		expect(wrapper.emitted('updated')).toBeUndefined()
	})
})
