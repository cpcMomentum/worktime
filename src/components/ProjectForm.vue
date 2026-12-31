<template>
    <div class="project-form">
        <div class="project-form-header">
            <h3 id="wt-project-form-title">{{ isEdit ? t('worktime', 'Projekt bearbeiten') : t('worktime', 'Neues Projekt') }}</h3>
            <NcCheckboxRadioSwitch v-model="form.isActive" type="switch">
                {{ t('worktime', 'Aktiv') }}
            </NcCheckboxRadioSwitch>
        </div>
        <p class="header-hint">{{ t('worktime', 'Inaktive Projekte stehen nicht mehr zur Auswahl.') }}</p>

        <div class="form-row">
            <div class="form-group">
                <label for="projectName">{{ t('worktime', 'Name') }} *</label>
                <input id="projectName"
                    v-model="form.name"
                    type="text"
                    class="input-field"
                    required>
            </div>
            <div class="form-group">
                <label for="projectCode">{{ t('worktime', 'Projektcode') }}</label>
                <input id="projectCode"
                    v-model="form.code"
                    type="text"
                    class="input-field"
                    :placeholder="t('worktime', 'z.B. PRJ-001')">
            </div>
        </div>

        <div class="form-group">
            <label for="projectCustomer">{{ t('worktime', 'Kunde') }}</label>
            <input id="projectCustomer"
                v-model="form.customer"
                type="text"
                class="input-field"
                :placeholder="t('worktime', 'Optional, z.B. für die Auswertung')">
        </div>

        <div class="form-group">
            <label for="projectDescription">{{ t('worktime', 'Beschreibung') }}</label>
            <textarea id="projectDescription"
                v-model="form.description"
                class="input-field textarea-field"
                rows="3" />
        </div>

        <div class="form-group">
            <label class="form-group-label">{{ t('worktime', 'Farbe') }}</label>
            <div class="color-picker-row">
                <!-- NcColorPicker statt <input type="color">: Letzteres oeffnet auf
                     macOS den Farbdialog des Betriebssystems, den die Seite nicht
                     wieder schliessen kann (#548). Der Default-Slot ist der
                     Trigger des Popovers. -->
                <NcColorPicker v-model="form.color"
                    clearable
                    advanced-fields
                    @submit="onColorSubmit">
                    <button type="button"
                        class="color-trigger"
                        :style="colorTriggerStyle">
                        <span v-if="form.color">{{ form.color.toUpperCase() }}</span>
                        <span v-else>{{ t('worktime', 'Farbe wählen') }}</span>
                    </button>
                </NcColorPicker>
                <NcButton v-if="form.color"
                    variant="tertiary"
                    @click="form.color = null">
                    {{ t('worktime', 'Zurücksetzen') }}
                </NcButton>
            </div>
            <p class="field-hint">
                {{ t('worktime', 'Kennzeichnet das Projekt in Listen und in der Auswertung. Neben der Palette sind auch eigene Farben möglich.') }}
            </p>
        </div>

        <div class="form-group">
            <label class="form-group-label">{{ t('worktime', 'Buchungsberechtigung') }}</label>
            <NcCheckboxRadioSwitch v-model="bookingMode"
                value="all"
                name="project-booking"
                type="radio">
                {{ t('worktime', 'Alle Mitarbeitenden') }}
            </NcCheckboxRadioSwitch>
            <NcCheckboxRadioSwitch v-model="bookingMode"
                value="selected"
                name="project-booking"
                type="radio">
                {{ t('worktime', 'Nur ausgewählte Mitarbeitende') }}
            </NcCheckboxRadioSwitch>

            <div v-if="bookingMode === 'selected'" class="member-select">
                <NcSelect label-outside
                    :aria-label-combobox="t('worktime', 'Mitarbeitende auswählen')"
                    input-id="projectMembers"
                    v-model="selectedMembers"
                    :options="employeeOptions"
                    :multiple="true"
                    keep-open
                    :placeholder="t('worktime', 'Mitarbeitende auswählen')" />
            </div>
        </div>

        <div class="form-group">
            <label class="form-group-label">{{ t('worktime', 'Projektlaufzeit bis') }}</label>
            <template v-if="termLicensed">
                <NcDateTimePicker v-model="form.termEnd"
                    class="term-date"
                    :aria-label="t('worktime', 'Projektlaufzeit bis')"
                    type="date"
                    format="dd.MM.yyyy"
                    clearable />
                <p class="field-hint">
                    {{ t('worktime', 'Nach diesem Tag lässt sich auf das Projekt nichts mehr buchen. Leer lassen für eine unbegrenzte Laufzeit.') }}
                </p>
            </template>
            <p v-else class="field-hint werkplus-hint">
                <span v-if="form.termEnd">{{ t('worktime', 'Gespeichert: bis {date}', { date: formatDate(form.termEnd) }) }}</span>
                {{ t('worktime', 'Die Buchungssperre nach Laufzeitende ist Teil von WerkPlus und derzeit nicht aktiv. Gespeicherte Werte bleiben erhalten.') }}
                <WerkPlusUnlockLink />
            </p>
        </div>

        <div class="form-group budget-section">
            <label class="form-group-label">{{ t('worktime', 'Budget und Stundensätze') }}</label>
            <p v-if="!budgetLicensed" class="field-hint werkplus-hint">
                {{ t('worktime', 'Die Budgetüberwachung ist Teil von WerkPlus und derzeit nicht aktiv. Gespeicherte Werte bleiben erhalten.') }}
                <WerkPlusUnlockLink />
            </p>
            <p v-else-if="budgetLoadFailed" class="field-hint">
                {{ t('worktime', 'Das Budget konnte nicht geladen werden. Beim Speichern bleibt es unverändert.') }}
            </p>
            <p v-else-if="!budgetLoaded" class="field-hint">
                {{ t('worktime', 'Budget wird geladen …') }}
            </p>
            <template v-else>
                <div class="form-row">
                    <div class="form-group">
                        <label for="projectPoNumber">{{ t('worktime', 'PO-Nummer') }}</label>
                        <input id="projectPoNumber"
                            v-model="budget.poNumber"
                            type="text"
                            maxlength="64"
                            class="input-field">
                    </div>
                    <div class="form-group">
                        <label for="projectBudgetHours">{{ t('worktime', 'Budget in Stunden') }}</label>
                        <input id="projectBudgetHours"
                            v-model="budget.budgetHours"
                            type="number"
                            min="0"
                            step="0.25"
                            class="input-field">
                    </div>
                    <div class="form-group">
                        <label for="projectBudgetAmount">{{ t('worktime', 'Budget in Euro') }}</label>
                        <input id="projectBudgetAmount"
                            v-model="budget.budgetAmount"
                            type="number"
                            min="0"
                            step="0.01"
                            class="input-field">
                    </div>
                </div>
                <div class="form-group">
                    <label for="projectSurcharge">{{ t('worktime', 'Projektzuschlag in Prozent') }}</label>
                    <template v-if="surchargeLicensed">
                        <input id="projectSurcharge"
                            v-model="budget.surchargePercent"
                            type="number"
                            min="0"
                            max="1000"
                            step="0.5"
                            class="input-field surcharge-input">
                        <p class="field-hint">
                            {{ t('worktime', 'Erhöht die Euro-Beträge aller Buchungen auf diesem Projekt und zählt damit auch gegen das Budget. Die Stunden bleiben unverändert.') }}
                        </p>
                    </template>
                    <p v-else class="field-hint werkplus-hint">
                        <span v-if="budget.surchargePercent">{{ t('worktime', 'Gespeichert: {percent} %', { percent: formatPercent(budget.surchargePercent) }) }}</span>
                        {{ t('worktime', 'Projektzuschläge sind Teil von WerkPlus und derzeit nicht aktiv. Gespeicherte Werte bleiben erhalten.') }}
                        <WerkPlusUnlockLink />
                    </p>
                </div>
                <p class="field-hint">
                    {{ t('worktime', 'HR und die Projektleitung werden benachrichtigt, sobald 80 % und 100 % des Budgets erreicht sind. Buchungen bleiben auch darüber möglich.') }}
                </p>

                <div class="form-group">
                    <label for="projectLeads">{{ t('worktime', 'Projektleitung') }}</label>
                    <NcSelect label-outside
                        :aria-label-combobox="t('worktime', 'Projektleitung')"
                        input-id="projectLeads"
                        v-model="selectedLeads"
                        :options="employeeOptions"
                        :multiple="true"
                        :placeholder="t('worktime', 'Mitarbeitende auswählen')" />
                    <p class="field-hint">
                        {{ t('worktime', 'Die Projektleitung sieht unter Auswertung das Budget und die Buchungen je Mitarbeitendem.') }}
                    </p>
                </div>

                <div class="form-group">
                    <label class="form-group-label">{{ t('worktime', 'Stundensätze') }}</label>
                    <div v-if="budget.rates.length" class="rate-row rate-header" aria-hidden="true">
                        <span class="rate-employee">{{ t('worktime', 'Mitarbeiter') }}</span>
                        <span class="rate-amount">{{ t('worktime', 'Euro je Stunde') }}</span>
                        <span class="rate-date">{{ t('worktime', 'Gültig ab') }}</span>
                        <span class="rate-remove" />
                    </div>
                    <div v-for="(rate, index) in budget.rates" :key="rate.key" class="rate-row">
                        <NcSelect class="rate-employee"
                            label-outside
                            :aria-label-combobox="t('worktime', 'Mitarbeiter')"
                            :model-value="employeeOptions.find(o => o.id === rate.employeeId) || null"
                            :options="employeeOptions"
                            :placeholder="t('worktime', 'Mitarbeiter')"
                            @update:model-value="onRateEmployee(rate, $event)" />
                        <input v-model="rate.hourlyRate"
                            type="number"
                            min="0"
                            step="0.01"
                            class="input-field rate-amount"
                            :aria-label="t('worktime', 'Euro je Stunde')"
                            :placeholder="t('worktime', '€/Std.')">
                        <span class="rate-date-label" aria-hidden="true">{{ t('worktime', 'Gültig ab') }}</span>
                        <NcDateTimePicker :model-value="rate.validFrom"
                            class="rate-date"
                            :aria-label="t('worktime', 'Gültig ab')"
                            type="date"
                            format="dd.MM.yyyy"
                            @update:model-value="setRateDate(rate, $event)" />
                        <NcButton variant="tertiary"
                            class="rate-remove"
                            :aria-label="t('worktime', 'Stundensatz entfernen')"
                            @click="budget.rates.splice(index, 1)">
                            <template #icon><DeleteIcon :size="20" /></template>
                        </NcButton>
                    </div>
                    <NcButton variant="secondary" @click="addRate">
                        <template #icon><PlusIcon :size="20" /></template>
                        {{ t('worktime', 'Stundensatz hinzufügen') }}
                    </NcButton>
                    <p class="field-hint">
                        {{ t('worktime', 'Ein Satz gilt ab seinem Datum, bis ein neuerer Satz beginnt. Bei einer Gehaltsänderung eine weitere Zeile mit dem neuen Datum anlegen. Buchungen vor dem ersten Satz einer Person zählen nur in Stunden.') }}
                    </p>
                </div>
            </template>
        </div>

        <div class="form-actions">
            <NcButton variant="tertiary" @click="cancel">
                {{ t('worktime', 'Abbrechen') }}
            </NcButton>
            <NcButton variant="primary" :disabled="!isValid" @click="save">
                {{ t('worktime', 'Speichern') }}
            </NcButton>
        </div>
    </div>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import WerkPlusUnlockLink from './WerkPlusUnlockLink.vue'
import NcCheckboxRadioSwitch from '@nextcloud/vue/components/NcCheckboxRadioSwitch'
import NcColorPicker from '@nextcloud/vue/components/NcColorPicker'
import NcSelect from '@nextcloud/vue/components/NcSelect'
import NcDateTimePicker from '@nextcloud/vue/components/NcDateTimePicker'
import DeleteIcon from 'vue-material-design-icons/Delete.vue'
import PlusIcon from 'vue-material-design-icons/Plus.vue'
import ProjectBudgetService from '../services/ProjectBudgetService.js'
import { usePermissionsStore } from '../stores/permissions.ts'
import { formatDate, formatDateISO, getLocale, parseISODate } from '../utils/dateUtils.js'
import { emptyBudget, budgetPayload, mayStoreBudget, newRate, ratesFromServer, selectRateEmployee, setRateDate } from '../utils/projectBudget.js'
import { mapState, mapActions } from 'pinia'
import { useEmployeesStore } from '../stores/employees.ts'
import { useProjectsStore } from '../stores/projects.ts'
import { nextUnusedColor, textColorOn } from '../utils/colorUtils.js'
import { showSuccessMessage, showErrorMessage } from '../utils/errorHandler.js'

let rateKey = 0
const nextRateKey = () => ++rateKey

export default {
    name: 'ProjectForm',
    emits: ['cancel', 'saved'],
    components: {
        WerkPlusUnlockLink,
        NcButton,
        NcCheckboxRadioSwitch,
        NcColorPicker,
        NcSelect,
        NcDateTimePicker,
        DeleteIcon,
        PlusIcon,
    },
    props: {
        project: {
            type: Object,
            default: null,
        },
    },
    data() {
        return {
            form: {
                name: '',
                code: null,
                description: null,
                customer: null,
                color: null,
                isActive: true,
                isBillable: true,
                allEmployees: true,
                memberIds: [],
                termEnd: null,
            },
            budget: emptyBudget(),
            firstBookings: {},
            budgetLoaded: true,
            budgetLoadFailed: false,
        }
    },
    computed: {
        ...mapState(useEmployeesStore, ['employees']),
        ...mapState(useProjectsStore, ['projects']),
        ...mapState(usePermissionsStore, { budgetLicensed: 'projectBudgetLicensed', termLicensed: 'projectTermLicensed', surchargeLicensed: 'projectSurchargesLicensed' }),
        selectedLeads: {
            get() {
                return this.employeeOptions.filter(o => this.budget.leadIds.includes(o.id))
            },
            set(value) {
                this.budget.leadIds = (value || []).map(o => o.id)
            },
        },
        isEdit() {
            return !!this.project
        },
        colorTriggerStyle() {
            if (!this.form.color) return {}
            // Textfarbe folgt der Helligkeit, sonst ist der Hexwert auf hellen
            // Palettenfarben nicht lesbar (#548).
            return {
                background: this.form.color,
                borderColor: this.form.color,
                color: textColorOn(this.form.color),
            }
        },
        isValid() {
            return this.form.name.trim().length > 0
        },
        employeeOptions() {
            // Resting employees cannot be newly assigned to projects (#486), but an
            // already-assigned resting employee must stay in the list — otherwise
            // editing and saving the project would silently drop their membership.
            return this.employees
                .filter(e => e.isActive || this.form.memberIds.includes(e.id))
                .map(e => ({
                    id: e.id,
                    label: `${e.firstName} ${e.lastName}`.trim() || e.userId,
                }))
        },
        selectedMembers: {
            get() {
                return this.employeeOptions.filter(o => this.form.memberIds.includes(o.id))
            },
            set(value) {
                this.form.memberIds = (value || []).map(o => o.id)
            },
        },
        bookingMode: {
            get() {
                return this.form.allEmployees ? 'all' : 'selected'
            },
            set(value) {
                this.form.allEmployees = value === 'all'
            },
        },
    },
    watch: {
        project: {
            immediate: true,
            handler(project) {
                if (project) {
                    this.form = {
                        name: project.name || '',
                        code: project.code || null,
                        description: project.description || null,
                        customer: project.customer || null,
                        color: project.color || null,
                        isActive: project.isActive ?? true,
                        isBillable: project.isBillable ?? true,
                        allEmployees: project.allEmployees ?? true,
                        memberIds: Array.isArray(project.memberIds) ? [...project.memberIds] : [],
                        termEnd: project.termEnd ? parseISODate(project.termEnd) : null,
                    }
                    this.loadBudget(project.id)
                } else {
                    this.resetForm()
                    this.budget = emptyBudget()
                    this.firstBookings = {}
                    this.budgetLoaded = true
                    this.budgetLoadFailed = false
                }
            },
        },
    },
    created() {
        // Employees are needed for the assignment multi-select.
        if (!this.employees.length) {
            useEmployeesStore().fetchEmployees()
        }
    },
    methods: {
        ...mapActions(useProjectsStore, ['createProject', 'updateProject']),
        resetForm() {
            this.form = {
                name: '',
                code: null,
                description: null,
                customer: null,
                // Beim Anlegen vorbelegen, damit niemand ueber die Farbe
                // nachdenken muss. Erst wenn die Palette ausgeschoepft ist,
                // wiederholen sich Farben (#548).
                color: nextUnusedColor(this.projects),
                isActive: true,
                isBillable: true,
                allEmployees: true,
                memberIds: [],
                termEnd: null,
            }
        },
        async loadBudget(projectId) {
            this.budget = emptyBudget()
            this.firstBookings = {}
            this.budgetLoaded = false
            this.budgetLoadFailed = false
            if (!this.budgetLicensed) return
            try {
                const data = await ProjectBudgetService.getSettings(projectId)
                if (this.project?.id !== projectId) return
                this.budget = {
                    poNumber: data.poNumber || '',
                    budgetHours: data.budgetHours,
                    budgetAmount: data.budgetAmount,
                    leadIds: [...data.leadIds],
                    rates: ratesFromServer(data.rates, nextRateKey),
                    surchargePercent: data.surchargePercent,
                }
                this.firstBookings = data.firstBookings || {}
                this.budgetLoaded = true
            } catch (error) {
                if (this.project?.id !== projectId) return
                this.budgetLoadFailed = true
                showErrorMessage(error.message || this.t('worktime', 'Fehler beim Laden'))
            }
        },
        addRate() {
            this.budget.rates.push(newRate(nextRateKey()))
        },
        onRateEmployee(rate, option) {
            selectRateEmployee(rate, option ? option.id : null, this.firstBookings, new Date(), this.budget.rates)
        },
        setRateDate,
        onColorSubmit(color) {
            // NcColorPicker meldet die Auswahl zusaetzlich per submit; ohne
            // Wert bedeutet das "geleert".
            this.form.color = color || null
        },
        formatDate,
        formatPercent(value) {
            return new Intl.NumberFormat(getLocale(), { maximumFractionDigits: 2 }).format(value)
        },
        cancel() {
            this.$emit('cancel')
        },
        async save() {
            try {
                const data = {
                    name: this.form.name.trim(),
                    code: this.form.code?.trim() || null,
                    description: this.form.description?.trim() || null,
                    customer: this.form.customer?.trim() || null,
                    color: this.form.color || null,
                    isActive: this.form.isActive,
                    isBillable: this.form.isBillable,
                    allEmployees: this.form.allEmployees,
                    memberIds: this.form.allEmployees ? [] : this.form.memberIds,
                    termEnd: this.form.termEnd ? formatDateISO(this.form.termEnd) : '',
                }

                const saved = this.isEdit
                    ? await this.updateProject({ id: this.project.id, data })
                    : await this.createProject(data)
                if (mayStoreBudget({ licensed: this.budgetLicensed, loaded: this.budgetLoaded })) {
                    try {
                        await ProjectBudgetService.saveSettings(saved.id, budgetPayload(this.budget))
                    } catch (error) {
                        // Das Projekt selbst ist gespeichert; nur das Budget nicht.
                        showErrorMessage(this.t('worktime', 'Projekt gespeichert, Budget nicht: {message}', { message: error.message }), error)
                        if (!this.isEdit) this.$emit('saved')
                        return
                    }
                }
                showSuccessMessage(this.isEdit ? this.t('worktime', 'Projekt aktualisiert') : this.t('worktime', 'Projekt erstellt'))

                this.$emit('saved')
            } catch (error) {
                showErrorMessage(error.message || this.t('worktime', 'Fehler beim Speichern'))
            }
        },
    },
}
</script>

<style scoped>
.surcharge-input {
    max-width: 160px;
}

.term-date {
    max-width: 220px;
}

.project-form {
    padding: 20px;
}

.project-form-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 4px;
}

