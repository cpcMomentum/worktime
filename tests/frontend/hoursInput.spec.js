import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import HoursInput from '../../src/components/HoursInput.vue'

const render = (modelValue) => mount(HoursInput, { props: { modelValue } })
async function type(wrapper, text) {
	const input = wrapper.get('input')
	input.element.value = text
	await input.trigger('change')
}

describe('HoursInput', () => {
	it('shows decimal hours as hours and minutes', () => {
		expect(render(12.5).get('input').element.value).toBe('+12:30')
		expect(render(-1974.75).get('input').element.value).toBe('−1974:45')
		expect(render(0).get('input').element.value).toBe('0:00')
	})

	it.each([['12:30', 12.5], ['12,5', 12.5], ['12.5', 12.5], ['-8', -8], ['−0:20', -0.33], ['', 0]])('accepts %s', async (text, hours) => {
		const wrapper = render(1)
		await type(wrapper, text)
		expect(wrapper.emitted('update:modelValue')).toEqual([[hours]])
		expect(wrapper.emitted('change')).toHaveLength(1)
	})

	it('keeps the minutes exact when the hours are saved', async () => {
		const wrapper = render(1)
		for (let minutes = 0; minutes < 60; minutes++) await type(wrapper, `9:${String(minutes).padStart(2, '0')}`)
		const saved = wrapper.emitted('update:modelValue').map(([hours]) => Math.round(hours * 60))
		expect(saved).toEqual(Array.from({ length: 60 }, (_, m) => 540 + m))
	})

	it('goes back to the last value and reports an unreadable one', async () => {
		const wrapper = render(3)
		await type(wrapper, 'abc')
		expect(wrapper.get('input').element.value).toBe('+3:00')
		expect(wrapper.emitted('update:modelValue')).toBeUndefined()
		expect(wrapper.emitted('change')).toBeUndefined()
		expect(wrapper.emitted('invalid')).toHaveLength(1)
	})
})
