<template>
    <div class="work-schedule-editor">
        <h4>{{ t('worktime', 'Arbeitszeitprofile') }}</h4>

        <NcLoadingIcon v-if="loading" :size="28" />

        <div v-else class="wt-fit">
            <table v-if="schedules.length > 0" class="schedules-table wt-fit-table">
                <thead>
                    <tr>
                        <th>{{ t('worktime', 'Gültig ab') }}</th>
                        <th class="text-right">{{ t('worktime', 'Mo') }}</th>
                        <th class="text-right">{{ t('worktime', 'Di') }}</th>
                        <th class="text-right">{{ t('worktime', 'Mi') }}</th>
                        <th class="text-right">{{ t('worktime', 'Do') }}</th>
                        <th class="text-right">{{ t('worktime', 'Fr') }}</th>
                        <th class="text-right">{{ t('worktime', 'Sa') }}</th>
                        <th class="text-right">{{ t('worktime', 'So') }}</th>
                        <th class="text-right">{{ t('worktime', 'Woche') }}</th>
                        <th class="text-right">{{ t('worktime', 'Urlaub') }}</th>
                        <th class="actions-col">{{ t('worktime', 'Aktionen') }}</th>
                    </tr>
                </thead>
                <tbody>
                    <template v-for="schedule in schedules" :key="schedule.id">
                    <tr :class="{ 'has-extras': showIncluded || showSurcharge }">
                        <td>{{ formatDate(schedule.validFrom) }}</td>
                        <td class="text-right day" :data-label="t('worktime', 'Mo')">{{ schedule.monHours }}</td>
                        <td class="text-right day" :data-label="t('worktime', 'Di')">{{ schedule.tueHours }}</td>
                        <td class="text-right day" :data-label="t('worktime', 'Mi')">{{ schedule.wedHours }}</td>
                        <td class="text-right day" :data-label="t('worktime', 'Do')">{{ schedule.thuHours }}</td>
                        <td class="text-right day" :data-label="t('worktime', 'Fr')">{{ schedule.friHours }}</td>
                        <td class="text-right day" :data-label="t('worktime', 'Sa')">{{ schedule.satHours }}</td>
                        <td class="text-right day" :data-label="t('worktime', 'So')">{{ schedule.sunHours }}</td>
                        <td class="text-right" :data-label="t('worktime', 'Woche')"><strong>{{ schedule.weeklyHours }}</strong></td>
                        <td class="text-right" :data-label="t('worktime', 'Urlaub')">{{ schedule.vacationDays }}</td>
                        <td class="actions-col wt-fit-actions">
                            <NcButton variant="tertiary"
                                :aria-label="t('worktime', 'Bearbeiten')"
                                @click="startEdit(schedule)">
                                <template #icon>
                                    <Pencil :size="20" />
                                </template>
                            </NcButton>
                            <NcButton v-if="schedules.length > 1"
                                variant="tertiary"
                                :aria-label="t('worktime', 'Löschen')"
                                @click="confirmDelete(schedule)">
                                <template #icon>
                                    <Close :size="20" />
                                </template>
                            </NcButton>
                        </td>
                    </tr>
                    <tr v-if="showIncluded || showSurcharge" class="schedule-extras">
                        <td colspan="11">
                            <span v-if="showIncluded">{{ t('worktime', 'Abgegolten') }}: {{ includedLabel(schedule) }}</span>
                            <span v-if="showSurcharge">{{ t('worktime', 'Zuschläge') }}: {{ schedule.surchargesAsTime ? t('worktime', 'gutschreiben') : t('worktime', 'nur ausweisen') }}</span>
                        </td>
                    </tr>
                    </template>
                </tbody>
            </table>

            <div v-if="!showForm" class="add-button">
                <NcButton variant="secondary" @click="startCreate">
                    <template #icon>
                        <Plus :size="20" />
                    </template>
                    {{ t('worktime', 'Neues Profil') }}
                </NcButton>
            </div>

            <div v-if="showForm" class="schedule-form">
                <h5>{{ editingSchedule ? t('worktime', 'Profil bearbeiten') : t('worktime', 'Neues Profil anlegen') }}</h5>

                <div v-if="!editingSchedule" class="form-group">
                    <label>{{ t('worktime', 'Gültig ab') }} *</label>
                    <NcDateTimePicker v-model="form.validFrom" clearable
                        :aria-label="t('worktime', 'Gültig ab')"
                        type="date"
                        format="dd.MM.yyyy"
                        :min="minValidFrom || undefined" />
                </div>

                <DayHoursInput v-model="form.dayHours" :max-daily-hours="maxDailyHours" @update:model-value="dayHoursTouched = true" />

                <div class="form-row">
                    <div class="form-group">
                        <label>{{ t('worktime', 'Urlaubstage') }} <InfoIcon>{{ t('worktime', 'Voller Jahresanspruch bei diesem Arbeitsmuster. Bei unterjährigem Wechsel wird der tatsächliche Jahresanspruch zeitanteilig aus allen Profilen des Jahres berechnet.') }}</InfoIcon> *</label>
                        <input v-model.number="form.vacationDays"
                            type="number"
                            min="0"
                            max="365"
                            class="input-field input-small"
                            @input="vacationTouched = true">
                        <p v-if="!editingSchedule && !vacationTouched" class="hint">
                            {{ t('worktime', 'Vorschlag {days} Tage: {base} × {count} ÷ {standard} Arbeitstage, aufgerundet. Anpassbar.', { days: suggestedVacationDays, base: base.vacationDays, count: workingDaysInForm, standard: base.workingDays }) }}
                        </p>
                        <p v-if="vacationHint !== null" class="hint hint--check">
                            {{ t('worktime', 'Bei {count} Arbeitstagen ergibt der Firmenstandard {days} Tage, eingetragen sind {current}. Bitte prüfen.', { count: workingDaysInForm, days: vacationHint, current: form.vacationDays }) }}
                        </p>
                    </div>
                </div>

                <fieldset class="form-group included-overtime">
                    <legend>
                        {{ t('worktime', 'Mit Gehalt abgegoltene Überstunden') }}
                        <InfoIcon>{{ t('worktime', 'Plusstunden bis zu dieser Grenze gelten mit dem Gehalt als bezahlt und zählen nicht zum Überstundenkonto. Was im Monat nicht verbraucht wird, verfällt. Minusstunden bleiben unverändert.') }}</InfoIcon>
                    </legend>
                    <template v-if="overtimeFlatLicensed">
                        <div class="included-overtime__modes">
                            <NcCheckboxRadioSwitch v-model="form.included.mode" value="none" name="included-mode" type="radio">
                                {{ t('worktime', 'Keine') }}
                            </NcCheckboxRadioSwitch>
                            <NcCheckboxRadioSwitch v-model="form.included.mode" value="hours" name="included-mode" type="radio">
                                {{ t('worktime', 'Stunden je Monat') }}
                            </NcCheckboxRadioSwitch>
                            <NcCheckboxRadioSwitch v-model="form.included.mode" value="percent" name="included-mode" type="radio">
                                {{ t('worktime', 'Prozent vom Monats-Soll') }}
                            </NcCheckboxRadioSwitch>
                        </div>
                        <input v-if="form.included.mode === 'hours'"
                            v-model.number="form.included.hours"
                            type="number"
                            min="0.25"
                            max="200"
                            step="0.25"
                            class="input-field input-medium"
                            :aria-label="t('worktime', 'Stunden je Monat')">
                        <input v-if="form.included.mode === 'percent'"
                            v-model.number="form.included.percent"
                            type="number"
                            min="0.01"
                            max="100"
                            step="0.01"
                            class="input-field input-medium"
                            :aria-label="t('worktime', 'Prozent vom Monats-Soll')">
                        <p v-if="form.included.mode !== 'none'" class="hint hint--below">
                            {{ t('worktime', 'Gilt nur, wenn der Arbeitsvertrag diese Regel enthält. In Monaten mit Ein- oder Austritt, Ruhezeit oder unbezahltem Urlaub gilt der Anteil am Monats-Soll.') }}
                        </p>
                    </template>
                    <p v-else class="hint hint--below werkplus-hint">
                        <span v-if="storedIncludedLabel" class="stored-value">{{ t('worktime', 'Gespeichert: {value}', { value: storedIncludedLabel }) }}</span>
                        {{ t('worktime', 'Abgegoltene Überstunden sind Teil von WerkPlus') }}.
                        {{ t('worktime', 'Gespeicherte Werte bleiben erhalten.') }}
                        <WerkPlusUnlockLink />
                    </p>
                </fieldset>

                <fieldset class="form-group included-overtime">
                    <legend>{{ t('worktime', 'Zeitzuschläge') }}</legend>
                    <template v-if="timeSurchargesLicensed">
                        <NcCheckboxRadioSwitch v-model="form.surchargesAsTime" type="switch">
                            {{ t('worktime', 'Zeitzuschläge dem Stundenkonto gutschreiben') }}
                        </NcCheckboxRadioSwitch>
                        <p class="hint hint--below">
                            {{ t('worktime', 'Aus: Zuschläge werden nur als Stunden ausgewiesen, etwa für die Lohnabrechnung. An: Sie erhöhen zusätzlich die Überstunden.') }}
                        </p>
                    </template>
                    <p v-else class="hint hint--below werkplus-hint">
                        <span v-if="storedSurchargesAsTime" class="stored-value">{{ t('worktime', 'Gespeichert: {value}', { value: t('worktime', 'gutschreiben') }) }}</span>
                        {{ t('worktime', 'Zeitzuschläge sind Teil von WerkPlus') }}.
                        {{ t('worktime', 'Gespeicherte Werte bleiben erhalten.') }}
                        <WerkPlusUnlockLink />
                    </p>
                </fieldset>

                <div class="form-actions">
                    <NcButton variant="tertiary" @click="cancelForm">
                        {{ t('worktime', 'Abbrechen') }}
                    </NcButton>
                    <NcButton variant="primary" :disabled="!isFormValid" @click="saveForm">
                        {{ t('worktime', 'Speichern') }}
                    </NcButton>
                </div>
            </div>
        </div>

        <NcDialog v-if="showDeleteDialog"
            :name="t('worktime', 'Profil löschen?')"
            @update:open="showDeleteDialog = false">
            <p>{{ t('worktime', 'Möchtest du dieses Arbeitszeitprofil wirklich löschen?') }}</p>
            <template #actions>
                <NcButton variant="tertiary" @click="showDeleteDialog = false">
                    {{ t('worktime', 'Abbrechen') }}
                </NcButton>
                <NcButton variant="error" @click="deleteConfirmed">
                    {{ t('worktime', 'Löschen') }}
                </NcButton>
            </template>
        </NcDialog>
    </div>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import NcCheckboxRadioSwitch from '@nextcloud/vue/components/NcCheckboxRadioSwitch'
