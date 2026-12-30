<template>
    <NcModal label-id="wt-balance-start-title" :no-close="saving" @close="$emit('close')">
        <div class="balance-dialog">
            <h3 id="wt-balance-start-title">
                {{ t('worktime', 'Beginn des Stundenkontos') }}
            </h3>

            <div class="balance-dialog__fields" :inert="saving">
                <div class="form-group">
                    <label for="balance-start-date">{{ t('worktime', 'Stundenkonto ab') }}</label>
                    <NcDateTimePicker id="balance-start-date"
                        :aria-label="t('worktime', 'Stundenkonto ab')"
                        :model-value="startDate ? parseISODate(startDate) : null"
                        clearable
                        type="date"
                        format="dd.MM.yyyy"
                        @update:model-value="onDateChange" />
                    <p class="field-hint">
                        {{ t('worktime', 'Stunden davor bleiben erfasst, zählen aber nicht zu den Überstunden. Urlaub ändert sich nicht.') }}
                    </p>
                </div>
                <div class="form-group">
                    <label for="balance-start-opening">{{ t('worktime', 'Anfangsbestand (Std.)') }}</label>
                    <input id="balance-start-opening"
                        v-model="opening"
                        name="opening"
                        type="text"
                        class="input-field"
                        :placeholder="t('worktime', 'z. B. 12:30 oder -8')"
                        @input="schedulePreview">
                    <p class="field-hint">
                        {{ t('worktime', 'Plus- oder Minusstunden am Tag davor. Gibt es keine, bitte 0 eintragen.') }}
                    </p>
                </div>
            </div>
            <div v-if="preview && suggestion !== null" class="balance-dialog__suggestion">
                <span>{{ t('worktime', 'Bisheriger Stand am Tag davor: {hours} Std.', { hours: hours(suggestion) }) }}</span>
                <NcButton variant="secondary" :disabled="busy" @click="applySuggestion">
                    {{ t('worktime', 'Übernehmen') }}
                </NcButton>
            </div>

            <section class="balance-dialog__section">
                <h4>{{ t('worktime', 'Auswirkungen') }}</h4>
                <template v-if="error">
                    <NcNoteCard type="error">
                        {{ error }}
                    </NcNoteCard>
                    <NcButton v-if="canPreview" variant="secondary" @click="loadPreview(startDate, openingMinutes)">
                        {{ t('worktime', 'Vorschau neu laden') }}
                    </NcButton>
                </template>
                <NcLoadingIcon v-else-if="loading" :size="32" />
                <p v-else-if="!preview" class="field-hint">
                    {{ t('worktime', 'Sobald sich Beginn oder Anfangsbestand ändern und beide ausgefüllt sind, steht hier der neue Stand.') }}
                </p>
                <template v-else>
                    <p class="balance-dialog__basis">
                        {{ preview.startDate
                            ? t('worktime', 'Stundenkonto ab {date} mit {hours} Std.', { date: formatDate(preview.startDate), hours: hours(preview.openingMinutes) })
                            : t('worktime', 'Das Stundenkonto zählt wieder ab dem Eintritt') }}
                    </p>
                    <table v-for="change in preview.years" :key="change.year" class="balance-dialog__table">
                        <thead>
                            <tr>
                                <th>{{ t('worktime', '{year}, in Std.', { year: change.year }) }}</th>
                                <th>{{ t('worktime', 'Bisher') }}</th>
                                <th>{{ t('worktime', 'Neu') }}</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="row in yearRows(change)" :key="row.label">
                                <td>{{ row.label }}</td>
                                <td :class="{ negative: row.old < 0 }">{{ hours(row.old) }}</td>
                                <td :class="{ negative: row.new < 0 }">{{ hours(row.new) }}</td>
                            </tr>
                        </tbody>
                        <tfoot>
                            <tr>
                                <td>{{ change.year === currentYear ? t('worktime', 'Stand heute') : t('worktime', 'Stand') }}</td>
                                <td :class="{ negative: change.old.totalOvertimeMinutes < 0 }">{{ hours(change.old.totalOvertimeMinutes) }}</td>
                                <td :class="{ negative: change.new.totalOvertimeMinutes < 0 }">{{ hours(change.new.totalOvertimeMinutes) }}</td>
                            </tr>
                        </tfoot>
                    </table>
                </template>
            </section>

            <section v-if="preview && mustConfirm" class="balance-dialog__section">
                <h4>{{ t('worktime', 'Bitte prüfen') }}</h4>
                <NcNoteCard type="warning">
                    <ul class="balance-dialog__hints">
                        <li v-for="hint in hints" :key="hint">
                            {{ hint }}
                        </li>
                    </ul>
                </NcNoteCard>
                <NcCheckboxRadioSwitch v-model="confirmed">
                    {{ t('worktime', 'Ich habe die Hinweise gelesen.') }}
                </NcCheckboxRadioSwitch>
            </section>

            <div class="form-actions">
                <NcButton v-if="employee.timeBalanceStartDate" class="balance-dialog__remove" variant="tertiary" :disabled="busy" @click="previewRemoval">
                    {{ t('worktime', 'Beginn entfernen') }}
                </NcButton>
                <NcButton variant="tertiary" :disabled="saving" @click="$emit('close')">
                    {{ t('worktime', 'Abbrechen') }}
                </NcButton>
                <NcButton variant="primary" :disabled="busy || !preview || (mustConfirm && !confirmed)" @click="save">
                    {{ t('worktime', 'Speichern') }}
                </NcButton>
            </div>
        </div>
    </NcModal>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import NcCheckboxRadioSwitch from '@nextcloud/vue/components/NcCheckboxRadioSwitch'
