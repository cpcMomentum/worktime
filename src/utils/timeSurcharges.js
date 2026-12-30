import { t as ncT } from '@nextcloud/l10n'
import { formatDateISO } from './dateUtils.js'

export const SURCHARGE_CATEGORIES = ['saturday', 'sunday', 'holiday', 'special_day', 'night']

const NIGHT_DEFAULT = { windowStart: '23:00', windowEnd: '06:00' }

function newestFirst(a, b) {
    return a.validFrom < b.validFrom ? 1 : -1
}

export function surchargeRows(rules, today) {
    return SURCHARGE_CATEGORIES.map((category) => {
        const newest = rules.filter((r) => r.category === category).sort(newestFirst)[0]
        if (newest) {
            return {
                category,
                percent: newest.percent,
                windowStart: newest.windowStart ?? '',
                windowEnd: newest.windowEnd ?? '',
                validFrom: newest.validFrom,
                existing: true,
            }
        }
        return {
            category,
            percent: '',
            ...(category === 'night' ? NIGHT_DEFAULT : { windowStart: '', windowEnd: '' }),
            validFrom: today,
            existing: false,
        }
    })
}

function dayBefore(iso) {
    const d = new Date(iso + 'T00:00:00')
    d.setDate(d.getDate() - 1)
    return formatDateISO(d)
}

export function surchargeHistory(rules) {
    const history = []
    for (const category of SURCHARGE_CATEGORIES) {
        const own = rules.filter((r) => r.category === category).sort(newestFirst)
        for (let i = 1; i < own.length; i++) {
            history.push({ id: own[i].id, category, percent: own[i].percent, validFrom: own[i].validFrom, validUntil: dayBefore(own[i - 1].validFrom) })
        }
    }
    return history
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

export function surchargeRowValid(row) {
    if (row.percent === '' || row.percent === null) {
        return !row.existing
    }
    const percent = Number(row.percent)
    const hasStart = row.windowStart !== ''
    const hasEnd = row.windowEnd !== ''
    return Number.isFinite(percent) && percent >= 0 && percent <= 1000
        && Math.abs(Math.round(percent * 100) - percent * 100) < 1e-6
        && hasStart === hasEnd
        && (!hasStart || (TIME.test(row.windowStart) && TIME.test(row.windowEnd)))
        && (row.category !== 'night' || (hasStart && row.windowStart !== row.windowEnd))
        && /^\d{4}-\d{2}-\d{2}$/.test(row.validFrom ?? '')
}

export function surchargePayload(rows) {
    return rows
        .filter((row) => row.percent !== '' && row.percent !== null)
        .map((row) => ({
            category: row.category,
            percent: Number(row.percent),
            windowStart: row.windowStart || null,
            windowEnd: row.windowEnd || null,
            validFrom: row.validFrom,
        }))
}

export function surchargeCategoryLabel(category, t = ncT) {
    return {
        saturday: t('worktime', 'Samstag'),
        sunday: t('worktime', 'Sonntag'),
        holiday: t('worktime', 'Feiertag'),
        special_day: t('worktime', 'Sondertage'),
        night: t('worktime', 'Nacht'),
    }[category] ?? category
}
