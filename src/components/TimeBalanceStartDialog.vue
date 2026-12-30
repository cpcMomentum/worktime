<template>
    <NcDialog :name="t('worktime', 'Beginn des Stundenkontos')"
        size="normal"
        :no-close="saving"
        @update:open="$emit('close')">
        <div class="balance-dialog">
            <p class="balance-dialog__intro">
                {{ t('worktime', 'Stunden vor diesem Tag bleiben erfasst, zählen aber nicht zu den Überstunden. Urlaub ändert sich nicht.') }}
            </p>

            <div class="balance-dialog__fields">
                <label>
                    {{ t('worktime', 'Stundenkonto ab') }}
                    <input v-model="startDate" name="startDate" type="date" :min="employee.entryDate || undefined" @input="onDateChange">
                </label>
                <label>
                    {{ t('worktime', 'Anfangsbestand (Std.)') }}
                    <input v-model="opening"
                        name="opening"
                        type="text"
                        :placeholder="t('worktime', 'z. B. 12:30 oder -8')"
                        @input="reset">
                </label>
            </div>
            <p class="balance-dialog__intro">
                {{ t('worktime', 'Der Anfangsbestand sind die Plus- oder Minusstunden, die am Vortag bestanden. Gibt es keine, bitte 0 eintragen.') }}
            </p>
            <div class="balance-dialog__buttons">
                <NcButton variant="secondary" :disabled="busy || !startDate || openingMinutes === null" @click="loadPreview(startDate, openingMinutes)">
                    {{ t('worktime', 'Auswirkungen anzeigen') }}
                </NcButton>
                <NcButton v-if="employee.timeBalanceStartDate" variant="tertiary" :disabled="busy" @click="loadPreview(null, null)">
                    {{ t('worktime', 'Beginn entfernen') }}
                </NcButton>
            </div>
            <NcNoteCard v-if="error" type="error">
                {{ error }}
            </NcNoteCard>

            <div v-if="preview" class="balance-dialog__preview">
                <h4>
                    {{ preview.startDate
                        ? t('worktime', 'Stundenkonto ab {date} mit {hours} Std.', { date: formatDate(preview.startDate), hours: hours(preview.openingMinutes) })
                        : t('worktime', 'Das Stundenkonto zählt wieder ab dem Eintritt') }}
                </h4>
                <NcNoteCard v-if="preview.startsInFuture" type="warning">
                    {{ t('worktime', 'Der Beginn liegt in der Zukunft. Das Stundenkonto steht bis dahin auf 0, und zwar sofort nach dem Speichern.') }}
                </NcNoteCard>
                <p v-if="suggestion !== null" class="balance-dialog__suggestion">
                    {{ t('worktime', 'Bisheriger Stand am Tag davor: {hours} Std. Er wird nicht automatisch übernommen.', { hours: hours(suggestion) }) }}
                    <NcButton variant="tertiary" :disabled="busy" @click="applySuggestion">
                        {{ t('worktime', 'Als Anfangsbestand übernehmen') }}
                    </NcButton>
                </p>

                <table v-for="change in preview.years" :key="change.year" class="balance-dialog__table">
                    <thead>
                        <tr>
                            <th>{{ change.year }}</th>
                            <th class="text-right">{{ t('worktime', 'Bisher') }}</th>
                            <th class="text-right">{{ t('worktime', 'Neu') }}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="row in yearRows(change)" :key="row.label">
                            <td>{{ row.label }}</td>
                            <td class="text-right">{{ hours(row.old) }}</td>
                            <td class="text-right">{{ hours(row.new) }}</td>
                        </tr>
                    </tbody>
                    <tfoot>
                        <tr>
                            <td>{{ change.year === currentYear ? t('worktime', 'Stand heute') : t('worktime', 'Stand') }}</td>
                            <td class="text-right">{{ hours(change.old.totalOvertimeMinutes) }}</td>
                            <td class="text-right">{{ hours(change.new.totalOvertimeMinutes) }}</td>
                        </tr>
                    </tfoot>
                </table>

                <NcNoteCard v-if="hints.length > 0" type="warning" class="balance-dialog__hints">
                    <p>{{ t('worktime', 'Bitte prüfen. WorkTime ändert davon nichts selbst:') }}</p>
                    <ul>
                        <li v-for="hint in hints" :key="hint">
                            {{ hint }}
                        </li>
                    </ul>
                    <p v-if="needsCorrection">
                        {{ t('worktime', 'Überträge lassen sich unter Einstellungen → Jahresübertrag korrigieren.') }}
                    </p>
                </NcNoteCard>
                <NcNoteCard v-if="handedIn.length > 0" type="info">
                    {{ t('worktime', 'Diese Monate sind schon eingereicht oder genehmigt: {months}. Daran ändert sich nichts. Archivierte PDFs behalten die alten Zahlen, bis der Monat neu archiviert wird.', { months: handedIn.join(', ') }) }}
                </NcNoteCard>
                <NcCheckboxRadioSwitch v-if="mustConfirm" v-model="confirmed">
                    {{ t('worktime', 'Ich habe die Hinweise gelesen.') }}
                </NcCheckboxRadioSwitch>
            </div>
        </div>
        <template #actions>
            <NcButton variant="tertiary" :disabled="saving" @click="$emit('close')">
                {{ t('worktime', 'Abbrechen') }}
            </NcButton>
            <NcButton variant="primary" :disabled="busy || !preview || (mustConfirm && !confirmed)" @click="save">
                {{ t('worktime', 'Speichern') }}
            </NcButton>
        </template>
    </NcDialog>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import NcCheckboxRadioSwitch from '@nextcloud/vue/components/NcCheckboxRadioSwitch'
