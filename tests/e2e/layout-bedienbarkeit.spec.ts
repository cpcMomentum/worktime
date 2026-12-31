import { expect, test, type Locator, type Page } from '@playwright/test'
import { APP, ROLLEN } from './rollen.ts'

const sitzung = (uid: string) => ROLLEN.find((r) => r.uid === uid)!.sitzung

const PERSONEN = [
	{ id: 1, firstName: 'Anna', lastName: 'Becker', email: 'anna.becker@musterfirma-beispiel.de', personnelNumber: 'P-1001', departmentId: 1, federalState: 'MV', federalStateName: 'Mecklenburg-Vorpommern', isActive: true },
	{ id: 2, firstName: 'Christoph-Alexander', lastName: 'Schwarzenbergerhausen', email: null, personnelNumber: null, departmentId: null, federalState: 'NW', federalStateName: 'Nordrhein-Westfalen', isActive: false, lockedReason: 'Elternzeit bis zum Frühjahr' },
].map((p) => ({ ...p, fullName: `${p.firstName} ${p.lastName}`, userId: `p${p.id}`, weeklyHours: 40, vacationDays: 30, entryDate: '2020-01-01', exitDate: null }))

const ABTEILUNGEN = [{ id: 1, name: 'Verwaltungsdienstleistungen', isActive: true }]

const PROJEKTE = [
	{ id: 1, name: 'Interne Organisation und Verwaltung mit einem langen Namen', code: 'INT-2026', color: '#1565c0', isActive: true },
	{ id: 2, name: 'Wartung', code: null, color: null, isActive: false, termEnd: '2026-01-31' },
]

async function ohneSchieben(knopf: Locator) {
	const { links, rechts, breite, schieber } = await knopf.evaluate((el) => {
		const r = el.getBoundingClientRect()
		const schieber: string[] = []
		for (let p = el.parentElement; p; p = p.parentElement) {
			if (p.scrollWidth > p.clientWidth + 1 && getComputedStyle(p).overflowX !== 'visible') schieber.push(p.id || p.className)
		}
		return { links: r.left, rechts: r.right, breite: window.innerWidth, schieber }
	})
	expect(schieber, 'Nichts muss zur Seite geschoben werden').toEqual([])
	expect(links).toBeGreaterThanOrEqual(0)
	expect(rechts).toBeLessThanOrEqual(breite)
}

// The page delivers the permissions as initial state, so mocking the API alone would not enable the feature.
async function mitProjektbudget(page: Page) {
	await page.route(/\/apps\/worktime\/?$/, async (route) => {
		const antwort = await route.fetch()
		const html = await antwort.text()
		const muster = /(id="initial-state-worktime-permissions" value=")([^"]+)"/
		expect(html).toMatch(muster)
		await route.fulfill({
			response: antwort,
			body: html.replace(muster, (_, anfang: string, wert: string) => {
				const rechte = { ...JSON.parse(Buffer.from(wert, 'base64').toString()), projectBudgetLicensed: true }
				return `${anfang}${Buffer.from(JSON.stringify(rechte)).toString('base64')}"`
			}),
		})
	})
}

async function verwaltung(page: Page, bereich: string) {
	await page.goto(`${APP}#/settings?sec=${bereich}`)
	return page.locator(`#${bereich}`)
}

// The release window would cover the page for accounts that have not seen it yet.
test.beforeEach(({ page }) => page.route('**/api/whatsnew', (route) => route.fulfill({ json: { entries: [] } })))

for (const breite of [1920, 1360, 1280, 1024, 390]) {
	test.describe(`Verwaltung bei ${breite} px`, () => {
		test.use({ storageState: sitzung('wt-e2e-admin'), viewport: { width: breite, height: 900 } })

		test.beforeEach(async ({ page }) => {
			await page.route(/\/api\/employees(\?.*)?$/, (route) => route.fulfill({ json: PERSONEN }))
			await page.route(/\/api\/departments(\?.*|\/all)?$/, (route) => route.fulfill({ json: ABTEILUNGEN }))
			await page.route(/\/api\/projects(\?.*|\/all)?$/, (route) => route.fulfill({ json: PROJEKTE }))
		})

		for (const [bereich, text] of [['sec-mitarbeiter', 'Schwarzenbergerhausen'], ['sec-projekte', 'Interne Organisation'], ['sec-abteilungen', 'Verwaltungsdienst'], ['sec-feiertage', 'Neujahr']]) {
			test(`${bereich}: Bearbeiten und Löschen sind ohne Schieben erreichbar`, async ({ page }) => {
				const karte = await verwaltung(page, bereich)
				const zeile = karte.locator('tbody tr', { hasText: text }).first()
				await ohneSchieben(zeile.getByRole('button', { name: 'Bearbeiten' }))
				await ohneSchieben(zeile.getByRole('button', { name: 'Löschen' }))
			})
		}
	})
}

