<template>
    <div class="day-list">
        <div class="dl-head">
            <div>{{ t('worktime', 'Tag') }}</div>
            <div>{{ t('worktime', 'Zeiten') }}</div>
            <div class="dl-r">{{ t('worktime', 'Pause') }}</div>
            <div class="dl-r">{{ t('worktime', 'Stunden') }}</div>
        </div>
        <!-- Wrapper-Div bleibt, damit .dl-day:first-child den obersten Trennstrich entfernt -->
        <div>
            <div v-for="day in days"
                :key="day.date"
                class="dl-day"
                :class="{ sel: day.date === selectedDate, weekend: day.isWeekend, empty: !day.entries.length, today: day.isToday, weekstart: isWeekStart(day) }"
                tabindex="0"
                role="button"
                @click="$emit('select', day.date)"
                @keydown.enter="$emit('select', day.date)"
                @keydown.space.prevent="$emit('select', day.date)">
                <div class="dl-d">
                    <span>{{ weekday(day) }} {{ pad(day.day) }}.</span>
                    <span v-if="day.isToday" class="today-badge">{{ t('worktime', 'Heute') }}</span>
                    <small>{{ monthShort }}</small>
                </div>

                <div class="dl-mid">
                    <div class="dl-mid-top">
                        <template v-if="day.entries.length">
                            <span v-if="day.holiday || day.absence"
                                class="dot"
                                :class="day.holiday ? 'holiday' : absenceColorClass(day.absence.type)" />
                            <span class="dl-times">{{ day.firstStart }} – {{ day.lastEnd }}</span>
                            <span v-if="day.entries.length > 1" class="dl-count">
                                {{ t('worktime', '{n} Einträge', { n: day.entries.length }) }}
                            </span>
                        </template>
                        <template v-else-if="day.holiday">
                            <span class="dl-tag"><span class="dot holiday" /> {{ day.holiday.name }}</span>
                        </template>
                        <template v-else-if="day.absence">
                            <span class="dl-tag">
                                <span class="dot" :class="absenceColorClass(day.absence.type)" />
                                {{ day.absence.typeName }}
                            </span>
                        </template>
                        <span v-else class="dl-mut">–</span>
                    </div>
                    <div v-if="day.resting" class="dl-resting">
                        {{ t('worktime', 'Ruhend, kein Soll') }}
                    </div>
                    <div v-if="entryLines(day).length" class="dl-entries">
                        <div v-for="line in entryLines(day)" :key="line.id" class="dl-entry-line">
                            {{ line.text }}
                        </div>
                    </div>
                </div>

                <div class="dl-r dl-pause">{{ pauseLabel(day) }}</div>
                <div class="dl-r dl-hh" :class="{ 'dl-mut': !day.entries.length }">
                    {{ hoursLabel(day) }}
                    <div v-if="creditNote(day)" class="dl-credit">{{ creditNote(day) }}</div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { getDayName, getMonthNameShort } from '../utils/dateUtils.js'
import { formatHours, formatMinutes } from '../utils/timeUtils.js'
import { getAbsenceColorClass } from '../utils/formatters.js'
import { findScrollContainer, isFullyVisible, scrollTargetIndex } from '../utils/scrollToDay.js'

export default {
    name: 'DayList',
    props: {
        days: {
            type: Array,
            default: () => [],
        },
        selectedDate: {
            type: String,
            default: null,
        },
        month: {
            type: Number,
            default: null,
        },
        projects: {
            type: Array,
            default: () => [],
        },
    },
    emits: ['select'],
    computed: {
        monthShort() {
            return this.month ? getMonthNameShort(this.month) : ''
        },
    },
    methods: {
        projectName(entry) {
            if (!entry || !entry.projectId) return ''
            // #682: der Eintrag liefert den Projektnamen selbst mit; die volle
            // Projektliste (projects-Prop) ist nur noch Fallback.
            if (entry.projectName) return entry.projectName
            const project = this.projects.find(p => p.id === entry.projectId)
            return project?.displayName || project?.name || ''
        },
        // Pro Eintrag eine kompakte Zeile „Projekt · Bemerkung"; Einträge ohne
        // beides werden ausgelassen.
        entryLines(day) {
            return (day.entries || [])
                .map(e => {
                    const text = [this.projectName(e), (e.description || '').trim()]
                        .filter(Boolean)
                        .join(' · ')
                    return { id: e.id, text }
                })
                .filter(l => l.text)
        },
        pad(n) {
            return n < 10 ? '0' + n : '' + n
        },
        weekday(day) {
            return getDayName(day.dayOfWeek)
        },
        isWeekStart(day) {
            return day.dayOfWeek === 1
        },
        absenceColorClass: getAbsenceColorClass,
        pauseLabel(day) {
            if (!day.entries.length) return ''
            const total = day.entries.reduce((sum, e) => sum + (e.breakMinutes || 0), 0)
            return this.t('worktime', '{min} Min', { min: total })
        },
        /**
         * @param {string} date Tag im Format YYYY-MM-DD
         * @param {boolean} [smooth] weich scrollen (Knopf) statt springen (Öffnen)
         */
        scrollToDate(date, smooth = false) {
            const rows = this.$el.querySelectorAll('.dl-day')
            const index = this.days.findIndex(d => d.date === date)
            const target = rows[scrollTargetIndex(index)]
            if (!target) return
            const container = findScrollContainer(this.$el)
            const view = container
                ? container.getBoundingClientRect()
                : { top: 0, bottom: window.innerHeight }
            if (isFullyVisible(rows[index].getBoundingClientRect(), view)) return
            target.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' })
        },
        hoursLabel(day) {
            const credit = day.creditMinutes || 0
            if (!day.entries.length && !credit) return '–'
            return formatHours(day.totalMinutes + credit)
        },
        // Nur am Mischtag nötig: dort steht rechts die Summe aus Arbeit und Gutschrift.
        creditNote(day) {
            if (!day.entries.length || !day.creditMinutes || !day.absence) return ''
            return this.t('worktime', 'davon {hours} h {type}', {
                hours: formatMinutes(day.creditMinutes),
                type: day.absence.typeName,
            })
        },
    },
}
</script>

