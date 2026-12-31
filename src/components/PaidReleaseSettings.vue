<template>
    <div class="paid-release">
        <div class="pr-form">
            <div class="form-row">
                <div class="form-group">
                    <label>{{ t('worktime', 'Von') }}</label>
                    <NcDateTimePicker v-model="form.startDate" :aria-label="t('worktime', 'Von')" type="date" format="dd.MM.yyyy" @update:model-value="onStartChange" />
                </div>
                <div class="form-group">
                    <label>{{ t('worktime', 'Bis') }}</label>
                    <NcDateTimePicker v-model="form.endDate" :aria-label="t('worktime', 'Bis')" type="date" format="dd.MM.yyyy" />
                </div>
            </div>

            <div class="form-group">
                <label>{{ t('worktime', 'Umfang') }}</label>
                <NcCheckboxRadioSwitch v-model="form.mode" value="whole" name="pr-mode" type="radio">
                    {{ t('worktime', 'Ganzer Tag') }}
                </NcCheckboxRadioSwitch>
                <NcCheckboxRadioSwitch v-model="form.mode" value="duration" name="pr-mode" type="radio">
                    {{ t('worktime', 'Dauer in Stunden und Minuten (nur ein einzelner Tag)') }}
                </NcCheckboxRadioSwitch>
                <p v-if="form.mode === 'duration' && form.startDate && form.endDate && !isSingleDay" class="help-text">
                    {{ t('worktime', 'Eine Dauer gilt nur für einen einzelnen Tag. Von und Bis müssen dasselbe Datum haben.') }}
                </p>
                <input v-if="form.mode === 'duration'" v-model="form.duration" type="text" inputmode="numeric"
                    class="input-field pr-duration" :class="{ 'pr-invalid': form.duration && minutes === null }"
                    :aria-label="t('worktime', 'Dauer')" :placeholder="t('worktime', 'h:mm, z. B. 2:15')">
            </div>

            <div class="form-group">
                <label>{{ t('worktime', 'Für wen') }}</label>
                <NcCheckboxRadioSwitch v-model="form.target" value="all" name="pr-target" type="radio">
                    {{ t('worktime', 'Alle aktiven Mitarbeiter') }}
                </NcCheckboxRadioSwitch>
                <NcCheckboxRadioSwitch v-model="form.target" value="selected" name="pr-target" type="radio">
                    {{ t('worktime', 'Ausgewählte Mitarbeiter') }}
                </NcCheckboxRadioSwitch>
                <NcCheckboxRadioSwitch v-model="form.target" value="department" name="pr-target" type="radio">
                    {{ t('worktime', 'Nach Abteilung') }}
                </NcCheckboxRadioSwitch>
            </div>

            <div v-if="form.target === 'department'" class="pr-select">
                <p v-if="!departments.length" class="help-text">
                    {{ t('worktime', 'Keine Abteilungen vorhanden.') }}
                </p>
                <div v-else class="pr-employees pr-departments">
                    <NcCheckboxRadioSwitch v-for="d in departments" :key="d.id"
                        v-model="selectedDepartmentIds" :value="String(d.id)" name="pr-dept">
                        {{ d.name }} ({{ departmentMemberCount(d.id) }})
                    </NcCheckboxRadioSwitch>
                </div>
                <p class="pr-selected-count">
                    {{ t('worktime', '{count} Mitarbeiter ausgewählt', { count: departmentEmployeeIds.length }) }}
                </p>
                <p class="help-text">
                    {{ t('worktime', 'Die Abteilung wird einmalig beim Eintragen aufgelöst. Später zugeordnete Mitarbeiter kommen nicht automatisch dazu.') }}
                </p>
            </div>

            <div v-if="form.target === 'selected'" class="pr-select">
                <input v-model="employeeFilter" type="text" class="input-field pr-filter"
                    :placeholder="t('worktime', 'Mitarbeiter suchen …')">
                <p class="pr-selected-count">
                    {{ t('worktime', '{count} ausgewählt', { count: selectedEmployeeIds.length }) }}
                </p>
                <div class="pr-employees">
                    <NcCheckboxRadioSwitch v-for="emp in filteredEmployees" :key="emp.id"
                        v-model="selectedEmployeeIds" :value="String(emp.id)" name="pr-emp">
                        {{ emp.firstName }} {{ emp.lastName }}
                    </NcCheckboxRadioSwitch>
                    <p v-if="!filteredEmployees.length" class="help-text">
                        {{ t('worktime', 'Kein Mitarbeiter gefunden.') }}
                    </p>
                </div>
            </div>

            <div class="form-group">
                <label for="pr-note">{{ t('worktime', 'Bemerkung') }}</label>
                <input id="pr-note" v-model="form.note" type="text" class="input-field"
                    :placeholder="t('worktime', 'z. B. Betriebsfest')">
            </div>

            <p class="help-text">
                {{ t('worktime', 'Die Freistellung zählt als Arbeitszeit und zieht weder Urlaub noch Überstunden ab. Stundenweise Freistellung füllt höchstens bis zum Tagessoll auf. Mitarbeiter mit einer Abwesenheit im Zeitraum werden nicht gebucht, sondern dir aufgelistet.') }}
            </p>

            <NcButton variant="primary" :disabled="!canSubmit || saving" @click="submit">
                {{ t('worktime', 'Freistellung eintragen') }}
            </NcButton>
        </div>

        <div v-if="result" class="pr-result">
            <NcNoteCard type="success">
                {{ t('worktime', '{count} Mitarbeiter eingetragen.', { count: result.booked.length }) }}
            </NcNoteCard>
            <NcNoteCard v-if="result.skipped.length" type="warning">
                <strong>{{ t('worktime', 'Nicht gebucht – bitte einzeln klären:') }}</strong>
                <ul class="pr-skipped">
                    <li v-for="s in result.skipped" :key="s.employeeId">
                        {{ s.name }} – {{ reasonLabel(s.reason) }}
                    </li>
                </ul>
            </NcNoteCard>
        </div>

        <NcNoteCard v-if="notRemoved.length" type="warning">
            <strong>{{ t('worktime', 'Nicht entfernt – bitte einzeln klären:') }}</strong>
            <ul class="pr-skipped">
                <li v-for="s in notRemoved" :key="s.employeeId">
                    {{ s.name }} – {{ reasonLabel(s.reason) }}
                </li>
            </ul>
        </NcNoteCard>

        <div class="pr-existing">
            <h4>{{ t('worktime', 'Eingetragene Freistellungen') }}</h4>
            <p v-if="!groups.length" class="help-text">
                {{ t('worktime', 'Noch keine Freistellung für mehrere Mitarbeiter eingetragen.') }}
            </p>
            <div v-else class="wt-fit">
            <table class="pr-table wt-fit-table">
                <thead>
                    <tr>
                        <th>{{ t('worktime', 'Zeitraum') }}</th>
                        <th>{{ t('worktime', 'Umfang') }}</th>
                        <th>{{ t('worktime', 'Bemerkung') }}</th>
                        <th>{{ t('worktime', 'Mitarbeiter') }}</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="g in groups" :key="g.group">
                        <td>{{ g.label }}</td>
                        <td :data-label="t('worktime', 'Umfang')">{{ g.scopeLabel }}</td>
                        <td :data-label="t('worktime', 'Bemerkung')">{{ g.note || '–' }}</td>
                        <td :data-label="t('worktime', 'Mitarbeiter')">{{ g.count }}</td>
                        <td class="pr-actions wt-fit-actions">
                            <NcButton variant="tertiary" @click="remove(g)">
                                {{ t('worktime', 'Entfernen') }}
                            </NcButton>
                        </td>
                    </tr>
                </tbody>
            </table>
            </div>
        </div>
    </div>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import NcDateTimePicker from '@nextcloud/vue/components/NcDateTimePicker'
