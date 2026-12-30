import { expect, request, test, type APIRequestContext } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { lege, rufe, stelle, type Fall, type Urlaub } from '../musterfirma/aufbau.ts'
import { pdfZeilen } from '../musterfirma/pdftext.ts'
import { APP, PASSWORT } from './rollen.ts'

// Sollwerte sind unabhängig von WorkTime gerechnet. Nie an die Ausgabe anpassen, siehe tests/musterfirma/README.md.
const FAELLE: Fall[] = JSON.parse(readFileSync(new URL('../musterfirma/faelle.json', import.meta.url), 'utf8'))
const JAHR = 2025
const MONATE = Array.from({ length: 12 }, (_, i) => i + 1)

const ids: Record<string, number> = {}
let admin: APIRequestContext

const min = (stunden: number) => Math.round(stunden * 60)
const summe = (werte: number[]) => werte.reduce((a, b) => a + b, 0)
const uhr = (stunden: number) => `${Math.floor(min(stunden) / 60)}:${String(min(stunden) % 60).padStart(2, '0')}`

const vorzeichen = (stunden: number) => `${stunden > 0 ? '+' : stunden < 0 ? '-' : ''}${uhr(Math.abs(stunden))} Std.`

/** Summenblock des Arbeitszeitnachweises; fehlt ein Wert, ist er null. */
function nachweis(zeilen: string[]) {
	const text = zeilen.join('\n')
	const minuten = (muster: RegExp) => {
		const m = text.match(muster)
		return m ? (m[1] ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) : null
	}
	const tage = (muster: RegExp) => {
		const m = text.match(muster)
		return m ? Number(m[1].replace(',', '.')) : null
	}
	return {
		soll: minuten(/Soll-Arbeitszeit: (-?)(\d+):(\d\d) Std\./),
		ist: minuten(/Ist-Arbeitszeit: (-?)(\d+):(\d\d) Std\./),
		saldo: minuten(/(?:Überstunden|Minusstunden)(?: vor Abgeltung)? \((?:Monat|Zeitraum)\): (-?)(\d+):(\d\d) Std\./),
		fehltage: tage(/Abwesenheitstage: (-?[\d,]+)/),
		anspruch: tage(/Anspruch \d{4}: (-?[\d,]+)/),
		genommen: tage(/Genommen bis [\d.]+: (-?[\d,]+)/),
		rest: tage(/Resturlaub: (-?[\d,]+)/),
	}
}