import NcDateTimePicker from '@nextcloud/vue/components/NcDateTimePicker'
import NcLoadingIcon from '@nextcloud/vue/components/NcLoadingIcon'
import NcModal from '@nextcloud/vue/components/NcModal'
import NcNoteCard from '@nextcloud/vue/components/NcNoteCard'
import EmployeeService from '../services/EmployeeService.js'
import { formatDate, formatDateISO, getCurrentYear, getMonthName, parseISODate } from '../utils/dateUtils.js'
import { formatSignedDuration, parseSignedHours } from '../utils/duration.js'
import { showSuccessMessage } from '../utils/errorHandler.js'

const TYPING_PAUSE_MS = 400

export default {
    name: 'TimeBalanceStartDialog',
    components: { NcButton, NcCheckboxRadioSwitch, NcDateTimePicker, NcLoadingIcon, NcModal, NcNoteCard },
    props: {
        employee: {
            type: Object,
            required: true,
        },
    },
    emits: ['saved', 'close'],
    data() {
        const stored = this.employee.timeBalanceOpeningMinutes
        return {
            startDate: this.employee.timeBalanceStartDate || '',
            opening: stored === null || stored === undefined ? '' : formatSignedDuration(stored),
            preview: null,
            previewRequest: 0,
            confirmed: false,
            loading: false,
            saving: false,
            error: '',
            currentYear: getCurrentYear(),
        }
    },
    computed: {
        busy() {
            return this.loading || this.saving
        },
        openingMinutes() {
            return parseSignedHours(this.opening)
        },
        canPreview() {
            return this.startDate !== '' && this.openingMinutes !== null
        },
        suggestion() {
            const before = this.preview.balanceBeforeStart
            return before === null || before === this.preview.openingMinutes ? null : before
        },
        needsCorrection() {
            return this.preview.carryovers.some((c) => c.deviates) || this.preview.yearsWithoutCarryover.length > 0
        },
        hints() {
            const hints = [
                ...this.preview.carryovers.map(this.carryoverHint),
                ...this.preview.yearsWithoutCarryover.map((year) => this.t('worktime', 'Für {year} gibt es keinen Übertrag. Der Stand aus {previous} kommt dort nicht an.', { year, previous: year - 1 })),
                ...this.preview.payouts.map(this.payoutHint),
            ]
            if (this.preview.startsInFuture) {
                hints.unshift(this.t('worktime', 'Der Beginn liegt in der Zukunft. Das Stundenkonto steht bis dahin auf 0, und zwar sofort nach dem Speichern.'))
            }
            if (this.needsCorrection) {
                hints.push(this.t('worktime', 'WorkTime passt Überträge nicht selbst an. Korrigieren lassen sie sich unter Verwaltung → Jahresübertrag.'))
            }
            if (this.handedIn.length > 0) {
                hints.push(this.t('worktime', 'Schon eingereicht oder genehmigt: {months}. Das bleibt so. Archivierte PDFs behalten die alten Zahlen, bis der Monat neu archiviert wird.', { months: this.handedIn.join(', ') }))
            }
            return hints
        },
        handedIn() {
            return [...this.preview.months.locked, ...this.preview.months.submitted].sort().map((month) => {
                const [year, number] = month.split('-')
                return `${getMonthName(Number(number))} ${year}`
            })
        },
        mustConfirm() {
            return this.hints.length > 0
        },
    },
    beforeUnmount() {
        clearTimeout(this.timer)
    },
    methods: {
        formatDate,
        parseISODate,
        hours(minutes) {
            return formatSignedDuration(minutes ?? 0)
        },
        onDateChange(date) {
            const startDate = date ? formatDateISO(date) : ''
            // The picker reports the same date again when it loses focus.
            if (startDate === this.startDate) return
            this.startDate = startDate
            // The stored opening balance belongs to the day before the stored start.
            if (this.startDate !== this.employee.timeBalanceStartDate && this.openingMinutes === this.employee.timeBalanceOpeningMinutes) {
                this.opening = ''
            }
            this.schedulePreview()
        },
        schedulePreview() {
            this.reset()
            if (!this.canPreview) return
            this.loading = true
            this.timer = setTimeout(() => this.loadPreview(this.startDate, this.openingMinutes), TYPING_PAUSE_MS)
        },
        previewRemoval() {
            this.startDate = ''
            this.opening = ''
            this.loadPreview(null, null)
        },
        reset() {
            clearTimeout(this.timer)
            this.previewRequest++
            this.loading = false
            this.preview = null
            this.confirmed = false
            this.error = ''
        },
        yearRows({ old, new: next }) {
            const opening = this.t('worktime', 'Anfangsbestand')
            const carryover = this.t('worktime', 'Übertrag Vorjahr')
            const rows = [{ label: this.t('worktime', 'Monate'), old: old.monthsOvertimeMinutes, new: next.monthsOvertimeMinutes }]
            if (old.carryoverIsOpeningBalance === next.carryoverIsOpeningBalance) {
                rows.push({ label: next.carryoverIsOpeningBalance ? opening : carryover, old: old.carryoverMinutes, new: next.carryoverMinutes })
            } else {
                rows.push({ label: carryover, old: old.carryoverIsOpeningBalance ? 0 : old.carryoverMinutes, new: next.carryoverIsOpeningBalance ? 0 : next.carryoverMinutes })
                rows.push({ label: opening, old: old.carryoverIsOpeningBalance ? old.carryoverMinutes : 0, new: next.carryoverIsOpeningBalance ? next.carryoverMinutes : 0 })
            }
            rows.push({ label: this.t('worktime', 'Ausgezahlt'), old: -old.paidOutMinutes, new: -next.paidOutMinutes })
            rows.push({ label: this.t('worktime', 'Ausgebucht'), old: -old.forfeitedMinutes, new: -next.forfeitedMinutes })
            return rows.filter((row) => row.old !== 0 || row.new !== 0)
        },
        carryoverHint(carryover) {
            const vars = { year: carryover.year, hours: this.hours(carryover.overtimeMinutes), expected: this.hours(carryover.expectedMinutes), previous: carryover.year - 1 }
            if (carryover.deviates) {
                return this.t('worktime', 'Übertrag nach {year}: {hours} Std. gebucht, der Stand Ende {previous} ist jetzt {expected} Std.', vars)
            }
            return carryover.counts
                ? this.t('worktime', 'Übertrag nach {year} über {hours} Std. zählt wieder.', vars)
                : this.t('worktime', 'Übertrag nach {year} über {hours} Std. zählt nicht mehr, dafür gilt der Anfangsbestand.', vars)
        },
        payoutHint(payout) {
            const vars = { date: formatDate(payout.date), hours: formatSignedDuration(-payout.minutes) }
            const forfeit = payout.kind === 'forfeit'
            if (!payout.counts) {
                return forfeit
                    ? this.t('worktime', 'Ausbuchung vom {date} ({hours} Std.) zählt nicht mehr.', vars)
                    : this.t('worktime', 'Auszahlung vom {date} ({hours} Std.) zählt nicht mehr.', vars)
            }
            if (!payout.countedBefore) {
                return forfeit
                    ? this.t('worktime', 'Ausbuchung vom {date} ({hours} Std.) zählt wieder.', vars)
                    : this.t('worktime', 'Auszahlung vom {date} ({hours} Std.) zählt wieder.', vars)
            }
            return forfeit
                ? this.t('worktime', 'Ausbuchung vom {date} ({hours} Std.) wurde zum Jahreswechsel nach dem alten Stand gebucht und zählt weiter.', vars)
                : this.t('worktime', 'Auszahlung vom {date} ({hours} Std.) wurde zum Jahreswechsel nach dem alten Stand gebucht und zählt weiter.', vars)
        },
        applySuggestion() {
            this.opening = formatSignedDuration(this.suggestion)
            this.loadPreview(this.startDate, this.openingMinutes)
        },
        async loadPreview(startDate, openingMinutes) {
            this.reset()
            const request = this.previewRequest
            this.loading = true
            try {
                const preview = await EmployeeService.previewTimeBalanceStart(this.employee.id, startDate, openingMinutes)
                if (request === this.previewRequest) this.preview = preview
            } catch (error) {
                if (request === this.previewRequest) this.error = error.message
            } finally {
                if (request === this.previewRequest) this.loading = false
            }
        },
        async save() {
            this.saving = true
            this.error = ''
            try {
                const employee = await EmployeeService.updateTimeBalanceStart(this.employee.id, this.preview.startDate, this.preview.openingMinutes, this.preview.token)
                showSuccessMessage(this.t('worktime', 'Stundenkonto gespeichert'))
                this.$emit('saved', employee)
            } catch (error) {
                this.reset()
                this.error = error.message
            } finally {
                this.saving = false
            }
        },
    },
}
</script>

