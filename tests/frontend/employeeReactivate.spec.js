import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

vi.mock('../../src/services/api.js', () => {
	const reply = vi.fn().mockResolvedValue({ data: [] })
	return { default: { get: reply, put: reply, post: reply, delete: reply }, handleApiError: vi.fn() }
})

const { default: EmployeeList } = await import('../../src/components/EmployeeList.vue')

const t = (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : s)
const resting = { id: 28, fullName: 'Tim Kittel', isActive: 0, restingFrom: '2026-11-03', restingUntil: null }

function render() {
	setActivePinia(createPinia())
	return mount(EmployeeList, {
		props: { employees: [resting] },
		global: {
			config: { globalProperties: { t } },
			stubs: {
				NcDialog: { template: '<div class="nc-dialog"><slot /><slot name="actions" /></div>' },
				NcButton: { emits: ['click'], template: '<button @click="$emit(\'click\')"><slot /></button>' },
				NcTextField: true,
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

		const input = wrapper.find('input[name="restingUntil"]')
		expect(input.exists()).toBe(true)
		expect(input.element.value).toBe(new Date().toLocaleDateString('en-CA'))

		await input.setValue('2026-11-06')
		wrapper.vm.reactivateConfirmed()

		expect(wrapper.emitted('reactivate')[0][0]).toEqual({ employee: resting, restingUntil: '2026-11-06' })
	})
})
