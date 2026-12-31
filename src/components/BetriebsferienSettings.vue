<template>
    <div class="betriebsferien">
        <div class="bf-form">
            <div class="form-row">
                <div class="form-group">
                    <label>{{ t('worktime', 'Von') }}</label>
                    <NcDateTimePicker v-model="form.startDate" :aria-label="t('worktime', 'Von')" clearable type="date" format="dd.MM.yyyy" />
                </div>
                <div class="form-group">
                    <label>{{ t('worktime', 'Bis') }}</label>
                    <NcDateTimePicker v-model="form.endDate" :aria-label="t('worktime', 'Bis')" clearable type="date" format="dd.MM.yyyy" />
                </div>
            </div>

            <div class="form-group">
                <label>{{ t('worktime', 'Für wen') }}</label>
                <NcCheckboxRadioSwitch v-model="form.target" value="all" name="bf-target" type="radio">
                    {{ t('worktime', 'Alle aktiven Mitarbeiter') }}
                </NcCheckboxRadioSwitch>
                <NcCheckboxRadioSwitch v-model="form.target" value="selected" name="bf-target" type="radio">
                    {{ t('worktime', 'Ausgewählte Mitarbeiter') }}
                </NcCheckboxRadioSwitch>
                <NcCheckboxRadioSwitch v-model="form.target" value="department" name="bf-target" type="radio">
                    {{ t('worktime', 'Nach Abteilung') }}
                </NcCheckboxRadioSwitch>
            </div>

            <div v-if="form.target === 'department'" class="bf-select">
                <p v-if="!departments.length" class="help-text">
                    {{ t('worktime', 'Keine Abteilungen vorhanden.') }}
                </p>
                <div v-else class="bf-employees bf-departments">
                    <NcCheckboxRadioSwitch v-for="d in departments" :key="d.id"
                        v-model="selectedDepartmentIds" :value="String(d.id)" name="bf-dept">
                        {{ d.name }} ({{ departmentMemberCount(d.id) }})
                    </NcCheckboxRadioSwitch>
                </div>
                <p class="bf-selected-count">
                    {{ t('worktime', '{count} Mitarbeiter ausgewählt', { count: departmentEmployeeIds.length }) }}
                </p>
                <p class="help-text">
                    {{ t('worktime', 'Die Abteilung wird einmalig beim Eintragen aufgelöst. Später zugeordnete Mitarbeiter kommen nicht automatisch dazu.') }}
                </p>
            </div>

            <div v-if="form.target === 'selected'" class="bf-select">
                <input v-model="employeeFilter" type="text" class="input-field bf-filter"
                    :placeholder="t('worktime', 'Mitarbeiter suchen …')">
                <p class="bf-selected-count">
                    {{ t('worktime', '{count} ausgewählt', { count: selectedEmployeeIds.length }) }}
                </p>
                <div class="bf-employees">
                    <NcCheckboxRadioSwitch v-for="emp in filteredEmployees" :key="emp.id"
                        v-model="selectedEmployeeIds" :value="String(emp.id)" name="bf-emp">
                        {{ emp.firstName }} {{ emp.lastName }}
                    </NcCheckboxRadioSwitch>
                    <p v-if="!filteredEmployees.length" class="help-text">
                        {{ t('worktime', 'Kein Mitarbeiter gefunden.') }}
                    </p>
                </div>
            </div>

            <div class="form-group">
                <label>{{ t('worktime', 'Wenn der Resturlaub nicht reicht') }}</label>
                <NcCheckboxRadioSwitch v-for="opt in overageOptions" :key="opt.value"
                    v-model="form.overageHandling" :value="opt.value" name="bf-overage" type="radio">
                    {{ opt.label }}
                </NcCheckboxRadioSwitch>
            </div>

            <div class="form-group">
                <label for="bf-note">{{ t('worktime', 'Bemerkung') }}</label>
                <input id="bf-note" v-model="form.note" type="text" class="input-field"
                    :placeholder="t('worktime', 'z. B. Betriebsferien Weihnachten')">
            </div>

            <p class="help-text">
                {{ t('worktime', 'Mitarbeiter mit bereits erfassten Zeiten im Zeitraum werden nicht gebucht, sondern dir aufgelistet.') }}
            </p>

            <NcButton variant="primary" :disabled="!canSubmit || saving" @click="submit">
                {{ t('worktime', 'Betriebsferien eintragen') }}
            </NcButton>
        </div>

        <div v-if="result" class="bf-result">
            <NcNoteCard type="success">
                {{ t('worktime', '{count} Mitarbeiter eingetragen.', { count: result.booked.length }) }}
            </NcNoteCard>
            <NcNoteCard v-if="bookedWithOverage.length" type="info">
                <strong>{{ t('worktime', 'Resturlaub reichte nicht – aufgeteilt gebucht:') }}</strong>
                <ul class="bf-skipped">
                    <li v-for="b in bookedWithOverage" :key="b.employeeId">
                        {{ overageSplitLabel(b) }}
                    </li>
                </ul>
            </NcNoteCard>
            <NcNoteCard v-if="bookedWithSkippedDays.length" type="info">
                <strong>{{ t('worktime', 'Teilweise gebucht – bereits eigene Abwesenheit im Zeitraum:') }}</strong>
                <ul class="bf-skipped">
                    <li v-for="b in bookedWithSkippedDays" :key="b.employeeId">
                        {{ skippedDaysLabel(b) }}
                    </li>
                </ul>
            </NcNoteCard>
            <NcNoteCard v-if="result.skipped.length" type="warning">
                <strong>{{ t('worktime', 'Nicht gebucht – bitte einzeln klären:') }}</strong>
                <ul class="bf-skipped">
                    <li v-for="s in result.skipped" :key="s.employeeId">
                        {{ s.name }} – {{ reasonLabel(s.reason) }}
                    </li>
                </ul>
            </NcNoteCard>
        </div>

        <div class="bf-existing">
            <h4>{{ t('worktime', 'Eingetragene Betriebsferien') }}</h4>
            <p v-if="!groups.length" class="help-text">
                {{ t('worktime', 'Noch keine Betriebsferien eingetragen.') }}
            </p>
            <div v-else class="wt-fit">
            <table class="bf-table wt-fit-table">
                <thead>
                    <tr>
                        <th>{{ t('worktime', 'Zeitraum') }}</th>
                        <th>{{ t('worktime', 'Bemerkung') }}</th>
                        <th>{{ t('worktime', 'Mitarbeiter') }}</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    <template v-for="g in groups" :key="g.key">
                        <tr>
                            <td>{{ g.label }}</td>
                            <td :data-label="t('worktime', 'Bemerkung')">{{ g.note || '–' }}</td>
                            <td :data-label="t('worktime', 'Mitarbeiter')">
                                {{ g.count }}
                                <span class="bf-names">{{ g.members.map(m => m.name).join(', ') }}</span>
                            </td>
                            <td class="bf-actions wt-fit-actions">
                                <NcButton v-if="g.group" variant="tertiary" @click="toggleEdit(g)">
                                    {{ t('worktime', 'Bearbeiten') }}
                                </NcButton>
                                <NcButton variant="tertiary" @click="remove(g)">
                                    {{ t('worktime', 'Entfernen') }}
                                </NcButton>
                            </td>
                        </tr>
                        <tr v-if="g.group && editingKey === g.key" class="bf-edit">
                            <td colspan="4">
                                <ul class="bf-members">
                                    <li v-for="m in g.members" :key="m.id" :data-member="m.id">
                                        {{ m.name }}
                                        <NcButton variant="tertiary" :disabled="busy" @click="removeMember(g, m)">
                                            {{ t('worktime', 'Aus Block entfernen') }}
                                        </NcButton>
                                    </li>
                                </ul>
                                <div class="bf-add">
                                    <label>{{ t('worktime', 'Mitarbeiter hinzufügen') }}</label>
                                    <div class="form-row">
                                        <div class="form-group">
                                            <label>{{ t('worktime', 'Von') }}</label>
                                            <NcDateTimePicker v-model="addForm.startDate" :aria-label="t('worktime', 'Von')" type="date" format="dd.MM.yyyy" />
                                        </div>
                                        <div class="form-group">
                                            <label>{{ t('worktime', 'Bis') }}</label>
                                            <NcDateTimePicker v-model="addForm.endDate" :aria-label="t('worktime', 'Bis')" type="date" format="dd.MM.yyyy" />
                                        </div>
                                    </div>
                                    <p v-if="!addableEmployees(g).length" class="help-text">
                                        {{ t('worktime', 'Alle aktiven Mitarbeiter sind bereits im Block.') }}
                                    </p>
                                    <div v-else class="bf-employees">
                                        <NcCheckboxRadioSwitch v-for="emp in addableEmployees(g)" :key="emp.id"
                                            v-model="addIds" :value="String(emp.id)" name="bf-add-emp">
                                            {{ emp.firstName }} {{ emp.lastName }}
                                        </NcCheckboxRadioSwitch>
                                    </div>
                                    <label>{{ t('worktime', 'Wenn der Resturlaub nicht reicht') }}</label>
                                    <NcCheckboxRadioSwitch v-for="opt in overageOptions" :key="opt.value"
                                        v-model="addOverage" :value="opt.value" name="bf-add-overage" type="radio">
                                        {{ opt.label }}
                                    </NcCheckboxRadioSwitch>
                                    <NcButton variant="primary" :disabled="!addIds.length || !addForm.startDate || !addForm.endDate || busy" @click="addMembers(g)">
                                        {{ t('worktime', 'Hinzufügen') }}
                                    </NcButton>
                                </div>
                            </td>
                        </tr>
                    </template>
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
import { showSuccess } from '@nextcloud/dialogs'
import { showErrorMessage } from '../utils/errorHandler.js'

