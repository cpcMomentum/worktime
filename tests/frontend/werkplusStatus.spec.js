import { describe, it, expect } from 'vitest'
import { buyOffer, daysLeft, isTrialOver, isTrialRunning, licenseEnd } from '../../src/utils/werkplusStatus.js'

const NOW = Date.parse('2026-12-06T12:00:00Z')
const day = (n) => new Date(NOW + n * 86400000).toISOString()

const status = (over = {}) => ({
	keySet: true,
	state: 'valid',
	tier: 'werkplus',
	trial: false,
	trialEnded: false,
	licenseValidUntil: null,
	expiresAt: day(30),
	graceUntil: day(44),
	storeTooNew: false,
	...over,
})

describe('buyOffer', () => {
	it('offers „WerkPlus kaufen“ without a key', () => {
		expect(buyOffer(status({ keySet: false, state: 'none', tier: 'free' }))).toBe('buy')
	})

	it('offers „Jetzt kaufen“ while the trial runs', () => {
		expect(buyOffer(status({ trial: true }))).toBe('buyNow')
	})

	it('offers „Jetzt kaufen“ after the trial ended', () => {
		expect(buyOffer(status({ trialEnded: true, state: 'none', tier: 'free', trial: false }))).toBe('buyNow')
	})

	it('offers nothing for a bought key, even after it expired', () => {
		expect(buyOffer(status())).toBeNull()
		expect(buyOffer(status({ state: 'none', tier: 'free' }))).toBeNull()
	})

	it('offers nothing without status', () => {
		expect(buyOffer(null)).toBeNull()
	})
})

describe('trial state', () => {
	it('runs only with an active trial token', () => {
		expect(isTrialRunning(status({ trial: true }))).toBe(true)
		expect(isTrialRunning(status({ trial: true, state: 'grace' }))).toBe(true)
		expect(isTrialRunning(status({ trial: true, state: 'expired' }))).toBe(false)
		expect(isTrialRunning(status())).toBe(false)
	})

	it('is over once the trial end has passed, even while the token is in grace', () => {
		const past = status({ trial: true, state: 'grace', licenseValidUntil: day(-1) })
		expect(isTrialRunning(past, NOW)).toBe(false)
		expect(isTrialOver(past, NOW)).toBe(true)
		expect(isTrialRunning(status({ trial: true, licenseValidUntil: day(3) }), NOW)).toBe(true)
	})

	it('is over after KEY_EXPIRED for a trial or with an expired trial token', () => {
		expect(isTrialOver(status({ trialEnded: true, state: 'none' }))).toBe(true)
		expect(isTrialOver(status({ trial: true, state: 'expired' }))).toBe(true)
		expect(isTrialOver(status({ trial: true }))).toBe(false)
		expect(isTrialOver(status({ state: 'expired' }))).toBe(false)
	})
})

describe('daysLeft', () => {
	it('rounds a started day up and never goes below zero', () => {
		expect(daysLeft(day(6.2), NOW)).toBe(7)
		expect(daysLeft(day(1), NOW)).toBe(1)
		expect(daysLeft(day(-2), NOW)).toBe(0)
	})
})

describe('licenseEnd', () => {
	it('shows the license end of a bought key, not the token expiry', () => {
		expect(licenseEnd(status({ licenseValidUntil: day(345) }), NOW)).toEqual({ until: day(345), expired: false, graceUntil: null })
	})

	it('shows no line without the license claim', () => {
		expect(licenseEnd(status(), NOW)).toBeNull()
	})

	it('shows no license line during a trial, the trial line covers it', () => {
		expect(licenseEnd(status({ trial: true, licenseValidUntil: day(5) }), NOW)).toBeNull()
	})

	it('names no grace period once it is over too', () => {
		expect(licenseEnd(status({ state: 'expired', licenseValidUntil: day(-20), graceUntil: day(-6) }), NOW))
			.toEqual({ until: day(-20), expired: true, graceUntil: null })
	})

	it('names the grace period once the license end has passed', () => {
		expect(licenseEnd(status({ state: 'grace', licenseValidUntil: day(-3), graceUntil: day(11) }), NOW))
			.toEqual({ until: day(-3), expired: true, graceUntil: day(11) })
	})
})