import NcDialog from '@nextcloud/vue/components/NcDialog'
import NcNoteCard from '@nextcloud/vue/components/NcNoteCard'
import EmployeeService from '../services/EmployeeService.js'
import { formatDate, getCurrentYear, getMonthName } from '../utils/dateUtils.js'
import { formatSignedDuration, parseSignedHours } from '../utils/duration.js'
import { showSuccessMessage } from '../utils/errorHandler.js'

export default {
    name: 'TimeBalanceStartDialog',
    components: { NcButton, NcCheckboxRadioSwitch, NcDialog, NcNoteCard },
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
        suggestion() {
            const before = this.preview.balanceBeforeStart
            return before === null || before === this.preview.openingMinutes ? null : before
        },
        needsCorrection() {
            return this.preview.carryovers.some((c) => c.deviates) || this.preview.yearsWithoutCarryover.length > 0
        },
        hints() {
            return [
                ...this.preview.carryovers.map(this.carryoverHint),
                ...this.preview.yearsWithoutCarryover.map((year) => this.t('worktime', 'Für {year} gibt es keinen Übertrag. Der Stand aus {previous} kommt dort nicht an.', { year, previous: year - 1 })),
                ...this.preview.payouts.map(this.payoutHint),
            ]
        },
        handedIn() {
            return [...this.preview.months.locked, ...this.preview.months.submitted].sort().map((month) => {
                const [year, number] = month.split('-')
                return `${getMonthName(Number(number))} ${year}`
            })
        },
        mustConfirm() {
            return this.hints.length > 0 || this.handedIn.length > 0 || this.preview.startsInFuture
        },
    },
    methods: {
        formatDate,
        hours(minutes) {
            return formatSignedDuration(minutes ?? 0)
        },
        onDateChange() {
            // The stored opening balance belongs to the day before the stored start.
            if (this.startDate !== this.employee.timeBalanceStartDate && this.openingMinutes === this.employee.timeBalanceOpeningMinutes) {
                this.opening = ''
            }
            this.reset()
        },
        reset() {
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
    padding-bottom: 8px;
}

.balance-dialog__intro {
    color: var(--color-text-maxcontrast);
    margin: 0 0 12px;
}

.balance-dialog__fields,
.balance-dialog__buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 8px;
}

.balance-dialog__fields label {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.balance-dialog__fields input {
    width: 180px;
}

.balance-dialog__preview h4 {
    font-size: 1em;
    font-weight: bold;
    margin: 16px 0 8px;
}

.balance-dialog__suggestion {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin: 0 0 8px;
}

.balance-dialog__table {
    width: 100%;
    margin-bottom: 12px;
    font-variant-numeric: tabular-nums;
}

.balance-dialog__table th,
.balance-dialog__table td {
    padding: 4px 8px;
    border-bottom: 1px solid var(--color-border);
}

.balance-dialog__table th:first-child,
.balance-dialog__table td:first-child {
    text-align: start;
}

.balance-dialog__table .text-right {
    text-align: end;
    width: 25%;
}

.balance-dialog__table tfoot td {
    font-weight: bold;
}

.balance-dialog__hints ul {
    list-style: disc;
    padding-inline-start: 20px;
    margin: 4px 0;
}
</style>
