import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

vi.mock('../../src/services/api.js', () => {
	const reply = vi.fn().mockResolvedValue({ data: [] })
	return { default: { get: reply, put: reply, post: reply, delete: reply }, handleApiError: vi.fn() }
})

const { default: EmployeeList } = await import('../../src/components/EmployeeList.vue')

const t = (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : s)
const picker = { props: ['modelValue'], emits: ['update:modelValue'], template: '<div><input @input="$emit(\'update:modelValue\', new Date(`${$event.target.value}T00:00:00`))" :value="modelValue?.toLocaleDateString(\'en-CA\')"></div>' }
const resting = { id: 28, fullName: 'Tim Kittel', isActive: 0, restingFrom: '2026-11-03', restingUntil: null }

function render() {
	setActivePinia(createPinia())
	return mount(EmployeeList, {
		props: { employees: [resting] },
		global: {
			config: { globalProperties: { t } },
			stubs: {
				NcModal: { template: '<div><slot /></div>' },
				NcDateTimePicker: picker,
				NcDialog: { template: '<div class="nc-dialog"><slot /><slot name="actions" /></div>' },
				NcButton: { emits: ['click'], template: '<button @click="$emit(\'click\')"><slot /></button>' },
				NcEmptyContent: true,
				NcSelect: true,
				InfoIcon: true,
			},
		},
	})
}

describe('EmployeeList reactivation', () => {
	it('asks for the last resting day before reactivating', async () => {
		const wrapper = render()
		wrapper.vm.confirmReactivate(resting)
		await wrapper.vm.$nextTick()

		const input = wrapper.find('#resting-until')
		expect(input.exists()).toBe(true)
		expect(input.element.value).toBe(new Date().toLocaleDateString('en-CA'))

		await input.setValue('2026-11-06')
		wrapper.vm.reactivateConfirmed()

		expect(wrapper.emitted('reactivate')[0][0]).toMatchObject({ employee: resting, restingUntil: '2026-11-06' })
	})

	it.each([
		['rest', 'confirmResting', 'restingConfirmed', '#resting-reason'],
		['reactivate', 'confirmReactivate', 'reactivateConfirmed', '#resting-until'],
	])('keeps the %s dialog with its input until the server has agreed', async (event, open, submit, field) => {
		const wrapper = render()
		wrapper.vm[open](resting)
		await wrapper.vm.$nextTick()
		wrapper.vm[submit]()
		wrapper.vm[submit]()
		expect(wrapper.emitted(event)).toHaveLength(1)

		wrapper.emitted(event)[0][0].done('Der Zeitraum überschneidet sich.')
		await wrapper.vm.$nextTick()
		expect(wrapper.find(field).exists()).toBe(true)
		expect(wrapper.text()).toContain('Der Zeitraum überschneidet sich.')

		wrapper.vm[submit]()
		wrapper.emitted(event)[1][0].done()
		await wrapper.vm.$nextTick()
		expect(wrapper.find(field).exists()).toBe(false)
	})
})
