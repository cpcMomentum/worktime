import { expect, test } from '@playwright/test'
import { APP, ROLLEN } from './rollen.ts'

const JAHR = new Date().getFullYear()

test.use({ storageState: ROLLEN.find((r) => r.uid === 'wt-e2e-hr')!.sitzung })

test('HR legt den Beginn des Stundenkontos fest und entfernt ihn wieder', async ({ page }) => {
	await page.goto(`${APP}#/settings`)
	const zeile = page.locator('#sec-mitarbeiter tr', { hasText: 'Chef E2E' })
	await zeile.getByRole('button', { name: 'Bearbeiten' }).click()
	const bereich = page.locator('.balance-start')
	await expect(bereich).toContainText('Zählt ab dem Eintritt')

	await bereich.getByRole('button', { name: 'Beginn festlegen' }).click()
	const dialog = page.getByRole('dialog', { name: 'Beginn des Stundenkontos' })
	await dialog.locator('input[name="startDate"]').fill(`${JAHR}-01-01`)
	const zeigen = dialog.getByRole('button', { name: 'Auswirkungen anzeigen' })
	await expect(zeigen, 'Der Anfangsbestand ist Pflicht').toBeDisabled()
	await dialog.locator('input[name="opening"]').fill('12:30')
	await zeigen.click()
	await expect(dialog.getByRole('row', { name: /Anfangsbestand/ })).toContainText('+12:30')
	const gelesen = dialog.getByText('Ich habe die Hinweise gelesen.')
	if (await gelesen.count() > 0) await gelesen.click()
	await dialog.getByRole('button', { name: 'Speichern' }).click()
	await expect(dialog).toHaveCount(0)
	await expect(bereich).toContainText('Anfangsbestand +12:30 Std.')

	await bereich.getByRole('button', { name: 'Beginn festlegen' }).click()
	await dialog.getByRole('button', { name: 'Beginn entfernen' }).click()
	await expect(dialog).toContainText('zählt wieder ab dem Eintritt')
	if (await gelesen.count() > 0) await gelesen.click()
	await dialog.getByRole('button', { name: 'Speichern' }).click()
	await expect(bereich).toContainText('Zählt ab dem Eintritt')
})
