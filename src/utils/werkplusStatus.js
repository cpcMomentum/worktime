const DAY = 86400000
const ACTIVE = ['valid', 'grace']

const trialEndPassed = (status, now) => !!status.licenseValidUntil && Date.parse(status.licenseValidUntil) <= now

export function isTrialRunning(status, now = Date.now()) {
	return status?.trial === true && ACTIVE.includes(status.state) && !trialEndPassed(status, now)
}

export function isTrialOver(status, now = Date.now()) {
	return status?.trialEnded === true
		|| (status?.trial === true && (status.state === 'expired' || trialEndPassed(status, now)))
}

// Mit gekauftem Schlüssel gibt es keinen Kauf-Link, die Verlängerung läuft automatisch.
export function buyOffer(status) {
	if (!status) {
		return null
	}
	if (!status.keySet) {
		return 'buy'
	}
	return isTrialRunning(status) || isTrialOver(status) ? 'buyNow' : null
}

export function daysLeft(iso, now) {
	return Math.max(0, Math.ceil((Date.parse(iso) - now) / DAY))
}

// Nie `expiresAt`: das ist nur der nächste Prüftermin des Tokens.
export function licenseEnd(status, now) {
	if (!status?.licenseValidUntil || status.trial === true) {
		return null
	}
	const expired = Date.parse(status.licenseValidUntil) <= now
	return {
		until: status.licenseValidUntil,
		expired,
		graceUntil: expired && status.state === 'grace' ? (status.graceUntil ?? null) : null,
	}
}
