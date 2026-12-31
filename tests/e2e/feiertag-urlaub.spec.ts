import { expect, test } from '@playwright/test'
import { APP, ROLLEN } from './rollen.ts'

test.use({ storageState: ROLLEN.find((r) => r.uid === 'wt-e2e-ma')!.sitzung })

test.beforeEach(async ({ page }) => {
	await page.route('**/api/whatsnew', (route) => route.fulfill({ json: { entries: [] } }))
	await page.route('**/api/reports/monthly**', async (route) => {
		const antwort = await route.fetch()
		const bericht = await antwort.json()
		const heute = new Date()
		const tag = `${heute.getFullYear()}-${String(heute.getMonth() + 1).padStart(2, '0')}-15`
		bericht.holidays = [{ date: tag, name: 'Heiligabend', scope: 0.5 }]
		bericht.absences = [{ id: 1, type: 'vacation', status: 'approved', startDate: tag, endDate: tag, days: 0.5, scope: 1 }]
		bericht.statistics.workingDayValues = { [tag]: 0.5 }
		bericht.statistics.paidAbsenceByDay = { [tag]: 240 }
		return route.fulfill({ json: bericht })
	})
})

for (const breite of [930, 1360]) {
	test(`Kalender zeigt Feiertag und Urlaub und bleibt im Rahmen (${breite} px)`, async ({ page }) => {
		await page.setViewportSize({ width: breite, height: 900 })
		await page.addInitScript(() => localStorage.setItem('worktime_tracking_layout', 'calendar'))
		await page.goto(`${APP}#/tracking`)
		const zelle = page.locator('.month-cal .cell', { hasText: 'Heiligab' })
		await expect(zelle).toContainText('Urlaub')
		await expect(zelle).toContainText('4:00')
		const ueberstand = await page.locator('.month-cal').evaluate((karte) => {
			const rand = karte.getBoundingClientRect().right
			return Math.max(...[...karte.querySelectorAll('.cell')].map((z) => z.getBoundingClientRect().right - rand))
		})
		expect(ueberstand).toBeLessThanOrEqual(0)
		expect(await zelle.evaluate((z) => z.scrollHeight - z.clientHeight)).toBeLessThanOrEqual(0)
		// Clipped lines stay in the DOM, so their height is what tells whether they can be read.
		const zeilen = await zelle.evaluate((z) => [...z.children].map((k) => k.getBoundingClientRect().height))
		expect(zeilen).toHaveLength(4)
		expect(Math.min(...zeilen)).toBeGreaterThan(11)
	})
}

test('Liste zeigt am Handy Feiertag und Urlaub', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 800 })
	await page.goto(`${APP}#/tracking`)
	const zeile = page.locator('.dl-day', { hasText: 'Heiligabend' })
	await expect(zeile).toContainText('Urlaub')
	expect(await zeile.evaluate((z) => z.scrollWidth - z.clientWidth)).toBeLessThanOrEqual(0)
})
