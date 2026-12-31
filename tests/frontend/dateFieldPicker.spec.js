import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import DateField from '../../src/components/DateField.vue'

// Mounts the real picker: a stub hides which attributes reach its input.
const render = (props) => mount(DateField, { props: { id: 'day', label: 'Datum', modelValue: '2026-11-03', ...props } })

describe('DateField with the real picker', () => {
	it('gives the input the id its label points to', () => {
		expect(render().get('input').attributes('id')).toBe('day')
	})

	it('cannot be changed when disabled', async () => {
		const wrapper = render({ disabled: true })
		const input = wrapper.get('input')
		expect(input.element.disabled).toBe(true)
		expect(input.element.value).toBe('03.11.2026')
		await wrapper.setProps({ disabled: false })
		expect(wrapper.get('input').element.disabled).toBe(false)
		expect(wrapper.get('input').attributes('id')).toBe('day')
	})

	it('stays empty without a date', () => {
		expect(render({ modelValue: '' }).get('input').element.value).toBe('')
	})
})
