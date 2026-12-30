<template>
    <div class="overtime-summary">
        <div class="kpi-cards" :class="{ 'kpi-cards--two': vacationTotal === null }">
            <!-- Ist / Soll -->
            <div class="kpi-card kpi-card--main">
                <div class="kpi-card__head">
                    <span class="kpi-lab kpi-lab--head"><span>{{ headLabel }}</span><span v-if="weeklyHoursLabel" class="kpi-weekly">{{ weeklyHoursLabel }}</span></span>
                    <NcButton v-if="statistics && period === 'month'"
                        variant="tertiary"
                        :aria-label="t('worktime', 'Berechnung anzeigen')"
                        @click="showDetails = !showDetails">
                        <template #icon>
                            <ChevronUp v-if="showDetails" :size="20" />
                            <ChevronDown v-else :size="20" />
                        </template>
                    </NcButton>
                </div>
                <template v-if="beforeStart">
                    <div class="kpi-num">{{ hoursLabel(minutesBefore) }} <small>h {{ t('worktime', 'erfasst') }}</small></div>
                    <div class="kpi-sub">{{ t('worktime', 'Zählt nicht, das Stundenkonto beginnt am {date}.', { date: startLabel }) }}</div>
                </template>
                <template v-else>
                <div class="kpi-pm">
                    <span class="kpi-num">{{ hoursLabel(actualMinutes) }} h <small>/ {{ t('worktime', '{hours} h Soll', { hours: hoursLabel(periodSoll) }) }}</small></span>
                    <span v-if="hasPlan" class="kpi-pct">{{ percent }} %</span>
                </div>
                <div class="kpi-bar"><span :style="{ width: barWidth + '%' }" /></div>
                <div v-if="hasPlan" class="kpi-bf">
                    <span>{{ remainingLabel }}</span>
                    <span :class="pacingPositive ? 'pos' : 'neg'">{{ pacingLabel }}</span>
                </div>
                <div v-if="minutesBefore > 0" class="kpi-sub">{{ t('worktime', '{hours} h vor Beginn des Stundenkontos am {date} zählen nicht.', { hours: hoursLabel(minutesBefore), date: startLabel }) }}</div>
                <div v-else-if="period === 'month' && startsWithinMonth" class="kpi-sub">{{ t('worktime', 'Soll zählt ab {date}', { date: startLabel }) }}</div>
                </template>
            </div>

            <!-- Urlaub: Rest / Anspruch -->
            <div v-if="vacationTotal !== null" class="kpi-card">
                <div class="kpi-lab">{{ t('worktime', 'Urlaub {year}', { year }) }}</div>
                <div class="kpi-num pos">{{ vacationRemaining ?? 0 }} <small>/ {{ vacationTotal }} {{ t('worktime', 'Tage übrig') }}</small></div>
                <div v-if="vacationSub" class="kpi-sub">{{ vacationSub }}</div>
            </div>

            <!-- Überstunden (#358: kumulierter Kontostand inkl. Übertrag, identisch zur Abwesenheiten-Card) -->
            <div class="kpi-card">
                <div class="kpi-lab">
                    {{ displayOvertime >= 0 ? t('worktime', 'Überstunden') : t('worktime', 'Minusstunden') }}
                    <InfoIcon>{{ t('worktime', 'Das Soll wird anteilig bis gestern berechnet. Der heutige Tag zählt erst mit, sobald du Zeit erfasst.') }}</InfoIcon>
                </div>
                <div class="kpi-num" :class="{ pos: displayOvertime > 0, neg: displayOvertime < 0 }">
                    {{ displayOvertime > 0 ? '+' : '' }}{{ absHoursLabel(displayOvertime) }} <small>h</small>
                </div>
                <div class="kpi-sub">{{ overtimeSubLabel }}</div>
            </div>
        </div>

        <div v-if="showDetails && statistics" class="overtime-details">
            <div class="overtime-details__section">
                <h4>{{ t('worktime', 'Soll-Berechnung') }}</h4>
                <div v-if="startsWithinMonth" class="detail-row info">
                    <span>{{ t('worktime', 'Soll zählt ab {date}', { date: startLabel }) }}</span>
                    <span class="detail-value"></span>
                </div>
                <div class="detail-row">
                    <span>{{ t('worktime', 'Arbeitstage ({count})', { count: dayCount(statistics.workingDays) }) }}</span>
                    <span class="detail-value">{{ formatMinutes(statistics.monthlyTargetMinutes) }}</span>
                </div>
                <div v-if="statistics.holidayCount > 0" class="detail-row info">
                    <span>{{ t('worktime', 'davon Feiertage ({count})', { count: dayCount(statistics.holidayCount) }) }}</span>
                    <span class="detail-value"></span>
                </div>
                <div v-if="statistics.restingDays > 0" class="detail-row info">
                    <span>{{ t('worktime', 'Ruhend, ohne Soll ({count} Tage)', { count: statistics.restingDays }) }}</span>
                    <span class="detail-value"></span>
                </div>
                <div v-if="statistics.targetReductionDays > 0 && !beforeStart" class="detail-row subtract">
                    <span>{{ t('worktime', 'Soll-Reduktion ({count} Tage)', { count: statistics.targetReductionDays }) }}</span>
                    <span class="detail-value">-{{ formatMinutes(statistics.monthlyTargetMinutes - statistics.targetMinutes) }}</span>
                </div>
                <div class="detail-row detail-row--total">
                    <span>{{ t('worktime', 'Soll (anteilig bis heute)') }}</span>
                    <span class="detail-value">{{ formatMinutes(targetMinutes) }}</span>
                </div>
            </div>

            <div class="overtime-details__section">
                <h4>{{ t('worktime', 'Ist-Berechnung') }}</h4>
                <div class="detail-row">
                    <span>{{ t('worktime', 'Geleistete Arbeitszeit') }}</span>
                    <span class="detail-value">{{ formatMinutes(statistics.workedMinutes) }}</span>
                </div>
                <div v-if="statistics.paidAbsenceMinutes > 0" class="detail-row add">
                    <span>{{ t('worktime', 'Bezahlte Abwesenheiten ({count} Tage)', { count: statistics.paidAbsenceDays }) }}</span>
                    <span class="detail-value">+{{ formatMinutes(statistics.paidAbsenceMinutes) }}</span>
                </div>
                <div v-if="statistics.compensatoryDays > 0" class="detail-row info">
                    <span>{{ t('worktime', 'Freizeitausgleich ({count} Tage, nicht gutgeschrieben)', { count: statistics.compensatoryDays }) }} <InfoIcon>{{ t('worktime', 'Freizeitausgleich wird nicht als Arbeitszeit gutgeschrieben. Das Soll bleibt bestehen, dadurch sinken die Überstunden.') }}</InfoIcon></span>
                    <span class="detail-value"></span>
                </div>
                <div v-if="minutesBefore > 0" class="detail-row subtract">
                    <span>{{ t('worktime', 'Vor Beginn des Stundenkontos') }}</span>
                    <span class="detail-value">-{{ formatMinutes(minutesBefore) }}</span>
                </div>
                <div class="detail-row detail-row--total">
                    <span>{{ t('worktime', 'Ist') }}</span>
                    <span class="detail-value">{{ formatMinutes(actualMinutes) }}</span>
                </div>
            </div>

            <div v-if="statistics.includedOvertimeMinutes > 0 || statistics.surchargeCreditedMinutes > 0" class="overtime-details__section">
                <h4>{{ t('worktime', 'Überstunden im Monat') }}</h4>
                <div class="detail-row">
                    <span>{{ t('worktime', 'Überstunden vor Abgeltung') }}</span>
                    <span class="detail-value">{{ signedMinutes(statistics.overtimeBeforeRulesMinutes) }}</span>
                </div>
                <div v-if="statistics.includedOvertimeMinutes > 0" class="detail-row subtract">
                    <span>{{ t('worktime', 'Mit Gehalt abgegolten') }}</span>
                    <span class="detail-value">-{{ formatMinutes(statistics.includedOvertimeMinutes) }}</span>
                </div>
                <div v-if="statistics.surchargeCreditedMinutes > 0" class="detail-row add">
                    <span>{{ t('worktime', 'Zeitzuschläge gutgeschrieben') }}</span>
                    <span class="detail-value">+{{ formatMinutes(statistics.surchargeCreditedMinutes) }}</span>
                </div>
                <div class="detail-row detail-row--total">
                    <span>{{ t('worktime', 'Überstunden (Monat)') }}</span>
                    <span class="detail-value">{{ signedMinutes(statistics.overtimeMinutes) }}</span>
                </div>
            </div>

            <div v-if="surcharges.length > 0" class="overtime-details__section">
                <h4>{{ t('worktime', 'Zeitzuschläge') }}</h4>
                <table class="surcharge-table">
                    <thead>
                        <tr>
                            <th>{{ t('worktime', 'Kategorie') }}</th>
                            <th class="text-right">{{ t('worktime', 'Stunden mit Zuschlag') }}</th>
                            <th class="text-right">{{ t('worktime', 'Satz') }}</th>
                            <th class="text-right">{{ t('worktime', 'Zuschlag') }}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="row in surcharges" :key="row.category">
                            <td>{{ surchargeLabel(row.category) }}</td>
                            <td class="text-right">{{ hoursLabel(row.workedMinutes) }}</td>
                            <td class="text-right">{{ percentLabel(row.percent) }}</td>
                            <td class="text-right">{{ hoursLabel(row.surchargeMinutes) }}</td>
                        </tr>
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="3">{{ t('worktime', 'Summe') }}</td>
                            <td class="text-right">{{ hoursLabel(statistics.surchargeMinutes) }}</td>
                        </tr>
                    </tfoot>
                </table>
                <p v-if="surchargeNote" class="surcharge-note">
                    {{ surchargeNote }}
                </p>
            </div>
        </div>
    </div>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import ChevronDown from 'vue-material-design-icons/ChevronDown.vue'
import ChevronUp from 'vue-material-design-icons/ChevronUp.vue'
import { formatMinutesWithUnit, formatMinutes as formatHM } from '../utils/timeUtils.js'
import { formatDate, getLocale, getMonthName } from '../utils/dateUtils.js'
import { formatNumber } from '../utils/formatters.js'
import InfoIcon from '../components/InfoIcon.vue'

export default {
    name: 'OvertimeSummary',
    components: {
        InfoIcon,
        NcButton,
        ChevronDown,
        ChevronUp,
    },
    props: {
        targetMinutes: {
            type: Number,
            default: 0,
        },
        actualMinutes: {
            type: Number,
            default: 0,
        },
        overtimeMinutes: {
            type: Number,
            default: 0,
        },
        // #358: kumulierter Überstunden-Kontostand (Summe aller Monate bis heute +
        // Übertrag Vorjahr). Wird in der Überstunden-KPI-Card angezeigt. Fällt auf
        // overtimeMinutes zurück, wenn nicht gesetzt. Das monatliche Pacing-Label der
        // Ist/Soll-Card nutzt bewusst weiter overtimeMinutes (anteilig diesen Monat).
        balanceMinutes: {
            type: Number,
            default: null,
        },
        vacationRemaining: {
            type: Number,
            default: null,
        },
        vacationCarryover: {
            type: Number,
            default: 0,
        },
        vacationTotal: {
            type: Number,
            default: null,
        },
        year: {
            type: Number,
            default: null,
        },
        month: {
            type: Number,
            default: null,
        },
        statistics: {
            type: Object,
            default: null,
        },
        // Whole year before the time balance start: nothing to compare with.
        yearBeforeStart: {
            type: Boolean,
            default: false,
        },
        period: {
            type: String,
            default: 'month',
            validator: v => ['month', 'year'].includes(v),
        },
    },
    data() {
        return {
            showDetails: false,
        }
    },
    computed: {
        beforeStart() {
            return this.period === 'month' && !!this.statistics?.beforeTimeBalance
        },
        minutesBefore() {
            return this.period === 'month' ? this.statistics?.minutesBeforeTimeBalance ?? 0 : 0
        },
        startLabel() {
            return formatDate(this.statistics?.timeBalanceStartDate)
        },
        startsWithinMonth() {
            return !!this.statistics?.startsWithinPeriod
        },
        hasPlan() {
            return !this.yearBeforeStart
        },
        surchargeNote() {
            const credited = this.statistics?.surchargeCreditedMinutes ?? 0
            if (this.statistics?.surchargeMinutesBeforeTimeBalance > 0) {
                return this.t('worktime', 'Das Stundenkonto beginnt am {date}. Zuschläge davor werden nicht gutgeschrieben.', { date: this.startLabel })
            }
            return credited > 0 ? '' : this.t('worktime', 'Zuschläge nicht gutgeschrieben, nur für die Lohnabrechnung.')
        },
        surcharges() {
            return this.statistics?.surcharges ?? []
        },
        // #358: Überstunden-KPI zeigt den kumulierten Kontostand, wenn übergeben;
        // sonst (z.B. Jahresansicht) den weitergereichten overtimeMinutes-Wert.
        displayOvertime() {
            return this.balanceMinutes !== null ? this.balanceMinutes : this.overtimeMinutes
        },
        monthLabel() {
            if (!this.month || !this.year) return ''
            return `${getMonthName(this.month)} ${this.year}`
        },
        headLabel() {
            if (this.period === 'year') {
                return this.t('worktime', 'Ist / Soll · {year}', { year: this.year })
            }
            return this.t('worktime', 'Ist / Soll · {month}', { month: this.monthLabel })
        },
        // Mehrere Werte: das Arbeitszeitprofil wechselt innerhalb des Monats.
        weeklyHoursLabel() {
            const hours = this.period === 'month' ? (this.statistics?.weeklyHours ?? []) : []
            if (!hours.length) return ''
            const number = new Intl.NumberFormat(getLocale(), { maximumFractionDigits: 2 })
            return `${hours.map(h => number.format(h)).join(' → ')} ${this.t('worktime', 'Std./Woche')}`
        },
        // Volles Periodensoll (Monat: aus statistics, Jahr: aus prop)
        periodSoll() {
            if (this.period === 'year') return this.targetMinutes
            return this.statistics?.targetMinutes ?? 0
        },
        percent() {
            if (!this.periodSoll) return 0
            return Math.round((this.actualMinutes / this.periodSoll) * 100)
        },
        barWidth() {
            return Math.min(100, Math.max(0, this.percent))
        },
        remaining() {
            return Math.max(0, this.periodSoll - this.actualMinutes)
        },
        remainingLabel() {
            if (this.period === 'year') {
                return this.t('worktime', 'noch {hours} h bis Jahressoll', { hours: this.hoursLabel(this.remaining) })
            }
            return this.t('worktime', 'noch {hours} h bis Monatssoll', { hours: this.hoursLabel(this.remaining) })
        },
        pacingPositive() {
            return this.overtimeMinutes >= 0
        },
        pacingLabel() {
            if (this.pacingPositive) {
                return this.t('worktime', 'anteilig: im Plan')
            }
            return this.t('worktime', '{hours} h unter Plan', { hours: this.absHoursLabel(this.overtimeMinutes) })
        },
        vacationSub() {
            if (this.vacationCarryover > 0) {
                return this.t('worktime', 'inkl. {days} Tage Übertrag', { days: this.vacationCarryover })
            }
            return ''
        },
        // #430: Die Überstunden-Card zeigt immer einen Jahres-Wert (kumulierter
        // Kontostand bzw. Jahressaldo), nie den Monatswert. Das Sub-Label macht
        // das explizit, damit es nicht mit dem Monats-Überstundenwert im PDF
        // verwechselt wird.
        overtimeSubLabel() {
            if (this.period === 'year') {
                return this.t('worktime', 'Jahressaldo {year}', { year: this.year })
            }
            return this.t('worktime', 'Jahressaldo {year} · Stand heute', { year: this.year })
        },
    },
    methods: {
        surchargeLabel(category) {
            return {
                holiday: this.t('worktime', 'Feiertag'),
                sunday: this.t('worktime', 'Sonntag'),
                special_day: this.t('worktime', 'Sondertage'),
                saturday: this.t('worktime', 'Samstag'),
                night: this.t('worktime', 'Nacht'),
            }[category] ?? category
        },
        percentLabel(percent) {
            return percent === null || percent === undefined
                ? this.t('worktime', 'wechselnd')
                : formatNumber(percent, Number.isInteger(percent) ? 0 : 2) + ' %'
        },
        formatMinutes(minutes) {
            return formatMinutesWithUnit(minutes)
        },
        hoursLabel(minutes) {
            return formatHM(minutes)
        },
        absHoursLabel(minutes) {
            return formatHM(Math.abs(minutes))
        },
        signedMinutes(minutes) {
            return (minutes > 0 ? '+' : minutes < 0 ? '-' : '') + formatMinutesWithUnit(Math.abs(minutes))
        },
        // Half holidays (24.12., 31.12.) make day counts fractional.
        dayCount(value) {
            const days = Number(value) || 0
            return formatNumber(days, Number.isInteger(days) ? 0 : 1)
        },
    },
}
</script>

<style scoped>
.overtime-summary {
    margin-bottom: 24px;
}

.kpi-cards {
    display: grid;
    grid-template-columns: 2fr 1fr 1fr;
    gap: 12px;
}

.kpi-cards--two {
    grid-template-columns: 2fr 1fr;
}

/* Handybreite: Karten untereinander, damit nichts abgeschnitten wird */
@media (max-width: 600px) {
    .kpi-cards,
    .kpi-cards--two {
        grid-template-columns: minmax(0, 1fr);
    }
}

.kpi-card {
    background: var(--color-main-background);
    border: 1px solid var(--color-border-dark, var(--color-border));
    border-radius: var(--border-radius-large, 12px);
    padding: 14px 16px;
}

.kpi-card__head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
}

