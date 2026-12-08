import { expect, test, type Page } from '@playwright/test'
import { APP, ROLLEN, type Fenster } from './rollen.ts'

interface Fund {
	ansicht: string
	methode: string
	endpunkt: string
	status: string
}

// Responses a role is meant to get; anything else >= 400 fails the test.
const ERWARTET: Record<string, RegExp[]> = {}

const istApi = (url: string) => new URL(url).pathname.includes('/apps/worktime/api')

class Beobachter {
	offen = 0
	funde: Fund[] = []
	konsole: string[] = []
	ansicht = 'Start'

	constructor(private page: Page, erwartet: RegExp[]) {
		const melden = (methode: string, url: string, status: string) => {
			const u = new URL(url)
			const endpunkt = u.pathname.replace(/^.*\/apps\/worktime/, '') + u.search
			if (!erwartet.some((muster) => muster.test(`${methode} ${endpunkt}`))) {
				this.funde.push({ ansicht: this.ansicht, methode, endpunkt, status })
			}
		}
		page.on('request', (r) => { if (istApi(r.url())) this.offen++ })
		page.on('requestfinished', async (r) => {
			if (!istApi(r.url())) return
			const antwort = await r.response()
			if (antwort && antwort.status() >= 400) melden(r.method(), r.url(), String(antwort.status()))
			this.offen--
		})
		page.on('requestfailed', (r) => {
			if (!istApi(r.url())) return
			melden(r.method(), r.url(), `abgebrochen (${r.failure()?.errorText ?? '?'})`)
			this.offen--
		})
		page.on('console', (m) => {
			if (m.type() === 'error') this.konsole.push(`[${this.ansicht}] ${m.text()}`)
		})
	}

	async ruhig() {
		await expect(this.page.locator('.loading-icon')).toHaveCount(0, { timeout: 20_000 })
		// Requests often chain; only a quiet stretch means the view has finished loading.
		let still = 0
		for (let i = 0; i < 200 && still < 4; i++) {
			still = this.offen === 0 ? still + 1 : 0
			await this.page.waitForTimeout(100)
		}
		expect(this.offen, `${this.ansicht}: Anfragen hängen`).toBe(0)
		await expect(this.page.locator('.loading-icon')).toHaveCount(0, { timeout: 20_000 })
	}
}

async function alleReiterKlicken(page: Page, b: Beobachter, ansicht: string) {
	const geklickt = new Set<string>()
	for (let runde = 0; runde < 30; runde++) {
		const knoepfe = page.locator('#app-content-vue .seg-btn:visible')
		const anzahl = await knoepfe.count()
		let neu = false
		for (let i = 0; i < anzahl; i++) {
			const gruppe = await knoepfe.nth(i).evaluate((el) => el.parentElement?.getAttribute('aria-label') ?? '')
			const text = (await knoepfe.nth(i).innerText()).trim()
			const schluessel = `${gruppe}/${text}`
			if (geklickt.has(schluessel)) continue
			geklickt.add(schluessel)
			b.ansicht = `${ansicht} › Reiter „${text}“`
			await knoepfe.nth(i).click()
			await b.ruhig()
			neu = true
			break
		}
		if (!neu) return geklickt.size
	}
	throw new Error(`${ansicht}: Reiter-Schleife endet nicht`)
}

async function detailfenster(page: Page, b: Beobachter, ansicht: string): Promise<Fenster[]> {
	const offen: Fenster[] = []
	if (ansicht === 'approvals' && await page.locator('tr.row-clickable').count()) {
		b.ansicht = 'approvals › Monatsdetails'
		await page.locator('tr.row-clickable').first().click()
		const dialog = page.getByRole('dialog')
		await expect(dialog).toBeVisible()
		await b.ruhig()
		await page.keyboard.press('Escape')
		await expect(dialog).toBeHidden()
		offen.push('monat')
	}
	if (ansicht === 'tracking') {
		const tag = page.locator('.dl-day, .month-cal .cell[role="button"]').first()
		if (await tag.count()) {
			b.ansicht = 'tracking › Tagesdetail'
			await tag.click()
			await expect(page.locator('.day-panel')).toBeVisible()
			await b.ruhig()
			offen.push('tag')
		}
	}
	if (ansicht === 'absences') {
		const bearbeiten = page.locator('.absence-table tr').getByRole('button', { name: 'Bearbeiten' }).first()
		if (await bearbeiten.count()) {
			b.ansicht = 'absences › Abwesenheit bearbeiten'
			await bearbeiten.click()
			await expect(page.locator('.absence-table .edit-cell')).toBeVisible()
			await b.ruhig()
			await page.keyboard.press('Escape')
			const abbrechen = page.locator('.absence-table .edit-cell').getByRole('button', { name: 'Abbrechen' })
			if (await abbrechen.count()) await abbrechen.click()
			await expect(page.locator('.absence-table .edit-cell')).toHaveCount(0)
			offen.push('abwesenheit')
		}
	}
	return offen
}

for (const rolle of ROLLEN) {
	test.describe(rolle.name, () => {
		test.use({ storageState: rolle.sitzung })

		test(`jede Ansicht ohne unerwarteten API-Fehler (${rolle.uid})`, async ({ page }) => {
			const b = new Beobachter(page, ERWARTET[rolle.uid] ?? [])

			await page.goto(APP)
			await expect(page.locator('#app-navigation-vue')).toBeVisible()
			await b.ruhig()
			await page.keyboard.press('Escape')

			const links = await page.locator('#app-navigation-vue a[href^="#/"]').evaluateAll(
				(as) => as.map((a) => (a.getAttribute('href') ?? '').replace('#/', '')),
			)
			expect(links.sort(), `Navigation für ${rolle.name}`).toEqual([...rolle.ansichten].sort())

			const geoeffnet: Fenster[] = []
			const reiter: Record<string, number> = {}
			for (const ansicht of rolle.ansichten) {
				b.ansicht = ansicht
				await page.locator(`#app-navigation-vue a[href="#/${ansicht}"]`).click()
				await expect(page).toHaveURL(new RegExp(`#/${ansicht}`))
				await b.ruhig()
				geoeffnet.push(...await detailfenster(page, b, ansicht))
				reiter[ansicht] = await alleReiterKlicken(page, b, ansicht)
			}

			b.ansicht = 'Neuerungen'
			await page.locator('#app-navigation-vue a[href="#"]').click()
			await expect(page.getByRole('dialog')).toBeVisible()
			await b.ruhig()
			await page.keyboard.press('Escape')
			await b.ruhig()

			if (b.konsole.length) {
				test.info().annotations.push({ type: 'Konsolenfehler', description: b.konsole.join('\n') })
			}
			expect(geoeffnet.sort(), `Detailfenster für ${rolle.name}`).toEqual([...rolle.fenster].sort())
			for (const ansicht of ['tracking', 'team', 'approvals', 'evaluation'].filter((a) => rolle.ansichten.includes(a))) {
				expect(reiter[ansicht], `Reiter in ${ansicht}`).toBeGreaterThan(0)
			}
			const bericht = b.funde.map((f) => `${rolle.name} | ${f.ansicht} | ${f.methode} ${f.endpunkt} → ${f.status}`).join('\n')
			expect(b.funde, `Unerwartete API-Fehler:\n${bericht}\n\nKonsolenfehler:\n${b.konsole.join('\n') || '–'}`).toEqual([])
		})
	})
}