.project-form-header h3 {
    margin: 0;
}

.header-hint {
    margin: 0 0 20px;
    font-size: 0.85em;
    color: var(--color-text-maxcontrast);
}

.form-group-label {
    display: block;
    margin-bottom: 8px;
    font-weight: 500;
}

.member-select {
    margin-top: 8px;
    padding-left: 28px;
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
    align-items: flex-start;
}

.form-row .form-group {
    flex: 1;
    min-width: 0;
}

.form-group :deep(.v-select) {
    width: 100%;
    min-width: 0;
}

.rate-date-label {
    display: none;
    color: var(--color-text-maxcontrast);
    font-size: 13px;
}

@media (max-width: 600px) {
    .form-row {
        flex-direction: column;
        gap: 0;
    }

    .form-row .form-group {
        width: 100%;
    }

    .rate-row {
        flex-wrap: wrap;
    }

    .rate-row.rate-header {
        display: none;
    }

    .rate-date-label {
        display: inline;
    }

    .rate-row .rate-amount {
        flex-basis: 80px;
    }

    .rate-row :deep(.nc-select.v-select.select.rate-employee.rate-employee) {
        flex-basis: 100%;
    }

    .rate-row .rate-date {
        flex: 1 1 0;
        min-width: 0;
    }
}

.input-field {
    width: 100%;
    padding: 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius);
    background: var(--color-main-background);
    color: var(--color-main-text);
}