.kpi-card__head .button-vue {
    margin: -6px -6px 0 0;
}

.kpi-lab {
    font-size: 13px;
    font-weight: 600;
    color: var(--color-main-text);
}

.kpi-lab--head {
    display: flex;
    flex-wrap: wrap;
    column-gap: 10px;
}

.kpi-weekly {
    font-weight: normal;
    color: var(--color-text-maxcontrast);
    white-space: nowrap;
}

.kpi-num {
    font-size: 25px;
    font-weight: 700;
    line-height: 1;
    margin-top: 7px;
    font-variant-numeric: tabular-nums;
}

.kpi-num small {
    font-size: 14px;
    font-weight: 600;
    color: var(--color-main-text);
}

.kpi-num.pos {
    color: var(--color-success-text);
}

.kpi-num.neg {
    color: var(--color-error-text);
}

.kpi-sub {
    font-size: 13px;
    color: var(--color-text-maxcontrast);
    margin-top: 6px;
}

.kpi-pm {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin: 4px 0 8px;
}

.kpi-pm .kpi-num {
    font-size: 23px;
    margin-top: 0;
}

.kpi-pct {
    font-weight: 700;
    color: var(--color-primary-element);
    font-size: 14px;
}

.kpi-bar {
    height: 10px;
    border-radius: var(--border-radius-element, 8px);
    background: var(--color-background-dark);
    overflow: hidden;
}

