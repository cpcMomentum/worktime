import { describe, it, expect, vi } from 'vitest'

vi.mock('@nextcloud/axios', () => ({ default: { create: vi.fn(() => ({})) } }))
vi.mock('@nextcloud/router', () => ({ generateUrl: (p) => p }))
vi.mock('@nextcloud/l10n', () => ({ translate: (app, s) => s }))

const { handleApiError } = await import('../../src/services/api.js')

function catchError(error) {
	try {
		handleApiError(error)
	} catch (e) {
		return e
	}
	return null
}

describe('handleApiError userMessage', () => {
	it('sets userMessage for validation errors', () => {
		const e = catchError({ response: { data: { errors: { a: ['Eins'], b: 'Zwei' } } } })
		expect(e.message).toBe('Eins. Zwei')
		expect(e.userMessage).toBe('Eins. Zwei')
	})

	it('does not double the period when messages already end with one', () => {
		const e = catchError({ response: { data: { errors: { workingTime: ['Pause fehlt.', 'Zu lang!'], b: 'Drei' } } } })
		expect(e.message).toBe('Pause fehlt. Zu lang! Drei')
	})

	it('sets no userMessage for a 500 response', () => {
		const e = catchError({ response: { data: { error: 'An unexpected error occurred' } } })
		expect(e.message).toBe('An unexpected error occurred')
		expect(e.userMessage).toBeUndefined()
	})

	it('sets no userMessage for a network error', () => {
		const e = catchError(new Error('Network Error'))
		expect(e.message).toBe('Network Error')
		expect(e.userMessage).toBeUndefined()
	})
})
