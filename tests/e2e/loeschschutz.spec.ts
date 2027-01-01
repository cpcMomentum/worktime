import { expect, request, test, type APIRequestContext, type Browser, type Page } from '@playwright/test'
import { APP, PASSWORT, ROLLEN } from './rollen.ts'

const NAME = 'Petra Probe'

let admin: APIRequestContext
let hr: APIRequestContext
let chef: APIRequestContext

const konto = (uid: string) => request.newContext({
	baseURL: process.env.WT_E2E_URL ?? 'http://localhost:8093',
	storageState: { cookies: [], origins: [] },
	httpCredentials: { username: uid, password: PASSWORT, send: 'always' },
	extraHTTPHeaders: { 'OCS-APIRequest': 'true', Accept: 'application/json', 'Accept-Language': 'de' },
})

const person = async () => (await (await admin.get(`${APP}api/employees`)).json()).find((e: { fullName: string }) => e.fullName === NAME)

const anlegen = async (mitZeit: boolean) => {
	const neu = await admin.post(`${APP}api/employees`, { data: { userId: 'wt-e2e-frei', firstName: 'Petra', lastName: 'Probe', entryDate: '2026-01-01' } })
	expect(neu.ok(), await neu.text()).toBeTruthy()
	const { id } = await neu.json()
	if (mitZeit) {
		const zeit = await admin.post(`${APP}api/time-entries`, { data: { employeeId: id, date: '2026-12-29', startTime: '08:00', endTime: '12:00', breakMinutes: 0, reason: 'Testeintrag für die Löschung' } })
		expect(zeit.ok(), await zeit.text()).toBeTruthy()
	}
	return id as number
}

const verwaltung = async (browser: Browser, uid: string) => {
	const kontext = await browser.newContext({ storageState: ROLLEN.find((r) => r.uid === uid)!.sitzung })
	const page = await kontext.newPage()
	await page.route('**/api/whatsnew', (route) => route.fulfill({ json: { entries: [] } }))
	await page.goto(`${APP}#/settings?sec=sec-mitarbeiter`)
	return page
}

const zeile = (page: Page) => page.locator('#sec-mitarbeiter tr', { hasText: NAME })
const dialog = (page: Page) => page.locator('.modal-container').last()

const beantrage = async (page: Page) => {
	await zeile(page).getByRole('button', { name: 'Löschen' }).click()
	await expect(dialog(page).getByRole('heading', { name: 'Löschung beantragen?' })).toBeVisible()
	await expect(dialog(page).getByText('1 Datensatz ist jünger als 8 Jahre (2026: 1).')).toBeVisible()
	const knopf = dialog(page).getByRole('button', { name: 'Löschung beantragen' })
	await expect(knopf).toBeDisabled()
	await dialog(page).getByLabel('Grund *').click()
	await page.getByRole('option', { name: 'Testdaten' }).click()
	await knopf.click()
	await expect(zeile(page).getByText(/Löschung am \d\d\.\d\d\.\d{4}/)).toBeVisible()
}

const erwarteMeldungen = async (k: APIRequestContext, erwartet: unknown[]) => {
	const antwort = await k.get('/ocs/v2.php/apps/notifications/api/v2/notifications?format=json')
	// A bare server checkout, as in CI, comes without the notifications app.
	if (antwort.status() === 404) {
		test.info().annotations.push({ type: 'nicht geprüft', description: 'Meldungen, weil die Benachrichtigungs-App fehlt' })
		return
	}
	const betreffe = antwort.status() === 204 ? [] : (await antwort.json()).ocs.data
		.filter((m: { object_type: string }) => m.object_type === 'employee_deletion').map((m: { subject: string }) => m.subject)
	expect(betreffe).toEqual(erwartet)
}

test.describe.serial('Löschschutz', () => {
	test.beforeAll(async () => {
		[admin, hr, chef] = await Promise.all(['wt-e2e-admin', 'wt-e2e-hr', 'wt-e2e-chef'].map(konto))
	})
	test.afterAll(() => Promise.all([admin, hr, chef].map((k) => k.dispose())))

	test('Ohne Daten wird sofort gelöscht', async ({ browser }) => {
		await anlegen(false)
		const page = await verwaltung(browser, 'wt-e2e-hr')
		await zeile(page).getByRole('button', { name: 'Löschen' }).click()
		await expect(dialog(page).getByText('Gelöscht wird sofort.')).toBeVisible()
		await dialog(page).getByRole('button', { name: 'Löschen' }).click()
		await expect(zeile(page)).toHaveCount(0)
		expect(await person()).toBeUndefined()
	})

	test('Mit Daten braucht es einen Antrag, und er lässt sich widerrufen', async ({ browser }) => {
		const id = await anlegen(true)
		expect((await hr.delete(`${APP}api/employees/${id}`)).status()).toBe(400)
		expect(await person()).toBeDefined()

		const page = await verwaltung(browser, 'wt-e2e-hr')
		await beantrage(page)
		expect(await person()).toBeDefined()
		await erwarteMeldungen(admin, [expect.stringContaining(`hat die Löschung von ${NAME} beantragt`)])

		const [antrag] = await (await hr.get(`${APP}api/employees/deletion-requests`)).json()
		for (const k of [hr, chef]) {
			expect((await k.post(`${APP}api/employees/deletion-requests/${antrag.id}/confirm`)).status()).toBe(403)
		}
		expect((await chef.get(`${APP}api/employees/deletion-requests`)).status()).toBe(403)
		expect((await chef.delete(`${APP}api/employees/deletion-requests/${antrag.id}`)).status()).toBe(403)

		await page.reload()
		await zeile(page).getByRole('button', { name: 'Löschantrag ansehen' }).click()
		await expect(dialog(page).getByRole('button', { name: 'Jetzt endgültig löschen' })).toHaveCount(0)
		await dialog(page).getByRole('button', { name: 'Antrag widerrufen' }).click()
		await expect(zeile(page).getByText('Löschung am')).toHaveCount(0)
		await erwarteMeldungen(admin, [])
		expect(await person()).toBeDefined()
	})

	test('Eine zweite Person bestätigt, und im Audit-Log steht kein Name', async ({ browser }) => {
		await beantrage(await verwaltung(browser, 'wt-e2e-hr'))

		const page = await verwaltung(browser, 'wt-e2e-admin')
		await zeile(page).getByRole('button', { name: 'Löschantrag ansehen' }).click()
		await expect(dialog(page).getByText('Grund: Testdaten')).toBeVisible()
		await dialog(page).getByRole('button', { name: 'Jetzt endgültig löschen' }).click()
		await expect(zeile(page)).toHaveCount(0)
		expect(await person()).toBeUndefined()
		await erwarteMeldungen(hr, [])

		const [eintrag] = await (await admin.get(`${APP}api/audit-logs?entityType=employee_deletion&limit=1`)).json()
		expect(eintrag).toMatchObject({ userId: 'wt-e2e-admin', entityId: null, oldValues: { requestedBy: 'wt-e2e-hr', confirmedBy: 'wt-e2e-admin', deletionReason: 'test_data', removedRecords: { timeEntries: 1 } } })
		expect(JSON.stringify(eintrag)).not.toContain('Probe')
		await page.goto(`${APP}#/audit`)
		await expect(page.getByText('Löschung einer Person').first()).toBeVisible()
	})
})