.kpi-bar > span {
    display: block;
    height: 100%;
    border-radius: var(--border-radius-element, 8px);
    background: var(--color-primary-element);
}

.kpi-bf {
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    color: var(--color-main-text);
    margin-top: 6px;
}

.kpi-bf .pos {
    color: var(--color-success-text);
    font-weight: 600;
}

.kpi-bf .neg {
    color: var(--color-error-text);
    font-weight: 600;
}

.overtime-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    padding: 16px;
    margin-top: 12px;
    border: 1px solid var(--color-border-dark, var(--color-border));
    border-radius: var(--border-radius-large, 12px);
    align-items: stretch;
}

.surcharge-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.95em;
}

.surcharge-table th,
.surcharge-table td {
    padding: 4px 6px;
    text-align: left;
    border-bottom: 1px solid var(--color-border);
}

.surcharge-table th {
    font-weight: 600;
    color: var(--color-text-maxcontrast);
}

.surcharge-table .text-right {
    text-align: right;
}

.surcharge-table tfoot td {
    font-weight: 600;
    border-bottom: none;
}

.surcharge-note {
    margin: 6px 0 0;
    color: var(--color-text-maxcontrast);
    font-size: 0.9em;
}

.overtime-details__section {
    display: flex;
    flex-direction: column;
}

.overtime-details__section .detail-row--total {
    margin-top: auto;
}

.overtime-details__section h4 {
    margin: 0 0 8px;
    font-size: 13px;
    font-weight: 600;
    color: var(--color-main-text);
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.detail-row {
    display: flex;
    justify-content: space-between;
    padding: 4px 0;
    font-size: 15px;
}

.detail-row.subtract .detail-value {
    color: var(--color-error-text);
}

.detail-row.info {
    color: var(--color-text-maxcontrast);
    font-size: 13px;
}

.detail-row.add .detail-value {
    color: var(--color-success-text);
}

.detail-row--total {
    margin-top: 4px;
    padding-top: 8px;
    border-top: 1px solid var(--color-border);
    font-weight: 600;
}

.detail-value {
    font-variant-numeric: tabular-nums;
}
</style>
