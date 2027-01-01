import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'

vi.mock('@nextcloud/vue/components/NcModal', () => ({
	default: { name: 'NcModal', props: ['labelId', 'noClose', 'size'], emits: ['close'], template: '<section><slot /></section>' },
}))

const { default: FormDialog } = await import('../../src/components/FormDialog.vue')

const render = (props = {}) => mount(FormDialog, {
	props: { labelId: 'wt-test', title: 'Monat zurückweisen', ...props },
	slots: { default: '<input name="reason">', remove: '<button>Entfernen</button>', actions: '<button>Abbrechen</button>' },
})

describe('FormDialog', () => {
	it('names the modal by its heading', () => {
		const wrapper = render()
		expect(wrapper.getComponent({ name: 'NcModal' }).props('labelId')).toBe('wt-test')
		expect(wrapper.get('h3#wt-test').text()).toBe('Monat zurückweisen')
	})

	it('locks the fields and the way out while saving', () => {
		const wrapper = render({ saving: true })
		expect(wrapper.get('.wt-dialog__body').attributes('inert')).toBeDefined()
		expect(wrapper.getComponent({ name: 'NcModal' }).props('noClose')).toBe(true)
		expect(render().get('.wt-dialog__body').attributes('inert')).toBeUndefined()
	})

	it('is the only way to open an input dialog, and dates never use the browser field', () => {
		const vue = execSync('git ls-files src', { encoding: 'utf8' }).split('\n').filter((f) => f.endsWith('.vue'))
		const withModal = vue.filter((f) => readFileSync(f, 'utf8').includes('<NcModal'))
		// Read-only windows: audit entry, month review, day panel on phones, release notes.
		expect(withModal.sort()).toEqual([
			'src/components/AuditDetailModal.vue',
			'src/components/FormDialog.vue',
			'src/components/MonthApprovalModal.vue',
			'src/components/WhatsNewDialog.vue',
			'src/views/TimeTrackingView.vue',
		])
		expect(vue.filter((f) => /<input(?:(?!>)[^"]|"[^"]*")*type="date"/.test(readFileSync(f, 'utf8')))).toEqual([])
	})
})