for (const breite of [1360, 1024, 390]) {
	test.describe(`Genehmigungen bei ${breite} px`, () => {
		test.use({ storageState: sitzung('wt-e2e-admin'), viewport: { width: breite, height: 900 } })

		test('Genehmigen und Zurückweisen sind ohne Schieben erreichbar', async ({ page }) => {
			await page.route('**/api/time-entries/pending-months*', (route) => route.fulfill({
				json: [{ employeeId: 2, employeeName: 'Christoph-Alexander Schwarzenbergerhausen', employeeUserId: 'p2', year: 2026, month: 9, entryCount: 22, totalMinutes: 10560 }],
			}))
			await page.goto(`${APP}#/approvals`)
			const zeile = page.locator('.approval-table tr', { hasText: 'Schwarzenbergerhausen' })
			await ohneSchieben(zeile.getByRole('button', { name: 'Genehmigen' }))
			await ohneSchieben(zeile.getByRole('button', { name: 'Zurückweisen' }))
		})
	})
}

test.describe('Handybreite', () => {
	test.use({ storageState: sitzung('wt-e2e-ma'), viewport: { width: 390, height: 800 } })

	test('Neue Abwesenheit: Datum lesbar, Speichern sichtbar', async ({ page }) => {
		await page.goto(`${APP}#/absences`)
		const neu = page.getByRole('button', { name: 'Neue Abwesenheit' })
		expect(await neu.locator('.button-vue__text').evaluate((el) => el.scrollWidth - el.clientWidth), 'Beschriftung nicht gekürzt').toBeLessThanOrEqual(0)
		await neu.click()
		const formular = page.locator('.edit-cell')
		await ohneSchieben(formular.getByRole('button', { name: 'Speichern' }))
		await ohneSchieben(formular.getByRole('button', { name: 'Abbrechen' }))
		const tage = (await formular.locator('.days-value').boundingBox())!
		const rahmen = (await formular.boundingBox())!
		expect(tage.x + tage.width, 'Anzahl Tage innerhalb des Formulars').toBeLessThanOrEqual(rahmen.x + rahmen.width)
		for (const feld of await formular.locator('.inline-picker input').all()) {
			expect(await feld.evaluate((el) => el.scrollWidth - el.clientWidth), 'Datum nicht gekürzt').toBeLessThanOrEqual(0)
		}
	})

	test('Einstellungen: alle drei Felder sind sichtbar', async ({ page }) => {
		await page.goto(`${APP}#/my-settings`)
		await ohneSchieben(page.locator('#defaultBreakMinutes'))
	})
})

test.describe('Dialoge', () => {
	test.use({ storageState: sitzung('wt-e2e-ma') })

	for (const breite of [1360, 390]) test(`Neuerungen beginnt mit der Überschrift (${breite} px)`, async ({ page }) => {
		await page.setViewportSize({ width: breite, height: 800 })
		const eintrag = { icon: 'star', title: 'Neue Funktion', text: 'Beschreibung '.repeat(20), plus: false }
		await page.route('**/api/whatsnew/all*', (route) => route.fulfill({
			json: { versions: ['9.0.2', '9.0.1', '9.0.0'].map((version) => ({ version, entries: [eintrag, eintrag, { ...eintrag, plus: version === '9.0.0' }] })) },
		}))
		await page.goto(`${APP}#/tracking`)
		if (breite < 1024) await page.getByRole('button', { name: /Navigation öffnen/ }).click()
		await page.getByText('Neuerungen').first().click()
		const titel = page.getByRole('heading', { name: 'Was ist neu in WorkTime' })
		await expect(titel).toBeFocused()
		await expect(titel).toBeInViewport()
		await page.keyboard.press('Tab')
		await expect(page.getByRole('dialog').locator(':focus')).toHaveCount(1)
	})

	test('PDF über Zeitraum schließt das Menü', async ({ page }) => {
		await page.goto(`${APP}#/tracking`)
		await page.getByRole('button', { name: 'Weitere Aktionen' }).click()
		await page.getByRole('menuitem', { name: /PDF über Zeitraum/ }).click()
		await expect(page.getByRole('dialog')).toBeVisible()
		await expect(page.getByRole('menuitem')).toHaveCount(0)
	})
})

