import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { AUDIT_ACTIONS, auditActionLabel } from '../../src/utils/auditActions.js'

const t = (_app, text) => `t:${text}`

function phpFiles(dir) {
    return readdirSync(dir).flatMap((name) => {
        const path = join(dir, name)
        return statSync(path).isDirectory() ? phpFiles(path) : (name.endsWith('.php') ? [path] : [])
    })
}

function backendActions() {
    const found = new Set()
    for (const file of phpFiles(join(__dirname, '../../lib'))) {
        const src = readFileSync(file, 'utf8')
        for (const m of src.matchAll(/auditLogService->log\([^,]+,\s*'([a-z_]+)'/g)) {
            found.add(m[1])
        }
        for (const m of src.matchAll(/const ACTION_[A-Z_]+\s*=\s*'([a-z_]+)'/g)) {
            found.add(m[1])
        }
    }
    return [...found].sort()
}

describe('auditActionLabel', () => {
    it('kennt jede Aktion, die das Backend ins Audit-Log schreibt', () => {
        const actions = backendActions()
        expect(actions).toContain('reopen')
        const known = AUDIT_ACTIONS.map((a) => a.id)
        expect(actions.filter((a) => !known.includes(a))).toEqual([])
    })

    it.each(['reopen', 'cancel', 'approve_emergency'])('übersetzt %s statt den Schlüssel zu zeigen', (action) => {
        expect(auditActionLabel(action, t)).toMatch(/^t:/)
    })

    it('zeigt einen unbekannten Schlüssel unverändert', () => {
        expect(auditActionLabel('unbekannt', t)).toBe('unbekannt')
    })
})
