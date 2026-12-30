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
	const datum = dialog.locator('.vue-date-time-picker input')
	// Input typed before the dialog has set the focus is lost.
	await expect(datum).toBeFocused()
	await datum.fill(`01.01.${JAHR}`)
	await datum.press('Enter')
	await expect(datum).toHaveValue(`01.01.${JAHR}`)
	await expect(dialog, 'Der Anfangsbestand ist Pflicht').toContainText('Sobald sich Beginn oder Anfangsbestand ändern')
	await dialog.locator('input[name="opening"]').fill('12:30')
	await expect(dialog.getByRole('row', { name: /Anfangsbestand/ })).toContainText('+12:30')
	const gelesen = dialog.getByText('Ich habe die Hinweise gelesen.')
	if (await gelesen.count() > 0) await gelesen.click()
	await dialog.getByRole('button', { name: 'Speichern' }).click()
	await expect(dialog).toHaveCount(0)
	await expect(bereich).toContainText('Anfangsbestand +12:30 Std.')

	await bereich.getByRole('button', { name: 'Beginn ändern' }).click()
	await dialog.getByRole('button', { name: 'Beginn entfernen' }).click()
	await expect(dialog).toContainText('zählt wieder ab dem Eintritt')
	if (await gelesen.count() > 0) await gelesen.click()
	await dialog.getByRole('button', { name: 'Speichern' }).click()
	await expect(bereich).toContainText('Zählt ab dem Eintritt')
})
