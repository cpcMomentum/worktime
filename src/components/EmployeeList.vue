<template>
    <div class="employee-list">
        <div v-if="hasDepartments && employees.length > 0" class="list-filter">
            <label for="employeeDeptFilter">{{ t('worktime', 'Abteilung') }}</label>
            <NcSelect label-outside input-id="employeeDeptFilter"
                v-model="selectedFilterDepartment"
                :options="departmentFilterOptions"
                :placeholder="t('worktime', 'Alle Abteilungen')"
                label="label"
                class="dept-filter-select" />
        </div>

        <div v-if="employees.length > 0" class="wt-fit">
        <table class="employees-table wt-fit-table">
            <thead>
                <tr>
                    <th>{{ t('worktime', 'Name') }}</th>
                    <th class="text-right">{{ t('worktime', 'Wochenstd.') }}</th>
                    <th class="text-right">{{ t('worktime', 'Urlaubstage') }}</th>
                    <th>{{ t('worktime', 'Status') }}</th>
                    <th class="actions-col">{{ t('worktime', 'Aktionen') }}</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="employee in filteredEmployees" :key="employee.id">
                    <td>
                        <strong>{{ employee.fullName }}</strong>
                        <div v-if="employee.email" class="employee-details">{{ employee.email }}</div>
                        <div class="employee-details">{{ employeeDetails(employee) }}</div>
                    </td>
                    <td class="text-right" :data-label="t('worktime', 'Wochenstd.')">{{ formatContractHours(employee.weeklyHours) }}</td>
                    <td class="text-right" :data-label="t('worktime', 'Urlaubstage')">{{ employee.vacationDays }}</td>
                    <td>
                        <span :class="['wt-badge', employee.isActive ? 'wt-badge--success' : 'wt-badge--neutral']">
                            {{ employee.isActive ? t('worktime', 'Aktiv') : t('worktime', 'Ruhend') }}
                        </span>
                        <div v-if="!employee.isActive && employee.lockedReason" class="locked-reason">
                            {{ employee.lockedReason }}
                        </div>
                        <div v-if="requestsByEmployee[employee.id]" class="deletion-pending">
                            <span class="wt-badge wt-badge--warning">{{ t('worktime', 'Löschung am {date}', { date: deletionDay(employee) }) }}</span>
                        </div>
                    </td>
                    <td class="actions-col wt-fit-actions">
                        <NcButton variant="tertiary"
                            :aria-label="t('worktime', 'Korrigieren')"
                            :title="t('worktime', 'Zeiten/Abwesenheiten dieses Mitarbeiters korrigieren')"
                            @click="$emit('correct', employee)">
                            <template #icon>
                                <Wrench :size="20" />
                            </template>
                        </NcButton>
                        <NcButton variant="tertiary"
                            :aria-label="employee.isActive ? t('worktime', 'Ruhend setzen') : t('worktime', 'Reaktivieren')"
                            :title="employee.isActive ? t('worktime', 'Mitarbeiter ruhend setzen: keine neue Erfassung mehr, Daten bleiben einsehbar') : t('worktime', 'Mitarbeiter wieder aktiv setzen')"
                            @click="employee.isActive ? confirmResting(employee) : confirmReactivate(employee)">
                            <template #icon>
                                <SleepIcon v-if="employee.isActive" :size="20" />
                                <SleepOffIcon v-else :size="20" />
                            </template>
                        </NcButton>
                        <NcButton variant="tertiary"
                            :aria-label="t('worktime', 'Bearbeiten')"
                            @click="$emit('edit', employee)">
                            <template #icon>
                                <Pencil :size="20" />
                            </template>
                        </NcButton>
                        <NcButton variant="tertiary"
                            :aria-label="requestsByEmployee[employee.id] ? t('worktime', 'Löschantrag ansehen') : t('worktime', 'Löschen')"
                            @click="openDeletion(employee)">
                            <template #icon>
                                <Close :size="20" />
                            </template>
                        </NcButton>
                    </td>
                </tr>
            </tbody>
        </table>
        </div>

        <p v-if="employees.length > 0 && filteredEmployees.length === 0" class="no-filter-match">
            {{ t('worktime', 'Keine Mitarbeitenden in dieser Abteilung.') }}
        </p>

        <NcEmptyContent v-if="employees.length === 0"
            :name="t('worktime', 'Keine Mitarbeiter')"
            :description="t('worktime', 'Lege Mitarbeiter an, um die Zeiterfassung zu nutzen.')">
            <template #icon>
                <AccountGroup :size="64" />
            </template>
        </NcEmptyContent>

        <FormDialog v-if="showRestingDialog"
            label-id="wt-resting-title"
            :title="t('worktime', 'Mitarbeiter ruhend setzen?')"
            :error="dialogError"
            :saving="dialogSaving"
            @close="closeRestingDialog">
            <p class="wt-dialog__hint">
                {{ t('worktime', '"{name}" kann dann keine Zeiten und Abwesenheiten mehr erfassen. Bestehende Daten bleiben einsehbar und exportierbar.', { name: employeeToRest?.fullName }) }}
                <InfoIcon>{{ t('worktime', 'Gedacht für Elternzeit, Mutterschutz, Langzeiterkrankung oder Ausscheiden. Der Mitarbeiter bleibt in der Verwaltung sichtbar und sieht seine eigenen Daten weiterhin, kann aber nichts mehr erfassen. Personalverwaltung und Administration können zurückliegende Einträge weiterhin korrigieren. Jederzeit umkehrbar.') }}</InfoIcon>
            </p>

            <div class="form-group">
                <label for="resting-reason">{{ t('worktime', 'Grund (optional)') }}</label>
                <input id="resting-reason"
                    v-model="restingReason"
                    type="text"
                    maxlength="500"
                    class="input-field"
                    :placeholder="t('worktime', 'z. B. Elternzeit, Langzeiterkrankung, ausgeschieden')">
            </div>

            <div class="form-group">
                <label for="resting-from">{{ t('worktime', 'Ruhend ab') }}</label>
                <DateField id="resting-from" v-model="restingFrom" :label="t('worktime', 'Ruhend ab')" />
                <p class="field-hint">{{ t('worktime', 'Ab diesem Tag fällt kein Sollstunden-Zuwachs mehr an. Standard: heute.') }}</p>
            </div>

            <p v-if="impactLoading" class="impact-loading">{{ t('worktime', 'Auswirkungen werden geprüft …') }}</p>

            <div v-if="impact && impact.deputyFor.length > 0" class="impact-block">
                <strong>{{ t('worktime', 'Vertretung wird gestrichen bei:') }}</strong>
                <ul>
                    <li v-for="person in impact.deputyFor" :key="'d' + person.id">{{ person.fullName }}</li>
                </ul>
            </div>

            <div v-if="impact && impact.supervisorOf.length > 0" class="impact-block impact-warning">
                <strong>{{ t('worktime', 'Diese Mitarbeiter haben dann keinen Vorgesetzten mehr:') }}</strong>
                <ul>
                    <li v-for="person in impact.supervisorOf" :key="'s' + person.id">{{ person.fullName }}</li>
                </ul>
                <p>{{ t('worktime', 'Genehmigungen für diese Mitarbeiter laufen dann nur noch über Admin oder Personalverwaltung.') }}</p>
            </div>

            <template #actions>
                <NcButton variant="tertiary" :disabled="dialogSaving" @click="closeRestingDialog">
                    {{ t('worktime', 'Abbrechen') }}
                </NcButton>
                <NcButton variant="primary" :disabled="dialogSaving" @click="restingConfirmed">
                    {{ t('worktime', 'Ruhend setzen') }}
                </NcButton>
            </template>
        </FormDialog>

        <FormDialog v-if="employeeToReactivate"
            label-id="wt-reactivate-title"
            :title="t('worktime', 'Mitarbeiter reaktivieren?')"
            :error="dialogError"
            :saving="dialogSaving"
            @close="closeReactivateDialog">
            <div class="form-group">
                <label for="resting-until">{{ t('worktime', 'Ruhend bis einschließlich') }}</label>
                <DateField id="resting-until" v-model="restingUntil" :label="t('worktime', 'Ruhend bis einschließlich')" />
                <p class="field-hint">{{ t('worktime', 'Bis zu diesem Tag zählt kein Soll, danach gilt wieder das Arbeitszeitprofil. Standard: heute.') }}</p>
            </div>
            <template #actions>
                <NcButton variant="tertiary" :disabled="dialogSaving" @click="closeReactivateDialog">
                    {{ t('worktime', 'Abbrechen') }}
                </NcButton>
                <NcButton variant="primary" :disabled="dialogSaving" @click="reactivateConfirmed">
                    {{ t('worktime', 'Reaktivieren') }}
                </NcButton>
            </template>
        </FormDialog>

        <EmployeeDeletionDialog v-if="employeeToDelete"
            :employee="employeeToDelete"
            :request="requestInDialog"
            @close="employeeToDelete = null" />
    </div>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import NcEmptyContent from '@nextcloud/vue/components/NcEmptyContent'
