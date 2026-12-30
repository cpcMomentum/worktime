import { expect, test } from '@playwright/test'
import { APP, ROLLEN } from './rollen.ts'

const JAHR = new Date().getFullYear()

const PERSONEN = [
	{ id: 1, firstName: 'Anna', lastName: 'Becker', gesperrt: true, note: null, overtimeMinutes: 690, vacationDays: 7.5 },
	{ id: 2, firstName: 'Christoph-Alexander', lastName: 'Schwarzenbergerhausen', gesperrt: true, note: 'Minusstunden nach Absprache mit der Geschäftsführung vollständig erlassen', overtimeMinutes: -27187, vacationDays: 12.5 },
	{ id: 4, firstName: 'Neu', lastName: 'Schwarzenbergerhausenmüller', gesperrt: false, note: null, overtimeMinutes: 0, vacationDays: 0 },
	{ id: 5, firstName: 'Lea', lastName: 'Sommer', gesperrt: true, note: null, overtimeMinutes: 0, vacationDays: 3, kontoAb: `${JAHR}-09-01` },
	{ id: 3, firstName: 'Jonas', lastName: 'Weber', gesperrt: false, note: 'offen', overtimeMinutes: -300, vacationDays: 4 },
]

test.use({ storageState: ROLLEN.find((r) => r.uid === 'wt-e2e-admin')!.sitzung })

// Nextcloud sets white-space: nowrap on every table; only a real instance shows whether the app overrides it.
for (const breite of [1920, 1440, 1280]) {
	test(`Korrektur ist nach dem Jahresübertrag ohne Scrollen erreichbar (${breite} px)`, async ({ page }) => {
		await page.setViewportSize({ width: breite, height: 900 })
		await page.route(/\/api\/employees(\?.*)?$/, (route) => route.fulfill({
			json: PERSONEN.map(({ id, firstName, lastName, kontoAb }) => ({ timeBalanceStartDate: kontoAb ?? null, id, firstName, lastName, fullName: `${firstName} ${lastName}`, userId: `p${id}`, isActive: true, weeklyHours: 40, vacationDays: 30, federalState: 'BY', entryDate: `${JAHR - 2}-01-01`, exitDate: null })),
		}))
		await page.route('**/api/carryover/*', (route) => route.fulfill({
			json: PERSONEN.map(({ id, gesperrt, note, overtimeMinutes, vacationDays }) => ({ id, employeeId: id, year: JAHR, overtimeMinutes, overtimeHours: overtimeMinutes / 60, vacationDays, note, isLocked: gesperrt, isCancelled: false })),
		}))
		await page.route('**/api/reports/team-year*', (route) => route.fulfill({
			json: PERSONEN.filter((p) => p.firstName !== 'Neu').map(({ id, firstName, lastName, overtimeMinutes, vacationDays }) => ({
				employee: { id, fullName: `${firstName} ${lastName}` },
				months: [],
				vacationStats: { total: 30, used: 30 - vacationDays, remaining: vacationDays, carryover: 0, usedBeforeEntry: 0, baseEntitlement: 30 },
				monthsOvertimeMinutes: overtimeMinutes,
				carryoverMinutes: 0,
				paidOutMinutes: 0,
				forfeitedMinutes: 0,
				totalOvertimeMinutes: overtimeMinutes,
			})),
		}))

		await page.goto(`${APP}#/settings`)
		await page.locator('.settings-layout').getByText('Jahresübertrag', { exact: true }).locator('visible=true').first().click()
		const karte = page.locator('#sec-jahresuebertrag .settings-table-card')
		const korrektur = karte.getByRole('button', { name: 'Korrektur' })
		await expect(korrektur).toHaveCount(3)
		await expect(karte.locator('span.carryover-name')).toHaveCount(1)

		const rechterRand = await karte.evaluate((el) => el.getBoundingClientRect().left + el.clientWidth)
		for (const knopf of await korrektur.all()) {
			const box = (await knopf.boundingBox())!
			expect(box.x + box.width, 'Korrektur liegt in der Karte').toBeLessThanOrEqual(rechterRand)
		}
		expect(await karte.evaluate((el) => el.scrollWidth - el.clientWidth), 'Tabelle passt ohne seitliches Scrollen').toBeLessThanOrEqual(0)
	})
}
