const MAX_MINUTES = 24 * 60

export function parseDuration(text) {
	const value = String(text ?? '').trim()
	let minutes = null
	const clock = value.match(/^(\d{1,2}):(\d{2})$/)
	if (clock) {
		minutes = Number(clock[2]) < 60 ? Number(clock[1]) * 60 + Number(clock[2]) : null
	} else if (/^\d+([.,]\d+)?$/.test(value)) {
		minutes = Math.round(Number(value.replace(',', '.')) * 60)
	}
	return minutes !== null && minutes > 0 && minutes <= MAX_MINUTES ? minutes : null
}

export function formatDuration(minutes) {
	return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`
}

export function parseSignedHours(text) {
	const match = String(text ?? '').trim().match(/^([+\-−–]?)\s*(?:(\d+):([0-5]\d)|(\d+(?:[.,]\d+)?))$/)
	if (!match) return null
	const minutes = match[2] !== undefined
		? Number(match[2]) * 60 + Number(match[3])
		: Math.round(Number(match[4].replace(',', '.')) * 60)
	return minutes !== 0 && match[1] !== '' && match[1] !== '+' ? -minutes : minutes
}

export function formatSignedDuration(minutes) {
	const sign = minutes > 0 ? '+' : minutes < 0 ? '-' : ''
	return sign + formatDuration(Math.abs(minutes))
}