import NcSelect from '@nextcloud/vue/components/NcSelect'
import { mapState } from 'pinia'
import { useDepartmentsStore } from '../stores/departments.ts'
import { useEmployeesStore } from '../stores/employees.ts'
import DateField from './DateField.vue'
import EmployeeDeletionDialog from './EmployeeDeletionDialog.vue'
import FormDialog from './FormDialog.vue'
import InfoIcon from './InfoIcon.vue'
import Pencil from 'vue-material-design-icons/Pencil.vue'
import Close from 'vue-material-design-icons/Close.vue'
import AccountGroup from 'vue-material-design-icons/AccountGroup.vue'
import Wrench from 'vue-material-design-icons/Wrench.vue'
import SleepIcon from 'vue-material-design-icons/Sleep.vue'
import SleepOffIcon from 'vue-material-design-icons/SleepOff.vue'
import EmployeeService from '../services/EmployeeService.js'
import { formatDate } from '../utils/dateUtils.js'
import { formatContractHours } from '../utils/timeUtils.js'

export default {
    name: 'EmployeeList',
    emits: ['correct', 'edit', 'reactivate', 'rest'],
    components: {
        NcButton,
        NcEmptyContent,
        DateField,
        EmployeeDeletionDialog,
        FormDialog,
        NcSelect,
        InfoIcon,
        Pencil,
        Close,
        AccountGroup,
        Wrench,
        SleepIcon,
        SleepOffIcon,
    },
    props: {
        employees: {
            type: Array,
            required: true,
        },
    },
    data() {
        return {
            employeeToDelete: null,
            requestInDialog: null,
            dialogError: '',
            dialogSaving: false,
            showRestingDialog: false,
            employeeToRest: null,
            restingReason: '',
            restingFrom: '',
            employeeToReactivate: null,
            restingUntil: '',
            impact: null,
            impactLoading: false,
            filterDepartmentId: null,
        }
    },
    computed: {
        ...mapState(useDepartmentsStore, ['departments']),
        ...mapState(useEmployeesStore, ['deletionRequests']),
        hasDepartments() {
            return this.departments.length > 0
        },
        departmentsById() {
            const map = {}
            for (const d of this.departments) {
                map[d.id] = d
            }
            return map
        },
        departmentFilterOptions() {
            // Only departments that actually occur on an employee, plus a bucket
            // for the unassigned — filtering by an empty department is pointless.
            const usedIds = new Set(this.employees.map(e => e.departmentId).filter(id => id != null))
            const options = this.departments
                .filter(d => usedIds.has(d.id))
                .map(d => ({ id: d.id, label: d.name }))
            if (this.employees.some(e => e.departmentId == null)) {
                options.push({ id: 0, label: this.t('worktime', 'Ohne Abteilung') })
            }
            return options
        },
        selectedFilterDepartment: {
            get() {
                return this.departmentFilterOptions.find(o => o.id === this.filterDepartmentId) || null
            },
            set(value) {
                this.filterDepartmentId = value ? value.id : null
            },
        },
        filteredEmployees() {
            if (this.filterDepartmentId === null) {
                return this.employees
            }
            if (this.filterDepartmentId === 0) {
                return this.employees.filter(e => e.departmentId == null)
            }
            return this.employees.filter(e => e.departmentId === this.filterDepartmentId)
        },
        requestsByEmployee() {
            return Object.fromEntries(this.deletionRequests.map((r) => [r.employeeId, r]))
        },
    },
    created() {
        // Departments back the column join and the filter. EmployeeList is used by
        // employee managers, so the /all endpoint is permitted.
        if (!this.departments.length) {
            useDepartmentsStore().fetchDepartments(true)
        }
        useEmployeesStore().fetchDeletionRequests()
    },
    methods: {
        formatContractHours,
        employeeDetails(employee) {
            return [
                employee.federalStateName,
                this.departmentsById[employee.departmentId]?.name,
                employee.personnelNumber && this.t('worktime', 'Personalnr. {number}', { number: employee.personnelNumber }),
            ].filter(Boolean).join(' · ')
        },
        async confirmResting(employee) {
            this.employeeToRest = employee
            this.dialogError = ''
            this.restingReason = ''
            // #497: default the resting start to today (local), editable by the admin.
            this.restingFrom = new Date().toLocaleDateString('en-CA')
            this.impact = null
            this.showRestingDialog = true
            this.impactLoading = true

            try {
                const impact = await EmployeeService.getRestingImpact(employee.id)
                if (this.employeeToRest === employee) {
                    this.impact = impact
                }
            } catch {
                // The dialog stays usable without the preview; the server-side
                // clearing happens regardless of what we managed to show here.
                if (this.employeeToRest === employee) {
                    this.impact = null
                }
            } finally {
                if (this.employeeToRest === employee) {
                    this.impactLoading = false
                }
            }
        },
        closeRestingDialog() {
            this.showRestingDialog = false
            this.employeeToRest = null
            this.restingReason = ''
            this.restingFrom = ''
            this.impact = null
        },
        restingConfirmed() {
            this.submitDialog('rest', { employee: this.employeeToRest, reason: this.restingReason, restingFrom: this.restingFrom || null }, this.closeRestingDialog)
        },
        // The parent saves and reports back, so a failure keeps the dialog and its input.
        submitDialog(event, payload, close) {
            if (this.dialogSaving) return
            this.dialogError = ''
            this.dialogSaving = true
            this.$emit(event, {
                ...payload,
                done: (error = '') => {
                    this.dialogSaving = false
                    this.dialogError = error
                    if (!error) close()
                },
            })
        },
        confirmReactivate(employee) {
            this.employeeToReactivate = employee
            this.dialogError = ''
            this.restingUntil = new Date().toLocaleDateString('en-CA')
        },
        closeReactivateDialog() {
            this.employeeToReactivate = null
            this.restingUntil = ''
        },
        reactivateConfirmed() {
            this.submitDialog('reactivate', { employee: this.employeeToReactivate, restingUntil: this.restingUntil || null }, this.closeReactivateDialog)
        },
        openDeletion(employee) {
            // Kept as it was opened: the request vanishes from the store before the dialog closes.
            this.requestInDialog = this.requestsByEmployee[employee.id] ?? null
            this.employeeToDelete = employee
        },
        deletionDay(employee) {
            return formatDate(new Date(this.requestsByEmployee[employee.id].dueAt))
        },
    },
}
</script>

