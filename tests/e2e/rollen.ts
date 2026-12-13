export const PASSWORT = process.env.WT_E2E_PASSWORT ?? 'e2e-Wt-2026-Test!'

export type Fenster = 'monat' | 'tag' | 'abwesenheit'

export interface Rolle {
	name: string
	uid: string
	sitzung: string
	ansichten: string[]
	fenster: Fenster[]
}

export const ROLLEN: Rolle[] = [
	{
		name: 'Admin',
		uid: 'wt-e2e-admin',
		sitzung: 'tests/e2e/.auth/admin.json',
		ansichten: ['team', 'approvals', 'evaluation', 'audit', 'settings'],
		fenster: ['monat'],
	},
	{
		name: 'HR',
		uid: 'wt-e2e-hr',
		sitzung: 'tests/e2e/.auth/hr.json',
		ansichten: ['tracking', 'absences', 'team', 'approvals', 'evaluation', 'audit', 'my-settings', 'settings'],
		fenster: ['monat', 'tag'],
	},
	{
		name: 'Vorgesetzter',
		uid: 'wt-e2e-chef',
		sitzung: 'tests/e2e/.auth/chef.json',
		ansichten: ['tracking', 'absences', 'team', 'approvals', 'my-settings'],
		fenster: ['monat', 'tag'],
	},
	{
		name: 'Mitarbeiter',
		uid: 'wt-e2e-ma',
		sitzung: 'tests/e2e/.auth/ma.json',
		ansichten: ['tracking', 'absences', 'team', 'my-settings'],
		fenster: ['tag', 'abwesenheit'],
	},
]

export const APP = '/index.php/apps/worktime/'
