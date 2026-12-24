import { describe, expect, it } from 'vitest'
import { surchargeHistory, surchargePayload, surchargeRows, surchargeRowValid } from '../../src/utils/timeSurcharges.js'

const rules = [
    { id: 1, category: 'saturday', validFrom: '2026-01-01', percent: 25, windowStart: null, windowEnd: null },
    { id: 2, category: 'saturday', validFrom: '2026-06-01', percent: 50, windowStart: '13:00', windowEnd: '00:00' },
    { id: 3, category: 'night', validFrom: '2026-01-01', percent: 25, windowStart: '22:00', windowEnd: '06:00' },
]

describe('time surcharge form', () => {
    it('shows the newest rule per category in the order of the prototype', () => {
        const rows = surchargeRows(rules, '2026-12-24')

        expect(rows.map((r) => r.category)).toEqual(['saturday', 'sunday', 'holiday', 'special_day', 'night'])
        expect(rows[0]).toMatchObject({ percent: 50, windowStart: '13:00', windowEnd: '00:00', validFrom: '2026-06-01' })
        expect(rows[1]).toMatchObject({ percent: '', windowStart: '', windowEnd: '', validFrom: '2026-12-24' })
        expect(rows[4]).toMatchObject({ percent: 25, windowStart: '22:00', windowEnd: '06:00' })
    })

    it('suggests the night window 23 to 6 when no night rule exists', () => {
        const rows = surchargeRows([], '2026-12-24')

        expect(rows[4]).toMatchObject({ windowStart: '23:00', windowEnd: '06:00' })
    })

    it('lists older rules with the day before their successor', () => {
        expect(surchargeHistory(rules)).toEqual([{ id: 1, category: 'saturday', percent: 25, validFrom: '2026-01-01', validUntil: '2026-05-31' }])
    })

    it('sends only rows with a rate and empty windows as null', () => {
        const rows = surchargeRows(rules, '2026-12-24')
        rows[1].percent = 50

        const payload = surchargePayload(rows)

        expect(payload.map((r) => r.category)).toEqual(['saturday', 'sunday', 'night'])
        expect(payload[1]).toEqual({ category: 'sunday', percent: 50, windowStart: null, windowEnd: null, validFrom: '2026-12-24' })
    })

    it('marks rows that keep an existing rule', () => {
        const rows = surchargeRows(rules, '2026-12-24')

        expect(rows[0].existing).toBe(true)
        expect(rows[1].existing).toBe(false)
    })

    it('rejects clearing the rate of an existing rule and a night window without length', () => {
        const row = { category: 'saturday', percent: '', windowStart: '', windowEnd: '', validFrom: '2026-12-24', existing: true }

        expect(surchargeRowValid(row)).toBe(false)
        expect(surchargeRowValid({ ...row, category: 'night', percent: 25, windowStart: '22:00', windowEnd: '22:00' })).toBe(false)
    })

    it('accepts a rate of 0 and rejects a half window or a night without window', () => {
        const row = { category: 'saturday', percent: 0, windowStart: '', windowEnd: '', validFrom: '2026-12-24' }

        expect(surchargeRowValid(row)).toBe(true)
        expect(surchargeRowValid({ ...row, percent: '' })).toBe(true)
        expect(surchargeRowValid({ ...row, windowStart: '13:00' })).toBe(false)
        expect(surchargeRowValid({ ...row, percent: 1000.5 })).toBe(false)
        expect(surchargeRowValid({ ...row, percent: 12.345 })).toBe(false)
        expect(surchargeRowValid({ ...row, category: 'night', percent: 25 })).toBe(false)
        expect(surchargeRowValid({ ...row, validFrom: '', percent: 10 })).toBe(false)
    })
})