import NcDateTimePicker from '@nextcloud/vue/components/NcDateTimePicker'
import NcDialog from '@nextcloud/vue/components/NcDialog'
import NcLoadingIcon from '@nextcloud/vue/components/NcLoadingIcon'
import Pencil from 'vue-material-design-icons/Pencil.vue'
import Close from 'vue-material-design-icons/Close.vue'
import Plus from 'vue-material-design-icons/Plus.vue'
import InfoIcon from './InfoIcon.vue'
import DayHoursInput from './DayHoursInput.vue'
import WerkPlusUnlockLink from './WerkPlusUnlockLink.vue'
import { usePermissionsStore } from '../stores/permissions.ts'
import { includedOvertimeForm, includedOvertimePayload, includedOvertimeValid } from '../utils/includedOvertime.js'
import { mapState, mapActions } from 'pinia'
import { useWorkSchedulesStore } from '../stores/workSchedules.ts'
import { showError, showWarning } from '@nextcloud/dialogs'
import { formatDateISO, getLocale } from '../utils/dateUtils.js'
import { countWorkingDays, sum } from '../utils/dayHours.js'
import { defaultDayHours, profileDefaults, suggestionBase, suggestVacationDays, unconvertedVacationHint } from '../utils/vacationSuggestion.js'
import SettingsService from '../services/SettingsService.js'