for (const breite of [1360, 1024, 390]) {
	test.describe(`Weitere Tabellen bei ${breite} px`, () => {
		test.use({ storageState: sitzung('wt-e2e-admin'), viewport: { width: breite, height: 900 } })

		test('Auszahlen ist ohne Schieben erreichbar', async ({ page }) => {
			const karte = await verwaltung(page, 'sec-ueberstunden-auszahlung')
			await ohneSchieben(karte.getByRole('button', { name: 'Auszahlen' }).first())
		})

		test('Arbeitszeitprofil bearbeiten ist ohne Schieben erreichbar', async ({ page }) => {
			const karte = await verwaltung(page, 'sec-mitarbeiter')
			await karte.locator('tbody tr', { hasText: 'Mia E2E' }).getByRole('button', { name: 'Bearbeiten' }).click()
			await ohneSchieben(page.locator('.schedules-table').getByRole('button', { name: 'Bearbeiten' }).first())
		})

		test('Monatsprüfung: Stunden und Knöpfe sind sichtbar', async ({ page }) => {
			await page.goto(`${APP}#/approvals`)
			await page.locator('.approval-table tr', { hasText: 'Mia E2E' }).filter({ hasText: 'Monat' }).first().locator('td').first().click()
			const dialog = page.getByRole('dialog')
			await ohneSchieben(dialog.locator('.month-table__hours').first())
			await ohneSchieben(dialog.getByRole('button', { name: 'Genehmigen' }))
			await ohneSchieben(dialog.getByRole('button', { name: 'Zurückweisen' }))
		})
	})
}

for (const breite of [1360, 1024, 768, 390]) {
	test.describe(`Audit-Log bei ${breite} px`, () => {
		test.use({ storageState: sitzung('wt-e2e-hr'), viewport: { width: breite, height: 900 } })

		test('Bezeichnungen bleiben in ihrer Spalte und nichts fehlt', async ({ page }) => {
			await page.route('**/api/audit-logs*', (route) => route.fulfill({
				json: ['work_schedule', 'overtime_payout'].map((entityType, i) => ({
					id: i + 1,
userId: 'wt-e2e-admin',
action: i ? 'approve_emergency' : 'create',
entityType,
entityId: 35,
createdAt: '2026-12-30T18:38:00+00:00',
oldValues: null,
newValues: { validFrom: '2019-04-01', surchargesAsTime: false },
				})),
			}))
			await page.goto(`${APP}#/audit`)
			await expect(page.locator('.audit-row')).toHaveCount(2)
			const ueberlappt = await page.locator('.audit-row').evaluateAll((zeilen) => zeilen.flatMap((z) => [...z.children].filter((zelle) => {
				const bereich = document.createRange()
				bereich.selectNodeContents(zelle)
				return bereich.getBoundingClientRect().right > zelle.getBoundingClientRect().right + 1
			}).map((zelle) => zelle.textContent!.trim())))
			expect(ueberlappt).toEqual([])
			await ohneSchieben(page.locator('.audit-row').first().locator('.diff-cell'))
			await expect(page.locator('.audit-row').first()).toContainText('Gültig ab: 01.04.2019')
			await expect(page.locator('.audit-row').first()).not.toContainText('validFrom')
		})
	})
}