.textarea-field {
    resize: vertical;
    font-family: inherit;
}

.color-picker-row {
    display: flex;
    align-items: center;
    gap: 8px;
}

/* Trigger des NcColorPicker-Popovers. Zeigt die aktuelle Farbe als Flaeche;
   die Schriftfarbe folgt der Helligkeit, damit der Hexwert auf Gold und
   Whiskey genauso lesbar bleibt wie auf Lila (#548). */
.color-trigger {
    min-width: 96px;
    height: 36px;
    padding: 0 12px;
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius);
    background: var(--color-main-background);
    color: var(--color-main-text);
    cursor: pointer;
    font-size: 0.9em;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
}

.color-trigger:hover {
    border-color: var(--color-primary-element);
}

.field-hint {
    margin: 4px 0 0;
    color: var(--color-text-maxcontrast);
    font-size: 0.9em;
}

.rate-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
}

.rate-row :deep(.nc-select.v-select.select.rate-employee) {
    flex: 1 1 0;
    min-width: 0;
}

.rate-amount {
    flex: 0 0 110px;
}

.rate-date {
    flex: 0 0 180px;
}

.rate-remove {
    flex: 0 0 44px;
}

.rate-header {
    margin-bottom: 4px;
    color: var(--color-text-maxcontrast);
    font-size: 13px;
}

.rate-header .rate-employee {
    flex: 1 1 0;
}

.werkplus-hint {
    font-style: italic;
}

.form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 16px;
}
</style>