export default {
    name: 'WorkScheduleEditor',
    emits: ['updated'],
    components: {
        NcButton,
        NcCheckboxRadioSwitch,
        NcDateTimePicker,
        NcDialog,
        NcLoadingIcon,
        Pencil,
        Close,
        Plus,
        InfoIcon,
        DayHoursInput,
        WerkPlusUnlockLink,
    },
    props: {
        employeeId: {
            type: Number,
            required: true,
        },
        // #453: earliest selectable valid-from date (employee entry date, ISO
        // 'YYYY-MM-DD'). Null means no lower bound in the picker; the backend
        // still rejects dates inside an already-approved period.
        entryDate: {
            type: String,
            default: null,
        },
    },
    data() {
        return {
            showForm: false,
            editingSchedule: null,
            showDeleteDialog: false,
            scheduleToDelete: null,
            maxDailyHours: 10,
            defaults: profileDefaults(),
            // #571 (D5): once the user edits the vacation field, stop auto-
            // suggesting from the day pattern. Only ever suggests on a new profile.
            vacationTouched: false,
            dayHoursTouched: false,
            form: this.getEmptyForm(),
        }
    },
    computed: {
        ...mapState(useWorkSchedulesStore, ['schedules', 'loading']),
        ...mapState(usePermissionsStore, ['overtimeFlatLicensed', 'timeSurchargesLicensed']),
        showSurcharge() {
            return this.timeSurchargesLicensed || this.schedules.some(s => s.surchargesAsTime)
        },
        storedSurchargesAsTime() {
            return Boolean((this.editingSchedule ?? this.predecessor())?.surchargesAsTime)
        },
        showIncluded() {
            return this.overtimeFlatLicensed || this.schedules.some(s => includedOvertimeForm(s).mode !== 'none')
        },
        storedIncludedLabel() {
            return includedOvertimeForm(this.editingSchedule ?? this.predecessor()).mode === 'none'
                ? ''
                : this.includedLabel(this.editingSchedule ?? this.predecessor())
        },
        // #571 (D5): number of days with >0 hours in the current form.
        workingDaysInForm() {
            return countWorkingDays(this.form.dayHours)
        },
        base() {
            const validFrom = this.form.validFrom ? formatDateISO(this.form.validFrom) : formatDateISO(new Date())
            return suggestionBase(this.schedules, validFrom, this.defaults)
        },
        suggestedVacationDays() {
            return suggestVacationDays(this.base.vacationDays, this.workingDaysInForm, this.base.workingDays)
        },
        vacationHint() {
            return this.editingSchedule ? unconvertedVacationHint(this.form, this.defaults) : null
        },
        minValidFrom() {
            // #453: allow back-dating down to the employee's entry date. Without
            // an entry date there is no lower bound in the picker.
            if (!this.entryDate) return null
            const d = new Date(this.entryDate + 'T00:00:00')
            d.setHours(0, 0, 0, 0)
            return d
        },
        isFormValid() {
            const h = this.form.dayHours
            const allWithinLimit = Object.values(h).every(v => v >= 0 && v <= this.maxDailyHours)
            return sum(h) >= 0
                && allWithinLimit
                && Number.isInteger(this.form.vacationDays) && this.form.vacationDays >= 0 && this.form.vacationDays <= 365
                && (this.editingSchedule || this.form.validFrom)
                && (!this.overtimeFlatLicensed || includedOvertimeValid(this.form.included))
        },
    },
    watch: {
        employeeId: {
            immediate: true,
            async handler(id) {
                if (id) {
                    this.fetchSchedules(id)
                    try {
                        const val = await SettingsService.get('max_daily_hours')
                        if (val) {
                            this.maxDailyHours = parseFloat(val)
                        }
                    } catch {
                        // Fallback bleibt bei 10
                    }
                    try {
                        this.defaults = profileDefaults(await SettingsService.getProfileDefaults())
                    } catch {
                        // keep the built-in values
                    }
                    if (this.showForm && !this.editingSchedule && !this.dayHoursTouched) {
                        this.form.dayHours = defaultDayHours(this.defaults)
                    }
                }
            },
        },
        // #571 (D5): on a NEW profile, keep the vacation value in step with the
        // day pattern until the user overrides it. Never touches an existing
        // profile's value, never overrides a manual entry.
        suggestedVacationDays(days) {
            if (!this.editingSchedule && !this.vacationTouched) {
                this.form.vacationDays = days
            }
        },
    },
    methods: {
        ...mapActions(useWorkSchedulesStore, ['fetchSchedules', 'createSchedule', 'updateSchedule', 'deleteSchedule']),
        getEmptyForm() {
            return {
                validFrom: new Date(),
                dayHours: { mon: 8, tue: 8, wed: 8, thu: 8, fri: 8, sat: 0, sun: 0 },
                vacationDays: 30,
                included: includedOvertimeForm(null),
                surchargesAsTime: false,
            }
        },
        predecessor() {
            const day = this.form?.validFrom ? formatDateISO(this.form.validFrom) : formatDateISO(new Date())
            return [...this.schedules]
                .filter(s => s.validFrom <= day)
                .sort((a, b) => (a.validFrom < b.validFrom ? 1 : -1))[0] ?? null
        },
        includedLabel(schedule) {
            const form = includedOvertimeForm(schedule)
            if (form.mode === 'hours') {
                return t('worktime', '{hours} h/Monat', { hours: form.hours.toLocaleString(getLocale(), { maximumFractionDigits: 2 }) })
            }
            if (form.mode === 'percent') {
                return t('worktime', '{percent} %', { percent: form.percent.toLocaleString(getLocale(), { maximumFractionDigits: 2 }) })
            }
            return '–'
        },
        formatDate(dateStr) {
            if (!dateStr) return '-'
            const d = new Date(dateStr + 'T00:00:00')
            return d.toLocaleDateString(getLocale())
        },
        startCreate() {
            this.editingSchedule = null
            this.vacationTouched = false
            this.dayHoursTouched = false
            this.form = this.getEmptyForm()
            this.form.dayHours = defaultDayHours(this.defaults)
            this.form.vacationDays = this.suggestedVacationDays
            this.form.included = includedOvertimeForm(this.predecessor())
            this.form.surchargesAsTime = Boolean(this.predecessor()?.surchargesAsTime)
            this.showForm = true
        },
        startEdit(schedule) {
            this.editingSchedule = schedule
            this.vacationTouched = true // never auto-change an existing profile (#571 D5)
            this.form = {
                validFrom: null,
                dayHours: {
                    mon: schedule.monHours,
                    tue: schedule.tueHours,
                    wed: schedule.wedHours,
                    thu: schedule.thuHours,
                    fri: schedule.friHours,
                    sat: schedule.satHours || 0,
                    sun: schedule.sunHours || 0,
                },
                vacationDays: schedule.vacationDays,
                included: includedOvertimeForm(schedule),
                surchargesAsTime: Boolean(schedule.surchargesAsTime),
            }
            this.showForm = true
        },
        cancelForm() {
            this.showForm = false
            this.editingSchedule = null
        },
        async saveForm() {
            try {
                const data = {
                    dayHours: this.form.dayHours,
                    vacationDays: this.form.vacationDays,
                    ...(this.overtimeFlatLicensed ? includedOvertimePayload(this.form.included) : {}),
                    ...(this.timeSurchargesLicensed ? { surchargesAsTime: this.form.surchargesAsTime } : {}),
                }

                let result
                if (this.editingSchedule) {
                    result = await this.updateSchedule({
                        employeeId: this.employeeId,
                        id: this.editingSchedule.id,
                        data,
                    })
                } else {
                    data.validFrom = this.form.validFrom
                        ? formatDateISO(this.form.validFrom)
                        : formatDateISO(new Date())
                    result = await this.createSchedule({
                        employeeId: this.employeeId,
                        data,
                    })
                }

                this.showForm = false
                this.editingSchedule = null
                this.$emit('updated')
                this.warnOnQuotaOverage(result?.quotaWarnings)
            } catch (error) {
                console.error('Failed to save schedule:', error)
                // handleApiError() puts the server text into error.message; raw axios errors have none worth showing.
                const fromServer = error && !error.isAxiosError && error.message
                showError(fromServer || t('worktime', 'Fehler beim Speichern des Profils'))
            }
        },
        confirmDelete(schedule) {
            this.scheduleToDelete = schedule
            this.showDeleteDialog = true
        },
        async deleteConfirmed() {
            try {
                const result = await this.deleteSchedule({
                    employeeId: this.employeeId,
                    id: this.scheduleToDelete.id,
                })
                this.$emit('updated')
                this.warnOnQuotaOverage(result?.quotaWarnings)
            } catch (error) {
                console.error('Failed to delete schedule:', error)
                showError(t('worktime', 'Fehler beim Löschen des Profils'))
            } finally {
                this.showDeleteDialog = false
                this.scheduleToDelete = null
            }
        },
        // #724: a profile change can raise future vacation deductions and push a
        // year over its quota. The change itself is not blocked (admin action) —
        // the affected years are surfaced as a non-blocking warning instead.
        warnOnQuotaOverage(quotaWarnings) {
            if (!Array.isArray(quotaWarnings) || quotaWarnings.length === 0) {
                return
            }
            quotaWarnings.forEach((w) => {
                showWarning(t(
                    'worktime',
                    'Achtung: Durch die Profiländerung überschreitet der Urlaub {year} das Kontingent um {days} Tage. Bitte die geplanten Urlaube dieses Mitarbeiters prüfen.',
                    { year: w.year, days: Number(w.over).toLocaleString(getLocale()) },
                ))
            })
        },
    },
}
</script>

