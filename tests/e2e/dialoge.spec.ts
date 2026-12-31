import { expect, test, type Page } from '@playwright/test'
import { APP, ROLLEN } from './rollen.ts'

test.use({ storageState: ROLLEN.find((r) => r.uid === 'wt-e2e-admin')!.sitzung })

const PERSON = { id: 1, firstName: 'Anna', lastName: 'Becker', fullName: 'Anna Becker', userId: 'p1', weeklyHours: 38.5, vacationDays: 30, workingDaysPerWeek: 5, federalState: 'BY', entryDate: '2020-01-01', exitDate: null, isActive: true }

// The release window would cover the page for accounts that have not seen it yet.
test.beforeEach(({ page }) => page.route('**/api/whatsnew', (route) => route.fulfill({ json: { entries: [] } })))

const dialog = (page: Page) => page.locator('.modal-container').last()

for (const breite of [1360, 390]) {
	test(`Felder im Mitarbeiterdialog sind gleich hoch, gleich umrandet und passen hinein (${breite} px)`, async ({ page }) => {
		await page.setViewportSize({ width: breite, height: 900 })
		await page.route(/\/api\/employees(\?.*)?$/, (route) => route.fulfill({ json: [PERSON] }))
		await page.goto(`${APP}#/settings?sec=sec-mitarbeiter`)
		await page.locator('#sec-mitarbeiter').getByRole('button', { name: 'Bearbeiten' }).first().click()
		await expect(dialog(page).getByRole('heading', { name: 'Mitarbeiter bearbeiten' })).toBeVisible()

		// A field under the pointer would show its hover border.
		await page.mouse.move(0, 0)
		const masse = await dialog(page).evaluate((el) => {
			const rahmen = (e: Element) => {
				const s = getComputedStyle(e)
				const schatten = s.boxShadow.match(/^(rgb\([^)]+\)) 0px 0px 0px 1px/)
				return schatten ? schatten[1] : s.borderTopColor
			}
			const felder = [...el.querySelectorAll('.form-row .form-group')].map((g) => g.querySelector('.v-select, .vue-date-time-picker, input.input-field')).filter((f) => f !== null)
			return {
				hoehen: felder.map((f) => Math.round(f.getBoundingClientRect().height)),
				farben: felder.map((f) => rahmen(f.querySelector('input') ?? f)),
				schieber: [el, ...el.querySelectorAll('*')].filter((e) => e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX)).length,
			}
		})
		expect(masse.hoehen.length).toBeGreaterThan(8)
		expect(new Set(masse.hoehen).size, `Höhen ${masse.hoehen}`).toBe(1)
		// The first field has the focus.
		expect(new Set(masse.farben.slice(1)).size, `Rahmen ${masse.farben}`).toBe(1)
		expect(masse.schieber, 'Nichts muss zur Seite geschoben werden').toBe(0)
	})
}

test('Ein Fehler beim Speichern steht im Dialog, und die Eingabe bleibt stehen', async ({ page }) => {
	await page.route(/\/api\/departments$/, (route) => route.request().method() === 'POST'
		? route.fulfill({ status: 400, json: { error: 'Dieser Name ist schon vergeben.' } })
		: route.fallback())
	await page.goto(`${APP}#/settings?sec=sec-abteilungen`)
	await page.locator('#sec-abteilungen').getByRole('button', { name: 'Neue Abteilung' }).click()
	const name = dialog(page).getByLabel('Name *')
	await name.fill('Technik')
	await dialog(page).getByRole('button', { name: 'Speichern' }).click()

	await expect(dialog(page).getByText('Dieser Name ist schon vergeben.')).toBeVisible()
	await expect(name).toHaveValue('Technik')
	await expect(dialog(page).getByRole('button', { name: 'Speichern' })).toBeEnabled()
})

test('Der Überstunden-Übertrag nimmt Stunden und Minuten an', async ({ page }) => {
	const gespeichert: unknown[] = []
	await page.route(/\/api\/carryover$/, (route) => {
		gespeichert.push(route.request().postDataJSON())
		return route.fulfill({ json: {} })
	})
	await page.goto(`${APP}#/settings?sec=sec-jahresuebertrag`)
	const feld = page.getByLabel('Überstunden-Übertrag für Mia E2E')
	await feld.fill('-12:30')
	await feld.press('Tab')
	await expect(feld).toHaveValue('−12:30')
	await expect.poll(() => gespeichert.length).toBe(1)
	expect(gespeichert[0]).toMatchObject({ overtimeMinutes: -750 })

	await feld.fill('viel')
	await feld.press('Tab')
	await expect(feld).toHaveValue('−12:30')
	await expect(page.getByText('Bitte Stunden wie 12:30 oder 12,5 eingeben.')).toBeVisible()
	expect(gespeichert).toHaveLength(1)
})

test('Ein Doppelklick bucht eine Auszahlung nur einmal', async ({ page }) => {
	const gebucht: unknown[] = []
	await page.route(/\/api\/reports\/team-year/, async (route) => {
		const zeilen = await (await route.fetch()).json()
		return route.fulfill({ json: zeilen.map((z: object) => ({ ...z, totalOvertimeMinutes: 6000 })) })
	})
	await page.route(/\/api\/overtime-payouts?$/, async (route) => {
		if (route.request().method() !== 'POST') return route.fallback()
		gebucht.push(route.request().postDataJSON())
		await new Promise((fertig) => setTimeout(fertig, 500))
		return route.fulfill({ json: {} })
	})
	await page.goto(`${APP}#/settings?sec=sec-ueberstunden-auszahlung`)
	await page.locator('#sec-ueberstunden-auszahlung').getByRole('button', { name: 'Auszahlen' }).first().click()
	await dialog(page).getByLabel('Auszuzahlende Stunden').fill('2:30')
	await dialog(page).getByLabel(/Notiz/).fill('Auszahlung mit dem Gehalt')
	await dialog(page).getByRole('button', { name: 'Auszahlung erfassen' }).dblclick()
	await expect(page.locator('.modal-container')).toHaveCount(0)
	expect(gebucht).toHaveLength(1)
})
