import { expect, test } from '@playwright/test'
import { APP, ROLLEN } from './rollen.ts'

const sitzung = (uid: string) => ROLLEN.find((r) => r.uid === uid)!.sitzung
const JAHR = new Date().getFullYear()

// The release window would cover the page for accounts that have not seen it yet.
test.beforeEach(({ page }) => page.route('**/api/whatsnew', (route) => route.fulfill({ json: { entries: [] } })))

test.describe('Verwaltung', () => {
	test.use({ storageState: sitzung('wt-e2e-admin') })

	test('zeigt am Handy ein Auswahlfeld und den Inhalt ohne Scrollen', async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 800 })
		await page.goto(`${APP}#/settings?sec=sec-mitarbeiter`)
		await expect(page.locator('#sec-mitarbeiter')).toBeInViewport()
		await expect(page.locator('.settings-nav')).toBeHidden()

		await page.locator('.settings-nav-select .vs__dropdown-toggle').click()
		await page.getByRole('option', { name: /Jahresübertrag/ }).click()
		await expect(page.locator('#sec-jahresuebertrag')).toBeInViewport()
		await expect(page.locator('#sec-mitarbeiter')).toBeHidden()
		await expect(page).toHaveURL(/sec=sec-jahresuebertrag/)
	})

	test('behält am Rechner die Liste', async ({ page }) => {
		await page.setViewportSize({ width: 1360, height: 900 })
		await page.goto(`${APP}#/settings?sec=sec-mitarbeiter`)
		await expect(page.locator('.settings-nav')).toBeVisible()
		await expect(page.locator('.settings-nav-select')).toBeHidden()
	})
})

test.describe('Abwesenheiten', () => {
	test.use({ storageState: sitzung('wt-e2e-ma') })

	test('erklärt, warum die Liste leer ist, und zeigt auf Klick alles', async ({ page }) => {
		await page.route(/\/api\/absences(\?.*)?$/, (route) => route.request().method() === 'GET'
			? route.fulfill({ json: [{ id: 1, employeeId: 1, type: 'vacation', typeName: 'Urlaub', startDate: `${JAHR}-05-04`, endDate: `${JAHR}-05-05`, days: 2, scope: 1, note: 'Storniert E2E', status: 'cancelled' }] })
			: route.continue())
		await page.goto(`${APP}#/absences`)
		await expect(page.getByText('Alle Abwesenheiten sind ausgeblendet')).toBeVisible()
		await expect(page.locator('.absence-table')).toHaveCount(0)
		await page.getByRole('button', { name: 'Alle anzeigen' }).click()
		await expect(page.locator('.absence-table')).toContainText('Storniert E2E')
	})
})