<style scoped>
.day-list {
    font-size: 14px;
    background: var(--color-main-background);
    border: 1px solid var(--color-border-dark, var(--color-border));
    border-radius: var(--border-radius-large, 12px);
    padding: 14px 0 0;
    overflow: hidden;
}

.dl-head,
.dl-day {
    display: grid;
    grid-template-columns: 116px minmax(0, 1fr) 92px 84px;
    align-items: center;
    gap: 10px;
}

.dl-head {
    padding: 0 14px 10px;
    font-size: 13px;
    font-weight: 600;
    color: var(--color-main-text);
    border-bottom: 1px solid var(--color-border-dark, var(--color-border));
}

.dl-day {
    padding: 11px 14px;
    border-top: 1px solid var(--color-border-light, var(--color-border));
    background: var(--color-main-background);
    cursor: pointer;
    align-items: start;
}

.dl-day:first-child {
    border-top: none;
}

/* Wochentrennung: kräftigere Linie am Wochenanfang (Montag) */
.dl-day.weekstart:not(:first-child) {
    border-top: 2px solid var(--color-border-dark, var(--color-border));
}

.dl-day:hover {
    background: var(--color-background-hover);
}

.dl-day:focus-visible {
    outline: 2px solid var(--color-primary-element);
    outline-offset: -2px;
}

.dl-day.sel {
    background: var(--color-primary-element-light);
    box-shadow: inset 3px 0 0 var(--color-primary-element);
}

.dl-day.today .dl-d {
    color: var(--color-primary-element);
}

.today-badge {
    display: inline-block;
    margin-left: 6px;
    padding: 1px 6px;
    background: var(--color-primary-element);
    color: var(--color-primary-element-text, #ffffff);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.3px;
    border-radius: var(--border-radius-element, 6px);
    vertical-align: middle;
    text-transform: uppercase;
}

/* Leere Tage (inkl. Wochenende/Feiertag ohne Eintrag) dezent und kompakt */
.dl-day.empty {
    padding-top: 8px;
    padding-bottom: 8px;
    font-size: 13px;
}

.dl-day.empty .dl-d,
.dl-day.empty .dl-mid {
    color: var(--color-text-maxcontrast);
}

.dl-day.empty.weekend {
    background: var(--color-background-hover);
    padding-top: 4px;
    padding-bottom: 4px;
}

.dl-day.empty.weekend.sel,
.dl-day.empty.sel {
    background: var(--color-primary-element-light);
}

.dl-d {
    font-weight: 600;
}

.dl-d small {
    display: block;
    font-size: 12px;
    font-weight: 400;
    color: var(--color-text-maxcontrast);
}

.dl-mid {
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 2px;
}

.dl-mid-top {
    display: flex;
    align-items: center;
    gap: 8px;
}

.dl-entries {
    display: flex;
    flex-direction: column;
    gap: 0;
    min-width: 0;
    max-width: 100%;
}

.dl-entry-line {
    font-size: 12px;
    line-height: 1.45;
    color: var(--color-text-maxcontrast);
    max-width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.dl-times {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}

.dl-count {
    font-size: 12px;
    font-weight: 600;
    color: var(--color-text-maxcontrast);
    background: var(--color-background-dark);
    border-radius: var(--border-radius-element, 8px);
    padding: 2px 8px;
}

.dl-tag {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
}

.dl-mut {
    color: var(--color-text-maxcontrast);
}

.dl-r {
    text-align: right;
}

.dl-pause {
    color: var(--color-main-text);
    font-size: 13px;
}

.dl-hh {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
}

/* Rechtsbündig per Flex, damit ein langer Hinweis nach links übersteht statt abgeschnitten zu werden */
.dl-credit {
    display: flex;
    justify-content: flex-end;
    font-size: 12px;
    font-weight: 400;
    line-height: 1.45;
    color: var(--color-text-maxcontrast);
    white-space: nowrap;
}

.dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
    display: inline-block;
}

.dot.vacation {
    background: var(--wt-vacation);
}

.dot.sick {
    background: var(--wt-sick);
}

.dl-resting {
    font-size: 12px;
    color: var(--color-text-maxcontrast);
}

.dot.holiday {
    background: var(--wt-holiday);
}

.dot.other {
    background: var(--color-primary-element);
}

/* Handybreite: Tag links, Zeiten mit Pause darunter, Stunden rechts */
@media (max-width: 600px) {
    .dl-head {
        display: none;
    }

    .dl-day {
        grid-template-columns: 76px minmax(0, 1fr) auto;
        gap: 2px 10px;
    }

    .dl-day > .dl-d {
        grid-row: 1 / span 2;
    }

    .dl-day > .dl-mid {
        grid-column: 2;
        grid-row: 1;
    }

    .dl-day > .dl-pause {
        grid-column: 2;
        grid-row: 2;
        text-align: left;
        font-size: 12px;
        color: var(--color-text-maxcontrast);
    }

    .dl-day > .dl-hh {
        grid-column: 3;
        grid-row: 1 / span 2;
    }

    .dl-mid-top {
        flex-wrap: wrap;
    }

    .dl-credit {
        white-space: normal;
    }
}
</style>