<style scoped>
.list-filter {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 16px;
}

.list-filter label {
    font-weight: 500;
    color: var(--color-text-maxcontrast);
}

.dept-filter-select {
    min-width: 240px;
}

.no-filter-match {
    margin: 16px 4px;
    color: var(--color-text-maxcontrast);
}

.employee-list {
    margin-top: 16px;
}

.employees-table {
    width: 100%;
    border-collapse: collapse;
}

.employees-table th,
.employees-table td {
    padding: 12px 8px;
    overflow-wrap: anywhere;
    text-align: left;
    border-bottom: 1px solid var(--color-border);
}

.employees-table th {
    font-weight: 600;
    color: var(--color-text-maxcontrast);
    font-size: 13px;
    border-bottom: 2px solid var(--color-border-dark, var(--color-border));
}

.employees-table tbody tr:hover {
    background: var(--color-background-hover);
}

.employee-details {
    overflow-wrap: anywhere;
    font-size: 13px;
    color: var(--color-text-maxcontrast);
}

.text-right {
    text-align: right;
}

.employees-table th:not(:first-child) {
    width: 1%;
    white-space: nowrap;
}

th.actions-col {
    text-align: center;
}

td.actions-col {
    text-align: center;
    white-space: nowrap;
}

/* A flex cell would be lower than its row and break the row line. */
td.actions-col > * {
    display: inline-flex;
    margin-inline: 1px;
    vertical-align: middle;
}

.locked-reason {
    overflow-wrap: break-word;
    font-size: 13px;
    color: var(--color-text-maxcontrast);
    margin-top: 2px;
}

.deletion-pending {
    margin-top: 4px;
}

/* Wraps between words, so the badge does not squeeze the name column. */
.deletion-pending .wt-badge {
    white-space: normal;
    overflow-wrap: normal;
    word-break: normal;
}

.impact-loading {
    color: var(--color-text-maxcontrast);
    font-size: 13px;
}

.impact-block {
    margin-top: 12px;
}

.impact-block ul {
    margin: 4px 0 0 16px;
    list-style: disc;
}

.impact-warning {
    color: var(--color-error-text);
}
</style>
