import { expect, request, test, type APIRequestContext, type Page } from '@playwright/test'
import { APP, PASSWORT, ROLLEN } from './rollen.ts'

const sitzung = (uid: string) => ROLLEN.find((r) => r.uid === uid)!.sitzung
const SCHALTER = 'Mitarbeitende dürfen genehmigte Abwesenheiten selbst ändern und stornieren'
const NOTIZ = 'Genehmigt E2E'

let admin: APIRequestContext
let ma: APIRequestContext
let id: number
let tag: string

const konto = (uid: string) => request.newContext({
	baseURL: process.env.WT_E2E_URL ?? 'http://localhost:8093',
	// Otherwise the context inherits the browser session of the surrounding describe and acts as that role.
	storageState: { cookies: [], origins: [] },
	httpCredentials: { username: uid, password: PASSWORT, send: 'always' },
	extraHTTPHeaders: { 'OCS-APIRequest': 'true', Accept: 'application/json', 'Accept-Language': 'de' },
})

const erlaube = async (wert: '0' | '1') => {
	const antwort = await admin.put(`${APP}api/settings/approved_absence_self_change`, { data: { value: wert } })
	expect(antwort.ok(), await antwort.text()).toBeTruthy()
}

test.beforeEach(({ page }) => page.route('**/api/whatsnew', (route) => route.fulfill({ json: { entries: [] } })))

test.describe.serial('Genehmigter Urlaub', () => {
	test.beforeAll(async () => {
		[admin, ma] = await Promise.all(['wt-e2e-admin', 'wt-e2e-ma'].map(konto))
		const liste = await (await admin.get(`${APP}api/employees`)).json()
		const employeeId = (Array.isArray(liste) ? liste : liste.employees).find((e: { userId: string }) => e.userId === 'wt-e2e-ma').id
		// A Tuesday well ahead, in the year the list opens with where possible.
		const datum = new Date(Date.now() + 21 * 86_400_000)
		while (datum.getDay() !== 2) datum.setDate(datum.getDate() + 1)
		tag = `${datum.getFullYear()}-${String(datum.getMonth() + 1).padStart(2, '0')}-${String(datum.getDate()).padStart(2, '0')}`
		const antrag = await ma.post(`${APP}api/absences`, { data: { employeeId, type: 'special', startDate: tag, endDate: tag, note: NOTIZ } })
		expect(antrag.ok(), await antrag.text()).toBeTruthy()
		id = (await antrag.json()).id
		const genehmigt = await admin.post(`${APP}api/absences/${id}/approve`)
		expect(genehmigt.ok(), await genehmigt.text()).toBeTruthy()
	})

	test.afterAll(async () => {
		await erlaube('1')
		await admin.post(`${APP}api/absences/${id}/cancel`)
		await Promise.all([admin, ma].map((k) => k.dispose()))
	})

	test.describe('Einstellung', () => {
		test.use({ storageState: sitzung('wt-e2e-admin') })

		test('ist ab Werk an und lässt sich ausschalten', async ({ page }) => {
			await page.goto(`${APP}#/settings?sec=sec-genehmigung`)
			const schalter = page.getByRole('checkbox', { name: SCHALTER })
			await expect(schalter).toBeChecked()
			await page.locator('#sec-genehmigung').getByText(SCHALTER).click()
			await expect(page.getByText('Einstellung gespeichert')).toBeVisible()
			await page.reload()
			await expect(schalter).not.toBeChecked()
		})
	})

	test.describe('Mitarbeiterin', () => {
		test.use({ storageState: sitzung('wt-e2e-ma') })

		const zeile = async (page: Page) => {
			await page.route(/\/api\/absences(\?.*)?$/, async (route) => {
				if (route.request().method() !== 'GET') return route.continue()
				const eintrag = await (await ma.get(`${APP}api/absences/${id}`)).json()
				return route.fulfill({ json: [eintrag] })
			})
			await page.goto(`${APP}#/absences`)
			return page.locator('.absence-table tr', { hasText: NOTIZ })
		}

		test('sieht keine Knöpfe, und der Server lehnt Ändern und Stornieren ab', async ({ page }) => {
			await erlaube('0')
			const eintrag = await zeile(page)
			await expect(eintrag).toContainText('Änderung nur durch HR')
			await expect(eintrag.getByRole('button')).toHaveCount(0)

			const storno = await ma.post(`${APP}api/absences/${id}/cancel`)
			expect(storno.status()).toBe(403)
			expect(await storno.text()).toContain('nur HR')
			const aenderung = await ma.put(`${APP}api/absences/${id}`, { data: { type: 'special', startDate: tag, endDate: tag, note: 'anders' } })
			expect(aenderung.status()).toBe(403)
		})

		test('storniert selbst, wenn es erlaubt ist', async ({ page }) => {
			await erlaube('1')
			const eintrag = await zeile(page)
			await eintrag.getByRole('button', { name: 'Stornieren' }).click()
			await page.getByRole('dialog').getByRole('button', { name: 'Stornieren' }).click()
			await expect(page.getByText('Abwesenheit storniert')).toBeVisible()
		})
	})
})