test.describe('Musterfirma', () => {
	test.beforeAll(async () => {
		admin = await request.newContext({
			baseURL: process.env.WT_E2E_URL ?? 'http://localhost:8093',
			httpCredentials: { username: 'wt-e2e-admin', password: PASSWORT, send: 'always' },
			extraHTTPHeaders: { 'OCS-APIRequest': 'true', Accept: 'application/json', 'Accept-Language': 'de' },
		})
		await stelle(admin, { hourly_sick_enabled: '1', emergency_work_enabled: '1', approval_required: '1', pdf_archive_user: 'wt-e2e-admin' })
		for (const person of await rufe(admin, 'get', 'employees')) {
			ids[person.userId] = person.id
		}
	})

	test.afterAll(async () => {
		await stelle(admin, {
			hourly_sick_enabled: '0',
emergency_work_enabled: '0',
emergency_work_requires_approval: '0',
approval_required: '0',
pdf_archive_user: '',
		})
		await admin.dispose()
	})

	for (const fall of FAELLE) {
		test(`${fall.kennung}: ${fall.fall}`, async () => {
			test.setTimeout(120_000)
			// Der bekannte Fehler betrifft nur SQLite; auf anderen Datenbanken wird der Fall voll geprüft.
			if (fall.bekannterFehler && (process.env.WT_E2E_DB ?? 'sqlite') === 'sqlite') {
				test.info().annotations.push({ type: 'bekannter Fehler', description: fall.bekannterFehler.was })
				await expect(lege(admin, fall), 'Der Fehler ist behoben: "bekannterFehler" aus der Falldatei nehmen').rejects.toThrow(fall.bekannterFehler.meldung)
				return
			}
			const { erwartet } = fall
			expect(ids[`wt-${fall.kennung}`], 'Person gibt es schon: Wegwerf-Instanz neu aufsetzen').toBeUndefined()
			const id = ids[`wt-${fall.kennung}`] = await lege(admin, fall)
			const saldo = erwartet.ist.map((ist, i) => min(ist) - min(erwartet.soll[i]))
			const vorBeginn = MONATE.map((m) => min(erwartet.vorBeginn?.[m - 1] ?? 0))
			const weich = expect.configure({ soft: true })

			await test.step('Monatsbericht', async () => {
				for (const monat of MONATE) {
					const { statistics: s } = await rufe(admin, 'get', `reports/monthly?employeeId=${id}&year=${JAHR}&month=${monat}`)
					weich({
						soll: s.targetMinutes,
ist: s.actualMinutes,
saldo: s.overtimeMinutes,
fehltage: s.absenceDays,
vorBeginn: s.minutesBeforeTimeBalance,
					}, `Monatsbericht ${monat}/${JAHR}`).toEqual({
						soll: min(erwartet.soll[monat - 1]),
ist: min(erwartet.ist[monat - 1]),
saldo: saldo[monat - 1],
fehltage: erwartet.fehltage[monat - 1],
vorBeginn: vorBeginn[monat - 1],
					})
					if (erwartet.wochenstunden?.[monat]) {
						weich(s.weeklyHours, `Wochenstunden ${monat}/${JAHR}`).toEqual(erwartet.wochenstunden[monat])
					}
					if (!erwartet.fehltage[monat - 1]) {
						const kurz = await rufe(admin, 'get', `time-entries/stats/monthly?employeeId=${id}&year=${JAHR}&month=${monat}`)
						weich(kurz.totalWorkMinutes, `Arbeitszeit ${monat}/${JAHR}`).toBe(min(erwartet.ist[monat - 1]) + vorBeginn[monat - 1])
					}
				}
			})

			await test.step('Jahresbericht', async () => {
				const jahr = await rufe(admin, 'get', `reports/overtime?employeeId=${id}&year=${JAHR}`)
				weich(jahr.monthly.map((m: { targetMinutes: number }) => m.targetMinutes), 'Soll je Monat').toEqual(erwartet.soll.map(min))
				weich(jahr.monthly.map((m: { actualMinutes: number }) => m.actualMinutes), 'Ist je Monat').toEqual(erwartet.ist.map(min))
				weich(jahr.monthly.map((m: { overtimeMinutes: number }) => m.overtimeMinutes), 'Saldo je Monat').toEqual(saldo)
				weich(jahr.monthly.map((m: { minutesBeforeTimeBalance: number }) => m.minutesBeforeTimeBalance), 'Vor Beginn je Monat').toEqual(vorBeginn)
				weich(jahr.totalOvertimeMinutes, 'Jahressaldo').toBe(min(erwartet.jahressaldo))
			})

			await test.step('Team-Auswertung', async () => {
				const team = await rufe(admin, 'get', `reports/team-year?year=${JAHR}`)
				const zeile = team.find((t: { employee: { id: number } }) => t.employee.id === id)
				weich(zeile?.months.map((m: { overtimeMinutes: number }) => m.overtimeMinutes), 'Saldo je Monat').toEqual(saldo)
				weich(zeile?.totalOvertimeMinutes, 'Jahressaldo').toBe(min(erwartet.jahressaldo))
				weich(summe(zeile?.months.map((m: { vacationDays: number }) => m.vacationDays) ?? []), 'Urlaubstage').toBe(erwartet.urlaub.genommen)
				weich(zeile?.vacationStats.remaining, 'Resturlaub').toBe(erwartet.urlaub.rest)

				const monat = await rufe(admin, 'get', `reports/team?year=${JAHR}&month=12`)
				const { statistics: s } = monat.find((t: { employee: { id: number } }) => t.employee.id === id)
				weich({ soll: s.targetMinutes, ist: s.actualMinutes, saldo: s.overtimeMinutes }, 'Dezember')
					.toEqual({ soll: min(erwartet.soll[11]), ist: min(erwartet.ist[11]), saldo: saldo[11] })
			})

			await test.step('Urlaubskonto', async () => {
				const urlaube = (await rufe(admin, 'get', `absences?employeeId=${id}`)).filter((a: { type: string }) => a.type === 'vacation')
				for (const u of urlaube) {
					const vorschau = await rufe(admin, 'get', `absences/preview-days?employeeId=${id}&startDate=${u.startDate}&endDate=${u.endDate}&scope=${u.scope}`)
					weich(vorschau.days, `Vorschau und gespeicherte Tage ${u.startDate}`).toBe(u.days)
				}
				const jahre: [number, Urlaub | undefined][] = [[JAHR, erwartet.urlaub], [JAHR + 1, erwartet.urlaub2026]]
				for (const [jahr, urlaub] of jahre) {
					if (!urlaub) continue
					const konto = await rufe(admin, 'get', `absences/vacation-stats?employeeId=${id}&year=${jahr}`)
					weich({ genommen: konto.used, rest: konto.remaining }, `Urlaubskonto ${jahr}`).toEqual({ genommen: urlaub.genommen, rest: urlaub.rest })
				}
			})

			await test.step('Arbeitszeitnachweis als PDF', async () => {
				const pruefe = async (url: string, was: string, soll: number, ist: number, fehltage: number) => {
					const antwort = await admin.get(url)
					expect(antwort.ok(), `${was}: HTTP ${antwort.status()}`).toBeTruthy()
					const werte = nachweis(await pdfZeilen(await antwort.body()))
					weich({ soll: werte.soll, ist: werte.ist, saldo: werte.saldo, fehltage: werte.fehltage }, was).toEqual({
						soll: min(soll),
ist: min(ist),
saldo: min(ist) - min(soll),
fehltage: Math.round(fehltage * 10) / 10,
					})
					return werte
				}
				const belegt = MONATE.filter((m) => erwartet.ist[m - 1] || erwartet.fehltage[m - 1])
				for (const monat of belegt) {
					await pruefe(`${APP}api/reports/pdf?employeeId=${id}&year=${JAHR}&month=${monat}`, `PDF ${monat}/${JAHR}`, erwartet.soll[monat - 1], erwartet.ist[monat - 1], erwartet.fehltage[monat - 1])
				}
				const jahr = await pruefe(`${APP}api/reports/pdf-range?employeeId=${id}&startDate=${JAHR}-01-01&endDate=${JAHR}-12-31`, `PDF ${JAHR}`, summe(erwartet.soll), summe(erwartet.ist), summe(erwartet.fehltage))
				weich({ anspruch: jahr.anspruch, genommen: jahr.genommen, rest: jahr.rest }, `PDF ${JAHR}: Urlaub`).toEqual(erwartet.urlaub)

				for (const monat of belegt.slice(0, 1)) {
					const { result } = await rufe(admin, 'post', 'time-entries/archive-now', { employeeId: id, year: JAHR, month: monat })
					expect(result, 'Archivierung').toBe('created')
					await pruefe(`/remote.php/dav/files/wt-e2e-admin/WorkTime/Archiv/${JAHR}/Musterfirma_${fall.kennung}/Arbeitszeitnachweis_${JAHR}-${String(monat).padStart(2, '0')}.pdf`, `archiviertes PDF ${monat}/${JAHR}`, erwartet.soll[monat - 1], erwartet.ist[monat - 1], erwartet.fehltage[monat - 1])
				}
			})
		})
	}

	for (const kennung of ['mf10', 'mf14', 'mf27']) {
		test(`${kennung}: Jahresansicht am Bildschirm`, async ({ page: seite }) => {
			const { erwartet } = FAELLE.find((f) => f.kennung === kennung)!
			test.skip(!ids[`wt-${kennung}`], 'Die Person wird im Test des Falls angelegt')
			await seite.goto('/index.php/login')
			await seite.locator('input[name="user"]').fill(`wt-${kennung}`)
			await seite.locator('input[name="password"]').fill(PASSWORT)
			await seite.locator('button[type="submit"]').first().click()
			await expect(seite).not.toHaveURL(/\/login/, { timeout: 30_000 })
			await seite.goto(`${APP}#/tracking`)
			await expect(seite.locator('#app-navigation-vue')).toBeVisible()
			await seite.keyboard.press('Escape')
			await seite.getByRole('button', { name: 'Jahr', exact: true }).click()
			// Die Seite setzt das Jahr nach dem ersten Laden noch einmal; erst danach umschalten.
			await expect(seite.locator('.year-table tbody tr')).toHaveCount(12)
			await seite.waitForLoadState('networkidle')
			const jahr = seite.locator('.view-header__nav')
			for (let i = new Date().getFullYear(); i > JAHR; i--) {
				await jahr.getByRole('button', { name: 'Vorheriges Jahr' }).click()
				await expect(jahr).toContainText(String(i - 1))
			}

			const zellen = (soll: number, ist: number, saldo: number) => [`${uhr(soll)} Std.`, `${uhr(ist)} Std.`, vorzeichen(saldo)]
			await expect(jahr, 'Die Ansicht ist beim geprüften Jahr geblieben').toContainText(String(JAHR))
			const zeilen = seite.locator('.year-table tbody tr')
			await expect(zeilen).toHaveCount(12)
			for (const i of MONATE.keys()) {
				await expect.soft(zeilen.nth(i).locator('td.num'), `Monat ${i + 1}`)
					.toHaveText(zellen(erwartet.soll[i], erwartet.ist[i], erwartet.ist[i] - erwartet.soll[i]))
			}
			await expect.soft(seite.locator('.year-table .total-row td.num'), 'Jahressumme')
				.toHaveText(zellen(summe(erwartet.soll), summe(erwartet.ist), erwartet.jahressaldo))
		})
	}
})
