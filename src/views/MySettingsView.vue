<template>
    <div class="my-settings-view">
        <div class="view-header">
            <h2>{{ t('worktime', 'Einstellungen') }}</h2>
        </div>

        <div class="settings-layout">
            <SettingsNav :groups="navGroups" :active="activeSection" @select="setActiveSection" />

            <div class="settings-content">
                <SettingsCard v-show="activeSection === 'sec-arbeitszeiten'"
                    id="sec-arbeitszeiten"
                    :name="t('worktime', 'Standard-Arbeitszeiten')"
                    :description="t('worktime', 'Diese Zeiten werden beim Anlegen neuer Zeiteinträge vorausgefüllt.')">

                    <div class="settings-form">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="defaultStartTime">{{ t('worktime', 'Arbeitsbeginn') }}</label>
                                <input id="defaultStartTime"
                                    v-model="form.defaultStartTime"
                                    type="time"
                                    class="time-input"
                                    :placeholder="t('worktime', 'z.B. 08:00')"
                                    @change="saveWorkTimes">
                            </div>

                            <div class="form-group">
                                <label for="defaultEndTime">{{ t('worktime', 'Arbeitsende') }}</label>
                                <input id="defaultEndTime"
                                    v-model="form.defaultEndTime"
                                    type="time"
                                    class="time-input"
                                    :placeholder="t('worktime', 'z.B. 17:00')"
                                    @change="saveWorkTimes">
                            </div>

                            <div class="form-group">
                                <label for="defaultBreakMinutes">{{ t('worktime', 'Pause (Minuten)') }}</label>
                                <input id="defaultBreakMinutes"
                                    v-model="form.defaultBreakMinutes"
                                    type="number"
                                    min="0"
                                    max="480"
                                    step="5"
                                    class="break-input"
                                    :placeholder="t('worktime', 'z.B. 45')"
                                    @change="saveWorkTimes">
                            </div>

                            <div class="save-indicator">
                                <NcLoadingIcon v-if="savingWorkTimes" :size="20" />
                                <span v-if="workTimesSaved" class="saved-hint">{{ t('worktime', 'Gespeichert') }}</span>
                            </div>
                        </div>

                        <p class="hint">
                            {{ t('worktime', 'Leer lassen für Standardwerte (08:00 - 17:00).') }}
                        </p>
                        <p class="hint">
                            {{ t('worktime', 'Deine gewohnte Pause wird bei neuen Einträgen vorausgefüllt. Sie kann die gesetzliche Mindestpause (§4 ArbZG) nie unterschreiten — bei Bedarf wird automatisch der gesetzliche Wert verwendet. Leer lassen für die gesetzliche Mindestpause.') }}
                        </p>
                    </div>
                </SettingsCard>

                <SettingsCard v-show="activeSection === 'sec-datenschutz'"
                    id="sec-datenschutz"
                    :name="t('worktime', 'Datenschutz')"
                    :description="t('worktime', 'Lege fest, wer deine Abwesenheiten in der Abwesenheitsübersicht sehen kann. Vorgesetzte und HR sehen deine Abwesenheiten immer.')">

                    <div class="settings-form">
                        <div class="form-group">
                            <label for="absenceVisibility">{{ t('worktime', 'Abwesenheiten sichtbar für') }}</label>
                            <div class="visibility-row">
                                <NcSelect label-outside input-id="absenceVisibility"
                                    v-model="selectedVisibility"
                                    :options="visibilityOptions"
                                    :clearable="false"
                                    :disabled="savingVisibility"
                                    class="visibility-select"
                                    @update:model-value="saveVisibility" />
                                <NcLoadingIcon v-if="savingVisibility" :size="20" />
                                <span v-if="visibilitySaved" class="saved-hint">{{ t('worktime', 'Gespeichert') }}</span>
                            </div>
                        </div>

                        <div v-if="form.absenceVisibility !== 'none'" class="form-group">
                            <label for="absenceDetail">{{ t('worktime', 'Detailgrad') }} <InfoIcon>{{ t('worktime', 'Legt fest, ob Kollegen in der Abwesenheitsübersicht deinen Abwesenheitsgrund sehen (z.B. Urlaub) oder nur Abwesend. Vorgesetzte und HR sehen immer den Grund.') }}</InfoIcon></label>
                            <div class="visibility-row">
                                <NcSelect label-outside input-id="absenceDetail"
                                    v-model="selectedDetail"
                                    :options="detailOptions"
                                    :clearable="false"
                                    :disabled="savingDetail"
                                    class="visibility-select"
                                    @update:model-value="saveDetail" />
                                <NcLoadingIcon v-if="savingDetail" :size="20" />
                                <span v-if="detailSaved" class="saved-hint">{{ t('worktime', 'Gespeichert') }}</span>
                            </div>
                        </div>
                    </div>
                </SettingsCard>

                <SettingsCard v-if="isSupervisor"
                    v-show="activeSection === 'sec-vertretung'"
                    id="sec-vertretung"
                    :name="t('worktime', 'Vertretung')"
                    :description="t('worktime', 'Wähle eine Person, die deine Genehmigungen für dein Team übernimmt, während du abwesend bist. Die Vertretung wird automatisch aktiv, sobald für dich eine Abwesenheit genehmigt ist (z. B. Urlaub oder Krankheit) — ohne genehmigte Abwesenheit greift sie nicht. Einmal festgelegt, gilt sie für alle deine Abwesenheiten, bis du sie änderst.')">

                    <div class="settings-form">
                        <div class="form-group">
                            <label for="deputy">{{ t('worktime', 'Meine Vertretung bei Genehmigungen') }}</label>
                            <div class="visibility-row">
                                <NcSelect label-outside input-id="deputy"
                                    v-model="selectedDeputy"
                                    :options="deputyOptions"
                                    :placeholder="t('worktime', 'Keine Vertretung')"
                                    :disabled="savingDeputy"
                                    label="label"
                                    class="visibility-select"
                                    @update:model-value="saveDeputy" />
                                <NcLoadingIcon v-if="savingDeputy" :size="20" />
                                <span v-if="deputySaved" class="saved-hint">{{ t('worktime', 'Gespeichert') }}</span>
                            </div>
                        </div>
                    </div>
                </SettingsCard>
            </div>
        </div>
    </div>
