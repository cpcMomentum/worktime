const MAX_HOURS = 200

const numberOrNull = (value) => (value === '' || value === null || value === undefined || Number.isNaN(Number(value)) ? null : Number(value))

export function includedOvertimeForm(schedule) {
	const minutes = Number(schedule?.includedOvertimeMinutes ?? 0)
	const percent = Number(schedule?.includedOvertimePercent ?? 0)
	if (percent > 0) {
		return { mode: 'percent', hours: null, percent }
	}
	if (minutes > 0) {
		return { mode: 'hours', hours: minutes / 60, percent: null }
	}
	return { mode: 'none', hours: null, percent: null }
}

export function includedOvertimePayload(form) {
	return {
		includedOvertimeMinutes: form.mode === 'hours' ? Math.round(Number(form.hours) * 60) : 0,
		includedOvertimePercent: form.mode === 'percent' ? Number(form.percent) : 0,
	}
}

export function includedOvertimeValid(form) {
	if (form.mode === 'hours') {
		const hours = numberOrNull(form.hours)
		return hours !== null && hours > 0 && hours <= MAX_HOURS
	}
	if (form.mode === 'percent') {
		const percent = numberOrNull(form.percent)
		return percent !== null && percent > 0 && percent <= 100 && Math.abs(percent * 100 - Math.round(percent * 100)) < 1e-6
	}
	return true
}
