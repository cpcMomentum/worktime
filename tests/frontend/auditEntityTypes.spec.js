import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { AUDIT_ENTITY_TYPES, auditEntityTypeLabel, auditEntityTypeOptions } from '../../src/utils/auditEntityTypes.js'

const t = (_app, text) => `t:${text}`

function phpFiles(dir) {
    return readdirSync(dir).flatMap((name) => {
        const path = join(dir, name)
        return statSync(path).isDirectory() ? phpFiles(path) : (name.endsWith('.php') ? [path] : [])
    })
}

function backendEntityTypes() {
    const found = new Set()
    for (const file of phpFiles(join(__dirname, '../../lib'))) {
        const src = readFileSync(file, 'utf8')
        for (const m of src.matchAll(/log(?:Create|Update|Delete)\(\s*[^,]+,\s*'([a-z_]+)'/g)) {
            found.add(m[1])
        }
        for (const m of src.matchAll(/->log\(\s*[^,]+,\s*'[a-z_]+',\s*'([a-z_]+)'/g)) {
            found.add(m[1])
        }
        for (const m of src.matchAll(/const ENTITY_[A-Z_]+\s*=\s*'([a-z_]+)'/g)) {
            found.add(m[1])
        }
    }
    return [...found].sort()
}

describe('Audit-Entitätstypen', () => {
    it('kennt jeden Typ, den das Backend ins Audit-Log schreibt', () => {
        const types = backendEntityTypes()
        expect(types).toContain('yearly_carryover')
        const known = AUDIT_ENTITY_TYPES.map((x) => x.id)
        expect(types.filter((x) => !known.includes(x))).toEqual([])
    })

    it('bietet jeden Typ im Filter an', () => {
        const ids = auditEntityTypeOptions(t).map((o) => o.id)
        expect(ids).toEqual(expect.arrayContaining(['yearly_carryover', 'overtime_payout', 'holiday', 'work_schedule', 'project_budget', 'department']))
    })

    it.each(['yearly_carryover', 'overtime_payout', 'holiday', 'work_schedule', 'project_budget', 'department'])('übersetzt %s', (type) => {
        expect(auditEntityTypeLabel(type, t)).toMatch(/^t:/)
    })

    it('zeigt einen unbekannten Typ unverändert', () => {
        expect(auditEntityTypeLabel('unbekannt', t)).toBe('unbekannt')
    })
})
