import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'

vi.mock('@nextcloud/vue/components/NcSelect', async () => {
	const { h } = await import('vue')
	return {
		default: {
			name: 'NcSelect',
			props: ['modelValue', 'options', 'clearable', 'searchable', 'ariaLabelCombobox'],
			emits: ['update:modelValue'],
			render() {
				return h('div', { class: 'select-stub' }, this.options.map((o) => this.$slots.option?.(o)))
			},
		},
	}
})

const SettingsNav = (await import('../../src/components/SettingsNav.vue')).default
const icon = { render: () => null }
const groups = [
	{ label: 'Team', items: [{ id: 'a', label: 'Mitarbeiter', icon }, { id: 'b', label: 'Projekte', icon }] },
	{ label: 'Leer', items: [] },
	{ label: 'Konten', items: [{ id: 'c', label: 'Jahresübertrag', icon }] },
]
const build = (active = 'b') => mount(SettingsNav, { props: { groups, active } })

describe('SettingsNav on narrow screens', () => {
	it('offers every section with its group in one select', () => {
		const select = build().findComponent({ name: 'NcSelect' })
		expect(select.props('options').map((o) => [o.id, o.group])).toEqual([['a', 'Team'], ['b', 'Team'], ['c', 'Konten']])
		expect(select.text()).toContain('Konten')
	})

	it('shows the active section and cannot be cleared', () => {
		const select = build().findComponent({ name: 'NcSelect' })
		expect(select.props('modelValue').id).toBe('b')
		expect(select.props('clearable')).toBe(false)
		expect(select.props('ariaLabelCombobox')).toBeTruthy()
	})

	it('emits the id of the chosen section', () => {
		const nav = build()
		const select = nav.findComponent({ name: 'NcSelect' })
		select.vm.$emit('update:modelValue', select.props('options')[2])
		expect(nav.emitted('select')).toEqual([['c']])
	})

	it('shows nothing selected without an active section', () => {
		expect(build(null).findComponent({ name: 'NcSelect' }).props('modelValue')).toBeNull()
	})
})
