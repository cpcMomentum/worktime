import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { AUDIT_HIDDEN_FIELDS, AUDIT_KNOWN_FIELDS, AUDIT_REMOVED_RECORDS, auditChanges, auditFieldLabel, auditFieldValue, auditValues } from '../../src/utils/auditFields.js'
import { getLocale } from '../../src/utils/dateUtils.js'

const t = (_app, text) => text
const AUDITED = ['TimeEntry', 'Absence', 'Employee', 'Project', 'Department', 'Holiday', 'WorkSchedule', 'YearlyCarryover', 'OvertimePayout', 'TimeSurchargeRule', 'MonthClose']

function serialisedKeys(entity) {
	const src = readFileSync(join(__dirname, `../../lib/Db/${entity}.php`), 'utf8')
	const body = src.slice(src.indexOf('function jsonSerialize'))
	return [...body.slice(0, body.indexOf('\n    }')).matchAll(/'(\w+)' =>/g)].map((m) => m[1])
}

describe('audit field labels', () => {
	it.each(AUDITED)('knows every field of %s', (entity) => {
		const keys = serialisedKeys(entity)
		expect(keys).toContain('id')
		expect(keys.filter((k) => ![...AUDIT_KNOWN_FIELDS, ...AUDIT_HIDDEN_FIELDS].includes(k))).toEqual([])
	})

	it('knows the fields and counters of an employee deletion', () => {
		const src = readFileSync(join(__dirname, '../../lib/Service/EmployeeDeletionService.php'), 'utf8')
		const counters = [...src.slice(src.indexOf('$removed = [')).split('];')[0].matchAll(/'(\w+)' =>/g)].map((m) => m[1])
		expect(counters).toContain('timeEntries')
		expect(counters.filter((k) => !AUDIT_REMOVED_RECORDS.includes(k))).toEqual([])
	})

	it.each(['causedBySickAbsenceId', 'deletedAt', 'removedRecords', 'rateCount', 'requestedBy', 'requestedByAffectedPerson', 'requestedAt', 'confirmedBy', 'deletionReason', 'deletionDueAt'])('knows %s, which only a service writes', (key) => {
		expect(AUDIT_KNOWN_FIELDS).toContain(key)
	})

	it('shows an unknown field unchanged', () => {
		expect(auditFieldLabel('somethingNew', t)).toBe('somethingNew')
	})
})

describe('audit field values', () => {
	it.each([
		['isActive', true, 'Ja'],
		['isActive', false, 'Nein'],
		['kind', 'forfeit', 'Ausgebucht'],
		['category', 'saturday', 'Samstag'],
		['absenceVisibility', 'none', 'Niemand'],
		['deletionReason', 'own_request', 'Wunsch der betroffenen Person'],
		['federalStates', ['BY', 'NI'], 'BY, NI'],
		['year', 2026, '2026'],
		['days', 0, '0'],
		['note', '', '—'],
		['exitDate', null, '—'],
		['name', 'true', 'true'],
		['replacesId', 1234, '1234'],
		['approvedBy', 1234, '1234'],
		['leadIds', [], '—'],
		['description', '2026-01-02 08:00-12:00', '2026-01-02 08:00-12:00'],
		['description', '2026-01-02 10:00 (Nachtrag)', '2026-01-02 10:00 (Nachtrag)'],
		['removedRecords', { timeEntries: 3, absences: 0 }, 'Zeiteinträge: 3, Abwesenheiten: 0'],
	])('%s %j becomes %s', (key, value, expected) => {
		expect(auditFieldValue(key, value, t)).toBe(expected)
	})

	it('formats a plain date without shifting the day', () => {
		expect(auditFieldValue('startDate', '2026-07-06', t)).toBe(new Date(2026, 6, 6).toLocaleDateString(getLocale(), { day: '2-digit', month: '2-digit', year: 'numeric' }))
	})

	it('reads a time without zone as UTC', () => {
		const expected = new Date('2026-07-06T10:15:00Z').toLocaleString(getLocale(), { dateStyle: 'short', timeStyle: 'short' })
		expect(auditFieldValue('lockedAt', '2026-07-06 10:15:00', t)).toBe(expected)
		expect(auditFieldValue('approvedAt', '2026-07-06T12:15:00+02:00', t)).toBe(expected)
	})
})

describe('audit rows', () => {
	it('lists only what changed', () => {
		const rows = auditChanges({ oldValues: { id: 1, note: 'a', days: 2, typeName: 'Urlaub' }, newValues: { id: 1, note: 'b', days: 2, typeName: 'Vacation' } }, t)
		expect(rows).toEqual([{ key: 'note', label: 'Bemerkung', old: 'a', new: 'b' }])
	})

	it('reports a change inside an object value', () => {
		const rows = auditChanges({ oldValues: { rule: { from: 1 }, same: { a: 1 } }, newValues: { rule: { from: 2 }, same: { a: 1 } } }, t)
		expect(rows.map((r) => r.key)).toEqual(['rule'])
	})

	it('mentions the approval only for emergency work', () => {
		expect(auditValues({ isEmergency: false, emergencyApproved: true }, t).map((r) => r.key)).toEqual(['isEmergency'])
		expect(auditValues({ isEmergency: true, emergencyApproved: true }, t).map((r) => r.key)).toEqual(['isEmergency', 'emergencyApproved'])
	})

	it('shows the federal state once and skips empty values', () => {
		const rows = auditValues({ federalState: 'BY', federalStateName: 'Bayern', email: null, note: '' }, t)
		expect(rows).toEqual([{ key: 'federalStateName', label: 'Bundesland', value: 'Bayern' }])
	})

	it('keeps the code when there is no name for the federal state', () => {
		expect(auditValues({ federalState: 'BY' }, t)).toEqual([{ key: 'federalState', label: 'Bundesland', value: 'BY' }])
	})
})