import NcCheckboxRadioSwitch from '@nextcloud/vue/components/NcCheckboxRadioSwitch'
import NcNoteCard from '@nextcloud/vue/components/NcNoteCard'
import AbsenceService from '../services/AbsenceService.js'
import DepartmentService from '../services/DepartmentService.js'
import { formatDateISO } from '../utils/dateUtils.js'
import { formatDuration, parseDuration } from '../utils/duration.js'
import { showSuccess } from '@nextcloud/dialogs'
import { showErrorMessage } from '../utils/errorHandler.js'

export default {
    name: 'PaidReleaseSettings',
    components: {
        NcButton,
        NcDateTimePicker,
        NcCheckboxRadioSwitch,
        NcNoteCard,
    },
    props: {
        employees: {
            type: Array,
            default: () => [],
        },
    },
    data() {
        return {
            form: {
                startDate: null,
                endDate: null,
                mode: 'whole',
                duration: '',
                target: 'all',
                note: '',
            },
            selectedEmployeeIds: [],
            departments: [],
            selectedDepartmentIds: [],
            employeeFilter: '',
            saving: false,
            result: null,
            notRemoved: [],
            entries: [],
        }
    },
    computed: {
        activeEmployees() {
            return this.employees.filter(e => e.isActive)
        },
        filteredEmployees() {
            const q = this.employeeFilter.trim().toLowerCase()
            if (!q) return this.activeEmployees
            return this.activeEmployees.filter(e =>
                `${e.firstName} ${e.lastName}`.toLowerCase().includes(q))
        },
        departmentEmployeeIds() {
            const ids = new Set(this.selectedDepartmentIds.map(Number))
            return this.activeEmployees.filter(e => ids.has(e.departmentId)).map(e => e.id)
        },
        targetEmployeeIds() {
            if (this.form.target === 'selected') return this.selectedEmployeeIds.map(Number)
            if (this.form.target === 'department') return this.departmentEmployeeIds
            return null
        },
        isSingleDay() {
            return !!this.form.startDate && !!this.form.endDate
                && formatDateISO(this.form.startDate) === formatDateISO(this.form.endDate)
        },
        minutes() {
            return this.form.mode === 'duration' ? parseDuration(this.form.duration) : null
        },
        canSubmit() {
            if (!this.form.startDate || !this.form.endDate) return false
            if (formatDateISO(this.form.startDate) > formatDateISO(this.form.endDate)) return false
            if (this.form.mode === 'duration' && (this.minutes === null || !this.isSingleDay)) return false
            if (this.form.target === 'selected' && this.selectedEmployeeIds.length === 0) return false
            if (this.form.target === 'department' && this.departmentEmployeeIds.length === 0) return false
            return true
        },
        groups() {
            const map = {}
            this.entries.filter(a => a.centralGroup).forEach(a => {
                const g = map[a.centralGroup] ??= {
                    group: a.centralGroup,
                    startDate: a.startDate,
                    endDate: a.endDate,
                    minutes: a.absenceMinutes,
                    note: a.note || '',
                    employeeIds: new Set(),
                }
                g.employeeIds.add(a.employeeId)
            })
            return Object.values(map)
                .map(g => ({
                    ...g,
                    count: g.employeeIds.size,
                    label: this.rangeLabel(g.startDate, g.endDate),
                    scopeLabel: g.minutes ? this.t('worktime', '{duration} Std.', { duration: formatDuration(g.minutes) }) : this.t('worktime', 'Ganzer Tag'),
                }))
                .sort((a, b) => b.startDate.localeCompare(a.startDate))
        },
    },
    mounted() {
        this.load()
        this.loadDepartments()
    },
    methods: {
        async load() {
            this.entries = (await AbsenceService.getPaidReleases()) || []
        },
        async loadDepartments() {
            this.departments = (await DepartmentService.getActive()) || []
        },
        departmentMemberCount(departmentId) {
            return this.activeEmployees.filter(e => e.departmentId === departmentId).length
        },
        onStartChange() {
            if (!this.form.endDate || formatDateISO(this.form.endDate) < formatDateISO(this.form.startDate)) {
                this.form.endDate = new Date(this.form.startDate)
            }
        },
        rangeLabel(start, end) {
            const de = s => s.split('-').reverse().join('.')
            return start === end ? de(start) : `${de(start)} – ${de(end)}`
        },
        reasonLabel(reason) {
            const labels = {
                absence_conflict: this.t('worktime', 'bereits eine Abwesenheit im Zeitraum'),
                time_entry_conflict: this.t('worktime', 'Zeiteinträge im Zeitraum vorhanden'),
                no_working_day: this.t('worktime', 'kein Arbeitstag oder Feiertag'),
                month_closed: this.t('worktime', 'Monat abgeschlossen oder eingereicht'),
                active_punch: this.t('worktime', 'laufende Stempelung'),
                resting: this.t('worktime', 'ruhendes Arbeitsverhältnis'),
            }
            return labels[reason] || reason
        },
        async submit() {
            if (!this.canSubmit) return
            this.saving = true
            this.result = null
            this.notRemoved = []
            try {
                this.result = await AbsenceService.createPaidRelease({
                    startDate: formatDateISO(this.form.startDate),
                    endDate: formatDateISO(this.form.endDate),
                    absenceMinutes: this.minutes,
                    employeeIds: this.targetEmployeeIds,
                    note: this.form.note || null,
                })
                showSuccess(this.t('worktime', 'Freistellung eingetragen.'))
                await this.load()
            } catch (error) {
                showErrorMessage(error.message || this.t('worktime', 'Fehler beim Eintragen'))
            } finally {
                this.saving = false
            }
        },
        async remove(group) {
            try {
                const outcome = await AbsenceService.deletePaidRelease(group.group)
                this.notRemoved = outcome?.skipped ?? []
                if (outcome?.removed > 0 || !this.notRemoved.length) {
                    showSuccess(this.t('worktime', 'Freistellung entfernt.'))
                }
                this.result = null
                await this.load()
            } catch (error) {
                showErrorMessage(error.message || this.t('worktime', 'Fehler beim Entfernen'))
            }
        },
    },
}
</script>

