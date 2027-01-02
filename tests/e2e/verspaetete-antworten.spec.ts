import { expect, test, type Page } from '@playwright/test'
import { APP, ROLLEN } from './rollen.ts'

const JAHR = new Date().getFullYear()
const VERZUG = 1500

const sitzung = (uid: string) => ROLLEN.find((r) => r.uid === uid)!.sitzung
const warte = (ms: number) => new Promise((fertig) => { setTimeout(fertig, ms) })

/** Jede Antwort trägt ihr Jahr als Iststunden im Januar; die des Vorjahres kommt als letzte an. */
async function verzoegereVorjahr(page: Page) {
	await page.route('**/api/reports/overtime*', async (route) => {
		const jahr = Number(new URL(route.request().url()).searchParams.get('year'))
		const antwort = await route.fetch()
		const daten = await antwort.json()
		daten.monthly = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, targetMinutes: 0, actualMinutes: i === 0 ? jahr * 60 : 0, overtimeMinutes: 0 }))
		if (jahr === JAHR - 1) await warte(VERZUG)
		await route.fulfill({ response: antwort, json: daten })
	})
}

test.describe('Jahresansicht', () => {
	test.use({ storageState: sitzung('wt-e2e-hr') })

	test('zeigt nach schnellem Blättern die Zahlen des gewählten Jahres', async ({ page }) => {
		await page.route('**/api/employees/me', async (route) => {
			const antwort = await route.fetch()
			await route.fulfill({ response: antwort, json: { ...await antwort.json(), entryDate: `${JAHR - 5}-01-01` } })
		})
		await verzoegereVorjahr(page)
		await page.goto(`${APP}#/tracking`)
		await page.getByRole('button', { name: 'Jahr', exact: true }).click()
		await expect(page.locator('.year-table tbody tr')).toHaveCount(12)
		await page.waitForLoadState('networkidle')

		const kopf = page.locator('.view-header__nav')
		const verspaetet = page.waitForResponse((r) => r.url().includes('/reports/overtime') && r.url().includes(`year=${JAHR - 1}`))
		await kopf.getByRole('button', { name: 'Vorheriges Jahr' }).click()
		await kopf.getByRole('button', { name: 'Vorheriges Jahr' }).click()
		await expect(kopf).toContainText(String(JAHR - 2))
		await (await verspaetet).finished()
		await page.waitForTimeout(300)

		await expect(page.locator('.year-table tbody tr').first()).toContainText(`${JAHR - 2}:00 h`)
	})
})

test.describe('Jahresübertrag', () => {
	test.use({ storageState: sitzung('wt-e2e-admin') })

	test('lässt beim Wechsel des Jahres keine Zeilen des anderen Jahres stehen', async ({ page }) => {
		await page.route(/\/api\/employees(\?.*)?$/, (route) => route.fulfill({
			json: [{ id: 1, firstName: 'Anna', lastName: 'Becker', fullName: 'Anna Becker', userId: 'p1', isActive: true, weeklyHours: 40, vacationDays: 30, federalState: 'BY', entryDate: `${JAHR - 5}-01-01`, exitDate: null, timeBalanceStartDate: null }],
		}))
		await page.route('**/api/reports/team-year*', (route) => route.fulfill({ json: [] }))
		await page.route(/\/api\/carryover\/\d+$/, async (route) => {
			const jahr = Number(route.request().url().split('/').pop())
			if (jahr !== JAHR) await warte(VERZUG)
			await route.fulfill({ json: [{ id: jahr, employeeId: 1, year: jahr, overtimeMinutes: 600, overtimeHours: 10, vacationDays: 1, note: `Stand ${jahr}`, isLocked: false, isCancelled: false }] })
		})
		await page.goto(`${APP}#/settings`)
		await page.locator('.settings-layout').getByText('Jahresübertrag', { exact: true }).locator('visible=true').first().click()
		const karte = page.locator('#sec-jahresuebertrag')
		const zeilen = karte.locator('tr.carryover-row')
		const bemerkung = zeilen.locator('input[type="text"]').last()
		await expect(bemerkung).toHaveValue(`Stand ${JAHR}`)

		const auswahl = karte.locator('select').first()
		await auswahl.selectOption(String(JAHR - 1))
		await expect(zeilen).toHaveCount(0, { timeout: 1000 })
		await auswahl.selectOption(String(JAHR))
		await expect(bemerkung).toHaveValue(`Stand ${JAHR}`, { timeout: 1000 })
		await page.waitForTimeout(VERZUG + 300)
		await expect(bemerkung).toHaveValue(`Stand ${JAHR}`)
	})
})

test.describe('Auswertung', () => {
	test.use({ storageState: sitzung('wt-e2e-hr') })

	test('exportiert nicht alle, wenn die gewählte Abteilung im Zeitraum keine Buchungen hat', async ({ page }) => {
		const person = (id: number, lastName: string) => ({ id, firstName: 'Mia', lastName, fullName: `Mia ${lastName}`, userId: `p${id}`, isActive: true, departmentId: id })
		const zeile = (id: number, name: string) => ({ projectId: 1, projectName: 'Website', employeeId: id, employeeName: name, minutes: 60 })
		await page.route(/\/api\/employees(\?.*)?$/, (route) => route.fulfill({ json: [person(1, 'Vertrieb'), person(2, 'Werkstatt')] }))
		await page.route(/\/api\/departments(\/all)?$/, (route) => route.fulfill({ json: [{ id: 1, name: 'Vertrieb', isActive: true }, { id: 2, name: 'Werkstatt', isActive: true }] }))
		let abrufe = 0
		await page.route(/\/api\/reports\/projects\?/, (route) => route.fulfill({
			json: { rows: abrufe++ === 0 ? [zeile(1, 'Mia Vertrieb'), zeile(2, 'Mia Werkstatt')] : [zeile(2, 'Mia Werkstatt')] },
		}))
		await page.goto(`${APP}#/evaluation`)
		await page.getByRole('button', { name: 'Projekte', exact: true }).click()
		const csv = page.getByRole('button', { name: 'CSV', exact: true })
		await page.locator('#projectDeptFilter').click()
		await page.getByRole('option', { name: 'Vertrieb' }).click()
		await expect(csv).toBeEnabled()

		const geladen = page.waitForResponse(/\/api\/reports\/projects\?/)
		await page.locator('.period-nav').getByRole('button', { name: 'Zurück' }).click()
		await geladen
		await expect(page.locator('.ev-loading')).toHaveCount(0)
		await expect(csv).toBeDisabled()
		await expect(page.locator('.ev-dept-select')).toContainText('Vertrieb')
	})
})
