import { describe, it, expect } from 'vitest'
import { buildApprovedItems, filterApprovedItems } from '../../src/utils/approvedItems.js'
import { NO_DEPARTMENT } from '../../src/utils/departmentFilter.js'

const fmt = {
    monthLabel: () => 'Monat',
    monthDetail: m => `${m.month}/${m.year}`,
    absenceLabel: a => a.type,
    absenceDetail: a => `${a.startDate}–${a.endDate}`,
}

const months = [
    { employeeId: 1, employeeName: 'Lea', employeeUserId: 'lea', year: 2026, month: 9, approvedAt: '2026-10-02T08:00:00+00:00' },
]
const absences = [
    { id: 7, employeeId: 2, employeeName: 'Tim', employeeUserId: 'tim', type: 'vacation', startDate: '2026-10-05', endDate: '2026-10-09', note: 'Familie', approvedAt: '2026-10-03T09:00:00+02:00', approvedByName: 'Max' },
    { id: 8, employeeId: 1, employeeName: 'Lea', employeeUserId: 'lea', type: 'special', startDate: '2026-11-16', endDate: '2026-11-16', approvedAt: null },
    { id: 9, employeeId: 1, employeeName: 'Lea', employeeUserId: 'lea', type: 'training', startDate: '2026-08-03', endDate: '2026-08-03', approvedAt: '2026-07-01T10:00:00+02:00' },
]

describe('buildApprovedItems', () => {
    const items = buildApprovedItems(months, absences, fmt)

    it('merges months and absences, newest approval first, without timestamp last', () => {
        expect(items.map(i => i.key)).toEqual(['a-7', 'm-1-2026-9', 'a-9', 'a-8'])
    })

    it('carries note, approver and labels of an absence', () => {
        expect(items[0]).toMatchObject({ kind: 'absence', id: 7, note: 'Familie', approvedByName: 'Max', typeLabel: 'vacation', detail: '2026-10-05–2026-10-09' })
    })

    it('keeps the month row for the reopen action', () => {
        expect(items[1]).toMatchObject({ kind: 'month', typeLabel: 'Monat', detail: '9/2026', note: '', approvedByName: '' })
        expect(items[1].month).toBe(months[0])
    })
})

describe('filterApprovedItems', () => {
    const items = buildApprovedItems(months, absences, fmt)
    const deptOf = i => ({ 1: 5, 2: null }[i.employeeId])

    it('keeps everything for all and for unknown kinds such as emergency', () => {
        expect(filterApprovedItems(items, 'all', null, deptOf)).toHaveLength(4)
        expect(filterApprovedItems(items, 'emergency', null, deptOf)).toHaveLength(4)
    })

    it('filters by kind', () => {
        expect(filterApprovedItems(items, 'month', null, deptOf).map(i => i.key)).toEqual(['m-1-2026-9'])
        expect(filterApprovedItems(items, 'absence', null, deptOf)).toHaveLength(3)
    })

    it('filters by department including the no-department bucket', () => {
        expect(filterApprovedItems(items, 'all', 5, deptOf).every(i => i.employeeId === 1)).toBe(true)
        expect(filterApprovedItems(items, 'all', NO_DEPARTMENT, deptOf).map(i => i.key)).toEqual(['a-7'])
    })
})