<style scoped>
.pr-form {
    max-width: 640px;
    display: flex;
    flex-direction: column;
    gap: 12px;
}
.form-row {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
}
.form-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
}
.form-group label {
    font-weight: bold;
}
.pr-select {
    display: flex;
    flex-direction: column;
    gap: 6px;
}
.pr-filter {
    max-width: 400px;
}
.pr-duration {
    max-width: 10rem;
}
.pr-invalid {
    border-color: var(--color-error);
}
.pr-selected-count {
    margin: 0;
    color: var(--color-text-maxcontrast);
    font-size: 0.9em;
}
.pr-employees {
    max-height: 240px;
    overflow-y: auto;
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius);
    padding: 8px 12px;
}
.input-field {
    width: 100%;
    max-width: 400px;
}
.pr-result {
    margin-top: 16px;
    max-width: 640px;
}
.pr-skipped {
    margin: 4px 0 0 16px;
    list-style: disc;
}
.pr-existing {
    margin-top: 24px;
}
.pr-table {
    width: 100%;
    max-width: 720px;
    border-collapse: collapse;
}
.pr-table th,
.pr-table td {
    text-align: left;
    padding: 6px 8px;
    border-bottom: 1px solid var(--color-border);
}
.pr-actions {
    text-align: right;
}
.help-text {
    color: var(--color-text-maxcontrast);
}
</style>