<style scoped>
.work-schedule-editor {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid var(--color-border);
}

.work-schedule-editor h4 {
    margin: 0 0 12px 0;
    font-size: 1em;
}

.schedules-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 12px;
    font-size: 0.9em;
}

.schedules-table th,
.schedules-table td {
    padding: 8px 10px;
    text-align: left;
    border-bottom: 1px solid var(--color-border);
}

.schedules-table .has-extras td {
    border-bottom: none;
}

.schedules-table .schedule-extras td {
    padding-top: 0;
    color: var(--color-text-maxcontrast);
}

.schedule-extras span {
    display: inline-block;
    margin-inline-end: 16px;
}

.schedules-table th {
    font-weight: 600;
    color: var(--color-text-maxcontrast);
    font-size: 0.9em;
    border-bottom: 2px solid var(--color-border-dark, var(--color-border));
}

.text-right {
    text-align: right;
}

th.actions-col {
    width: 5.5rem;
    text-align: center;
}

td.actions-col {
    text-align: center;
    white-space: nowrap;
}

td.actions-col > * {
    display: inline-flex;
    margin-inline: 1px;
    vertical-align: middle;
}

@container wt-fit (max-width: 539px) {
    .wt-fit .schedules-table.wt-fit-table tbody tr {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
    }

    .wt-fit .schedules-table.wt-fit-table tbody td {
        grid-column: 1 / -1;
        text-align: start;
    }

    .wt-fit .schedules-table.wt-fit-table tbody tr.has-extras {
        padding-bottom: 0;
        border-bottom: none;
    }

    .wt-fit .schedules-table.wt-fit-table tbody tr.schedule-extras {
        padding-top: 0;
    }

    .wt-fit .schedules-table.wt-fit-table tbody td.day {
        grid-column: auto;
    }

    .wt-fit .schedules-table.wt-fit-table tbody td.day::before {
        content: attr(data-label);
        display: block;
    }
}

