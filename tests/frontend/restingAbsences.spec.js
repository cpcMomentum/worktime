import { describe, it, expect, beforeEach, vi } from 'vitest'

const dialog = { text: '', title: '', buttons: [], severity: null, shown: 0 }

vi.mock('@nextcloud/dialogs', () => ({
	getDialogBuilder: (title) => {
		dialog.title = title
		const builder = {
			setText: (text) => { dialog.text = text; return builder },
			setSeverity: (severity) => { dialog.severity = severity; return builder },
			setButtons: (buttons) => { dialog.buttons = buttons; return builder },
			build: () => ({ show: () => { dialog.shown++; return Promise.resolve() } }),
		}
		return builder
	},
}))

const { restingAbsencesText, showRestingAbsencesNotice } = await import('../../src/utils/restingAbsences.js')

const vacation = { typeLabel: 'Urlaub', status: 'approved', startDate: '2026-06-10', endDate: '2026-06-12' }
const sick = { typeLabel: 'Krankheit', status: 'pending', startDate: '2026-06-15', endDate: '2026-06-15' }

describe('restingAbsencesText', () => {
	it('lists type, range and status per absence', () => {
		const text = restingAbsencesText([vacation, sick])
		expect(text).toContain('- Urlaub: ')
		expect(text).toContain('genehmigt')
		expect(text).toContain('- Krankheit: ')
		expect(text).toContain('beantragt')
	})

	it('shows a single day without a range', () => {
		const lines = restingAbsencesText([sick]).split('\n').filter((l) => l.startsWith('- '))
		expect(lines[0]).not.toContain(' bis ')
	})
})

describe('showRestingAbsencesNotice', () => {
	beforeEach(() => {
		dialog.shown = 0
		dialog.text = ''
	})

	it('shows nothing for an empty or missing list', () => {
		showRestingAbsencesNotice([])
		showRestingAbsencesNotice(undefined)
		expect(dialog.shown).toBe(0)
	})

	it('opens a warning dialog with the list', () => {
		showRestingAbsencesNotice([vacation])
		expect(dialog.shown).toBe(1)
		expect(dialog.severity).toBe('warning')
		expect(dialog.text).toContain('Urlaub')
	})
})
