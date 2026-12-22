import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'

const state = { value: undefined }
vi.mock('@nextcloud/initial-state', () => ({
	loadState: (app, key, fallback) => {
		expect([app, key]).toEqual(['worktime', 'werkplusLinks'])
		return state.value === undefined ? fallback : state.value
	},
}))

const { default: SourceCodeLink } = await import('../../src/components/SourceCodeLink.vue')

const SOURCE = 'https://werkwolke.de/quellcode?app=worktime&version=0.30.1'

describe('SourceCodeLink', () => {
	beforeEach(() => {
		state.value = { source: SOURCE }
	})

	it('links to the source address of the installed version in a new tab without referrer', async () => {
		const wrapper = mount(SourceCodeLink, { attachTo: document.body })
		await wrapper.vm.$nextTick()
		const link = wrapper.find('a')
		expect(link.attributes('href')).toBe(SOURCE)
		expect(link.attributes('target')).toBe('_blank')
		expect(link.attributes('rel')).toBe('noopener noreferrer')
		expect(link.text()).toContain('Quellcode (AGPL)')
		wrapper.unmount()
	})

	it('keeps rel after the navigation item renders again', async () => {
		const wrapper = mount(SourceCodeLink, { attachTo: document.body })
		await wrapper.vm.$nextTick()
		const item = wrapper.findComponent({ name: 'NcAppNavigationItem' })
		await item.find('a').trigger('focus')
		item.vm.$forceUpdate()
		await wrapper.vm.$nextTick()
		expect(wrapper.find('a').attributes('rel')).toBe('noopener noreferrer')
		wrapper.unmount()
	})

	it('renders nothing without an address from the backend', () => {
		state.value = {}
		const wrapper = mount(SourceCodeLink)
		expect(wrapper.find('a').exists()).toBe(false)
	})
})
