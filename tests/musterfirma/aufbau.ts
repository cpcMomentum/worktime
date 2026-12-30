import { expect, type APIRequestContext } from '@playwright/test'
import { APP } from '../e2e/rollen.ts'

export type Schritt = { tu: string } & Record<string, unknown>

export interface Urlaub { anspruch: number, genommen: number, rest: number }

export interface Soll {
	soll: number[]
	ist: number[]
	fehltage: number[]
	/** Stunden vor dem Beginn des Stundenkontos, sichtbar, aber nicht im Ist. */
	vorBeginn?: number[]
	jahressaldo: number
	urlaub: Urlaub
	urlaub2026?: Urlaub
	wochenstunden?: Record<string, number[]>
}

export interface Fall {
	kennung: string
	fall: string
	land: string
	eintritt: string
	profil: { tage: number[], urlaub: number }
	uebernommen?: boolean
	urlaubVorher?: number
	schritte: Schritt[]
	erwartet: Soll
	rechenweg: string
	/** Offener Fehler: Der Aufbau muss mit genau dieser Meldung scheitern, bis er behoben ist. */
	bekannterFehler?: { was: string, meldung: string }
}

const GRUND = 'Musterfirma: Fall anlegen'
const TAGE = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

const tagesstunden = (tage: number[]) => Object.fromEntries(TAGE.map((tag, i) => [tag, tage[i]]))

export async function rufe(admin: APIRequestContext, art: 'get' | 'post' | 'put' | 'delete', pfad: string, data?: object) {
	const antwort = await admin[art](`${APP}api/${pfad}`, data ? { data } : undefined)
	expect(antwort.ok(), `${art.toUpperCase()} ${pfad}: HTTP ${antwort.status()} ${(await antwort.text()).slice(0, 500)}`).toBeTruthy()
	return antwort.json()
}

export const stelle = (admin: APIRequestContext, settings: Record<string, string>) => rufe(admin, 'put', 'settings', { settings })

/** Legt eine Person der Musterfirma so an, wie es ein Admin über die Oberfläche täte. */
export async function lege(admin: APIRequestContext, fall: Fall): Promise<number> {
	const stammdaten = {
		firstName: fall.kennung,
		lastName: 'Musterfirma',
		federalState: fall.land,
		entryDate: fall.eintritt,
		vacationTransferred: fall.uebernommen ?? false,
		vacationDaysUsed: fall.urlaubVorher ?? null,
	}
	const person = await rufe(admin, 'post', 'employees', {
		...stammdaten,
		userId: `wt-${fall.kennung}`,
		vacationDays: fall.profil.urlaub,
		dayHours: tagesstunden(fall.profil.tage),
	})
	const employeeId = (person.employee ?? person).id as number
	const gemerkt: Record<string, number> = {}

	const ausfuehren: Record<string, (s: Schritt) => Promise<unknown>> = {
		arbeit: async (s) => {
			// Ein vergangenes Jahr ist gesperrt, eine nachträgliche Freigabe ginge dort nicht mehr.
			if (s.notarbeit) {
				await stelle(admin, { emergency_work_requires_approval: s.notarbeit === 'offen' ? '1' : '0' })
			}
			const eintrag = await rufe(admin, 'post', 'time-entries', {
				employeeId,
				date: s.datum,
				startTime: s.von,
				endTime: s.bis,
				breakMinutes: s.pause,
				description: 'Musterfirma',
				isEmergency: Boolean(s.notarbeit),
				reason: GRUND,
			})
			const id = (eintrag.timeEntry ?? eintrag.entry ?? eintrag).id as number
			if (s.merke) {
				gemerkt[String(s.merke)] = id
			}
		},
		abwesend: async (s) => {
			const a = await rufe(admin, 'post', 'absences', {
				employeeId,
				type: s.art,
				startDate: s.von,
				endDate: s.bis,
				scope: s.anteil ?? 1,
				absenceMinutes: s.minuten ?? null,
				reason: GRUND,
			})
			if (a.status === 'pending') {
				await rufe(admin, 'post', `absences/${a.id}/approve`)
			}
		},
		profil: (s) => rufe(admin, 'post', `employees/${employeeId}/schedules`, {
			validFrom: s.ab,
dayHours: tagesstunden(s.tage as number[]),
vacationDays: s.urlaub,
		}),
		profilBerichtigen: async (s) => {
			const profile = await rufe(admin, 'get', `employees/${employeeId}/schedules`)
			await rufe(admin, 'put', `employees/${employeeId}/schedules/${profile[0].id}`, {
				dayHours: tagesstunden(s.tage as number[]),
vacationDays: s.urlaub,
			})
		},
		austritt: (s) => rufe(admin, 'put', `employees/${employeeId}`, { ...stammdaten, exitDate: s.datum }),
		ruhend: async (s) => {
			await rufe(admin, 'put', `employees/${employeeId}/resting`, { resting: true, restingFrom: s.von, reason: GRUND })
			await rufe(admin, 'put', `employees/${employeeId}/resting`, { resting: false, restingUntil: s.bis })
		},
		betriebsferien: (s) => rufe(admin, 'post', 'absences/company-vacation', {
			startDate: s.von,
endDate: s.bis,
employeeIds: [employeeId],
overageHandling: s.rest,
		}),
		feiertag: (s) => rufe(admin, 'post', 'holidays', {
			date: s.datum,
name: 'Betriebsfeiertag',
federalStates: [fall.land],
scope: s.anteil,
		}),
		uebertrag: async (s) => {
			const u = await rufe(admin, 'put', 'carryover', {
				employeeId,
year: s.jahr,
overtimeMinutes: Number(s.stunden) * 60,
vacationDays: s.urlaub,
			})
			await rufe(admin, 'post', `carryover/${(u.carryover ?? u).id}/lock`)
		},
		auszahlung: (s) => rufe(admin, 'post', 'overtime-payouts', {
			employeeId,
payoutDate: s.datum,
minutes: Number(s.stunden) * 60,
note: GRUND,
		}),
		stundenkonto: async (s) => {
			const wunsch = {
				startDate: s.ab,
openingMinutes: s.stunden === null ? null : Number(s.stunden) * 60,
			}
			const vorschau = await rufe(admin, 'post', `employees/${employeeId}/time-balance-start/preview`, wunsch)
			await rufe(admin, 'put', `employees/${employeeId}/time-balance-start`, { ...wunsch, previewToken: vorschau.token })
		},
		genehmigen: async (s) => {
			const [year, month] = String(s.monat).split('-').map(Number)
			await rufe(admin, 'post', 'time-entries/submit-month', { employeeId, year, month })
			await rufe(admin, 'post', 'time-entries/approve-month', { employeeId, year, month })
		},
		loeschen: (s) => rufe(admin, 'delete', `time-entries/${gemerkt[String(s.eintrag)]}`, { reason: GRUND }),
	}

	for (const schritt of fall.schritte) {
		if (!(schritt.tu in ausfuehren)) {
			throw new Error(`${fall.kennung}: unbekannter Schritt ${schritt.tu}`)
		}
		await ausfuehren[schritt.tu](schritt)
	}
	return employeeId
}