</template>

<script>
import NcLoadingIcon from '@nextcloud/vue/components/NcLoadingIcon'
import NcSelect from '@nextcloud/vue/components/NcSelect'
import { mapState, mapActions } from 'pinia'
import { useEmployeesStore } from '../stores/employees.ts'
import { usePermissionsStore } from '../stores/permissions.ts'
import { showError } from '@nextcloud/dialogs'
import AccountSwitchOutline from 'vue-material-design-icons/AccountSwitchOutline.vue'
import ClockOutline from 'vue-material-design-icons/ClockOutline.vue'
import EyeOutline from 'vue-material-design-icons/EyeOutline.vue'
import InfoIcon from '../components/InfoIcon.vue'
import SettingsCard from '../components/SettingsCard.vue'
import SettingsNav from '../components/SettingsNav.vue'
import { pickSection, sectionFromHash, writeSectionToUrl } from '../utils/settingsSection.js'
import EmployeeService from '../services/EmployeeService.js'

export default {
    name: 'MySettingsView',
    components: {
        InfoIcon,
        NcLoadingIcon,
        NcSelect,
        SettingsCard,
        SettingsNav,
    },
    data() {
        return {
            form: {
                defaultStartTime: '',
                defaultEndTime: '',
                defaultBreakMinutes: '',
                absenceVisibility: 'none',
                absenceDetail: 'hidden',
                deputyId: null,
            },
            originalValues: {
                defaultStartTime: '',
                defaultEndTime: '',
                defaultBreakMinutes: '',
                absenceVisibility: 'none',
                absenceDetail: 'hidden',
            },
            savingWorkTimes: false,
            workTimesSaved: false,
            savingVisibility: false,
            visibilitySaved: false,
            savingDetail: false,
            detailSaved: false,
            savingDeputy: false,
            deputySaved: false,
            colleagues: [],
            activeSection: null,
        }
    },
    computed: {
        ...mapState(useEmployeesStore, ['currentEmployee']),
        ...mapState(usePermissionsStore, ['isSupervisor']),
        navGroups() {
            const group = (label, items) => ({ label, items: items.filter(i => i.visible) })
            return [
                group(this.t('worktime', 'Zeiterfassung'), [
                    { id: 'sec-arbeitszeiten', label: this.t('worktime', 'Standard-Arbeitszeiten'), icon: ClockOutline, visible: true },
                ]),
                group(this.t('worktime', 'Abwesenheiten'), [
                    { id: 'sec-datenschutz', label: this.t('worktime', 'Datenschutz'), icon: EyeOutline, visible: true },
                    { id: 'sec-vertretung', label: this.t('worktime', 'Vertretung'), icon: AccountSwitchOutline, visible: this.isSupervisor },
                ]),
            ]
        },
        availableSectionIds() {
            return this.navGroups.flatMap(g => g.items.map(i => i.id))
        },
        deputyOptions() {
            const myId = this.currentEmployee?.id
            return this.colleagues
                .filter(c => c.id !== myId)
                .map(c => ({ id: c.id, label: c.fullName }))
        },
        selectedDeputy: {
            get() {
                return this.deputyOptions.find(o => o.id === this.form.deputyId) || null
            },
            set(value) {
                this.form.deputyId = value?.id || null
            },
        },
        visibilityOptions() {
            return [
                { id: 'none', label: this.t('worktime', 'Niemand') },
                { id: 'team', label: this.t('worktime', 'Mein Team') },
                { id: 'all', label: this.t('worktime', 'Alle Mitarbeiter') },
            ]
        },
        detailOptions() {
            return [
                { id: 'hidden', label: this.t('worktime', 'Nur „Abwesend" anzeigen') },
                { id: 'detailed', label: this.t('worktime', 'Grund anzeigen (Urlaub, Fortbildung, …)') },
            ]
        },
        selectedVisibility: {
            get() {
                return this.visibilityOptions.find(o => o.id === this.form.absenceVisibility) || null
            },
            set(value) {
                this.form.absenceVisibility = value?.id || 'none'
            },
        },
        selectedDetail: {
            get() {
                return this.detailOptions.find(o => o.id === this.form.absenceDetail) || null
            },
            set(value) {
                this.form.absenceDetail = value?.id || 'hidden'
            },
        },
    },
    watch: {
        currentEmployee: {
            immediate: true,
            handler(employee) {
                if (employee) {
                    this.loadFromEmployee(employee)
                }
            },
        },
        // Rechte koennen sich per fetchPermissions aendern: ein per Link gewaehlter Punkt soll dann noch greifen.
        availableSectionIds(ids) {
            this.activeSection = pickSection(sectionFromHash(window.location.hash), ids, this.activeSection)
        },
    },
    async created() {
        this.activeSection = pickSection(sectionFromHash(window.location.hash), this.availableSectionIds)
        // Load colleagues (id + name only) for the deputy picker (#343).
        this.colleagues = await EmployeeService.getSelectableEmployees() || []
    },
    methods: {
        ...mapActions(useEmployeesStore, ['updateMyDefaults', 'updateMyDeputy']),
        setActiveSection(id) {
            this.activeSection = id
            writeSectionToUrl('/my-settings', id)
        },
        loadFromEmployee(employee) {
            this.form.defaultStartTime = employee.defaultStartTime || '08:00'
            this.form.defaultEndTime = employee.defaultEndTime || '17:00'
            // 0 und null sind gleichbedeutend („keine persönliche Vorgabe") und
            // werden als leeres Feld angezeigt (#696).
            this.form.defaultBreakMinutes = employee.defaultBreakMinutes ? String(employee.defaultBreakMinutes) : ''
            this.form.absenceVisibility = employee.absenceVisibility || 'none'
            this.form.absenceDetail = employee.absenceDetail || 'hidden'
            this.form.deputyId = employee.deputyId ?? null
            this.originalValues.defaultStartTime = this.form.defaultStartTime
            this.originalValues.defaultEndTime = this.form.defaultEndTime
            this.originalValues.defaultBreakMinutes = this.form.defaultBreakMinutes
            this.originalValues.absenceVisibility = this.form.absenceVisibility
            this.originalValues.absenceDetail = this.form.absenceDetail
        },
        async saveWorkTimes() {
            this.savingWorkTimes = true
            this.workTimesSaved = false
            try {
                await this.updateMyDefaults({
                    defaultStartTime: this.form.defaultStartTime || '',
                    defaultEndTime: this.form.defaultEndTime || '',
                    // Leeres Feld = 0 („keine persönliche Vorgabe"). Bewusst 0 statt
                    // null: das NC-AppFramework ersetzt einen null-Body-Wert durch den
                    // Parameter-Default, sodass null nie als „leeren" im Service ankäme.
                    defaultBreakMinutes: this.form.defaultBreakMinutes === '' || this.form.defaultBreakMinutes === null
                        ? 0
                        : Number(this.form.defaultBreakMinutes),
                })
                this.originalValues.defaultStartTime = this.form.defaultStartTime
                this.originalValues.defaultEndTime = this.form.defaultEndTime
                this.originalValues.defaultBreakMinutes = this.form.defaultBreakMinutes
                this.workTimesSaved = true
                setTimeout(() => { this.workTimesSaved = false }, 2000)
            } catch (error) {
                console.error('Failed to save work times:', error)
                showError(error.userMessage || t('worktime', 'Fehler beim Speichern'))
            } finally {
                this.savingWorkTimes = false
            }
        },
        async saveVisibility() {
            this.savingVisibility = true
            this.visibilitySaved = false
            try {
                await this.updateMyDefaults({
                    absenceVisibility: this.form.absenceVisibility,
                })
                this.originalValues.absenceVisibility = this.form.absenceVisibility
                this.visibilitySaved = true
                setTimeout(() => { this.visibilitySaved = false }, 2000)
            } catch (error) {
                console.error('Failed to save visibility:', error)
                showError(error.userMessage || t('worktime', 'Fehler beim Speichern'))
                this.form.absenceVisibility = this.originalValues.absenceVisibility
            } finally {
                this.savingVisibility = false
            }
        },
        async saveDetail() {
            this.savingDetail = true
            this.detailSaved = false
            try {
                await this.updateMyDefaults({
                    absenceDetail: this.form.absenceDetail,
                })
                this.originalValues.absenceDetail = this.form.absenceDetail
                this.detailSaved = true
                setTimeout(() => { this.detailSaved = false }, 2000)
            } catch (error) {
                console.error('Failed to save detail:', error)
                showError(error.userMessage || t('worktime', 'Fehler beim Speichern'))
                this.form.absenceDetail = this.originalValues.absenceDetail
            } finally {
                this.savingDetail = false
            }
        },
        async saveDeputy() {
            this.savingDeputy = true
            this.deputySaved = false
            try {
                await this.updateMyDeputy(this.form.deputyId)
                this.deputySaved = true
                setTimeout(() => { this.deputySaved = false }, 2000)
            } catch (error) {
                console.error('Failed to save deputy:', error)
                showError(error.userMessage || t('worktime', 'Fehler beim Speichern'))
            } finally {
                this.savingDeputy = false
            }
        },
    },
}
</script>