<style scoped>
.balance-dialog {
    padding: 16px;
}

.balance-dialog h3 {
    margin: 0 0 16px;
}

.balance-dialog__fields {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
}

.form-group label {
    display: block;
    margin-bottom: 6px;
    font-weight: 500;
}

.form-group :deep(.vue-date-time-picker) {
    width: 100%;
}

.form-group :deep(.vue-date-time-picker input) {
    margin: 0;
}

.input-field {
    width: 100%;
    height: var(--default-clickable-area);
    margin: 0;
    padding: 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius-element);
    background: var(--color-main-background);
    color: var(--color-main-text);
}

.field-hint {
    margin: 6px 0 0;
    color: var(--color-text-maxcontrast);
    font-size: 13px;
}

.balance-dialog__suggestion {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: 12px;
    padding: 8px 8px 8px 12px;
    border-radius: var(--border-radius-element);
    background: var(--color-background-hover);
}

.balance-dialog__section {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid var(--color-border);
}

.balance-dialog__section h4 {
    margin: 0 0 8px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: .5px;
    text-transform: uppercase;
    color: var(--color-text-maxcontrast);
}

.balance-dialog__basis {
    margin: 0 0 12px;
}

.balance-dialog__table {
    width: 100%;
    font-variant-numeric: tabular-nums;
}

.balance-dialog__table + .balance-dialog__table {
    margin-top: 12px;
}

.balance-dialog__table th,
.balance-dialog__table td {
    width: 25%;
    padding: 6px 8px;
    border-bottom: 1px solid var(--color-border);
    text-align: end;
}

.balance-dialog__table th {
    font-size: 13px;
    font-weight: 600;
    color: var(--color-text-maxcontrast);
}

.balance-dialog__table th:first-child,
.balance-dialog__table td:first-child {
    width: 50%;
    text-align: start;
}

.balance-dialog__table tfoot td {
    border-bottom: none;
    font-weight: 700;
}

.negative {
    color: var(--color-error-text);
}

.balance-dialog__hints {
    padding-inline-start: 18px;
    list-style: disc;
}

.balance-dialog__hints li + li {
    margin-top: 6px;
}

.form-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 16px;
}

.balance-dialog__remove {
    margin-inline-end: auto;
}

@media (max-width: 600px) {
    .balance-dialog__fields {
        grid-template-columns: 1fr;
    }
}
</style>
