<template>
    <div class="year-overview-card">
        <p v-if="isEmpty" class="empty-year">
            {{ t('worktime', 'Keine Daten für dieses Jahr vorhanden.') }}
        </p>
        <table v-else class="year-table">
            <thead>
                <tr>
                    <th>{{ t('worktime', 'Monat') }}</th>
                    <th class="text-right">{{ t('worktime', 'Soll') }}</th>
                    <th class="text-right">{{ t('worktime', 'Ist') }}</th>
                    <th v-if="hasBefore" class="text-right">
                        {{ t('worktime', 'Vor Beginn erfasst') }}
                        <InfoIcon>{{ t('worktime', 'Das Stundenkonto beginnt am {date}. Stunden davor bleiben erfasst, zählen aber nicht zu den Überstunden.', { date: startLabel }) }}</InfoIcon>
                    </th>
                    <th v-if="hasIncluded" class="text-right">
                        {{ t('worktime', 'Mit Gehalt abgegolten') }}
                        <InfoIcon>{{ t('worktime', 'Plusstunden, die laut Arbeitsvertrag mit dem Gehalt bezahlt sind. Sie sind in den Überstunden bereits abgezogen.') }}</InfoIcon>
                    </th>
                    <th v-if="hasSurcharges" class="text-right">
                        {{ t('worktime', 'Zeitzuschläge gutgeschrieben') }}
                        <InfoIcon>{{ t('worktime', 'Zeitzuschläge, die laut Arbeitszeitprofil dem Stundenkonto gutgeschrieben werden. Sie sind in den Überstunden bereits enthalten.') }}</InfoIcon>
                    </th>
                    <th class="text-right">
                        {{ t('worktime', 'Überstunden') }}
                        <InfoIcon>{{ t('worktime', 'Differenz zwischen Soll und Ist. Im laufenden Monat kann sich der Wert noch ändern.') }}</InfoIcon>
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="m in allMonths"
                    :key="m.month"
                    :class="{ now: isCurrentMonth(m.month), future: isFutureMonth(m.month), clickable: !isFutureMonth(m.month) }"
                    :tabindex="!isFutureMonth(m.month) ? 0 : -1"
                    :role="!isFutureMonth(m.month) ? 'button' : null"
                    @click="onMonthClick(m.month)"
                    @keydown.enter="onMonthClick(m.month)"
                    @keydown.space.prevent="onMonthClick(m.month)">
                    <td class="m-cell">
                        <span class="m-name">{{ getMonthName(m.month) }}</span>
                        <span v-if="isCurrentMonth(m.month)" class="now-pill">{{ t('worktime', 'Jetzt') }}</span>
                    </td>
                    <td class="text-right num">
                        <template v-if="counts(m)">{{ formatHours(m.targetMinutes) }}</template>
                        <template v-else>–</template>
                    </td>
                    <td class="text-right num">
                        <template v-if="counts(m)">{{ formatHours(m.actualMinutes) }}</template>
                        <template v-else>–</template>
                    </td>
                    <td v-if="hasBefore" class="text-right num before-cell">
                        <template v-if="!isFutureMonth(m.month) && m.minutesBeforeTimeBalance > 0">{{ formatHours(m.minutesBeforeTimeBalance) }}</template>
                        <template v-else>–</template>
                    </td>
                    <td v-if="hasIncluded" class="text-right num">
                        <template v-if="!isFutureMonth(m.month) && m.includedOvertimeMinutes > 0">{{ formatHours(-m.includedOvertimeMinutes) }}</template>
                        <template v-else>–</template>
                    </td>
                    <td v-if="hasSurcharges" class="text-right num">
                        <template v-if="!isFutureMonth(m.month) && m.surchargeCreditedMinutes > 0">{{ formatSignedHours(m.surchargeCreditedMinutes) }}</template>
                        <template v-else>–</template>
                    </td>
                    <td class="text-right num">
                        <template v-if="counts(m)">
                            <span :class="overtimeClass(m.overtimeMinutes)">
                                {{ formatSignedHours(m.overtimeMinutes) }}
                            </span>
                        </template>
                        <template v-else>–</template>
                    </td>
                </tr>
            </tbody>
            <tfoot>
                <tr v-if="carryoverMinutes !== 0 || carryoverIsOpeningBalance" class="carryover-row">
                    <td>{{ carryoverIsOpeningBalance ? t('worktime', 'Anfangsbestand ab {date}', { date: startLabel }) : t('worktime', 'Übertrag Vorjahr') }}</td>
                    <td></td>
                    <td></td>
                    <td v-if="hasBefore"></td>
                    <td v-if="hasIncluded"></td>
                    <td v-if="hasSurcharges"></td>
                    <td class="text-right num">
                        <span :class="overtimeClass(carryoverMinutes)">
                            {{ formatSignedHours(carryoverMinutes) }}
                        </span>
                    </td>
                </tr>
                <tr v-if="paidOutMinutes > 0" class="payout-row">
                    <td>
                        {{ t('worktime', 'Ausgezahlt') }}
                        <div v-for="(line, i) in deductionLines('payout')" :key="i" class="deduction-line">{{ line }}</div>
                    </td>
                    <td></td>
                    <td></td>
                    <td v-if="hasBefore"></td>
                    <td v-if="hasIncluded"></td>
                    <td v-if="hasSurcharges"></td>
                    <td class="text-right num">
                        <span class="negative">
                            {{ formatSignedHours(-paidOutMinutes) }}
                        </span>
                    </td>
                </tr>
                <tr v-if="forfeitedMinutes > 0" class="forfeit-row">
                    <td>
                        {{ t('worktime', 'Ausgebucht') }}
                        <div v-for="(line, i) in deductionLines('forfeit')" :key="i" class="deduction-line">{{ line }}</div>
                    </td>
                    <td></td>
                    <td></td>
                    <td v-if="hasBefore"></td>
                    <td v-if="hasIncluded"></td>
                    <td v-if="hasSurcharges"></td>
                    <td class="text-right num">
                        <span class="negative">
                            {{ formatSignedHours(-forfeitedMinutes) }}
                        </span>
                    </td>
                </tr>
                <tr class="total-row">
                    <td>{{ t('worktime', 'Gesamt bis heute') }}</td>
                    <td class="text-right num">{{ formatHours(totalTarget) }}</td>
                    <td class="text-right num">{{ formatHours(totalActual) }}</td>
                    <td v-if="hasBefore" class="text-right num before-cell">{{ formatHours(totalBefore) }}</td>
                    <td v-if="hasIncluded" class="text-right num">{{ formatHours(-totalIncluded) }}</td>
                    <td v-if="hasSurcharges" class="text-right num">{{ formatSignedHours(totalSurcharges) }}</td>
                    <td class="text-right num">
                        <span :class="overtimeClass(balanceMinutes)">
                            {{ formatSignedHours(balanceMinutes) }}
                        </span>
                    </td>
                </tr>
            </tfoot>
        </table>
        <div v-if="startsLater" class="year-foot-note year-foot-note--start">
            {{ t('worktime', 'Das Stundenkonto beginnt am {date}. Stunden davor bleiben erfasst, zählen aber nicht zu den Überstunden.', { date: startLabel }) }}
        </div>
        <div class="year-foot-note">
            {{ t('worktime', 'Klick auf einen Monat öffnet ihn in der Liste-Ansicht.') }}
        </div>
    </div>