for (const breite of [1360, 768, 600, 390]) {
	test.describe(`Weitere Ansichten bei ${breite} px`, () => {
		test.use({ storageState: sitzung('wt-e2e-hr'), viewport: { width: breite, height: 900 } })

		test('Arbeitszeitprofil mit WerkPlus-Angaben ragt nicht aus dem Dialog', async ({ page }) => {
			await page.route(/\/api\/employees\/\d+\/schedules$/, async (route) => {
				const antwort = await route.fetch()
				const profile = await antwort.json()
				await route.fulfill({ response: antwort, json: profile.map((p: object) => ({ ...p, monHours: 7.75, includedOvertimeMinutes: 600, surchargesAsTime: true })) })
			})
			const karte = await verwaltung(page, 'sec-mitarbeiter')
			await karte.locator('tbody tr', { hasText: 'Mia E2E' }).getByRole('button', { name: 'Bearbeiten' }).click()
			await expect(page.locator('.schedules-table').getByText('gutschreiben').first()).toBeVisible()
			await ohneSchieben(page.locator('.schedules-table').getByRole('button', { name: 'Bearbeiten' }).first())
		})

		test('Genehmigt: Zurücknehmen ist ohne Schieben erreichbar', async ({ page }) => {
			await page.route('**/api/time-entries/approved-months*', (route) => route.fulfill({
				json: [{ employeeId: 2, employeeName: 'Christoph-Alexander Schwarzenbergerhausen', employeeUserId: 'p2', year: 2026, month: 9, entryCount: 22, totalMinutes: 10560, approvedAt: '2026-10-02T08:00:00+00:00', approvedByName: 'Chef E2E' }],
			}))
			await page.route('**/api/absences/approved*', (route) => route.fulfill({
				json: [{ id: 901, employeeId: 3, employeeName: 'Bernd Yildirim-Oppermann', employeeUserId: 'p3', type: 'vacation', startDate: '2026-11-09', endDate: '2026-11-13', days: 5, note: 'Herbsturlaub', approvedAt: '2026-10-05T08:00:00+00:00', approvedByName: 'Chef E2E' }],
			}))
			await page.goto(`${APP}#/approvals`)
			await page.getByRole('button', { name: 'Genehmigt', exact: true }).click()
			const zeile = page.locator('.approval-table tr', { hasText: 'Schwarzenbergerhausen' })
			const urlaub = page.locator('.approval-table tr', { hasText: 'Yildirim' })
			await ohneSchieben(urlaub.getByRole('button', { name: 'Stornieren' }))
			await expect(urlaub.getByText('von Chef E2E').filter({ visible: true })).toHaveCount(1)
			await ohneSchieben(zeile.getByRole('button', { name: 'Genehmigung zurücknehmen' }))
			await expect(zeile.getByText('02.10.2026').filter({ visible: true })).toHaveCount(1)
		})

		test('Budgets: Tabellen und CSV ohne Schieben lesbar', async ({ page }) => {
			const projekt = { projectId: 1, displayName: 'INT-2026 Interne Organisation und Verwaltung mit einem langen Namen', isActive: true, poNumber: 'PO-4711', usedHours: 270.93, budgetHours: 100, usedAmount: 6434.66, budgetAmount: 12000 }
			await mitProjektbudget(page)
			await page.route('**/api/project-budgets', (route) => route.fulfill({ json: [projekt] }))
			await page.route('**/api/projects/1/budget/usage', (route) => route.fulfill({
				json: {
					...projekt,
					remainingHours: -170.93,
					remainingAmount: 5565.34,
					unratedHours: 203.2,
					surchargePercent: null,
					employees: [{ employeeId: 2, name: 'Christoph-Alexander Schwarzenbergerhausen', hours: 67.73, amount: 6434.66, unratedHours: 67.73 }],
					months: [{ month: '2026-10', hours: 135.47, amount: 3217.33, cumulativeHours: 270.93, cumulativeAmount: 6434.66, remainingHours: -170.93, remainingAmount: 5565.34 }],
				},
			}))
			await page.goto(`${APP}#/evaluation`)
			await page.getByRole('button', { name: 'Budgets', exact: true }).click()
			await ohneSchieben(page.getByRole('link', { name: 'CSV' }))
			await expect(page.locator('.pb-table')).toHaveCount(3)
			for (const tabelle of await page.locator('.pb-table').all()) {
				await ohneSchieben(tabelle.locator('tbody td').last())
			}
		})

		test('Auswertung: Übersicht ohne Schieben lesbar', async ({ page }) => {
			await page.goto(`${APP}#/evaluation`)
			const zeile = page.locator('.ev-table tbody tr', { hasText: 'Mia E2E' }).first()
			await ohneSchieben(zeile.locator('.ev-stchip'))
			const sortieren = page.locator('.ev-table th', { hasText: 'Überstunden' })
			await sortieren.click()
			await expect(sortieren).toContainText('▲')
			await page.getByRole('button', { name: 'Projekte', exact: true }).click()
			for (const format of ['CSV', 'PDF']) {
				const knopf = page.locator('.ev-export').getByRole('button', { name: format })
				await ohneSchieben(knopf)
				expect(await knopf.locator('.button-vue__text').evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0)
			}
		})
	})
}

