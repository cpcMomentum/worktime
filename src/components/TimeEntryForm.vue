<template>
    <div class="time-entry-form" :class="{ embedded }">
        <h3 v-if="!embedded">{{ isEdit ? t('worktime', 'Eintrag bearbeiten') : t('worktime', 'Neuer Eintrag') }}</h3>

        <div class="form-group">
            <label for="date">{{ t('worktime', 'Datum') }}</label>
            <NcDateTimePicker id="date"
                :aria-label="t('worktime', 'Datum')"
                v-model="form.date"
                type="date"
                format="dd.MM.yyyy" />
        </div>

        <div class="form-row">
            <div class="form-group">
                <label for="startTime">{{ t('worktime', 'Beginn') }}</label>
                <input id="startTime"
                    v-model="form.startTime"
                    type="time"
                    class="time-input"
                    @change="onTimeChange">
            </div>

            <div class="form-group">
                <label for="endTime">{{ t('worktime', 'Ende') }}</label>
                <input id="endTime"
                    v-model="form.endTime"
                    type="time"
                    class="time-input"
                    @change="onTimeChange">
            </div>
        </div>

        <div class="form-group">
            <label for="breakMinutes">{{ t('worktime', 'Pause (Minuten)') }}</label>
            <input id="breakMinutes"
                v-model.number="form.breakMinutes"
                type="number"
                min="0"
                class="break-input">
            <p v-if="requiredBreak > 0" class="break-hint">
                {{ t('worktime', 'Mindestpause: {minutes} min (§4 ArbZG)', { minutes: requiredBreak }) }} <InfoIcon>{{ t('worktime', 'Gesetzliche Pausenregelung: Ab 6 Stunden Arbeitszeit mindestens 30 Minuten, ab 9 Stunden mindestens 45 Minuten Pause.') }}</InfoIcon>
            </p>
        </div>

        <div class="form-group">
            <label for="project">{{ t('worktime', 'Projekt') }}<span v-if="projectRequired"> *</span></label>
            <ProjectSelect
                v-model="form.projectId"
                input-id="project"
                :date="bookingDay"
                :has-error="projectMissing"
                @loaded="onProjectsLoaded" />
            <p v-if="projectMissing" class="field-hint field-hint--error">
                {{ t('worktime', 'Projekt ist erforderlich.') }}
            </p>
        </div>

        <div v-if="emergencyOffered" class="form-group emergency-group">
            <NcCheckboxRadioSwitch v-model="form.isEmergency" :disabled="isEdit">
                {{ t('worktime', 'Notarbeit/Bereitschaft im Urlaub') }} <InfoIcon>{{ t('worktime', 'An diesem genehmigten Urlaubstag hast du außerplanmäßig gearbeitet. Der Urlaub bleibt bestehen, die Zeit zählt als Überstunden. Eine Begründung ist Pflicht, der/die Vorgesetzte wird informiert.') }}</InfoIcon>
            </NcCheckboxRadioSwitch>
        </div>

        <div v-if="projectBudgetLicensed" class="form-group">
            <NcCheckboxRadioSwitch v-model="form.offSite">
                {{ t('worktime', 'Außer Haus') }} <InfoIcon>{{ t('worktime', 'Markiere Tage, an denen du außer Haus gearbeitet hast. Je Tag zählt höchstens eine Spesenpauschale.') }}</InfoIcon>
            </NcCheckboxRadioSwitch>
        </div>

        <div class="form-group">
            <label for="description">{{ t('worktime', 'Beschreibung') }}<span v-if="descriptionRequired"> *</span></label>
            <textarea id="description"
                v-model="form.description"
                :class="['description-input', { 'input-error': descriptionMissing }]"
                rows="2" />
            <p v-if="descriptionMissing" class="field-hint field-hint--error">
                {{ form.isEmergency ? t('worktime', 'Für Notarbeit im Urlaub ist eine Begründung erforderlich.') : t('worktime', 'Beschreibung ist erforderlich.') }}
            </p>
        </div>

        <div v-if="calculatedWorkMinutes > 0" class="form-info">
            {{ t('worktime', 'Arbeitszeit: {hours}', { hours: formatMinutes(calculatedWorkMinutes) }) }}
        </div>

        <div class="form-actions">
            <NcButton variant="tertiary" @click="cancel">
                {{ t('worktime', 'Abbrechen') }}
            </NcButton>
            <NcButton variant="primary" :disabled="!isValid" @click="save">
                {{ t('worktime', 'Speichern') }}
            </NcButton>
        </div>

        <CorrectionReasonModal v-if="showReasonModal"
            @confirm="onReasonConfirm"
            @close="showReasonModal = false" />
    </div>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import NcDateTimePicker from '@nextcloud/vue/components/NcDateTimePicker'
