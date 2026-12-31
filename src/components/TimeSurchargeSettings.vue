<!--
  - SPDX-FileCopyrightText: 2026 cpcMomentum
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->
<template>
    <div class="time-surcharges">
        <NcLoadingIcon v-if="loading" :size="28" />
        <template v-else>
            <div class="wt-fit">
            <table class="ts-table wt-fit-table">
                <thead>
                    <tr>
                        <th>{{ t('worktime', 'Kategorie') }}</th>
                        <th>{{ t('worktime', 'Satz in %') }}</th>
                        <th>{{ t('worktime', 'Von') }}</th>
                        <th>{{ t('worktime', 'Bis') }}</th>
                        <th>{{ t('worktime', 'Gültig ab') }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="row in rows" :key="row.category" :class="{ 'ts-invalid': !rowValid(row) }">
                        <td>
                            {{ categoryLabel(row.category) }}
                            <small v-if="categoryHint(row.category)">{{ categoryHint(row.category) }}</small>
                        </td>
                        <td :data-label="t('worktime', 'Satz in %')">
                            <input v-model="row.percent"
                                type="number"
                                min="0"
                                max="1000"
                                step="0.01"
                                class="ts-percent"
                                :disabled="!licensed"
                                :aria-label="t('worktime', '{category}: Satz in %', { category: categoryLabel(row.category) })">
                        </td>
                        <td :data-label="t('worktime', 'Von')">
                            <input v-model="row.windowStart"
                                type="time"
                                class="ts-time"
                                :disabled="!licensed"
                                :aria-label="t('worktime', '{category}: von', { category: categoryLabel(row.category) })">
                        </td>
                        <td :data-label="t('worktime', 'Bis')">
                            <input v-model="row.windowEnd"
                                type="time"
                                class="ts-time"
                                :disabled="!licensed"
                                :aria-label="t('worktime', '{category}: bis', { category: categoryLabel(row.category) })">
                        </td>
                        <td :data-label="t('worktime', 'Gültig ab')">
                            <DateField v-model="row.validFrom"
                                class="ts-date"
                                :disabled="!licensed"
                                :label="t('worktime', '{category}: gültig ab', { category: categoryLabel(row.category) })" />
                        </td>
                    </tr>
                </tbody>
            </table>
            </div>
            <p class="help-text">
                {{ t('worktime', 'Leeres Zeitfenster bei Tageskategorien heißt ganzer Tag. Satz 0 schaltet eine Kategorie aus.') }}
            </p>

            <p v-if="!licensed" class="help-text werkplus-hint">
                <span v-if="storedLabel" class="stored-value">{{ t('worktime', 'Gespeichert: {value}', { value: storedLabel }) }}</span>
                {{ t('worktime', 'Zeitzuschläge sind Teil von WerkPlus') }}.
                {{ t('worktime', 'Gespeicherte Werte bleiben erhalten.') }}
                <WerkPlusUnlockLink />
            </p>

            <ul class="ts-hints">
                <li>{{ t('worktime', 'Treffen mehrere Zuschläge zusammen, gilt der höchste.') }}</li>
                <li>{{ t('worktime', 'Pausen innerhalb eines Eintrags werden anteilig verteilt. Wer es genau braucht, erfasst die Schicht als zwei Einträge.') }}</li>
                <li>{{ t('worktime', 'Eine Änderung wirkt erst ab dem Datum „Gültig ab“ und greift nie in abgeschlossene oder genehmigte Monate zurück.') }}</li>
                <li>{{ t('worktime', 'Ob Zuschläge dem Stundenkonto gutgeschrieben oder nur ausgewiesen werden, legst du im Arbeitszeitprofil fest.') }}</li>
            </ul>

            <NcButton v-if="licensed" variant="primary" :disabled="!allValid || saving" @click="save">
                {{ t('worktime', 'Speichern') }}
            </NcButton>

            <div v-if="history.length" class="ts-history">
                <h4>{{ t('worktime', 'Frühere Sätze') }}</h4>
                <div class="wt-fit">
                <table class="ts-table wt-fit-table">
                    <thead>
                        <tr>
                            <th>{{ t('worktime', 'Kategorie') }}</th>
                            <th>{{ t('worktime', 'Satz') }}</th>
                            <th>{{ t('worktime', 'Gültig ab') }}</th>
                            <th>{{ t('worktime', 'Gültig bis') }}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="item in history" :key="item.id">
                            <td>{{ categoryLabel(item.category) }}</td>
                            <td :data-label="t('worktime', 'Satz')">{{ percentLabel(item.percent) }}</td>
                            <td :data-label="t('worktime', 'Gültig ab')">{{ formatDate(item.validFrom) }}</td>
                            <td :data-label="t('worktime', 'Gültig bis')">{{ formatDate(item.validUntil) }}</td>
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
import NcLoadingIcon from '@nextcloud/vue/components/NcLoadingIcon'
import { showSuccess } from '@nextcloud/dialogs'
import WerkPlusUnlockLink from './WerkPlusUnlockLink.vue'
import TimeSurchargeService from '../services/TimeSurchargeService.js'
import { showErrorMessage } from '../utils/errorHandler.js'
import { formatDateISO, getLocale } from '../utils/dateUtils.js'
import DateField from './DateField.vue'
import { formatNumber } from '../utils/formatters.js'
import { surchargeHistory, surchargePayload, surchargeRows, surchargeRowValid, surchargeCategoryLabel } from '../utils/timeSurcharges.js'

export default {
    name: 'TimeSurchargeSettings',
    components: {
        DateField,
        NcButton,
        NcLoadingIcon,
        WerkPlusUnlockLink,
    },
    data() {
        return {
            loading: true,
            saving: false,
            licensed: false,
            rules: [],
            rows: [],
        }
    },
    computed: {
        history() {
            return surchargeHistory(this.rules)
        },
        allValid() {
            return this.rows.every(surchargeRowValid)
        },
        storedLabel() {
            return surchargeRows(this.rules, '')
                .filter((row) => row.percent !== '')
                .map((row) => `${this.categoryLabel(row.category)} ${this.percentLabel(row.percent)}`)
                .join(', ')
        },
    },
    async created() {
        await this.load()
    },
    methods: {
        apply(data) {
            this.licensed = Boolean(data?.licensed)
            this.rules = data?.rules ?? []
            this.rows = surchargeRows(this.rules, formatDateISO(new Date()))
        },
        async load() {
            this.loading = true
            try {
                this.apply(await TimeSurchargeService.get())
            } catch (error) {
                showErrorMessage(error.message || this.t('worktime', 'Fehler beim Laden'), error)
            } finally {
                this.loading = false
            }
        },
        async save() {
            this.saving = true
            try {
                this.apply(await TimeSurchargeService.save(surchargePayload(this.rows)))
                showSuccess(this.t('worktime', 'Zeitzuschläge gespeichert'))
            } catch (error) {
                showErrorMessage(error.message || this.t('worktime', 'Fehler beim Speichern'), error)
            } finally {
                this.saving = false
            }
        },
        rowValid(row) {
            return surchargeRowValid(row)
        },
        categoryLabel(category) {
            return surchargeCategoryLabel(category, this.t)
        },
        categoryHint(category) {
            return {
                holiday: this.t('worktime', 'ganzer Feiertag im Bundesland der Person'),
                special_day: this.t('worktime', '24.12., 31.12. und halbe Feiertage'),
                night: this.t('worktime', 'Zeitfenster ist Pflicht'),
            }[category] ?? ''
        },
        percentLabel(percent) {
            const value = Number(percent)
            return formatNumber(value, Number.isInteger(value) ? 0 : 2) + ' %'
        },
        formatDate(iso) {
            return new Date(iso + 'T00:00:00').toLocaleDateString(getLocale(), { day: '2-digit', month: '2-digit', year: 'numeric' })
        },
    },
}
</script>

<style scoped>
.ts-table {
    width: 100%;
    max-width: 760px;
    border-collapse: collapse;
}

.ts-table th,
.ts-table td {
    text-align: left;
    padding: 6px 4px;
    border-bottom: 1px solid var(--color-border);
    vertical-align: middle;
}

.ts-table th {
    font-weight: 600;
    color: var(--color-text-maxcontrast);
}

.ts-table td small {
    display: block;
    color: var(--color-text-maxcontrast);
    font-size: 0.85em;
}

.time-surcharges {
    overflow-x: auto;
}

.ts-percent {
    width: 5rem;
}

.ts-time {
    width: 7.5rem;
}

.ts-date {
    width: 9rem;
}

/* The cell is too narrow for the date and the clear button. */
.ts-date :deep(.dp--clear-btn) {
    display: none;
}

.ts-date :deep(.dp__input.dp__input.dp__input) {
    padding-inline-end: 4px;
}

.ts-invalid input {
    border-color: var(--color-error);
}

.ts-hints {
    margin: 12px 0;
    padding-left: 18px;
    list-style: disc;
    color: var(--color-text-maxcontrast);
    font-size: 0.9em;
}

.ts-history {
    margin-top: 24px;
}

.ts-history h4 {
    margin: 0 0 8px;
}

.help-text {
    color: var(--color-text-maxcontrast);
}

.werkplus-hint {
    font-style: italic;
}

.stored-value {
    display: block;
}
</style>
