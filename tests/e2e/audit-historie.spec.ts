import { expect, request, test } from '@playwright/test'
import { APP, PASSWORT, ROLLEN } from './rollen.ts'

test.use({ storageState: ROLLEN.find((r) => r.uid === 'wt-e2e-hr')!.sitzung })

test('Klick auf die ID zeigt die ganze Historie des Eintrags', async ({ page, baseURL }) => {
	const hr = await request.newContext({
		baseURL,
		httpCredentials: { username: 'wt-e2e-hr', password: PASSWORT, send: 'always' },
		extraHTTPHeaders: { 'OCS-APIRequest': 'true', Accept: 'application/json' },
	})
	const personen = await (await hr.get(`${APP}api/employees`)).json()
	const ma = personen.find((e: { userId: string }) => e.userId === 'wt-e2e-ma')
	const heute = new Date()
	const tag = new Date(heute.getFullYear(), heute.getMonth() - 1, 8)
	while (tag.getDay() === 0 || tag.getDay() === 6) tag.setDate(tag.getDate() + 1)
	const datum = `${tag.getFullYear()}-${String(tag.getMonth() + 1).padStart(2, '0')}-${String(tag.getDate()).padStart(2, '0')}`
	const angelegt = await hr.post(`${APP}api/absences`, {
		data: { employeeId: ma.id, type: 'training', startDate: datum, endDate: datum, note: 'Historie', reason: 'E2E: Historie im Audit-Log' },
	})
	expect(angelegt.ok(), await angelegt.text()).toBeTruthy()
	const antwort = await angelegt.json()
	const id = (antwort.absence ?? antwort).id as number
	const storniert = await hr.post(`${APP}api/absences/${id}/cancel`)
	expect(storniert.ok(), await storniert.text()).toBeTruthy()

	await page.goto(`${APP}#/audit`)
	const zeile = page.locator('.audit-row').filter({ hasText: 'Abwesenheit' })
		.filter({ has: page.getByRole('button', { name: `Historie zu ID ${id} anzeigen`, exact: true }) }).first()
	await zeile.getByRole('button').press('Enter')

	await expect(page.locator('.history-title')).toContainText(`Abwesenheit ${id}`)
	await expect(page.locator('.history-title')).toBeFocused()
	await expect(page.getByRole('dialog')).toHaveCount(0)
	await expect(page.locator('.audit-row .wt-badge', { hasText: 'Erstellt' })).toHaveCount(1)
	await expect(page.locator('.audit-row .wt-badge', { hasText: 'Storniert' })).toHaveCount(1)
	const ids = await page.locator('.audit-row td:nth-child(5)').allInnerTexts()
	expect(ids.every((text) => text.trim().startsWith(String(id)))).toBe(true)

	await page.getByRole('button', { name: 'Zurück zur Liste' }).click()
	await expect(page.locator('.view-toolbar')).toBeVisible()
	await expect(zeile.getByRole('button')).toBeFocused()
})
