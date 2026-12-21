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
