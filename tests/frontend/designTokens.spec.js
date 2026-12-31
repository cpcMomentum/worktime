import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { AUDIT_ACTIONS, auditActionTone } from '../../src/utils/auditActions.js'

const ALLOWED = ['11px', '12px', '13px', '14px', '16px', '24px', 'var(--default-font-size)', 'inherit']
const lines = execSync('git ls-files -co --exclude-standard src', { encoding: 'utf8' }).split('\n')
	.filter((f) => /\.(vue|css)$/.test(f))
	.flatMap((f) => readFileSync(f, 'utf8').split('\n').map((text, i) => ({ at: `${f}:${i + 1}`, text: text.trim() })))

describe('font sizes', () => {
	it('come from the fixed scale in docs/design-system.md', () => {
		const wrong = lines.filter(({ text }) => {
			const size = text.match(/font-size:\s*([^;}]+)/)?.[1].trim()
			return size && !ALLOWED.includes(size)
		})
		expect(wrong.map(({ at, text }) => `${at} ${text}`)).toEqual([])
	})
})

describe('badges', () => {
	const css = readFileSync('src/styles/badge.css', 'utf8')

	it('have a style for every tone an audit action uses', () => {
		for (const { id } of AUDIT_ACTIONS) expect(css).toContain(`.wt-badge--${auditActionTone(id)} {`)
	})

	it('mark losing something as error and approval as success', () => {
		expect(auditActionTone('delete')).toBe('error')
		expect(auditActionTone('reject')).toBe('error')
		expect(auditActionTone('approve')).toBe('success')
		expect(auditActionTone('reopen_month')).toBe('warning')
		expect(auditActionTone('unbekannt')).toBe('neutral')
	})

	it('never put white text on a category color', () => {
		expect(lines.filter(({ text }) => /background:.*--wt-.*color:\s*(#fff|white)/.test(text)).map(({ at }) => at)).toEqual([])
	})
})

describe('counted federal states', () => {
	it('always use a plural form', () => {
		expect(lines.filter(({ text }) => /\{count\} Bundesländer|length \}\} \{\{ t\('worktime', 'Bundesländer'/.test(text)).map(({ at }) => at)).toEqual([])
	})
})