<style scoped>
.my-settings-view {
    padding: 20px;
    padding-left: 50px;
    max-width: 1100px;
}

.settings-layout {
    display: grid;
    grid-template-columns: 240px 1fr;
    gap: 24px;
    align-items: start;
}

.settings-content {
    min-width: 0;
}

@media (max-width: 900px) {
    .settings-layout {
        grid-template-columns: 1fr;
    }
}

.view-header {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
}

.my-settings-view h2 {
    margin: 0;
}

.settings-form {
    margin-top: 8px;
}

.form-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0 24px;
    align-items: flex-end;
}

.form-group {
    margin-bottom: 16px;
}

.form-group label {
    display: block;
    margin-bottom: 6px;
    font-weight: 500;
}

.time-input {
    width: 8rem;
    padding: 8px;
    border: 1px solid var(--color-border-dark, var(--color-border));
    border-radius: var(--border-radius);
}

.time-input:focus,
.break-input:focus {
    border-color: var(--color-primary-element);
}

.break-input {
    width: 8rem;
    padding: 8px;
    border: 1px solid var(--color-border-dark, var(--color-border));
    border-radius: var(--border-radius);
}

.hint {
    color: var(--color-text-maxcontrast);
    font-size: 0.9em;
    margin: 0 0 16px 0;
}

.save-indicator {
    display: flex;
    align-items: center;
    margin-bottom: 16px;
    min-height: 36px;
}

.visibility-row {
    display: flex;
    align-items: center;
    gap: 10px;
}

.visibility-select {
    min-width: 16rem;
}

.saved-hint {
    color: var(--color-success-text);
    font-size: 13px;
}


</style>