</template>

<script>
import { formatDate, getMonthName, getCurrentYear, getCurrentMonth } from '../utils/dateUtils.js'
import { deductionLines } from '../utils/deductions.js'
import { formatHours, formatSignedHours } from '../utils/timeUtils.js'
import InfoIcon from '../components/InfoIcon.vue'

export default {
    name: 'YearOverviewTable',
    components: {
        InfoIcon,
    },
    props: {
        months: {
            type: Array,
            default: () => [],
        },
        year: {
            type: Number,
            required: true,
        },
        carryoverMinutes: {
            type: Number,
            default: 0,
        },
        carryoverIsOpeningBalance: {
            type: Boolean,
            default: false,
        },
        timeBalanceStartDate: {
            type: String,
            default: null,
        },
        paidOutMinutes: {
            type: Number,
            default: 0,
        },
        forfeitedMinutes: {
            type: Number,
            default: 0,
        },
        deductions: {
            type: Array,
            default: () => [],
        },
        totalOvertimeMinutes: {
            type: Number,
            default: null,
        },
    },
    emits: ['select-month'],
    computed: {
        currentYear() {
            return getCurrentYear()
        },
        currentMonth() {
            return getCurrentMonth()
        },
        allMonths() {
            const result = []
            for (let i = 1; i <= 12; i++) {
                const existing = this.months.find(m => m.month === i)
                result.push(existing || { month: i, targetMinutes: 0, actualMinutes: 0, overtimeMinutes: 0 })
            }
            return result
        },
        isEmpty() {
            if (this.year >= this.currentYear || this.deductions.length > 0) return false
            return this.months.every(m => !m.actualMinutes && !m.minutesBeforeTimeBalance)
        },
        pastMonths() {
            return this.allMonths.filter(m => !this.isFutureMonth(m.month))
        },
        totalTarget() {
            return this.pastMonths.reduce((sum, m) => sum + (m.targetMinutes || 0), 0)
        },
        totalActual() {
            return this.pastMonths.reduce((sum, m) => sum + (m.actualMinutes || 0), 0)
        },
        startLabel() {
            return formatDate(this.timeBalanceStartDate)
        },
        startsLater() {
            return this.pastMonths.some(m => m.beforeTimeBalance || m.startsWithinPeriod)
        },
        hasBefore() {
            return this.pastMonths.some(m => m.minutesBeforeTimeBalance > 0)
        },
        totalBefore() {
            return this.pastMonths.reduce((sum, m) => sum + (m.minutesBeforeTimeBalance || 0), 0)
        },
        hasIncluded() {
            return this.pastMonths.some(m => (m.includedOvertimeMinutes || 0) > 0)
        },
        totalIncluded() {
            return this.pastMonths.reduce((sum, m) => sum + (m.includedOvertimeMinutes || 0), 0)
        },
        hasSurcharges() {
            return this.pastMonths.some(m => (m.surchargeCreditedMinutes || 0) > 0)
        },
        totalSurcharges() {
            return this.pastMonths.reduce((sum, m) => sum + (m.surchargeCreditedMinutes || 0), 0)
        },
        balanceMinutes() {
            return this.totalOvertimeMinutes ?? 0
        },
    },
    methods: {
        getMonthName(month) {
            return getMonthName(month)
        },
        isCurrentMonth(month) {
            return this.year === this.currentYear && month === this.currentMonth
        },
        isFutureMonth(month) {
            if (this.year < this.currentYear) return false
            if (this.year > this.currentYear) return true
            return month > this.currentMonth
        },
        counts(m) {
            return !this.isFutureMonth(m.month) && !m.beforeTimeBalance
        },
        deductionLines(kind) {
            return deductionLines(this.deductions, kind)
        },
        onMonthClick(month) {
            if (this.isFutureMonth(month)) return
            this.$emit('select-month', month)
        },
        formatHours,
        formatSignedHours,
        overtimeClass(minutes) {
            if (minutes > 0) return 'positive'
            if (minutes < 0) return 'negative'
            return ''
        },
    },
}
</script>

