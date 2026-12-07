import { matchesDepartment } from './departmentFilter.js'

/**
 * Merge approved months and approved absences into one list, newest approval first.
 *
 * @param {Array} months rows of /time-entries/approved-months
 * @param {Array} absences rows of /absences/approved
 * @param {object} fmt { monthLabel(m), monthDetail(m), absenceLabel(a), absenceDetail(a) }
 * @return {Array}
 */
export function buildApprovedItems(months, absences, fmt) {
    const fromMonths = months.map(m => ({
        key: `m-${m.employeeId}-${m.year}-${m.month}`,
        kind: 'month',
        month: m,
        employeeId: m.employeeId,
        employeeName: m.employeeName,
        employeeUserId: m.employeeUserId,
        typeLabel: fmt.monthLabel(m),
        detail: fmt.monthDetail(m),
        note: '',
        approvedAt: m.approvedAt || null,
        approvedByName: '',
    }))
    const fromAbsences = absences.map(a => ({
        key: `a-${a.id}`,
        kind: 'absence',
        id: a.id,
        employeeId: a.employeeId,
        employeeName: a.employeeName,
        employeeUserId: a.employeeUserId,
        typeLabel: fmt.absenceLabel(a),
        detail: fmt.absenceDetail(a),
        note: a.note || '',
        approvedAt: a.approvedAt || null,
        approvedByName: a.approvedByName || '',
    }))
    const time = (item) => (item.approvedAt ? Date.parse(item.approvedAt) || 0 : 0)
    return [...fromMonths, ...fromAbsences].sort((x, y) => time(y) - time(x))
}

/**
 * Narrow the approved list by kind ('all' | 'absence' | 'month') and department.
 *
 * @param {Array} items result of buildApprovedItems
 * @param {string} kind kind filter; anything else than absence/month means all
 * @param {number|null} departmentId selected department, null for all
 * @param {Function} departmentOf (item) => number|null
 * @return {Array}
 */
export function filterApprovedItems(items, kind, departmentId, departmentOf) {
    return items.filter(i =>
        (kind !== 'absence' && kind !== 'month' ? true : i.kind === kind)
        && matchesDepartment(departmentOf(i), departmentId),
    )
}
