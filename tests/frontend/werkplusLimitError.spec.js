import { describe, it, expect, vi, beforeEach } from 'vitest'

const BUY = 'https://werkwolke.de/preis?app=worktime'

vi.mock('@nextcloud/axios', () => ({ default: { create: vi.fn(() => ({})) } }))
vi.mock('@nextcloud/router', () => ({ generateUrl: (p) => p }))
vi.mock('@nextcloud/l10n', () => ({ translate: (app, s) => s }))
vi.mock('@nextcloud/initial-state', () => ({
	loadState: () => ({ buy: BUY, features: 'https://werkwolke.de/funktionen#worktime', trial: 'https://werkwolke.de/testen?app=worktime' }),
}))
const dialogs = vi.hoisted(() => ({ showError: vi.fn(), showMessage: vi.fn() }))
vi.mock('@nextcloud/dialogs', () => ({
	showError: dialogs.showError,
	showMessage: dialogs.showMessage,
	showWarning: vi.fn(),
	showSuccess: vi.fn(),
	getDialogBuilder: vi.fn(),
	ToastType: { ERROR: 'toast-error' },
}))

const { handleApiError } = await import('../../src/services/api.js')
const { showErrorMessage } = await import('../../src/utils/errorHandler.js')

function caught(data) {
	try {
		handleApiError({ response: { status: 403, data } })
	} catch (e) {
		return e
	}
	return null
}

describe('werkplusLimit', () => {
	beforeEach(() => {
		dialogs.showError.mockClear()
		dialogs.showMessage.mockClear()
	})

	it('keeps the marker of the server on the error', () => {
		expect(caught({ error: 'Nur mit WerkPlus', code: 'werkplus_required', werkplusLimit: true }).werkplusLimit).toBe(true)
		expect(caught({ error: 'kaputt' }).werkplusLimit).toBeUndefined()
		expect(caught({ error: 'x', werkplusLimit: 'true' }).werkplusLimit).toBeUndefined()
	})

	it('shows the unlock link with a limit error', () => {
		showErrorMessage('Nur mit WerkPlus', caught({ error: 'Nur mit WerkPlus', werkplusLimit: true }))

		expect(dialogs.showError).not.toHaveBeenCalled()
		const [node, options] = dialogs.showMessage.mock.calls[0]
		expect(options.type).toBe('toast-error')
		expect(node.textContent).toContain('Nur mit WerkPlus')
		const link = node.querySelector('a')
		expect(link.getAttribute('href')).toBe(BUY)
		expect(link.getAttribute('target')).toBe('_blank')
		expect(link.getAttribute('rel')).toBe('noopener noreferrer')
		expect(link.textContent).toBe('Mit WerkPlus freischalten')
	})

	it('keeps the message as plain text, never as markup', () => {
		showErrorMessage('<img src=x onerror=alert(1)>', { werkplusLimit: true })
		const [node] = dialogs.showMessage.mock.calls[0]
		expect(node.querySelector('img')).toBeNull()
		expect(node.textContent).toContain('<img src=x onerror=alert(1)>')
	})

	it('shows any other error as before', () => {
		showErrorMessage('kaputt', new Error('kaputt'))
		showErrorMessage('auch kaputt')
		expect(dialogs.showMessage).not.toHaveBeenCalled()
		expect(dialogs.showError.mock.calls).toEqual([['kaputt'], ['auch kaputt']])
	})
})
