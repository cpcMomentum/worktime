import { expect, request, test as setup, type APIRequestContext } from '@playwright/test'
import { APP, PASSWORT, ROLLEN } from './rollen.ts'

const BASIS = process.env.WT_E2E_URL ?? 'http://localhost:8093'

async function api(uid: string): Promise<APIRequestContext> {
	return request.newContext({
		baseURL: BASIS,
		httpCredentials: { username: uid, password: PASSWORT, send: 'always' },
		extraHTTPHeaders: { 'OCS-APIRequest': 'true', Accept: 'application/json' },
	})
}

function iso(d: Date): string {
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function werktageVormonat(anzahl: number): string[] {
	// The server decides in Europe/Berlin which month is still open, CI runs in UTC.
	const heute = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin' }))
	const tag = new Date(heute.getFullYear(), heute.getMonth() - 1, 17)
	const tage: string[] = []
	while (tage.length < anzahl) {
		if (tag.getDay() !== 0 && tag.getDay() !== 6) {
			tage.push(iso(tag))
		}
		tag.setDate(tag.getDate() + 1)
	}
	return tage
}

async function pruefe(antwort: Awaited<ReturnType<APIRequestContext['get']>>, was: string): Promise<any> {
	expect(antwort.ok(), `${was}: HTTP ${antwort.status()} ${await antwort.text()}`).toBeTruthy()
	return antwort.json()
}

setup('Testdaten anlegen', async () => {
	const admin = await api('wt-e2e-admin')
	const vorhanden = await pruefe(await admin.get(`${APP}api/employees`), 'Mitarbeiter lesen')
	const liste = Array.isArray(vorhanden) ? vorhanden : (vorhanden.employees ?? [])
	if (liste.some((e: { userId: string }) => e.userId === 'wt-e2e-ma')) {
		return
	}

	const eintritt = `${new Date().getFullYear() - 1}-01-01`
	const anlegen = async (userId: string, firstName: string, supervisorId: number | null) => {
		const r = await pruefe(await admin.post(`${APP}api/employees`, {
			data: { userId, firstName, lastName: 'E2E', weeklyHours: 40, vacationDays: 30, federalState: 'BY', entryDate: eintritt, supervisorId },
		}), `Mitarbeiter ${userId} anlegen`)
		return (r.employee ?? r).id as number
	}
	const chefId = await anlegen('wt-e2e-chef', 'Chef', null)
	const maId = await anlegen('wt-e2e-ma', 'Mia', chefId)
	await anlegen('wt-e2e-hr', 'Hanna', null)

	const ma = await api('wt-e2e-ma')
	const tage = werktageVormonat(2)
	for (const date of tage) {
		await pruefe(await ma.post(`${APP}api/time-entries`, {
			data: { employeeId: maId, date, startTime: '08:00', endTime: '16:30', breakMinutes: 30, description: 'E2E' },
		}), `Zeiteintrag ${date}`)
	}
	const [jahr, monat] = tage[0].split('-').map(Number)
	await pruefe(await ma.post(`${APP}api/time-entries/submit-month`, {
		data: { employeeId: maId, year: jahr, month: monat },
	}), 'Monat einreichen')

	const werktag = (d: Date) => {
		while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1)
		return d
	}
	let urlaub = werktag(new Date(Date.now() + 3 * 86_400_000))
	if (urlaub.getFullYear() !== new Date().getFullYear()) {
		urlaub = werktag(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 24))
	}
	await pruefe(await ma.post(`${APP}api/absences`, {
		data: { employeeId: maId, type: 'vacation', startDate: iso(urlaub), endDate: iso(urlaub), note: 'E2E' },
	}), 'Urlaubsantrag')
})

for (const rolle of ROLLEN) {
	setup(`anmelden als ${rolle.name}`, async ({ page }) => {
		await page.goto('/index.php/login')
		await page.locator('input[name="user"]').fill(rolle.uid)
		await page.locator('input[name="password"]').fill(PASSWORT)
		await page.locator('form').filter({ has: page.locator('input[name="password"]') })
			.locator('button[type="submit"]').click()
		await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 })
		const angemeldet = await page.evaluate(() => document.head.getAttribute('data-user') ?? '')
		expect(angemeldet).toBe(rolle.uid)
		await page.context().storageState({ path: rolle.sitzung })
	})
}
