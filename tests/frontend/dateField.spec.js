import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'

vi.mock('@nextcloud/vue/components/NcDateTimePicker', () => ({
	default: { name: 'NcDateTimePicker', props: ['modelValue', 'type', 'format', 'clearable'], emits: ['update:modelValue'], template: '<input>' },
}))

const { default: DateField } = await import('../../src/components/DateField.vue')

const render = (modelValue) => {
	const wrapper = mount(DateField, { props: { modelValue, label: 'Gültig ab' } })
	return { wrapper, picker: wrapper.getComponent({ name: 'NcDateTimePicker' }) }
}

describe('DateField', () => {
	it('hands the picker a local day in the German format', () => {
		const { picker } = render('2026-11-03')
		expect(picker.props('modelValue')).toEqual(new Date(2026, 10, 3))
		expect(picker.props()).toMatchObject({ type: 'date', format: 'dd.MM.yyyy' })
		expect(picker.attributes('aria-label')).toBe('Gültig ab')
	})

	it('reports the day as a string and an emptied field as an empty string', () => {
		const { wrapper, picker } = render('2026-11-03')
		picker.vm.$emit('update:modelValue', new Date(2026, 10, 6))
		picker.vm.$emit('update:modelValue', null)
		expect(wrapper.emitted('update:modelValue')).toEqual([['2026-11-06'], ['']])
	})

	it('stays quiet when the picker repeats the same day on blur', () => {
		const { wrapper, picker } = render('2026-11-03')
		picker.vm.$emit('update:modelValue', new Date(2026, 10, 3))
		expect(wrapper.emitted('update:modelValue')).toBeUndefined()
	})
})