.add-button {
    margin-top: 8px;
}

.schedule-form {
    background: var(--color-background-dark);
    padding: 16px;
    border-radius: var(--border-radius);
    margin-top: 12px;
}

.schedule-form h5 {
    margin: 0 0 12px 0;
}

.form-group {
    margin-bottom: 16px;
}

.form-group label {
    display: block;
    margin-bottom: 4px;
    font-weight: 500;
}

.form-row {
    display: flex;
    gap: 16px;
}

.form-row .form-group {
    flex: 1;
}

.input-field {
    width: 100%;
    padding: 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius);
    background: var(--color-main-background);
    color: var(--color-main-text);
    text-align: center;
}

.input-small {
    width: 3.5rem;
}

.hint {
    margin: -8px 0 12px 0;
    font-size: 0.8em;
    color: var(--color-text-maxcontrast);
}

.hint--below {
    margin: 4px 0 0 0;
}

.werkplus-hint {
    font-style: italic;
}

.stored-value {
    display: block;
}

.included-overtime {
    border: none;
    padding: 0;
    margin-top: 8px;
}

.included-overtime legend {
    font-weight: 500;
    margin-bottom: 4px;
}

.included-overtime__modes {
    display: flex;
    flex-wrap: wrap;
    gap: 0 16px;
    margin-bottom: 4px;
}

.input-medium {
    width: 6rem;
}

.hint--check {
    color: var(--color-main-text);
    border-left: 3px solid var(--color-warning);
    padding-left: 8px;
}

.form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 16px;
}
</style>
