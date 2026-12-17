import { expect, test } from '@playwright/test'
import { APP, ROLLEN } from './rollen.ts'

const BUCHUNG = {
	id: 1,
	date: '2026-08-04',
	startTime: '08:00',
	endTime: '17:00',
	projectId: 1,
	projectName: 'Einführung Zeiterfassung Landesverwaltung',
	customer: 'Verwaltungsdienstleistungsgesellschaft',
	color: null,
	employeeId: 1,
	employeeName: 'Christoph-Alexander Schwarzenbergerhausen',
	minutes: 510,
	isBillable: false,
	description: 'Abstimmung mit dem Fachbereich zur Einführung der neuen Zeiterfassung, Protokoll geschrieben und offene Punkte an das Projektteam verteilt',
}

test.use({ storageState: ROLLEN.find((r) => r.uid === 'wt-e2e-admin')!.sitzung })

// Nextcloud sets white-space: nowrap on every table; only a real instance shows whether the app overrides it.
for (const breite of [1440, 1280, 1024]) {
	test(`Einzelbuchungen brechen lange Texte um (${breite} px)`, async ({ page }) => {
		await page.setViewportSize({ width: breite, height: 900 })
		await page.route('**/api/reports/project-entries*', (route) => route.fulfill({
			json: { period: { label: 'Test' }, totals: { totalMinutes: 510, billableMinutes: 0 }, entries: [BUCHUNG, { ...BUCHUNG, id: 2, description: 'kurz' }] },
		}))

		await page.goto(`${APP}#/evaluation`)
		const ansicht = page.locator('.evaluation-view')
		await ansicht.locator('.seg-btn:visible', { hasText: 'Projekte' }).click()
		await ansicht.locator('.seg-btn:visible', { hasText: 'Einzelbuchungen' }).click()
		const tabelle = ansicht.locator('.ev-entries')
		await expect(tabelle.locator('tbody tr')).toHaveCount(2)

		const mass = await tabelle.evaluate((el) => ({
			ueberlauf: [...el.querySelectorAll<HTMLElement>('td, th')]
				.filter((z) => z.scrollWidth > z.clientWidth + 1)
				.map((z) => z.textContent?.trim()),
			unterkanten: [...el.querySelectorAll('tbody tr')].map((zeile) => new Set(
				[...zeile.querySelectorAll('td')].map((z) => Math.round(z.getBoundingClientRect().bottom)),
			).size),
		}))
		if (breite >= 1280) {
			const karte = await tabelle.locator('..').evaluate((el) => el.scrollWidth - el.clientWidth)
			expect(karte, 'Tabelle passt ohne seitliches Scrollen').toBeLessThanOrEqual(0)
		}
		expect(mass.ueberlauf, 'Text ragt aus der Zelle').toEqual([])
		expect(mass.unterkanten, 'Zellen einer Zeile enden auf gleicher Höhe').toEqual([1, 1])
	})
}