test.describe('Einzelbuchungen auf dem Handy', () => {
	test.use({ storageState: sitzung('wt-e2e-hr'), viewport: { width: 390, height: 900 } })

	test('Stunden und Beschreibung sind ohne Schieben lesbar', async ({ page }) => {
		await page.route('**/api/reports/project-entries*', (route) => route.fulfill({
			json: {
				period: { label: 'Test' },
				totals: { totalMinutes: 510, billableMinutes: 0 },
				entries: [{ id: 1, date: '2026-08-04', startTime: '08:00', endTime: '17:00', projectId: 1, projectName: 'Einführung Zeiterfassung Landesverwaltung', customer: 'Musterkunde', color: null, employeeId: 1, employeeName: 'Christoph-Alexander Schwarzenbergerhausen', minutes: 510, isBillable: false, description: 'Abstimmung mit dem Fachbereich' }],
			},
		}))
		await page.goto(`${APP}#/evaluation`)
		await page.getByRole('button', { name: 'Projekte', exact: true }).click()
		await page.getByRole('button', { name: 'Einzelbuchungen', exact: true }).click()
		const zeile = page.locator('.ev-entries tbody tr')
		await expect(zeile).toHaveCount(1)
		await ohneSchieben(zeile.getByText('Abstimmung mit dem Fachbereich'))
		await ohneSchieben(zeile.getByText('8:30 h'))
	})
})

test.describe('Projekt bearbeiten auf dem Handy', () => {
	test.use({ storageState: sitzung('wt-e2e-hr'), viewport: { width: 390, height: 900 } })

	test('Stundensatz: Person, Betrag und Löschen sind sichtbar', async ({ page }) => {
		await mitProjektbudget(page)
		await verwaltung(page, 'sec-projekte')
		await page.getByRole('button', { name: 'Neues Projekt' }).click()
		const neu = page.getByRole('button', { name: 'Stundensatz hinzufügen' })
		await neu.click()
		const zeile = page.locator('.rate-row:not(.rate-header)')
		await ohneSchieben(zeile.getByRole('button', { name: 'Stundensatz entfernen' }))
		expect((await zeile.locator('.rate-employee').boundingBox())!.width).toBeGreaterThan(200)
	})
})

for (const breite of [1360, 1024, 768]) {
	test.describe(`Abwesenheiten bei ${breite} px`, () => {
		test.use({ storageState: sitzung('wt-e2e-ma'), viewport: { width: breite, height: 900 } })

		test('Die Art bricht nicht mitten im Wort um und die Liste bleibt im Rahmen', async ({ page }) => {
			await page.route(/\/api\/absences(\?|$)/, async (route) => {
				if (route.request().method() !== 'GET') return route.fallback()
				const antwort = await route.fetch()
				const liste = await antwort.json()
				await route.fulfill({ response: antwort, json: liste.map((a: object) => ({ ...a, type: 'training', typeName: 'Fortbildung', status: 'approved', note: 'Betriebsferien Weihnachten' })) })
			})
			await page.goto(`${APP}#/absences`)
			const art = page.locator('.absence-table tbody .type-cell', { hasText: 'Fortbildung' }).first()
			await expect(art).toBeVisible()
			expect(await art.evaluate((el) => {
				const texte = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
				let wort = texte.nextNode()
				while (wort && !wort.textContent!.includes('Fortbildung')) wort = texte.nextNode()
				const ab = wort!.textContent!.indexOf('Fortbildung')
				const bereich = document.createRange()
				bereich.setStart(wort!, ab)
				bereich.setEnd(wort!, ab + 'Fortbildung'.length)
				return bereich.getClientRects().length
			})).toBe(1)
			await expect(page.locator('.absence-table tbody tr').first().getByText('Betriebsferien Weihnachten').filter({ visible: true })).toHaveCount(1)
			expect(await page.locator('.absence-table').evaluate((el) => el.scrollWidth - el.parentElement!.clientWidth)).toBeLessThanOrEqual(0)
		})
	})
}
