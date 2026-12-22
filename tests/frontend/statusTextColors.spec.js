import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// Nextcloud's --color-error/-success/-warning are light backgrounds; text needs the -text variants.
const BACKGROUND_AS_TEXT = /(?<![-\w])color\s*:\s*var\(\s*--color-(error|success|warning)\s*[,)]/

const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
	const path = join(dir, entry.name)
	if (entry.isDirectory()) {
		return files(path)
	}
	return /\.(vue|css|scss)$/.test(entry.name) ? [path] : []
})

describe('status text colors', () => {
	it('never use a status background color as text color', () => {
		const hits = files(join(__dirname, '../../src')).flatMap((file) => readFileSync(file, 'utf8')
			.split('\n')
			.map((line, i) => ({ file, line: i + 1, text: line.trim() }))
			.filter(({ text }) => BACKGROUND_AS_TEXT.test(text)))

		expect(hits.map(({ file, line, text }) => `${file.split('/src/')[1]}:${line} ${text}`)).toEqual([])
	})

	it('still allows the text variants and background use', () => {
		for (const ok of ['color: var(--color-error-text);', 'background-color: var(--color-error);', 'border-color: var(--color-warning);']) {
			expect(BACKGROUND_AS_TEXT.test(ok)).toBe(false)
		}
		expect(BACKGROUND_AS_TEXT.test('color: var(--color-success);')).toBe(true)
	})
})
