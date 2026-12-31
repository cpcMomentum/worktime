<template>
    <div class="pb">
        <NcLoadingIcon v-if="loading" :size="32" />

        <NcEmptyContent v-else-if="!projects.length" :name="t('worktime', 'Keine Projekte mit Budget')">
            <template #icon><CashIcon /></template>
            <template #description>
                {{ t('worktime', 'Budgets und Stundensätze legt HR im Projekt unter Einstellungen fest.') }}
            </template>
        </NcEmptyContent>

        <template v-else>
            <div class="pb-card wt-fit">
                <table class="pb-table wt-fit-table">
                    <thead>
                        <tr>
                            <th>{{ t('worktime', 'Projekt') }}</th>
                            <th>{{ t('worktime', 'PO-Nummer') }}</th>
                            <th class="pb-num">{{ t('worktime', 'Stunden') }}</th>
                            <th class="pb-num">{{ t('worktime', 'Euro') }}</th>
                            <th class="pb-num">{{ t('worktime', 'Verbrauch') }}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="p in projects"
                            :key="p.projectId"
                            class="pb-row"
                            :class="{ selected: selectedId === p.projectId }"
                            tabindex="0"
                            @click="select(p.projectId)"
                            @keydown.enter="select(p.projectId)">
                            <td>
                                {{ p.displayName }}
                                <span v-if="!p.isActive" class="pb-muted">· {{ t('worktime', 'inaktiv') }}</span>
                            </td>
                            <td :data-label="t('worktime', 'PO-Nummer')">{{ p.poNumber || '–' }}</td>
                            <td class="pb-num" :data-label="t('worktime', 'Stunden')">{{ pair(p.usedHours, p.budgetHours, hours) }}</td>
                            <td class="pb-num" :data-label="t('worktime', 'Euro')">{{ pair(p.usedAmount, p.budgetAmount, euro) }}</td>
                            <td class="pb-num" :data-label="t('worktime', 'Verbrauch')">
                                <span class="pb-level" :class="levelClass(p)">{{ percentLabel(p) }}</span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div v-if="detail" class="pb-detail">
                <div class="pb-detail__head">
                    <h3>{{ detail.displayName }}</h3>
                    <NcButton variant="secondary" :href="csvUrl(detail.projectId)">
                        <template #icon><DownloadIcon :size="18" /></template>
                        {{ t('worktime', 'CSV') }}
                    </NcButton>
                </div>

                <div class="pb-kpis">
                    <div class="pb-kpi">
                        <div class="pb-kpi__lab">{{ t('worktime', 'Verbraucht') }}</div>
                        <div class="pb-kpi__num">{{ hours(detail.usedHours) }}</div>
                        <div class="pb-kpi__sub">{{ euro(detail.usedAmount) }}</div>
                        <div v-if="detail.surchargePercent" class="pb-kpi__sub">
                            {{ t('worktime', 'inkl. {percent} % Projektzuschlag', { percent: percent(detail.surchargePercent) }) }}
                        </div>
                    </div>
                    <div class="pb-kpi">
                        <div class="pb-kpi__lab">{{ t('worktime', 'Verbleibend') }}</div>
                        <div class="pb-kpi__num" :class="{ 'pb-neg': (detail.remainingHours ?? 0) < 0 }">
                            {{ detail.remainingHours === null ? '–' : hours(detail.remainingHours) }}
                        </div>
                        <div class="pb-kpi__sub" :class="{ 'pb-neg': (detail.remainingAmount ?? 0) < 0 }">
                            {{ detail.remainingAmount === null ? '' : euro(detail.remainingAmount) }}
                        </div>
                    </div>
                    <div v-if="detail.unratedHours > 0" class="pb-kpi">
                        <div class="pb-kpi__lab">{{ t('worktime', 'Ohne Stundensatz') }}</div>
                        <div class="pb-kpi__num">{{ hours(detail.unratedHours) }}</div>
                        <div class="pb-kpi__sub">{{ t('worktime', 'nicht in Euro enthalten') }}</div>
                    </div>
                </div>

                <h4>{{ t('worktime', 'Je Mitarbeitendem') }}</h4>
                <div class="pb-card wt-fit">
                    <table class="pb-table wt-fit-table">
                        <thead>
                            <tr>
                                <th>{{ t('worktime', 'Mitarbeiter') }}</th>
                                <th class="pb-num">{{ t('worktime', 'Stunden') }}</th>
                                <th class="pb-num">{{ t('worktime', 'Euro') }}</th>
                                <th class="pb-num">{{ t('worktime', 'Ohne Satz') }}</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="e in detail.employees" :key="e.employeeId">
                                <td>{{ e.name }}</td>
                                <td class="pb-num" :data-label="t('worktime', 'Stunden')">{{ hours(e.hours) }}</td>
                                <td class="pb-num" :data-label="t('worktime', 'Euro')">{{ euro(e.amount) }}</td>
                                <td class="pb-num" :data-label="t('worktime', 'Ohne Satz')">{{ e.unratedHours > 0 ? hours(e.unratedHours) : '–' }}</td>
                            </tr>
                            <tr v-if="!detail.employees.length">
                                <td colspan="4" class="pb-muted">{{ t('worktime', 'Noch keine Buchungen.') }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <h4>{{ t('worktime', 'Verlauf je Monat') }}</h4>
                <div class="pb-card wt-fit">
                    <table class="pb-table wt-fit-table">
                        <thead>
                            <tr>
                                <th>{{ t('worktime', 'Monat') }}</th>
                                <th class="pb-num">{{ t('worktime', 'Stunden') }}</th>
                                <th class="pb-num">{{ t('worktime', 'Euro') }}</th>
                                <th class="pb-num">{{ t('worktime', 'Kumuliert') }}</th>
                                <th class="pb-num">{{ t('worktime', 'Verbleibend') }}</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="m in detail.months" :key="m.month">
                                <td>{{ monthLabel(m.month) }}</td>
                                <td class="pb-num" :data-label="t('worktime', 'Stunden')">{{ hours(m.hours) }}</td>
                                <td class="pb-num" :data-label="t('worktime', 'Euro')">{{ euro(m.amount) }}</td>
                                <td class="pb-num" :data-label="t('worktime', 'Kumuliert')">{{ hours(m.cumulativeHours) }} · {{ euro(m.cumulativeAmount) }}</td>
                                <td class="pb-num" :data-label="t('worktime', 'Verbleibend')">{{ remainingLabel(m) }}</td>
                            </tr>
                            <tr v-if="!detail.months.length">
                                <td colspan="5" class="pb-muted">{{ t('worktime', 'Noch keine Buchungen.') }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </template>
    </div>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import NcEmptyContent from '@nextcloud/vue/components/NcEmptyContent'
import NcLoadingIcon from '@nextcloud/vue/components/NcLoadingIcon'
import CashIcon from 'vue-material-design-icons/Cash.vue'
import DownloadIcon from 'vue-material-design-icons/Download.vue'
import ProjectBudgetService from '../services/ProjectBudgetService.js'
import { getLocale, getMonthName } from '../utils/dateUtils.js'
import { showErrorMessage } from '../utils/errorHandler.js'
import { formatHours } from '../utils/timeUtils.js'
import { budgetLevel, budgetPercent } from '../utils/projectBudget.js'

export default {
    name: 'ProjectBudgetOverview',
    components: { NcButton, NcEmptyContent, NcLoadingIcon, CashIcon, DownloadIcon },
    data() {
        return {
            loading: false,
            projects: [],
            selectedId: null,
            detail: null,
        }
    },
    created() {
        this.load()
    },
    methods: {
        async load() {
            this.loading = true
            try {
                this.projects = (await ProjectBudgetService.getOverview()) || []
                if (this.projects.length) {
                    await this.select(this.projects[0].projectId)
                }
            } catch (error) {
                showErrorMessage(error.message || this.t('worktime', 'Fehler beim Laden'), error)
            } finally {
                this.loading = false
            }
        },
        async select(projectId) {
            this.selectedId = projectId
            try {
                const detail = await ProjectBudgetService.getUsage(projectId)
                if (this.selectedId !== projectId) return
                this.detail = detail
            } catch (error) {
                if (this.selectedId !== projectId) return
                this.detail = null
                showErrorMessage(error.message || this.t('worktime', 'Fehler beim Laden'), error)
            }
        },
        csvUrl(projectId) {
            return ProjectBudgetService.csvUrl(projectId)
        },
        percent(value) {
            return new Intl.NumberFormat(getLocale(), { maximumFractionDigits: 2 }).format(value)
        },
        number(value, digits) {
            return new Intl.NumberFormat(getLocale(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)
        },
        hours(value) {
            return formatHours(value * 60)
        },
        euro(value) {
            return new Intl.NumberFormat(getLocale(), { style: 'currency', currency: 'EUR' }).format(value)
        },
        pair(used, budget, format) {
            return budget === null ? format(used) : `${format(used)} / ${format(budget)}`
        },
        percentLabel(p) {
            const value = budgetPercent(p)
            return value === null ? '–' : `${this.number(value, 0)} %`
        },
        levelClass(p) {
            const level = budgetLevel(budgetPercent(p))
            return level === 'none' ? '' : `pb-level--${level}`
        },
        monthLabel(key) {
            const [year, month] = key.split('-').map(Number)
            return `${getMonthName(month)} ${year}`
        },
        remainingLabel(m) {
            const parts = []
            if (m.remainingHours !== null) parts.push(this.hours(m.remainingHours))
            if (m.remainingAmount !== null) parts.push(this.euro(m.remainingAmount))
            return parts.length ? parts.join(' · ') : '–'
        },
    },
}
</script>

<style scoped>
.pb-card {
    background: var(--color-main-background);
    border: 1px solid var(--color-border-dark, var(--color-border));
    border-radius: var(--border-radius-large, 12px);
    padding: 8px 16px;
    overflow-x: auto;
    margin-bottom: 20px;
}

.pb-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
}

.pb-table th {
    text-align: left;
    padding: 10px 12px;
    border-bottom: 2px solid var(--color-border-dark, var(--color-border));
    font-weight: 600;
    color: var(--color-text-maxcontrast);
    white-space: nowrap;
}

.pb-table td {
    padding: 8px 12px;
    border-bottom: 1px solid var(--color-border);
}

.pb-table th:first-child,
.pb-table td:first-child {
    width: 100%;
}

.pb-table th.pb-num,
.pb-num {
    text-align: right;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}

.pb-row {
    cursor: pointer;
}

.pb-row:hover,
.pb-row.selected {
    background: var(--color-background-hover);
}

.pb-muted {
    color: var(--color-text-maxcontrast);
}

.pb-level {
    display: inline-block;
    min-width: 52px;
    padding: 2px 8px;
    border-radius: var(--border-radius-pill, 12px);
    text-align: center;
    font-weight: 600;
}

.pb-level--ok { background: var(--color-success-hover, #e6f4ea); color: var(--color-success-text, #2f7d49); }
.pb-level--warn { background: var(--color-warning-hover, #fdf3e1); color: var(--color-warning-text, #8a5a00); }
.pb-level--over { background: var(--color-error-hover, #fbe9e7); color: var(--color-error-text, #b03b33); }

.pb-detail__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin: 8px 0 12px;
}

.pb-detail__head > :last-child {
    flex-shrink: 0;
}

/* Too narrow for one line per value, but wide enough for columns. */
@container wt-fit (min-width: 540px) and (max-width: 799px) {
    .pb-table :is(th, td) {
        padding-inline: 6px;
    }

    .pb-table td.pb-num {
        white-space: normal;
    }

    .pb-table :is(th, td):first-child {
        width: auto;
        min-width: 9rem;
    }
}

.pb-detail__head h3 {
    margin: 0;
}

.pb-kpis {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 12px;
    margin-bottom: 20px;
}

.pb-kpi {
    background: var(--color-main-background);
    border: 1px solid var(--color-border-dark, var(--color-border));
    border-radius: var(--border-radius-large, 12px);
    padding: 14px 16px;
}

.pb-kpi__lab {
    color: var(--color-text-maxcontrast);
    font-size: 0.85em;
    margin-bottom: 4px;
}

.pb-kpi__num {
    font-size: 1.5em;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
}

.pb-kpi__sub {
    color: var(--color-text-maxcontrast);
    font-variant-numeric: tabular-nums;
}

.pb-neg {
    color: var(--color-error-text, #b03b33);
}

h4 {
    margin: 0 0 8px;
}
</style>
