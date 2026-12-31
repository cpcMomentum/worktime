<template>
    <tr :class="rowClasses">
        <!-- View Mode -->
        <template v-if="mode === 'view'">
            <td>{{ formatDateRange }}</td>
            <td class="type-cell">
                <span class="type-label"><span class="type-dot" :class="'type-' + absence.type"></span><span>{{ translatedTypeName }}</span></span>
                <div v-if="absence.note" class="note-inline">{{ absence.note }}</div>
            </td>
            <td :data-label="t('worktime', 'Tage')">{{ absence.type === 'paid_release' && absence.absenceMinutes ? t('worktime', '{duration} Std.', { duration: formatDuration(absence.absenceMinutes) }) : absence.days }}</td>
            <td class="note-cell" :data-label="t('worktime', 'Bemerkung')"><span class="note-text">{{ absence.note || '-' }}</span></td>
            <td>
                <span class="status-badge" :class="absence.status">
                    {{ getStatusLabel(absence.status) }}
                </span>
            </td>
            <td v-if="!readonly" class="actions wt-fit-actions">
                <span v-if="centralLocked" class="central-hint">{{ t('worktime', 'Zentral eingetragen') }}</span>
                <span v-else-if="startedLocked" class="central-hint">{{ t('worktime', 'Änderung nur durch HR') }}</span>
                <div v-else-if="canEdit || canRemove" class="actions-buttons">
                    <NcButton v-if="canEdit"
                        variant="tertiary"
                        :aria-label="t('worktime', 'Bearbeiten')"
                        @click="$emit('edit')">
                        <template #icon>
                            <PencilIcon :size="20" />
                        </template>
                    </NcButton>
                    <NcButton v-if="canRemove"
                        variant="tertiary"
                        :aria-label="removeLabel"
                        @click="$emit('remove', absence)">
                        <template #icon>
                            <CloseIcon :size="20" />
                        </template>
                    </NcButton>
                </div>
            </td>
        </template>

        <!-- Edit/Create Mode -->
        <!-- Eine einzige, volle Breite spannende Zelle: die Steuerelemente brechen
             per flex-wrap um (kein horizontaler Überlauf über die Card hinaus, #361),
             der lange Hinweistext steht darunter über die volle Breite statt rechts
             abgeschnitten daneben. -->
        <template v-else>
            <td colspan="6" class="edit-cell">
                <div class="edit-form">
                    <div class="edit-fields">
                        <div class="field date-cells">
                            <div class="date-row">
                                <span class="date-label">{{ t('worktime', 'Von') }}</span>
                                <NcDateTimePicker
                                    v-model="form.startDate"
                                    :aria-label="t('worktime', 'Von')"
                                    type="date"
                                    format="dd.MM.yyyy"
                                    class="inline-picker"
                                    @update:model-value="onStartDateChange" />
                                <span class="date-separator">-</span>
                                <span class="date-label">{{ t('worktime', 'Bis') }}</span>
                                <NcDateTimePicker
                                    v-model="form.endDate"
                                    :aria-label="t('worktime', 'Bis')"
                                    type="date"
                                    format="dd.MM.yyyy"
                                    class="inline-picker"
                                    :class="{ 'inline-picker--locked': form.scope < 1.0 }"
                                    :inert="form.scope < 1.0 || null"
                                    @update:model-value="onEndDateChange" />
                            </div>
                        </div>
                        <div class="field">
                            <NcSelect label-outside
                                v-model="selectedType"
                                :aria-label-combobox="t('worktime', 'Art')"
                                :options="typeOptions"
                                :clearable="false"
                                class="inline-select type-select" />
                        </div>
                        <div class="field days-cell">
                            <div class="scope-row">
                                <template v-if="showHourlySick">
                                    <input
                                        v-model.number="form.absenceHours"
                                        type="number"
                                        min="0"
                                        max="24"
                                        step="0.25"
                                        class="inline-input hours-input"
                                        :placeholder="t('worktime', 'Std.')"
                                        :title="t('worktime', 'Krank-Stunden für diesen Tag (leer = ganzer Tag)')">
                                    <span class="days-value">{{ t('worktime', 'Std. krank') }}</span>
                                </template>
                                <template v-else-if="showReleaseDuration">
                                    <input
                                        v-model="form.releaseDuration"
                                        type="text"
                                        inputmode="numeric"
                                        class="inline-input duration-input"
                                        :class="{ 'duration-input--invalid': !durationValid }"
                                        :placeholder="t('worktime', 'h:mm')"
                                        :title="t('worktime', 'Dauer der Freistellung, z. B. 2:15 (leer = ganzer Tag)')">
                                    <span class="days-value">{{ t('worktime', 'Std. frei') }}</span>
                                </template>
                                <span v-else-if="keepsStoredSickHours" class="days-value">
                                    {{ t('worktime', '{hours} Std. krank', { hours: storedSickHours }) }}
                                </span>
                                <template v-else>
                                    <NcSelect label-outside
                                        v-model="selectedScope"
                                        :aria-label-combobox="t('worktime', 'Umfang')"
                                        :options="scopeOptions"
                                        :clearable="false"
                                        class="scope-select" />
                                    <span class="days-value">{{ calculatedDays }}</span>
                                </template>
                            </div>
                        </div>
                        <div class="field note-field">
                            <input
                                v-model="form.note"
                                type="text"
                                class="inline-input note-input"
                                :placeholder="t('worktime', 'Bemerkung')"
                                @keydown="onKeydown">
                        </div>
                        <div class="field actions">
                            <div class="actions-buttons">
                                <NcButton variant="primary"
                                    :disabled="!isValid"
                                    @click="save">
                                    <template #icon>
                                        <ContentSaveIcon :size="20" />
                                    </template>
                                    {{ t('worktime', 'Speichern') }}
                                </NcButton>
                                <NcButton variant="tertiary"
                                    @click="$emit('cancel')">
                                    <template #icon>
                                        <CloseIcon :size="20" />
                                    </template>
                                    {{ t('worktime', 'Abbrechen') }}
                                </NcButton>
                            </div>
                        </div>
                    </div>
                    <p v-if="showCertificateHint" class="edit-hint">
                        {{ t('worktime', 'Gilt nur mit ärztlichem Attest. Der Urlaub in diesem Zeitraum wird gekürzt oder storniert und nicht automatisch wiederhergestellt.') }}
                    </p>
                    <p v-if="showQuotaHint" class="quota-hint">
                        {{ t('worktime', 'Hinweis: Der Antrag umfasst {requested} Urlaubstage, der Resturlaub beträgt {available}.', { available: formatDays(quotaAvailable), requested: formatDays(previewDays) }) }}
                    </p>
                    <p v-else-if="absence && absence.status === 'approved' && !isDirectlyApprovedType(absence.type)" class="edit-hint">
                        {{ t('worktime', 'Erneute Genehmigung erforderlich') }}
                    </p>
                </div>
            </td>
        </template>
    </tr>
</template>

<script>
import { mapState } from 'pinia'
import { usePermissionsStore } from '../stores/permissions.ts'
import NcButton from '@nextcloud/vue/components/NcButton'
import NcSelect from '@nextcloud/vue/components/NcSelect'
import NcDateTimePicker from '@nextcloud/vue/components/NcDateTimePicker'
import PencilIcon from 'vue-material-design-icons/Pencil.vue'
import CloseIcon from 'vue-material-design-icons/Close.vue'
import ContentSaveIcon from 'vue-material-design-icons/ContentSave.vue'
import { formatDateISO, getLocale, getToday, parseISODate } from '../utils/dateUtils.js'
import { formatDuration, parseDuration } from '../utils/duration.js'
import { formatDateWithWeekday, formatDaysLabel, getAbsenceTypeLabel, getStatusLabel } from '../utils/formatters.js'
import AbsenceService from '../services/AbsenceService.js'
import { quotaAvailableDays } from '../utils/vacationQuota.js'
import { overlapsApprovedVacation } from '../utils/sickOverVacation.js'

const PREVIEW_DEBOUNCE_MS = 300

export default {
    name: 'AbsenceRow',
    components: {
        NcButton,
        NcSelect,
        NcDateTimePicker,
        PencilIcon,
        CloseIcon,
        ContentSaveIcon,
    },
    props: {
        absence: {
            type: Object,
            default: null,
        },
        mode: {
            type: String,
            default: 'view',
            validator: (value) => ['view', 'edit', 'create'].includes(value),
        },
        absenceTypes: {
            type: Object,
            default: () => ({}),
        },
        readonly: {
            type: Boolean,
            default: false,
        },
        vacationStats: {
            type: Object,
            default: null,
        },
        statsYear: {
            type: Number,
            default: null,
        },
        employeeAbsences: {
            type: Array,
            default: () => [],
        },
        hourlySickEnabled: {
            type: Boolean,
            default: false,
        },
        employeeId: {
            type: Number,
            default: null,
        },
    },
    emits: ['edit', 'save', 'cancel', 'remove'],
    data() {
        return {
            form: {
                type: 'vacation',
                startDate: parseISODate(getToday()),
                endDate: parseISODate(getToday()),
                note: '',
                scope: 1.0,
                // #625: krank-Stunden fuer einen Einzeltag (null = ganzer Tag).
                absenceHours: null,
                releaseDuration: '',
            },
            // Tracks whether the user deliberately picked an end date. While false,
            // the end date follows the start date (single day is the default outcome).
            endTouched: false,
            previewDays: null,
            previewTimer: null,
            otherYearStats: null,
            previewRequest: 0,
            scopeOptions: [
                { id: 1.0, label: this.t('worktime', 'Ganzer Tag') },
                { id: 0.5, label: this.t('worktime', 'Halber Tag') },
            ],
        }
    },
    computed: {
        ...mapState(usePermissionsStore, ['canManageEmployees']),
        centralLocked() {
            return !!this.absence?.isCentral && this.absence.status !== 'cancelled' && !this.canManageEmployees
        },
        startedLocked() {
            return this.absence?.status === 'approved'
                && !this.canManageEmployees
                && !['sick', 'child_sick'].includes(this.absence.type)
                && String(this.absence.originalStart || this.absence.startDate).slice(0, 10) <= getToday()
        },
        rowClasses() {
            return {
                'editing': this.mode !== 'view',
                'creating': this.mode === 'create',
            }
        },
        translatedTypeName() {
            if (!this.absence) return ''
            return getAbsenceTypeLabel(this.absence.type)
        },
        formatDateRange() {
            if (!this.absence) return ''
            const start = formatDateWithWeekday(this.absence.startDate)
            const end = formatDateWithWeekday(this.absence.endDate)
            return start === end ? start : `${start} - ${end}`
        },
        typeOptions() {
            // Betriebsschließung ist nicht beantragbar — entsteht nur zentral (#15 Stufe 2).
            // Bezahlte Freistellung tragen nur HR und Admin ein.
            return Object.entries(this.absenceTypes)
                .filter(([value]) => value !== 'company_closure')
                .filter(([value]) => value !== 'paid_release' || this.canManageEmployees)
                .map(([value]) => ({
                    id: value,
                    label: getAbsenceTypeLabel(value),
                }))
        },
        selectedType: {
            get() {
                return this.typeOptions.find(t => t.id === this.form.type) || this.typeOptions[0]
            },
            set(value) {
                this.form.type = value?.id || 'vacation'
            },
        },
        selectedScope: {
            get() {
                return this.scopeOptions.find(s => s.id === this.form.scope) || this.scopeOptions[0]
            },
            set(value) {
                const newScope = value?.id ?? 1.0
                this.form.scope = newScope
                // Half day (scope < 1) must be single day
                if (newScope < 1.0) {
                    this.form.endDate = new Date(this.form.startDate)
                }
            },
        },
        isSingleDay() {
            if (!this.form.startDate || !this.form.endDate) return false
            return formatDateISO(this.form.startDate) === formatDateISO(this.form.endDate)
        },
        // #625: stundenweise Krank nur fuer Einzeltag-Krank und nur wenn firmenweit erlaubt.
        showHourlySick() {
            return this.hourlySickEnabled && this.form.type === 'sick' && this.isSingleDay
        },
        showReleaseDuration() {
            return this.form.type === 'paid_release' && this.isSingleDay
        },
        durationValid() {
            return !this.form.releaseDuration.trim() || parseDuration(this.form.releaseDuration) !== null
        },
        // Feature aus: das Backend behält beim Bearbeiten die gespeicherten Krank-Stunden
        keepsStoredSickHours() {
            return !this.hourlySickEnabled && this.mode === 'edit'
                && this.absence?.absenceMinutes > 0
                && this.form.type === 'sick' && this.isSingleDay
        },
        storedSickHours() {
            return this.formatDays((this.absence?.absenceMinutes || 0) / 60)
        },
        // Der Server rechnet wie beim Speichern: Feiertage, Sondertage, Arbeitszeitmodell
        previewKey() {
            if (this.mode === 'view' || this.showHourlySick || this.showReleaseDuration || this.keepsStoredSickHours || !this.employeeId || !this.form.startDate || !this.form.endDate) return null
            return [this.employeeId, formatDateISO(this.form.startDate), formatDateISO(this.form.endDate), this.form.scope].join('|')
        },
        calculatedDays() {
            if (this.previewDays === null) return '–'
            return formatDaysLabel(this.previewDays)
        },
        formYear() {
            return this.form.startDate ? this.form.startDate.getFullYear() : null
        },
        needsOtherYearStats() {
            return this.mode !== 'view' && this.statsYear !== null && this.formYear !== null && this.formYear !== this.statsYear
        },
        otherStatsYear() {
            return this.needsOtherYearStats ? this.formYear : null
        },
        otherStatsKey() {
            return `${this.employeeId}:${this.otherStatsYear}`
        },
        quotaStats() {
            return this.needsOtherYearStats ? this.otherYearStats : this.vacationStats
        },
        quotaAvailable() {
            return quotaAvailableDays(this.quotaStats, this.mode === 'edit' ? this.absence : null)
        },
        showCertificateHint() {
            if (this.form.type !== 'sick' || !this.form.startDate || !this.form.endDate) return false
            return overlapsApprovedVacation(this.employeeAbsences, formatDateISO(this.form.startDate), formatDateISO(this.form.endDate))
        },
        showQuotaHint() {
            if (this.form.type !== 'vacation') return false
            if (!this.quotaStats) return false
            if (this.previewDays === null) return false
            return this.previewDays > this.quotaAvailable
        },
        isValid() {
            if (!this.form.type || !this.form.startDate || !this.form.endDate) return false
            if (this.showReleaseDuration && !this.durationValid) return false
            // Der Resturlaub-Hinweis blockiert nicht; die Quote prüft das Backend
            return formatDateISO(this.form.startDate) <= formatDateISO(this.form.endDate)
        },
        canEdit() {
            // Auch genehmigte Abwesenheiten können bearbeitet werden
            // (Backend validiert welche Tage geändert werden dürfen)
            return this.absence && this.absence.status !== 'cancelled' && !this.centralLocked && !this.startedLocked
        },
        canRemove() {
            // Ein einziger "Weg damit"-Button: alle aktiven Abwesenheiten
            // (Backend entscheidet intern, ob echtes Delete oder Cancel mit Audit-Trail)
            return this.absence && this.absence.status !== 'cancelled' && !this.centralLocked && !this.startedLocked
                && (!this.absence.hrOnly || this.canManageEmployees)
        },
        removeLabel() {
            if (!this.absence) return this.t('worktime', 'Entfernen')
            if (this.absence.status === 'approved' && !this.isDirectlyApprovedType(this.absence.type)) {
                return this.t('worktime', 'Stornieren')
            }
            return this.t('worktime', 'Löschen')
        },
    },
    watch: {
        otherStatsKey: {
            immediate: true,
            handler() {
                this.loadOtherYearStats()
            },
        },
        previewKey: {
            immediate: true,
            handler(key) {
                clearTimeout(this.previewTimer)
                this.previewRequest++
                this.previewDays = null
                if (key) {
                    this.previewTimer = setTimeout(this.fetchPreviewDays, PREVIEW_DEBOUNCE_MS)
                }
            },
        },
        absence: {
            immediate: true,
            handler(absence) {
                if (absence && this.mode === 'edit') {
                    this.loadAbsence(absence)
                }
            },
        },
        mode: {
            immediate: true,
            handler(mode) {
                if (mode === 'edit' && this.absence) {
                    this.loadAbsence(this.absence)
                } else if (mode === 'create') {
                    this.resetForm()
                }
            },
        },
    },
    beforeUnmount() {
        clearTimeout(this.previewTimer)
        this.previewRequest++
    },
    methods: {
        getStatusLabel,
        formatDuration,
        isDirectlyApprovedType(type) {
            return type === 'sick' || type === 'child_sick' || type === 'paid_release'
        },
        formatDays(days) {
            return days.toLocaleString(getLocale(), { maximumFractionDigits: 1 })
        },
        async loadOtherYearStats() {
            this.otherYearStats = null
            const year = this.otherStatsYear
            const key = this.otherStatsKey
            if (year === null || !this.employeeId) return
            try {
                const stats = await AbsenceService.getVacationStats(this.employeeId, year)
                if (key === this.otherStatsKey) {
                    this.otherYearStats = stats || null
                }
            } catch {
                this.otherYearStats = null
            }
        },
        async fetchPreviewDays() {
            const request = this.previewRequest
            let days
            try {
                const data = await AbsenceService.previewDays(
                    this.employeeId,
                    formatDateISO(this.form.startDate),
                    formatDateISO(this.form.endDate),
                    this.form.scope,
                )
                days = typeof data?.days === 'number' ? data.days : null
            } catch {
                days = null
            }
            if (request === this.previewRequest) {
                this.previewDays = days
            }
        },
        loadAbsence(absence) {
            this.form = {
                type: absence.type,
                startDate: parseISODate(absence.startDate),
                endDate: parseISODate(absence.endDate),
                note: absence.note || '',
                scope: absence.scope ?? 1.0,
                // #625: bestehende stundenweise Krank -> Stunden aus Minuten.
                absenceHours: absence.absenceMinutes ? absence.absenceMinutes / 60 : null,
                releaseDuration: absence.type === 'paid_release' && absence.absenceMinutes ? formatDuration(absence.absenceMinutes) : '',
            }
            // Existing absence already has an explicit end date -> don't auto-clobber it.
            this.endTouched = true
        },
        resetForm() {
            this.form = {
                type: 'vacation',
                startDate: parseISODate(getToday()),
                endDate: parseISODate(getToday()),
                note: '',
                scope: 1.0,
                absenceHours: null,
                releaseDuration: '',
            }
            // Fresh form: end date follows the start until the user picks one.
            this.endTouched = false
        },
        onStartDateChange() {
            // Half day (scope < 1) must always be a single day.
            if (this.form.scope < 1.0) {
                this.form.endDate = new Date(this.form.startDate)
                return
            }
            // Full day: the end date follows the start until the user sets it
            // explicitly, or whenever the start moves past the current end. This
            // prevents the phantom range that occurred when the end stayed on the
            // form default ("today") while the start was moved to an earlier day.
            if (!this.endTouched || formatDateISO(this.form.endDate) < formatDateISO(this.form.startDate)) {
                this.form.endDate = new Date(this.form.startDate)
            }
        },
        onEndDateChange() {
            if (this.form.scope < 1.0) {
                this.form.endDate = new Date(this.form.startDate)
                return
            }
            // User deliberately picked an end date -> stop auto-following the start.
            this.endTouched = true
        },
        onKeydown(event) {
            if (event.key === 'Enter' && this.isValid) {
                event.preventDefault()
                this.save()
            } else if (event.key === 'Escape') {
                event.preventDefault()
                this.$emit('cancel')
            }
        },
        save() {
            if (!this.isValid) return

            const data = {
                type: this.form.type,
                startDate: formatDateISO(this.form.startDate),
                endDate: formatDateISO(this.form.endDate),
                note: this.form.note || null,
                scope: this.form.scope,
            }

            // #625: stundenweise Krank -> Minuten mitsenden; scope bleibt 1.0.
            // Der Server ist Autoritaet (Gate, Typ, Einzeltag, Deckelung auf Tagessoll).
            if (this.showHourlySick && this.form.absenceHours > 0) {
                data.absenceMinutes = Math.round(this.form.absenceHours * 60)
                data.scope = 1.0
            }

            // Bezahlte Freistellung: Dauer als Minuten, leer = ganzer Tag. Der Server deckelt auf das Tagessoll.
            const releaseMinutes = this.showReleaseDuration ? parseDuration(this.form.releaseDuration) : null
            if (releaseMinutes !== null) {
                data.absenceMinutes = releaseMinutes
                data.scope = 1.0
            }

            this.$emit('save', {
                id: this.absence?.id,
                data,
                isCreate: this.mode === 'create',
            })
        },
    },
}
</script>

<style scoped>
tr {
    border-bottom: 1px solid var(--color-border);
}

tr td {
    padding: 14px 12px;
    font-size: 16px;
    border-bottom: 1px solid var(--color-border);
    /* Alle Zelltexte oben ausrichten — bei hohen Zeilen (lange Bemerkung) bleibt
       so alles bündig oben statt vertikal zentriert. */
    vertical-align: top;
}

tr.editing {
    background: var(--color-primary-element-light) !important;
}

tr.creating {
    background: var(--color-background-hover) !important;
}

/* Edit-/Create-Zeile: eine volle Breite spannende Zelle (#361). Steuerelemente
   brechen um, der Hinweis steht darunter über die volle Breite. */
.edit-cell {
    padding: 12px;
}

.edit-form {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.edit-fields {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
}

.edit-fields .field {
    min-width: 0;
}

/* Speichern/Abbrechen ans Ende der Steuerleiste schieben (wie zuvor rechts). */
.edit-fields .actions {
    margin-left: auto;
}

/* Bemerkungsfeld füllt den verbleibenden Platz, weicht aber auf schmaler
   Breite in die nächste Zeile aus (kein Überlauf). */
.edit-fields .note-field {
    flex: 1 1 14rem;
}

.edit-fields .note-field .note-input {
    width: 100%;
}

.date-cells {
    min-width: 16rem;
}

.date-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.date-separator {
    color: var(--color-text-maxcontrast);
}

.inline-input {
    width: 100%;
    padding: 0.375rem 0.5rem;
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius);
    background: var(--color-main-background);
}

.note-input {
    min-width: 10rem;
}

/* Bemerkung (Anzeige): kappt die Spaltenbreite und bricht lange Texte um,
   damit die Tabelle nicht über die Kachel hinauswächst (#275). */
.note-cell .note-text {
    display: inline-block;
    max-width: 22rem;
    white-space: normal;
    overflow-wrap: anywhere;
}

.inline-picker {
    width: 10rem;
}

.date-label {
    display: none;
}

.inline-picker--locked {
    opacity: 0.5;
}

.inline-select {
    min-width: 8rem;
}

.type-select {
    min-width: 6.5rem;
}

.days-cell {
    min-width: 11rem;
}

.scope-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.scope-select {
    min-width: 7rem;
}

.hours-input,
.duration-input {
    width: 5rem;
}

.duration-input--invalid {
    border-color: var(--color-error);
}

.days-value {
    font-weight: 500;
}

.actions {
    text-align: center;
}

.central-hint {
    color: var(--color-text-maxcontrast);
    font-size: var(--default-font-size);
}

.actions-buttons {
    display: inline-flex;
    justify-content: center;
    gap: 4px;
    white-space: nowrap;
}

/* Aktions-Icons nur bei Hover/Fokus zeigen — aber nur auf Geräten mit Hover.
   Touch/Mobile (kein Hover) zeigt sie weiterhin dauerhaft (Accessibility). */
@media (hover: hover) {
    .actions-buttons {
        opacity: 0;
        transition: opacity 0.1s;
    }

    tr:hover .actions-buttons,
    tr:focus-within .actions-buttons {
        opacity: 1;
    }

    /* Im aktiven Bearbeiten-/Anlegen-Modus muessen Speichern/Abbrechen
       dauerhaft sichtbar sein, nicht erst bei Hover. */
    tr.editing .actions-buttons {
        opacity: 1;
    }
}

.status-badge {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 0.85em;
}

.status-badge.pending {
    background: var(--color-warning-hover);
    color: var(--color-warning-text);
}

.status-badge.approved {
    background: var(--color-success-hover);
    color: var(--color-success-text);
}

.status-badge.rejected {
    background: var(--color-error-hover);
    color: var(--color-error-text);
}

.status-badge.cancelled {
    background: var(--color-background-dark);
    color: var(--color-text-maxcontrast);
}

/* Hinweise unter der Edit-Zeile: volle Breite, vollständig umgebrochen (#361). */
.edit-hint {
    margin: 0;
    font-size: 0.85em;
    color: var(--color-main-text);
    font-style: italic;
}

.quota-hint {
    margin: 0;
    font-size: 0.85em;
    color: var(--color-text-maxcontrast);
    font-weight: 500;
    overflow-wrap: anywhere;
}

/* KEIN display:flex auf dem <td>: eine Flex-Zelle ist nur so hoch wie ihr Text,
   wodurch der border-bottom in hohen Zeilen mittig zeichnet (Linie unter
   "Krankheit"). Normale Tabellenzelle + Dot inline. */
.type-label {
    display: inline-flex;
    align-items: baseline;
    gap: 8px;
}

.type-dot {
    display: inline-block;
    width: 10px;
    height: 10px;
    min-width: 10px;
    border-radius: 50%;
}

.type-dot.type-vacation { background-color: #0082c9; }
.type-dot.type-sick { background-color: #e74c3c; }
.type-dot.type-child_sick { background-color: #f39c12; }
.type-dot.type-special { background-color: #9b59b6; }
.type-dot.type-training { background-color: #2ecc71; }
.type-dot.type-unpaid { background-color: #34495e; }
.type-dot.type-compensatory { background-color: #1abc9c; }
.type-dot.type-company_closure { background-color: #4a7dbd; }
.type-dot.type-paid_release { background-color: #5a6fc0; }

.note-inline {
    display: none;
    color: var(--color-text-maxcontrast);
    overflow-wrap: anywhere;
}

@container wt-fit (min-width: 540px) and (max-width: 719px) {
    tr td:not(.edit-cell) {
        padding-inline: 6px;
    }

    tr td.note-cell {
        display: none;
    }

    .note-inline {
        display: block;
    }

    tr td:first-child:not(.edit-cell) {
        min-width: 9rem;
    }
}

@container wt-fit (max-width: 539px) {
    .wt-fit .wt-fit-table tbody td.edit-cell {
        padding: 12px;
    }

    .scope-row .scope-select.v-select {
        flex: 1;
        min-width: 0;
    }

    .days-value {
        flex: none;
        white-space: nowrap;
    }

    .edit-fields .field {
        flex: 1 1 100%;
    }

    .date-row {
        display: grid;
        grid-template-columns: max-content minmax(0, 1fr);
    }

    .date-separator {
        display: none;
    }

    .date-label {
        display: inline;
    }

    .date-cells,
    .inline-select {
        min-width: 0;
    }

    .inline-picker,
    .inline-select {
        width: 100%;
    }

    .edit-fields .actions-buttons {
        display: flex;
    }

    .edit-fields .actions-buttons > * {
        flex: 1;
    }
}
</style>

