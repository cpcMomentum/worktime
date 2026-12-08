import { defineConfig, devices } from '@playwright/test'

const BASIS = process.env.WT_E2E_URL ?? 'http://localhost:8093'

export default defineConfig({
	testDir: './tests/e2e',
	fullyParallel: false,
	workers: 1,
	retries: 0,
	forbidOnly: !!process.env.CI,
	reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
	use: {
		baseURL: BASIS,
		actionTimeout: 15_000,
		navigationTimeout: 30_000,
		trace: 'retain-on-failure',
		screenshot: 'only-on-failure',
		video: 'off',
		locale: 'de-DE',
		timezoneId: 'Europe/Berlin',
	},
	projects: [
		{ name: 'vorbereitung', testMatch: /.*\.setup\.ts/ },
		{
			name: 'chromium',
			use: { ...devices['Desktop Chrome'] },
			dependencies: ['vorbereitung'],
			testMatch: /.*\.spec\.ts/,
		},
	],
})