<style scoped>
.before-cell {
    color: var(--color-text-maxcontrast);
}

.year-overview-card {
    background: var(--color-main-background);
    border: 1px solid var(--color-border-dark, var(--color-border));
    border-radius: var(--border-radius-large, 12px);
    overflow: hidden;
}

.empty-year {
    color: var(--color-text-maxcontrast);
    text-align: center;
    padding: 36px 0;
}

.year-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
}

.year-table thead th {
    text-align: left;
    font-size: 12px;
    font-weight: 600;
    color: var(--color-text-maxcontrast);
    padding: 14px 18px 10px;
    border-bottom: 1px solid var(--color-border-dark, var(--color-border));
}

.year-table tbody td {
    padding: 14px 18px;
    border-top: 1px solid var(--color-border-light, var(--color-border));
    vertical-align: middle;
}

.year-table tbody tr:first-child td {
    border-top: none;
}

.year-table tbody tr.clickable {
    cursor: pointer;
}

.year-table tbody tr.clickable:hover {
    background: var(--color-background-hover);
}

.year-table tbody tr.clickable:focus-visible {
    outline: 2px solid var(--color-primary-element);
    outline-offset: -2px;
}

.year-table tbody tr.now {
    background: var(--color-primary-element-light);
}

.year-table tbody tr.now.clickable:hover {
    background: var(--color-primary-element-light-hover, var(--color-primary-element-light));
    filter: brightness(0.97);
}

.year-table tbody tr.future td {
    color: var(--color-text-maxcontrast);
}

.m-cell {
    display: flex;
    align-items: center;
    gap: 8px;
}

.m-name {
    font-weight: 600;
}

.now-pill {
    display: inline-block;
    padding: 1px 6px;
    background: var(--color-primary-element);
    color: var(--color-primary-element-text, #ffffff);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.3px;
    border-radius: var(--border-radius-element, 6px);
    text-transform: uppercase;
}

.text-right {
    text-align: right;
}

.num {
    font-variant-numeric: tabular-nums;
}

.year-table tfoot td {
    padding: 14px 18px;
    font-weight: 700;
    background: var(--color-background-hover);
    border-top: 2px solid var(--color-border-dark, var(--color-border));
    font-variant-numeric: tabular-nums;
}

.year-table tfoot .carryover-row td,
.year-table tfoot .payout-row td,
.year-table tfoot .forfeit-row td {
    font-weight: 500;
    font-style: italic;
    color: var(--color-text-maxcontrast);
    background: var(--color-main-background);
    border-top: 1px solid var(--color-border-light, var(--color-border));
}

.deduction-line {
    font-size: 13px;
    font-variant-numeric: tabular-nums;
}

.positive {
    color: var(--color-success-text);
}

.negative {
    color: var(--color-error-text);
}

.year-foot-note {
    padding: 10px 18px;
    font-size: 12px;
    color: var(--color-text-maxcontrast);
    border-top: 1px solid var(--color-border-light, var(--color-border));
    background: var(--color-background-hover);
}
</style>