export default {
    name: 'BetriebsferienSettings',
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
                target: 'all',
                overageHandling: 'skip',
                note: '',
            },
            selectedEmployeeIds: [],
            employeeFilter: '',
            saving: false,
            result: null,
            resultOverageHandling: 'skip',
            central: [],
            departments: [],
            selectedDepartmentIds: [],
            editingKey: null,
            addIds: [],
            addOverage: 'skip',
            addForm: { startDate: null, endDate: null },
            busy: false,
        }
    },
    computed: {
        activeEmployees() {
            return this.employees.filter(e => e.isActive)
        },
        overageOptions() {
            // #15 Stufe 2: bewusste Admin-Auswahl, keine Rechtswertung durch die App.
            // Die Konsequenz der gewählten Option erklärt die Warnbox darunter.
            return [
                { value: 'skip', label: this.t('worktime', 'Nicht buchen, nur auflisten') },
                { value: 'closure', label: this.t('worktime', 'Bezahlte Freistellung (Betriebsschließung)') },
                { value: 'compensatory', label: this.t('worktime', 'Freizeitausgleich') },
                { value: 'negative', label: this.t('worktime', 'Urlaub ins Minus') },
            ]
        },
        bookedWithOverage() {
            if (!this.result || !this.result.booked) return []
            return this.result.booked.filter(b => (b.overageDays || 0) > 0)
        },
        bookedWithSkippedDays() {
            if (!this.result || !this.result.booked) return []
            return this.result.booked.filter(b => (b.skippedDays || 0) > 0)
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
        canSubmit() {
            if (!this.form.startDate || !this.form.endDate) return false
            if (this.form.target === 'selected' && this.selectedEmployeeIds.length === 0) return false
            if (this.form.target === 'department' && this.departmentEmployeeIds.length === 0) return false
            return true
        },
        groups() {
            // #15 Stufe 2: Einträge eines Vorgangs hängen an der centralGroup
            // (Split-Einträge haben unterschiedliche Teilzeiträume). Fallback für
            // Alt-Einträge ohne Gruppe: exakter Zeitraum + Bemerkung.
            const map = {}
            this.central.forEach(a => {
                const key = a.centralGroup || `${a.startDate}|${a.endDate}|${a.note || ''}`
                if (!map[key]) {
                    map[key] = {
                        key,
                        group: a.centralGroup || null,
                        startDate: a.startDate,
                        endDate: a.endDate,
                        note: a.note || '',
                        employeeIds: new Set(),
                    }
                }
                const g = map[key]
                if (a.startDate < g.startDate) g.startDate = a.startDate
                if (a.endDate > g.endDate) g.endDate = a.endDate
                if (!g.note && a.note) g.note = a.note
                g.employeeIds.add(a.employeeId)
            })
            return Object.values(map)
                .map(g => ({
                    ...g,
                    count: g.employeeIds.size,
                    members: [...g.employeeIds].map(id => ({ id, name: this.employeeName(id) }))
                        .sort((a, b) => a.name.localeCompare(b.name)),
                    label: this.rangeLabel(g.startDate, g.endDate),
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
            this.central = (await AbsenceService.getCentralAbsences()) || []
        },
        async loadDepartments() {
            this.departments = (await DepartmentService.getActive()) || []
        },
        employeeName(id) {
            const emp = this.employees.find(e => e.id === id)
            return emp ? `${emp.firstName} ${emp.lastName}` : `#${id}`
        },
        departmentMemberCount(departmentId) {
            return this.activeEmployees.filter(e => e.departmentId === departmentId).length
        },
        addableEmployees(group) {
            return this.activeEmployees.filter(e => !group.employeeIds.has(e.id))
        },
        toggleEdit(group) {
            this.editingKey = this.editingKey === group.key ? null : group.key
            this.addIds = []
            this.addOverage = 'skip'
            this.addForm = { startDate: this.isoToDate(group.startDate), endDate: this.isoToDate(group.endDate) }
        },
        isoToDate(iso) {
            const [y, m, d] = iso.split('-').map(Number)
            return new Date(y, m - 1, d)
        },
        async removeMember(group, member) {
            this.busy = true
            try {
                await AbsenceService.removeCompanyVacationEmployee(group.group, member.id)
                showSuccess(this.t('worktime', '{name} aus den Betriebsferien entfernt.', { name: member.name }))
                await this.load()
            } catch (error) {
                showErrorMessage(error.message || this.t('worktime', 'Fehler beim Entfernen'))
            } finally {
                this.busy = false
            }
        },
        async addMembers(group) {
            this.busy = true
            this.result = null
            try {
                const payload = {
                    employeeIds: this.addIds.map(Number),
                    startDate: formatDateISO(this.addForm.startDate),
                    endDate: formatDateISO(this.addForm.endDate),
                    overageHandling: this.addOverage,
                }
                this.result = await AbsenceService.addCompanyVacationEmployees(group.group, payload)
                this.resultOverageHandling = payload.overageHandling
                this.addIds = []
                showSuccess(this.t('worktime', 'Mitarbeiter hinzugefügt.'))
                await this.load()
            } catch (error) {
                showErrorMessage(error.message || this.t('worktime', 'Fehler beim Eintragen'))
            } finally {
                this.busy = false
            }
        },
        rangeLabel(start, end) {
            const de = s => s.split('-').reverse().join('.')
            return start === end ? de(start) : `${de(start)} – ${de(end)}`
        },
        reasonLabel(reason) {
            if (reason === 'insufficient_vacation') return this.t('worktime', 'nicht genug Resturlaub')
            if (reason === 'time_entry_conflict') return this.t('worktime', 'Zeiteinträge im Zeitraum vorhanden')
            if (reason === 'already_in_block') return this.t('worktime', 'bereits in diesen Betriebsferien')
            if (reason === 'absence_conflict') return this.t('worktime', 'bereits eigene Abwesenheit im gesamten Zeitraum')
            return reason
        },
        submitEmployeeIds() {
            if (this.form.target === 'selected') return this.selectedEmployeeIds.map(Number)
            if (this.form.target === 'department') return this.departmentEmployeeIds
            return null
        },
        async submit() {
            this.saving = true
            this.result = null
            try {
                const payload = {
                    startDate: formatDateISO(this.form.startDate),
                    endDate: formatDateISO(this.form.endDate),
                    employeeIds: this.submitEmployeeIds(),
                    note: this.form.note || null,
                    overageHandling: this.form.overageHandling,
                }
                this.result = await AbsenceService.createCompanyVacation(payload)
                this.resultOverageHandling = payload.overageHandling
                showSuccess(this.t('worktime', 'Betriebsferien eingetragen.'))
                await this.load()
            } catch (error) {
                showErrorMessage(error.message || this.t('worktime', 'Fehler beim Eintragen'))
            } finally {
                this.saving = false
            }
        },
        overageSplitLabel(b) {
            const overageName = this.resultOverageHandling === 'compensatory'
                ? this.t('worktime', 'Freizeitausgleich')
                : this.t('worktime', 'Betriebsschließung')
            return this.t('worktime', '{name} – {vacation} Tage Urlaub + {overage} Tage {type}', {
                name: b.name,
                vacation: b.vacationDays,
                overage: b.overageDays,
                type: overageName,
            })
        },
        skippedDaysLabel(b) {
            return this.t('worktime', '{name} – {booked} Tage gebucht, {skipped} Tage bereits abwesend', {
                name: b.name,
                booked: b.days,
                skipped: b.skippedDays,
            })
        },
        async remove(group) {
            try {
                await AbsenceService.deleteCompanyVacation(group.startDate, group.endDate, group.group)
                showSuccess(this.t('worktime', 'Betriebsferien entfernt.'))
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
.bf-form {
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
.bf-select {
    display: flex;
    flex-direction: column;
    gap: 6px;
}
.bf-filter {
    max-width: 400px;
}
.bf-selected-count {
    margin: 0;
    color: var(--color-text-maxcontrast);
    font-size: 0.9em;
}
.bf-employees {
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
.bf-result {
    margin-top: 16px;
    max-width: 640px;
}
.bf-skipped {
    margin: 4px 0 0 16px;
    list-style: disc;
}
.bf-existing {
    margin-top: 24px;
}
.bf-table {
    width: 100%;
    max-width: 720px;
    border-collapse: collapse;
}
.bf-table th,
.bf-table td {
    text-align: left;
    padding: 6px 8px;
    border-bottom: 1px solid var(--color-border);
}
.bf-actions {
    text-align: right;
}
.bf-names {
    display: block;
    color: var(--color-text-maxcontrast);
    font-size: 0.9em;
}
.bf-members {
    list-style: none;
    margin: 0 0 12px;
    padding: 0;
}
.bf-members li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
}
.bf-add {
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-width: 480px;
}
.bf-add label {
    font-weight: bold;
}
.help-text {
    color: var(--color-text-maxcontrast);
}
</style>