import NcCheckboxRadioSwitch from '@nextcloud/vue/components/NcCheckboxRadioSwitch'
import { mapState, mapActions } from 'pinia'
import { useEmployeesStore } from '../stores/employees.ts'
import { usePermissionsStore } from '../stores/permissions.ts'
import { useTimeEntriesStore } from '../stores/timeEntries.ts'
import { formatDateISO, parseISODate } from '../utils/dateUtils.js'
import { isOnPresetDay } from '../utils/entryDate.js'
import { formatMinutesWithUnit, calculateWorkMinutes, suggestBreak as suggestBreakUtil } from '../utils/timeUtils.js'
import { showErrorMessage } from '../utils/errorHandler.js'
import SettingsService from '../services/SettingsService.js'
import InfoIcon from '../components/InfoIcon.vue'
import ProjectSelect from '../components/ProjectSelect.vue'
import CorrectionReasonModal from '../components/CorrectionReasonModal.vue'

export default {
    name: 'TimeEntryForm',
    emits: ['cancel', 'saved'],
    components: {
        InfoIcon,
        ProjectSelect,
        NcButton,
        NcDateTimePicker,
        NcCheckboxRadioSwitch,
        CorrectionReasonModal,
    },
    props: {
        entry: {
            type: Object,
            default: null,
        },
        presetDate: {
            type: [String, Date],
            default: null,
        },
        embedded: {
            type: Boolean,
            default: false,
        },
        // Smart-Prefill (#340): bei einem Folge-Eintrag das Vorausfüllen der
        // Zeitfelder. `null` = kein Vorschlag (Standard verwenden). prefillEnd
        // kann gezielt '' sein (vergangener Tag → Ende leer lassen).
        prefillStart: {
            type: String,
            default: null,
        },
        prefillEnd: {
            type: String,
            default: null,
        },
        // #626: der Tag traegt einen genehmigten vollen Urlaub UND das Feature ist an,
        // dann darf hier Notarbeit erfasst werden. Vom DayDetailPanel gereicht.
        emergencyEligible: {
            type: Boolean,
            default: false,
        },
    },
    data() {
        return {
            break6h: 30,
            break9h: 45,
            form: {
                date: new Date(),
                startTime: '08:00',
                endTime: '17:00',
                breakMinutes: 30,
                projectId: null,
                description: '',
                isEmergency: false,
                offSite: false,
            },
            showReasonModal: false,
            pendingData: null,
            hasProjects: false,
        }
    },
    computed: {
        bookingDay() {
            return this.form.date ? formatDateISO(this.form.date) : ''
        },
        ...mapState(usePermissionsStore, ['isCorrectionMode', 'requireProject', 'requireDescription', 'projectBudgetLicensed']),
        ...mapState(useEmployeesStore, ['currentEmployee']),
        requiredBreak() {
            if (!this.form.startTime || !this.form.endTime) return 0
            const grossMinutes = calculateWorkMinutes(this.form.startTime, this.form.endTime, 0)
            return suggestBreakUtil(grossMinutes, this.break6h, this.break9h)
        },
        isEdit() {
            return !!this.entry
        },
        emergencyOffered() {
            return this.emergencyEligible && isOnPresetDay(this.form.date, this.presetDate)
        },
        calculatedWorkMinutes() {
            if (!this.form.startTime || !this.form.endTime) return 0
            return calculateWorkMinutes(this.form.startTime, this.form.endTime, this.form.breakMinutes)
        },
        projectRequired() {
            // "Projekt erforderlich" only applies when the employee actually has a
            // selectable project (#329 follow-up): otherwise they could not book at all.
            return this.requireProject && this.hasProjects
        },
        projectMissing() {
            return this.projectRequired && !this.form.projectId
        },
        descriptionRequired() {
            // #626: bei Notarbeit im Urlaub ist die Beschreibung die Pflicht-Begründung.
            return this.requireDescription || (this.emergencyOffered && this.form.isEmergency)
        },
        descriptionMissing() {
            return this.descriptionRequired && !(this.form.description && this.form.description.trim())
        },
        isValid() {
            return this.form.date && this.form.startTime && this.form.endTime
                && this.calculatedWorkMinutes > 0
                && !this.projectMissing
                && !this.descriptionMissing
        },
    },
    watch: {
        entry: {
            immediate: true,
            handler(entry) {
                if (entry) {
                    this.form = {
                        date: parseISODate(entry.date),
                        startTime: entry.startTime,
                        endTime: entry.endTime,
                        breakMinutes: entry.breakMinutes,
                        projectId: entry.projectId,
                        description: entry.description || '',
                        isEmergency: entry.isEmergency || false,
                        offSite: entry.isOffSite || false,
                    }
                } else {
                    this.resetForm()
                }
            },
        },
        // Update form defaults when employee data is loaded
        currentEmployee: {
            handler(employee) {
                // Only update if we're creating a new entry (not editing)
                if (!this.entry && employee) {
                    this.resetForm()
                }
            },
        },
    },
    async created() {
        try {
            const [b6h, b9h] = await Promise.all([
                SettingsService.get('min_break_minutes_6h'),
                SettingsService.get('min_break_minutes_9h'),
            ])
            if (b6h !== undefined) this.break6h = parseInt(b6h, 10)
            if (b9h !== undefined) this.break9h = parseInt(b9h, 10)
            // Beim Bearbeiten die gespeicherte Pause nicht mit dem Vorschlag überschreiben
            if (!this.isEdit) {
                this.onTimeChange()
            }
        } catch {
            // Fallback bleibt bei 30/45
        }
    },
    methods: {
        ...mapActions(useTimeEntriesStore, ['createTimeEntry', 'updateTimeEntry']),
        formatMinutes(minutes) {
            return formatMinutesWithUnit(minutes)
        },
        resetForm() {
            const defaultStart = this.currentEmployee?.defaultStartTime || '08:00'
            const defaultEnd = this.currentEmployee?.defaultEndTime || '17:00'
            // Smart-Prefill (#340): bei einem Folge-Eintrag Start = Ende des
            // letzten Eintrags, Ende = aktuelle Uhrzeit (nur heute), sonst leer.
            // `null` bedeutet „kein Vorschlag" → Standardwert verwenden.
            this.form = {
                date: this.presetDate ? parseISODate(this.presetDate) : new Date(),
                startTime: this.prefillStart || defaultStart,
                endTime: this.prefillEnd !== null ? this.prefillEnd : defaultEnd,
                breakMinutes: 30,
                projectId: null,
                description: '',
                isEmergency: false,
                offSite: false,
            }
            // Recalculate break based on default times
            this.$nextTick(() => {
                this.onTimeChange()
            })
        },
        onTimeChange() {
            // Automatisch die Pause vorbelegen: max(gesetzliche Mindestpause,
            // persönliche Standard-Pause). Das Gesetz (§4 ArbZG) gewinnt immer,
            // spiegelt die server-autoritative Logik in TimeEntryService::suggestBreak (#696).
            if (this.form.startTime && this.form.endTime) {
                const grossMinutes = calculateWorkMinutes(this.form.startTime, this.form.endTime, 0)
                const legal = suggestBreakUtil(grossMinutes, this.break6h, this.break9h)
                const personal = this.currentEmployee?.defaultBreakMinutes ?? 0
                this.form.breakMinutes = Math.max(legal, personal)
            }
        },
        cancel() {
            this.$emit('cancel')
        },
        onProjectsLoaded(count) {
            // #329: Projekt-Pflicht nur, wenn es überhaupt buchbare Projekte gibt.
            this.hasProjects = count > 0
        },
        save() {
            const data = {
                date: formatDateISO(this.form.date),
                startTime: this.form.startTime,
                endTime: this.form.endTime,
                breakMinutes: this.form.breakMinutes,
                projectId: this.form.projectId,
                description: this.form.description || null,
            }
            // #626: Notarbeit im Urlaub nur beim Anlegen senden (der update-Pfad
            // uebernimmt das gespeicherte Flag; im Edit waere es ein totes Feld).
            if (!this.isEdit && this.emergencyOffered && this.form.isEmergency) {
                data.isEmergency = true
            }
            // Ohne WerkPlus nichts senden, damit gespeicherte Markierungen erhalten bleiben.
            if (this.projectBudgetLicensed) {
                data.offSite = this.form.offSite
            }
            // In HR correction mode, capture a mandatory reason before saving.
            if (this.isCorrectionMode) {
                this.pendingData = data
                this.showReasonModal = true
                return
            }
            this.persist(data)
        },
        onReasonConfirm(reason) {
            const data = this.pendingData
            this.showReasonModal = false
            this.pendingData = null
            if (data) {
                this.persist({ ...data, reason })
            }
        },
        async persist(data) {
            try {
                if (this.isEdit) {
                    await this.updateTimeEntry({ id: this.entry.id, data })
                } else {
                    await this.createTimeEntry(data)
                }
                this.$emit('saved', data.date)
            } catch (error) {
                console.error('Failed to save time entry:', error)
                showErrorMessage(error.message || this.t('worktime', 'Fehler beim Speichern'))
            }
        },
    },
}
</script>

<style scoped>
.time-entry-form {
    padding: 16px;
}

.time-entry-form.embedded {
    padding: 0;
}

.time-entry-form h3 {
    margin: 0 0 16px 0;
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

.time-input,
.break-input,
.description-input {
    width: 100%;
    padding: 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius);
}

.field-hint {
    margin: 4px 0 0 0;
    font-size: 0.85em;
    color: var(--color-text-maxcontrast);
}

.field-hint--error {
    color: var(--color-error, #dc2626);
}

.input-error,
.input-error :deep(.vs__dropdown-toggle) {
    border-color: var(--color-error, #dc2626) !important;
}

.break-input {
    width: 6.5rem;
}

.break-hint {
    margin-top: 4px;
    font-size: 0.85em;
    color: var(--color-text-maxcontrast);
}



.form-info {
    margin: 16px 0;
    padding: 8px 12px;
    background: var(--color-background-dark);
    border-radius: var(--border-radius);
    font-weight: 500;
}

.form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 16px;
}
</style>
