import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'

const state = vi.hoisted(() => ({ links: { buy: 'https://werkwolke.de/preis?app=worktime' } }))
vi.mock('@nextcloud/initial-state', () => ({ loadState: () => state.links }))

const { default: WerkPlusUnlockLink } = await import('../../src/components/WerkPlusUnlockLink.vue')

const render = () => mount(WerkPlusUnlockLink, { global: { config: { globalProperties: { t: (app, s) => s } } } })

describe('WerkPlusUnlockLink', () => {
	it('opens the buy address in a new tab without referer', () => {
		const link = render().get('a')
		expect(link.attributes()).toMatchObject({
			href: 'https://werkwolke.de/preis?app=worktime',
			target: '_blank',
			rel: 'noopener noreferrer',
		})
		expect(link.text()).toBe('Mit WerkPlus freischalten')
	})

	it('renders nothing without an address', () => {
		state.links = {}
		expect(render().find('a').exists()).toBe(false)
	})
})
