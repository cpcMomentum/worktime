export const GERMAN_LAW = {
    min_break_minutes_6h: 30,
    min_break_minutes_9h: 45,
    max_daily_hours: 10,
}

export function belowGermanLaw(key, value) {
    if (value === '' || value === null || value === undefined) return false
    const number = Number(value)
    if (Number.isNaN(number)) return false
    if (key === 'max_daily_hours') return number > GERMAN_LAW.max_daily_hours
    if (key in GERMAN_LAW) return number < GERMAN_LAW[key]
    return false
}
