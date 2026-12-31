<template>
    <div class="approval-view">
        <div class="view-header">
            <h2>{{ t('worktime', 'Genehmigungen') }}</h2>
        </div>

        <NcLoadingIcon v-if="loading" :size="44" class="loading" />

        <template v-else>
            <div class="view-toolbar status-toolbar">
                <div class="layout-seg" role="group" :aria-label="t('worktime', 'Status')">
                    <button class="seg-btn" :class="{ active: statusView === 'open' }" @click="statusView = 'open'">
                        {{ t('worktime', 'Offen') }}
                    </button>
                    <button class="seg-btn" :class="{ active: statusView === 'approved' }" @click="showApproved()">
                        {{ t('worktime', 'Genehmigt') }}
                    </button>
                    <button v-if="monthCloseActive" class="seg-btn" :class="{ active: statusView === 'close' }" @click="showMonthClose()">
                        {{ t('worktime', 'Monatsabschluss') }}
                    </button>
                </div>
            </div>

            <template v-if="statusView === 'open'">
            <!-- Eingangsliste: Urlaubsanträge + Monatsabschlüsse, älteste zuerst (#344/#240) -->
            <section v-if="inboxItems.length > 0" class="inbox">
                <div class="view-toolbar">
                    <div class="layout-seg" role="group" :aria-label="t('worktime', 'Filter')">
                        <button class="seg-btn" :class="{ active: kindFilter === 'all' }" @click="kindFilter = 'all'">
                            <FormatListBulletedIcon :size="18" />
                            {{ t('worktime', 'Alle') }}
                        </button>
                        <button class="seg-btn" :class="{ active: kindFilter === 'absence' }" @click="kindFilter = 'absence'">
                            <CalendarIcon :size="18" />
                            {{ t('worktime', 'Urlaub') }}
                        </button>
                        <button class="seg-btn" :class="{ active: kindFilter === 'month' }" @click="kindFilter = 'month'">
                            <ClockOutlineIcon :size="18" />
                            {{ t('worktime', 'Zeiten') }}
                        </button>
                        <button v-if="emergencyItems.length > 0" class="seg-btn" :class="{ active: kindFilter === 'emergency' }" @click="kindFilter = 'emergency'">
                            <AlertOutlineIcon :size="18" />
                            {{ t('worktime', 'Notarbeit') }}
                        </button>
                    </div>
                    <div v-if="departmentOptions.length > 1 || filterDepartmentId !== null" class="dept-filter">
                        <label for="approvalDeptFilter">{{ t('worktime', 'Abteilung') }}</label>
                        <NcSelect label-outside input-id="approvalDeptFilter"
                            v-model="selectedDepartment"
                            :options="departmentOptions"
                            :placeholder="t('worktime', 'Alle Abteilungen')"
                            label="label"
                            class="dept-filter-select" />
                    </div>
                </div>

                <div class="approval-card wt-fit">
                <table class="approval-table wt-fit-table">
                    <thead>
                        <tr>
                            <th>{{ t('worktime', 'Mitarbeiter') }}</th>
                            <th>{{ t('worktime', 'Art') }}</th>
                            <th>{{ t('worktime', 'Details') }}</th>
                            <th class="actions-col">{{ t('worktime', 'Aktion') }}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="item in filteredItems"
                            :key="item.key"
                            :class="{ 'row-clickable': item.kind === 'month' }"
                            @click="item.kind === 'month' && openMonthDetail(item)">
                            <td>
                                <div class="who">
                                    <NcAvatar :user="item.employeeUserId" :display-name="item.employeeName" :size="30" />
                                    <span class="employee-name">{{ item.employeeName }}</span>
                                </div>
                            </td>
                            <td>
                                <span class="kind" :class="item.kind">
                                    <span class="kind-dot"></span>
                                    {{ item.kind === 'month' ? t('worktime', 'Monat') : item.typeLabel }}
                                </span>
                            </td>
                            <td class="detail">
                                <div>{{ item.detail }}</div>
                                <div v-if="item.note" class="note-line">
                                    <span class="note-label">{{ t('worktime', 'Bemerkung') }}:</span> {{ item.note }}
                                </div>
                            </td>
                            <td class="actions-col wt-fit-actions">
                                <div class="actions" @click.stop>
                                    <template v-if="item.kind === 'absence'">
                                        <NcButton variant="primary"
                                            :disabled="processingAbsence === item.id"
                                            @click="approveAbsence(item.id)">
                                            <template #icon><CheckIcon :size="18" /></template>
                                            {{ t('worktime', 'Genehmigen') }}
                                        </NcButton>
                                        <NcButton variant="tertiary"
                                            :disabled="processingAbsence === item.id"
                                            @click="rejectAbsence(item.id)">
                                            <template #icon><CloseIcon :size="18" /></template>
                                            {{ t('worktime', 'Ablehnen') }}
                                        </NcButton>
                                    </template>
                                    <template v-else-if="item.kind === 'emergency'">
                                        <NcButton variant="primary"
                                            :disabled="processingEmergency === item.id"
                                            @click="approveEmergencyItem(item)">
                                            <template #icon><CheckIcon :size="18" /></template>
                                            {{ t('worktime', 'Genehmigen') }}
                                        </NcButton>
                                    </template>
                                    <template v-else>
                                        <NcButton variant="primary"
                                            :disabled="processingMonth === item.key"
                                            @click="approveMonthItem(item)">
                                            <template #icon><CheckIcon :size="18" /></template>
                                            {{ t('worktime', 'Genehmigen') }}
                                        </NcButton>
                                        <NcButton variant="tertiary"
                                            :disabled="processingMonth === item.key"
                                            @click="openRejectModal(item)">
                                            <template #icon><CloseIcon :size="18" /></template>
                                            {{ t('worktime', 'Zurückweisen') }}
                                        </NcButton>
                                    </template>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
                </div>
            </section>

            <!-- Zur Kenntnisnahme: gemeldete Abwesenheiten (z.B. Krankheit), keine Genehmigung nötig -->
            <section v-if="informationalAbsences.length > 0" class="info-section">
                <h3>
                    {{ t('worktime', 'Zur Kenntnisnahme') }}
                    <InfoIcon>{{ t('worktime', 'Diese Abwesenheiten (z.B. Krankheit) werden nur gemeldet und brauchen keine Genehmigung. Sie werden automatisch in der Sollberechnung berücksichtigt.') }}</InfoIcon>
                    ({{ informationalAbsences.length }})
                </h3>
                <div class="approval-card wt-fit">
                <table class="approval-table wt-fit-table">
                    <tbody>
                        <tr v-for="absence in informationalAbsences" :key="'info-' + absence.id">
                            <td>
                                <div class="who">
                                    <NcAvatar :user="absence.employeeUserId" :display-name="absence.employeeName" :size="30" />
                                    <span class="employee-name">{{ absence.employeeName }}</span>
                                </div>
                            </td>
                            <td><span class="kind sick"><span class="kind-dot"></span>{{ getAbsenceTypeLabel(absence.type) }}</span></td>
                            <td class="detail">{{ formatDate(absence.startDate) }} – {{ formatDate(absence.endDate) }} · {{ formatDaysLabel(absence.days) }}</td>
                            <td class="actions-col wt-fit-actions"></td>
                        </tr>
                    </tbody>
                </table>
                </div>
            </section>

            <NcEmptyContent v-if="inboxItems.length === 0 && informationalAbsences.length === 0"
                :name="t('worktime', 'Keine offenen Genehmigungen')">
                <template #icon><CheckIcon /></template>
                <template #description>
                    {{ t('worktime', 'Aktuell wartet nichts auf deine Genehmigung.') }}
                </template>
            </NcEmptyContent>
            </template>

            <template v-else-if="statusView === 'close'">
                <div class="view-toolbar">
                    <MonthPicker :year="closeMonth.year" :month="closeMonth.month" @update="onCloseMonthChange" />
                    <div v-if="closeDepartmentOptions.length > 1 || filterDepartmentId !== null" class="dept-filter">
                        <label for="closeDeptFilter">{{ t('worktime', 'Abteilung') }}</label>
                        <NcSelect label-outside input-id="closeDeptFilter"
                            v-model="selectedDepartment"
                            :options="closeDepartmentOptions"
                            :placeholder="t('worktime', 'Alle Abteilungen')"
                            label="label"
                            class="dept-filter-select" />
                    </div>
                </div>
                <NcLoadingIcon v-if="closeLoading" :size="44" class="loading" />
                <div v-else-if="visibleCloseRows.length" class="approval-card wt-fit">
                <table class="approval-table wt-fit-table">
                    <thead>
                        <tr>
                            <th>{{ t('worktime', 'Mitarbeiter') }}</th>
                            <th>{{ t('worktime', 'Status') }}</th>
                            <th v-if="closeCanReopen" class="actions-col">{{ t('worktime', 'Aktion') }}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="row in visibleCloseRows" :key="'c-' + row.employeeId">
                            <td>
                                <div class="who">
                                    <NcAvatar :user="row.employeeUserId" :display-name="row.employeeName" :size="30" />
                                    <span class="employee-name">{{ row.employeeName }}</span>
                                </div>
                            </td>
                            <td class="detail">{{ closeStatusLabel(row) }}</td>
                            <td v-if="closeCanReopen" class="actions-col">
                                <div v-if="row.closed" class="actions">
                                    <NcButton variant="tertiary" @click="openCloseReopen(row)">
                                        <template #icon><RestoreIcon :size="18" /></template>
                                        {{ t('worktime', 'Wieder öffnen') }}
                                    </NcButton>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
                </div>
                <NcEmptyContent v-else :name="t('worktime', 'Keine Mitarbeitenden')">
                    <template #icon><CheckIcon /></template>
                </NcEmptyContent>
            </template>

            <!-- Genehmigte Monate und Abwesenheiten -->
            <template v-else>
                <NcLoadingIcon v-if="approvedLoading" :size="44" class="loading" />
                <template v-else-if="approvedItems.length">
                <div class="view-toolbar">
                    <div class="layout-seg" role="group" :aria-label="t('worktime', 'Filter')">
                        <button class="seg-btn" :class="{ active: approvedKindFilter === 'all' }" @click="kindFilter = 'all'">
                            <FormatListBulletedIcon :size="18" />
                            {{ t('worktime', 'Alle') }}
                        </button>
                        <button class="seg-btn" :class="{ active: approvedKindFilter === 'absence' }" @click="kindFilter = 'absence'">
                            <CalendarIcon :size="18" />
                            {{ t('worktime', 'Urlaub') }}
                        </button>
                        <button class="seg-btn" :class="{ active: approvedKindFilter === 'month' }" @click="kindFilter = 'month'">
                            <ClockOutlineIcon :size="18" />
                            {{ t('worktime', 'Zeiten') }}
                        </button>
                    </div>
                    <div v-if="approvedDepartmentOptions.length > 1 || filterDepartmentId !== null" class="dept-filter">
                        <label for="approvedDeptFilter">{{ t('worktime', 'Abteilung') }}</label>
                        <NcSelect label-outside input-id="approvedDeptFilter"
                            v-model="selectedDepartment"
                            :options="approvedDepartmentOptions"
                            :placeholder="t('worktime', 'Alle Abteilungen')"
                            label="label"
                            class="dept-filter-select" />
                    </div>
                </div>
                <div v-if="filteredApprovedItems.length" class="approval-card wt-fit">
                <table class="approval-table wt-fit-table">
                    <thead>
                        <tr>
                            <th>{{ t('worktime', 'Mitarbeiter') }}</th>
                            <th>{{ t('worktime', 'Art') }}</th>
                            <th>{{ t('worktime', 'Details') }}</th>
                            <th class="approved-col">{{ t('worktime', 'Genehmigt am') }}</th>
                            <th class="actions-col">{{ t('worktime', 'Aktion') }}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="item in visibleApprovedItems" :key="item.key">
                            <td>
                                <div class="who">
                                    <NcAvatar :user="item.employeeUserId" :display-name="item.employeeName" :size="30" />
                                    <span class="employee-name">{{ item.employeeName }}</span>
                                </div>
                            </td>
                            <td>
                                <span class="kind" :class="item.kind">
                                    <span class="kind-dot"></span>
                                    {{ item.typeLabel }}
                                </span>
                            </td>
                            <td class="detail">
                                <div>{{ item.detail }}</div>
                                <div v-if="item.note" class="note-line">
                                    <span class="note-label">{{ t('worktime', 'Bemerkung') }}:</span> {{ item.note }}
                                </div>
                                <div v-if="item.approvedAt" class="approved-inline">{{ t('worktime', 'Genehmigt am') }}: {{ formatDate(item.approvedAt) }}<div v-if="item.approvedByName">{{ t('worktime', 'von {name}', { name: item.approvedByName }) }}</div></div>
                            </td>
                            <td class="detail approved-col" :data-label="t('worktime', 'Genehmigt am')">
                                <div class="approved-at">{{ item.approvedAt ? formatDate(item.approvedAt) : '–' }}</div>
                                <div v-if="item.approvedByName" class="note-line">
                                    {{ t('worktime', 'von {name}', { name: item.approvedByName }) }}
                                </div>
                            </td>
                            <td class="actions-col wt-fit-actions">
                                <div class="actions">
                                    <NcButton v-if="item.kind === 'month'"
                                        variant="tertiary"
                                        :disabled="reopeningKey === approvedKey(item.month)"
                                        @click="openReopenApproved(item.month)">
                                        <template #icon><RestoreIcon :size="18" /></template>
                                        {{ t('worktime', 'Genehmigung zurücknehmen') }}
                                    </NcButton>
                                    <NcButton v-else-if="canManageEmployees"
                                        variant="tertiary"
                                        :disabled="cancellingAbsenceId === item.id"
                                        @click="cancelApprovedAbsence(item)">
                                        <template #icon><CloseIcon :size="18" /></template>
                                        {{ t('worktime', 'Stornieren') }}
                                    </NcButton>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
                <div ref="approvedSentinel" class="approved-sentinel"></div>
                </div>
                <NcEmptyContent v-else :name="t('worktime', 'Keine Einträge für diesen Filter')">
                    <template #icon><CheckIcon /></template>
                </NcEmptyContent>
                </template>
                <NcEmptyContent v-else
                    :name="t('worktime', 'Noch nichts genehmigt')">
                    <template #icon><CheckIcon /></template>
                </NcEmptyContent>
            </template>
        </template>

        <!-- Monat zurückweisen (Grund erforderlich) -->
        <NcModal v-if="showRejectModal" label-id="wt-reject-month-title" @close="closeRejectModal">
            <div class="reject-modal">
                <h3 id="wt-reject-month-title">{{ t('worktime', 'Monat zurückweisen') }}</h3>
                <p>{{ rejectTarget ? getMonthName(rejectTarget.month) + ' ' + rejectTarget.year + ' – ' + rejectTarget.employeeName : '' }}</p>
                <label for="reject-reason">{{ t('worktime', 'Begründung') }}</label>
                <textarea id="reject-reason" v-model="rejectReason" rows="3"
                    :placeholder="t('worktime', 'Warum wird der Monat zurückgewiesen?')"></textarea>
                <div class="form-actions">
                    <NcButton variant="tertiary" @click="closeRejectModal">{{ t('worktime', 'Abbrechen') }}</NcButton>
                    <NcButton variant="primary"
                        :disabled="!rejectReason.trim() || rejectingKey !== null"
                        @click="submitReject">
                        {{ t('worktime', 'Zurückweisen') }}
                    </NcButton>
                </div>
            </div>
        </NcModal>

        <!-- Genehmigung zurücknehmen (#387, Grund erforderlich) -->
        <NcModal v-if="showReopenModal" label-id="wt-reopen-month-title" @close="closeReopenModal">
            <div class="reject-modal">
                <h3 id="wt-reopen-month-title">{{ t('worktime', 'Genehmigung zurücknehmen') }}</h3>
                <p>{{ reopenTarget ? getMonthName(reopenTarget.month) + ' ' + reopenTarget.year + ' – ' + reopenTarget.employeeName : '' }}</p>
                <p class="reopen-hint">{{ t('worktime', 'Der Monat wird wieder zur Bearbeitung freigegeben. Der Mitarbeiter kann korrigieren und erneut einreichen.') }}</p>
                <label for="reopen-reason">{{ t('worktime', 'Begründung') }}</label>
                <textarea id="reopen-reason" v-model="reopenReason" rows="3"
                    :placeholder="t('worktime', 'Warum wird die Genehmigung zurückgenommen?')"></textarea>
                <div class="form-actions">
                    <NcButton variant="tertiary" @click="closeReopenModal">{{ t('worktime', 'Abbrechen') }}</NcButton>
                    <NcButton variant="primary"
                        :disabled="!reopenReason.trim() || reopeningKey !== null"
                        @click="submitReopenApproved">
                        {{ t('worktime', 'Genehmigung zurücknehmen') }}
                    </NcButton>
                </div>
            </div>
        </NcModal>

        <NcModal v-if="closeReopenTarget" label-id="wt-close-reopen-title" @close="closeCloseReopen">
            <div class="reject-modal">
                <h3 id="wt-close-reopen-title">{{ t('worktime', 'Monat wieder öffnen') }}</h3>
                <p>{{ getMonthName(closeMonth.month) + ' ' + closeMonth.year + ' – ' + closeReopenTarget.employeeName }}</p>
                <p class="reopen-hint">{{ t('worktime', 'Der Monat wird wieder zur Bearbeitung freigegeben. Die Begründung wird protokolliert.') }}</p>
                <label for="close-reopen-reason">{{ t('worktime', 'Begründung') }}</label>
                <textarea id="close-reopen-reason" v-model="closeReopenReason" rows="3"
                    :placeholder="t('worktime', 'Warum wird der Monat wieder geöffnet?')"></textarea>
                <div class="form-actions">
                    <NcButton variant="tertiary" @click="closeCloseReopen">{{ t('worktime', 'Abbrechen') }}</NcButton>
                    <NcButton variant="primary"
                        :disabled="!closeReopenReason.trim() || closeReopening"
                        @click="submitCloseReopen">
                        {{ t('worktime', 'Wieder öffnen') }}
                    </NcButton>
                </div>
            </div>
        </NcModal>

        <!-- Monats-Details vor dem Abnehmen -->
        <MonthApprovalModal v-if="detailItem"
            :item="detailItem"
            :archive-configured="archiveConfigured"
            @approve="onModalApprove"
            @reject="onModalReject"
            @close="detailItem = null" />
    </div>
</template>

<script>
import NcLoadingIcon from '@nextcloud/vue/components/NcLoadingIcon'
import NcEmptyContent from '@nextcloud/vue/components/NcEmptyContent'
import NcAvatar from '@nextcloud/vue/components/NcAvatar'
import NcButton from '@nextcloud/vue/components/NcButton'
import NcModal from '@nextcloud/vue/components/NcModal'
import CheckIcon from 'vue-material-design-icons/Check.vue'
import CloseIcon from 'vue-material-design-icons/Close.vue'
import FormatListBulletedIcon from 'vue-material-design-icons/FormatListBulleted.vue'
import CalendarIcon from 'vue-material-design-icons/Calendar.vue'
import ClockOutlineIcon from 'vue-material-design-icons/ClockOutline.vue'
import AlertOutlineIcon from 'vue-material-design-icons/AlertOutline.vue'
import RestoreIcon from 'vue-material-design-icons/Restore.vue'
import NcSelect from '@nextcloud/vue/components/NcSelect'
import { mapState } from 'pinia'
import { useDepartmentsStore } from '../stores/departments.ts'
import { useEmployeesStore } from '../stores/employees.ts'
import { usePermissionsStore } from '../stores/permissions.ts'
import TimeEntryService from '../services/TimeEntryService.js'
import AbsenceService from '../services/AbsenceService.js'
import { formatDate, getLocale } from '../utils/dateUtils.js'
import { formatDaysLabel, getAbsenceTypeLabel } from '../utils/formatters.js'
import { formatMinutes } from '../utils/timeUtils.js'
import { showSuccess, showError } from '@nextcloud/dialogs'
import MonthPicker from '../components/MonthPicker.vue'
import MonthCloseService from '../services/MonthCloseService.js'
import InfoIcon from '../components/InfoIcon.vue'
import MonthApprovalModal from '../components/MonthApprovalModal.vue'
import { departmentFilterOptions, matchesDepartment } from '../utils/departmentFilter.js'
import { confirmAction } from '../utils/errorHandler.js'
import { buildApprovedItems, filterApprovedItems } from '../utils/approvedItems.js'

function previousMonth() {
    const d = new Date()
    d.setDate(1)
    d.setMonth(d.getMonth() - 1)
    return { year: d.getFullYear(), month: d.getMonth() + 1 }
}

export default {
    name: 'ApprovalOverviewView',
    components: {
        InfoIcon,
        MonthPicker,
        MonthApprovalModal,
        NcSelect,
        NcLoadingIcon,
        NcEmptyContent,
        NcAvatar,
        NcButton,
        NcModal,
        CheckIcon,
        CloseIcon,
        FormatListBulletedIcon,
        CalendarIcon,
        ClockOutlineIcon,
        AlertOutlineIcon,
        RestoreIcon,
    },
    data() {
        return {
            pendingAbsences: [],
            pendingMonths: [],
            pendingEmergency: [],
            informationalAbsences: [],
            loading: false,
            kindFilter: 'all',
            filterDepartmentId: null,
            processingAbsence: null,
            processingMonth: null,
            processingEmergency: null,
            showRejectModal: false,
            rejectTarget: null,
            rejectReason: '',
            rejectingKey: null,
            detailItem: null,
            archiveConfigured: false,
            // Genehmigte Monate (#387)
            statusView: 'open',
            approvedMonths: [],
            approvedAbsences: [],
            cancellingAbsenceId: null,
            approvedLoaded: false,
            approvedLoading: false,
            approvedVisible: 50,
            showReopenModal: false,
            reopenTarget: null,
            reopenReason: '',
            reopeningKey: null,
            closeMonth: previousMonth(),
            closeRows: [],
            closeCanReopen: false,
            closeLoading: false,
            closeReopenTarget: null,
            closeReopenReason: '',
            closeReopening: false,
        }
    },
    computed: {
        ...mapState(useDepartmentsStore, ['departments']),
        ...mapState(useEmployeesStore, ['employees']),
        ...mapState(usePermissionsStore, ['canManageSettings', 'canManageEmployees', 'monthCloseActive']),
        departmentsById() {
            const map = {}
            for (const d of this.departments) {
                map[d.id] = d
            }
            return map
        },
        departmentName() {
            return (id) => this.departmentsById[id]?.name || this.t('worktime', 'Abteilung')
        },
        /**
         * departmentId for an inbox item. Month items carry employeeId; absence
         * and emergency items carry employeeUserId — both resolve via the
         * (permission-scoped) employees store. Missing lookups fall through to
         * the "no department" bucket, so the filter can only ever narrow.
         */
        employeeDeptById() {
            const map = {}
            for (const e of this.employees) {
                map[e.id] = e.departmentId ?? null
            }
            return map
        },
        employeeDeptByUserId() {
            const map = {}
            for (const e of this.employees) {
                map[e.userId] = e.departmentId ?? null
            }
            return map
        },
        itemDepartmentId() {
            return (item) => {
                if (item.employeeId != null) {
                    return this.employeeDeptById[item.employeeId] ?? null
                }
                if (item.employeeUserId != null) {
                    return this.employeeDeptByUserId[item.employeeUserId] ?? null
                }
                return null
            }
        },
        departmentOptions() {
            return departmentFilterOptions(
                this.inboxItems,
                item => this.itemDepartmentId(item),
                id => this.departmentName(id),
                this.t('worktime', 'Ohne Abteilung'),
            )
        },
        selectedDepartment: {
            get() {
                const options = { approved: this.approvedDepartmentOptions, close: this.closeDepartmentOptions }[this.statusView] ?? this.departmentOptions
                return options.find(o => o.id === this.filterDepartmentId) || null
            },
            set(value) {
                this.filterDepartmentId = value ? value.id : null
            },
        },
        absenceItems() {
            return this.pendingAbsences.map(a => ({
                key: 'a-' + a.id,
                kind: 'absence',
                id: a.id,
                employeeName: a.employeeName,
                employeeUserId: a.employeeUserId,
                typeLabel: getAbsenceTypeLabel(a.type),
                detail: `${formatDate(a.startDate)} – ${formatDate(a.endDate)} · ${formatDaysLabel(a.days)}`,
                note: a.note || '',
                waitingSince: (a.createdAt || a.startDate || '').slice(0, 10),
            }))
        },
        monthItems() {
            return this.pendingMonths.map(m => ({
                key: `m-${m.employeeId}-${m.year}-${m.month}`,
                kind: 'month',
                employeeId: m.employeeId,
                year: m.year,
                month: m.month,
                employeeName: m.employeeName,
                employeeUserId: m.employeeUserId,
                detail: `${this.getMonthName(m.month)} ${m.year} · ${formatMinutes(m.actualMinutes)} h · ${m.entryCount} ${t('worktime', 'Einträge')}`,
                waitingSince: (m.submittedAt || `${m.year}-${String(m.month).padStart(2, '0')}-01`).slice(0, 10),
            }))
        },
        emergencyItems() {
            return this.pendingEmergency.map(e => ({
                key: 'e-' + e.id,
                kind: 'emergency',
                id: e.id,
                employeeName: e.employeeName,
                employeeUserId: e.employeeUserId,
                typeLabel: t('worktime', 'Notarbeit'),
                detail: [
                    formatDate(e.date),
                    `${e.startTime} – ${e.endTime}`,
                    ...(e.breakMinutes > 0 ? [t('worktime', '{min} Min Pause', { min: e.breakMinutes })] : []),
                    `${formatMinutes(e.workMinutes)} h`,
                ].join(' · '),
                seen: { date: e.date, startTime: e.startTime, endTime: e.endTime, breakMinutes: e.breakMinutes },
                note: e.description || '',
                waitingSince: (e.date || '').slice(0, 10),
            }))
        },
        inboxItems() {
            return [...this.absenceItems, ...this.monthItems, ...this.emergencyItems]
                .sort((a, b) => a.waitingSince.localeCompare(b.waitingSince))
        },
        absenceCount() {
            return this.absenceItems.length
        },
        monthCount() {
            return this.monthItems.length
        },
        filteredItems() {
            return this.inboxItems.filter(i =>
                (this.kindFilter === 'all' || i.kind === this.kindFilter)
                && matchesDepartment(this.itemDepartmentId(i), this.filterDepartmentId),)
        },
        closeDepartmentOptions() {
            return departmentFilterOptions(
                this.closeRows,
                row => row.departmentId ?? null,
                id => this.departmentName(id),
                this.t('worktime', 'Ohne Abteilung'),
            )
        },
        visibleCloseRows() {
            return this.closeRows.filter(r => matchesDepartment(r.departmentId ?? null, this.filterDepartmentId))
        },
        approvedItems() {
            return buildApprovedItems(this.approvedMonths, this.approvedAbsences, {
                monthLabel: () => this.t('worktime', 'Monat'),
                monthDetail: m => `${this.approvedMonthLabel(m)} · ${this.hoursLabel(m.actualMinutes)}`,
                absenceLabel: a => getAbsenceTypeLabel(a.type),
                absenceDetail: a => `${formatDate(a.startDate)} – ${formatDate(a.endDate)} · ${formatDaysLabel(a.days)}`,
            })
        },
        // The emergency filter only exists for open items.
        approvedKindFilter() {
            return this.kindFilter === 'emergency' ? 'all' : this.kindFilter
        },
        approvedDepartmentOptions() {
            return departmentFilterOptions(
                this.approvedItems,
                item => this.itemDepartmentId(item),
                id => this.departmentName(id),
                this.t('worktime', 'Ohne Abteilung'),
            )
        },
        filteredApprovedItems() {
            return filterApprovedItems(this.approvedItems, this.approvedKindFilter, this.filterDepartmentId, this.itemDepartmentId)
        },
        visibleApprovedItems() {
            return this.filteredApprovedItems.slice(0, this.approvedVisible)
        },
    },
    watch: {
        // A new filter result starts at the first page and needs the observer on the fresh sentinel.
        filteredApprovedItems() {
            this.approvedVisible = 50
            this.$nextTick(() => this.setupApprovedObserver())
        },
        // The department filter is shared by the tabs; drop a choice the current tab cannot offer.
        statusView() {
            const options = { approved: this.approvedDepartmentOptions, close: this.closeDepartmentOptions }[this.statusView] ?? this.departmentOptions
            if (this.filterDepartmentId !== null && !options.some(o => o.id === this.filterDepartmentId)) {
                this.filterDepartmentId = null
            }
        },
    },
    created() {
        this.loadData()
        // Departments (labels) + employees (employeeId/userId -> departmentId map)
        // back the department filter. Both endpoints are permission-scoped.
        useDepartmentsStore().fetchDepartments()
        useEmployeesStore().fetchEmployees()
    },
    beforeUnmount() {
        if (this._approvedObserver) {
            this._approvedObserver.disconnect()
        }
    },
    methods: {
        formatDaysLabel,
        getAbsenceTypeLabel,
        formatDate,
        getMonthName(month) {
            const names = [
                t('worktime', 'Januar'),
t('worktime', 'Februar'),
t('worktime', 'März'),
                t('worktime', 'April'),
t('worktime', 'Mai'),
t('worktime', 'Juni'),
                t('worktime', 'Juli'),
t('worktime', 'August'),
t('worktime', 'September'),
                t('worktime', 'Oktober'),
t('worktime', 'November'),
t('worktime', 'Dezember'),
            ]
            return names[month - 1] || String(month)
        },
        approvedKey(m) {
            return `${m.employeeId}-${m.year}-${m.month}`
        },
        approvedMonthLabel(m) {
            return `${this.getMonthName(m.month)} ${m.year}`
        },
        hoursLabel(minutes) {
            return `${formatMinutes(minutes)} h`
        },
        async showApproved() {
            this.statusView = 'approved'
            if (!this.approvedLoaded) {
                await this.loadApproved()
            }
            this.$nextTick(() => this.setupApprovedObserver())
        },
        async loadApproved() {
            this.approvedLoading = true
            const [months, absences] = await Promise.allSettled([
                TimeEntryService.getApprovedMonths(),
                AbsenceService.getApproved(),
            ])
            this.approvedMonths = months.status === 'fulfilled' ? (months.value || []) : []
            this.approvedAbsences = absences.status === 'fulfilled' ? (absences.value || []) : []
            if (months.status === 'rejected' || absences.status === 'rejected') {
                showError(t('worktime', 'Nicht alle genehmigten Einträge konnten geladen werden.'))
            }
            this.approvedVisible = 50
            this.approvedLoaded = true
            this.approvedLoading = false
            this.$nextTick(() => this.setupApprovedObserver())
        },
        async cancelApprovedAbsence(item) {
            const confirmed = await confirmAction(
                t('worktime', 'Diese Abwesenheit stornieren? Sie bleibt mit Status "Storniert" sichtbar.'),
                t('worktime', 'Abwesenheit stornieren'),
                t('worktime', 'Stornieren'),
                true,
            )
            if (!confirmed) return
            this.cancellingAbsenceId = item.id
            try {
                await AbsenceService.cancel(item.id)
                showSuccess(t('worktime', 'Abwesenheit storniert'))
                this.approvedAbsences = this.approvedAbsences.filter(a => a.id !== item.id)
            } catch (error) {
                showError(error.message || t('worktime', 'Fehler beim Entfernen'))
                await this.loadApproved()
            } finally {
                this.cancellingAbsenceId = null
            }
        },
        setupApprovedObserver() {
            if (this._approvedObserver) {
                this._approvedObserver.disconnect()
            }
            const el = this.$refs.approvedSentinel
            if (!el || typeof IntersectionObserver === 'undefined') return
            this._approvedObserver = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting && this.approvedVisible < this.filteredApprovedItems.length) {
                    this.approvedVisible += 50
                }
            })
            this._approvedObserver.observe(el)
        },
        async showMonthClose() {
            this.statusView = 'close'
            await this.loadMonthClose()
        },
        onCloseMonthChange({ year, month }) {
            this.closeMonth = { year, month }
            this.loadMonthClose()
        },
        async loadMonthClose() {
            this.closeLoading = true
            try {
                const overview = await MonthCloseService.getOverview(this.closeMonth.year, this.closeMonth.month)
                this.closeRows = overview?.employees || []
                this.closeCanReopen = !!overview?.canReopen
            } catch (e) {
                console.error('Failed to load month close overview:', e)
                showError(t('worktime', 'Fehler beim Laden des Monatsabschlusses'))
            } finally {
                this.closeLoading = false
            }
        },
        closeStatusLabel(row) {
            if (!row.closed) return t('worktime', 'Noch nicht abgeschlossen')
            const date = row.closedAt ? new Date(row.closedAt).toLocaleDateString(getLocale()) : ''
            return row.closedBy
                ? t('worktime', 'Abgeschlossen am {date} von {name}', { date, name: row.closedBy })
                : t('worktime', 'Abgeschlossen am {date}', { date })
        },
        openCloseReopen(row) {
            this.closeReopenTarget = row
            this.closeReopenReason = ''
        },
        closeCloseReopen() {
            this.closeReopenTarget = null
            this.closeReopenReason = ''
        },
        async submitCloseReopen() {
            if (!this.closeReopenTarget || !this.closeReopenReason.trim()) return
            this.closeReopening = true
            try {
                await MonthCloseService.reopen(this.closeReopenTarget.employeeId, this.closeMonth.year, this.closeMonth.month, this.closeReopenReason.trim())
                showSuccess(t('worktime', 'Monat wieder geöffnet'))
                this.closeCloseReopen()
                await this.loadMonthClose()
            } catch (error) {
                showError(error.message || t('worktime', 'Fehler beim Öffnen des Monats.'))
            } finally {
                this.closeReopening = false
            }
        },
        openReopenApproved(m) {
            this.reopenTarget = m
            this.reopenReason = ''
            this.showReopenModal = true
        },
        closeReopenModal() {
            this.showReopenModal = false
            this.reopenTarget = null
            this.reopenReason = ''
        },
        async submitReopenApproved() {
            if (!this.reopenTarget || !this.reopenReason.trim()) return
            const m = this.reopenTarget
            this.reopeningKey = this.approvedKey(m)
            try {
                const result = await TimeEntryService.reopenMonth(m.employeeId, m.year, m.month, this.reopenReason.trim())
                showSuccess(t('worktime', '{count} Einträge zur Korrektur freigegeben', { count: result.reopened }))
                this.closeReopenModal()
                await this.loadApproved()
            } catch (error) {
                console.error('Failed to reopen month:', error)
                showError(t('worktime', 'Fehler beim Zurücknehmen der Genehmigung'))
            } finally {
                this.reopeningKey = null
            }
        },
        async loadData() {
            this.loading = true
            const results = await Promise.allSettled([
                AbsenceService.getPending(),
                TimeEntryService.getPendingMonths(),
                AbsenceService.getInformational(),
                // Admin-only endpoint: for everyone else a 403 would count as a load error.
                this.canManageSettings
                    ? TimeEntryService.getArchiveStatus()
                    : Promise.resolve({ configured: false }),
                TimeEntryService.getPendingEmergency(),
            ])
            this.pendingAbsences = results[0].status === 'fulfilled' ? (results[0].value || []) : []
            this.pendingMonths = results[1].status === 'fulfilled' ? (results[1].value || []) : []
            this.informationalAbsences = results[2].status === 'fulfilled' ? (results[2].value || []) : []
            this.archiveConfigured = results[3].status === 'fulfilled' ? !!(results[3].value?.configured) : false
            this.pendingEmergency = results[4].status === 'fulfilled' ? (results[4].value || []) : []
            // A failed request leaves its list empty, which looks exactly like
            // "nothing to approve". Say so instead of showing a silent gap (#537).
            const failed = results.some(r => r.status === 'rejected')
            results.forEach((r, i) => {
                if (r.status === 'rejected') {
                    const names = ['getPending', 'getPendingMonths', 'getInformational', 'getArchiveStatus', 'getPendingEmergency']
                    console.error(`Failed: ${names[i]}`, r.reason)
                }
            })
            if (failed) {
                showError(t('worktime', 'Genehmigungsdaten konnten nicht vollständig geladen werden. Die Liste ist möglicherweise unvollständig.'))
            }
            this.loading = false
        },
        async approveAbsence(absenceId) {
            this.processingAbsence = absenceId
            try {
                await AbsenceService.approve(absenceId)
                showSuccess(t('worktime', 'Abwesenheit genehmigt'))
                await this.loadData()
            } catch (error) {
                console.error('Failed to approve absence:', error)
                // #665: surface the server's reason (e.g. running punch, existing
                // time entries) instead of a generic message — the approver needs
                // to know WHY, so they can ask the employee to clock out first.
                showError(error.message || t('worktime', 'Fehler beim Genehmigen'))
            } finally {
                this.processingAbsence = null
            }
        },
        async approveEmergencyItem(item) {
            this.processingEmergency = item.id
            try {
                await TimeEntryService.approveEmergency(item.id, item.seen)
                showSuccess(t('worktime', 'Notarbeit freigegeben'))
                await this.loadData()
            } catch (error) {
                console.error('Failed to approve emergency work:', error)
                showError(error.message || t('worktime', 'Fehler beim Genehmigen'))
                await this.loadData()
            } finally {
                this.processingEmergency = null
            }
        },
        async rejectAbsence(absenceId) {
            this.processingAbsence = absenceId
            try {
                await AbsenceService.reject(absenceId)
                showSuccess(t('worktime', 'Abwesenheit abgelehnt'))
                await this.loadData()
            } catch (error) {
                console.error('Failed to reject absence:', error)
                showError(t('worktime', 'Fehler beim Ablehnen'))
            } finally {
                this.processingAbsence = null
            }
        },
        openMonthDetail(item) {
            this.detailItem = item
        },
        onModalApprove(withArchive) {
            const item = this.detailItem
            this.detailItem = null
            this.approveMonthItem(item, withArchive)
        },
        onModalReject() {
            const item = this.detailItem
            this.detailItem = null
            // Detail-Modal erst vollständig schließen lassen, bevor der Grund-Dialog
            // öffnet – zwei NcModals im selben Tick brechen das Vue-DOM-Patching.
            setTimeout(() => this.openRejectModal(item), 300)
        },
        async approveMonthItem(item, withArchive = false) {
            this.processingMonth = item.key
            try {
                const result = await TimeEntryService.approveMonth(item.employeeId, item.year, item.month)
                if (withArchive) {
                    await this.archiveAndNotify(item, result.approved)
                } else if (result.archiveQueued) {
                    showSuccess(t('worktime', '{count} Einträge genehmigt – PDF wird im Hintergrund archiviert (kann einige Minuten dauern).', { count: result.approved }))
                } else {
                    showSuccess(t('worktime', '{count} Einträge genehmigt', { count: result.approved }))
                }
                await this.loadData()
            } catch (error) {
                console.error('Failed to approve month:', error)
                showError(t('worktime', 'Fehler beim Genehmigen'))
            } finally {
                this.processingMonth = null
            }
        },
        async archiveAndNotify(item, approvedCount) {
            try {
                const res = await TimeEntryService.archiveNow(item.employeeId, item.year, item.month)
                if (res?.result === 'replaced') {
                    showSuccess(t('worktime', '{count} Einträge genehmigt – PDF im Archiv aktualisiert.', { count: approvedCount }))
                } else if (res?.result === 'created') {
                    showSuccess(t('worktime', '{count} Einträge genehmigt – PDF im Archiv erstellt.', { count: approvedCount }))
                } else {
                    showSuccess(t('worktime', '{count} Einträge genehmigt', { count: approvedCount }))
                }
            } catch (e) {
                console.error('Archive now failed:', e)
                showError(t('worktime', 'Genehmigt, aber Archivierung fehlgeschlagen.'))
            }
        },
        openRejectModal(item) {
            this.rejectTarget = item
            this.rejectReason = ''
            this.showRejectModal = true
        },
        closeRejectModal() {
            this.showRejectModal = false
            this.rejectTarget = null
            this.rejectReason = ''
        },
        async submitReject() {
            if (!this.rejectTarget || !this.rejectReason.trim()) return
            const item = this.rejectTarget
            this.rejectingKey = item.key
            try {
                const result = await TimeEntryService.rejectMonth(item.employeeId, item.year, item.month, this.rejectReason.trim())
                showSuccess(t('worktime', '{count} Einträge zurückgewiesen', { count: result.rejected }))
                this.closeRejectModal()
                await this.loadData()
            } catch (error) {
                console.error('Failed to reject month:', error)
                showError(t('worktime', 'Fehler beim Zurückweisen'))
            } finally {
                this.rejectingKey = null
            }
        },
    },
}
</script>

<style scoped>
.approval-view {
    padding: 20px;
    padding-left: 50px;
    max-width: 1600px;
}

.view-header {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
}

.view-header h2 {
    margin: 0;
}

.view-toolbar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 20px;
}

.dept-filter {
    display: flex;
    align-items: center;
    gap: 8px;
}

.dept-filter label {
    color: var(--color-text-maxcontrast);
    font-size: 0.85em;
    font-weight: 500;
}

.dept-filter-select.v-select {
    width: 220px;
    min-width: 0;
}

.view-header__nav {
    margin-left: auto;
    display: flex;
    align-items: center;
}

.loading {
    margin-top: 40px;
}

.layout-seg {
    display: flex;
    flex-wrap: wrap;
    background: var(--color-background-dark);
    border-radius: var(--border-radius-element, 8px);
    padding: 3px;
}

.seg-btn {
    font-size: 13px;
    font-weight: 600;
    color: var(--color-text-maxcontrast);
    background: none;
    border: none;
    padding: 6px 14px;
    border-radius: var(--border-radius-element, 8px);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
}

.seg-btn.active {
    background: var(--color-main-background);
    color: var(--color-primary-element);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
}

/* Tabellen in Card wie Audit/Abwesenheit/Auswertung */
.approval-card {
    background: var(--color-main-background);
    border: 1px solid var(--color-border-dark, var(--color-border));
    border-radius: var(--border-radius-large, 12px);
    padding: 8px 16px;
    overflow-x: auto;
    margin-bottom: 24px;
}

.approval-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
}

.approval-table th {
    text-align: left;
    font-size: 14px;
    font-weight: 600;
    color: var(--color-text-maxcontrast);
    padding: 10px 12px;
    border-bottom: 2px solid var(--color-border-dark, var(--color-border));
}

.approval-table td {
    padding: 11px 12px;
    border-bottom: 1px solid var(--color-border);
    vertical-align: middle;
}

.approval-table tbody tr:hover {
    background: var(--color-background-hover);
}

.approval-table tbody tr.row-clickable {
    cursor: pointer;
}

.who {
    display: flex;
    align-items: center;
    gap: 9px;
}

.employee-name {
    font-weight: 600;
}

.kind {
    font-size: 11.5px;
    font-weight: 600;
    border-radius: var(--border-radius);
    padding: 3px 9px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
}

.kind-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
}

.kind.absence {
    background: var(--color-background-hover);
    color: #2f7d49;
}

.kind.absence .kind-dot {
    background: #4a9d63;
}

.kind.month {
    background: var(--color-primary-element-light);
    color: var(--color-primary-element);
}

.kind.month .kind-dot {
    background: var(--color-primary-element);
}

.kind.sick {
    background: var(--color-background-hover);
    color: #b03b33;
}

.kind.sick .kind-dot {
    background: #cc4b42;
}

.kind.emergency {
    background: var(--color-background-hover);
    color: #b5730f;
}

.kind.emergency .kind-dot {
    background: #e9a13b;
}

.detail {
    color: var(--color-main-text);
}

.note-line {
    margin-top: 2px;
    color: var(--color-text-maxcontrast);
    font-style: italic;
    font-size: 0.9em;
    white-space: normal;
    overflow-wrap: anywhere;
}

.note-line .note-label {
    font-style: normal;
    font-weight: 600;
}

.actions-col {
    /* Links ausgerichtet: "Genehmigen" ist in jeder Zeile gleich breit und
       startet dadurch immer an der gleichen Stelle (unabhängig davon, ob der
       zweite Button "Ablehnen" oder "Zurückweisen" heißt). */
    text-align: left;
    white-space: nowrap;
    width: 1%;
}

.actions {
    display: flex;
    gap: 6px;
    justify-content: flex-start;
}

.approved-inline {
    display: none;
}

@container wt-fit (min-width: 540px) and (max-width: 719px) {
    .approved-col {
        display: none;
    }

    .approved-inline {
        display: block;
        color: var(--color-text-maxcontrast);
    }

    .actions {
        flex-direction: column;
    }

    .approval-table th:nth-child(n),
    .approval-table td:nth-child(n) {
        padding-inline: 6px;
    }

    .approval-table td:first-child {
        min-width: 9rem;
        overflow-wrap: anywhere;
    }
}

@container wt-fit (max-width: 539px) {
    .actions {
        flex: 1 1 100%;
        flex-wrap: wrap;
    }

    .approved-at {
        display: inline;
    }
}

.info-section h3 {
    font-size: 14px;
    font-weight: 600;
    color: var(--color-text-maxcontrast);
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 6px;
}

.status-toolbar {
    margin-bottom: 16px;
}

.reopen-hint {
    color: var(--color-text-maxcontrast);
    font-size: 13px;
    margin: 4px 0 10px;
}

.approved-sentinel {
    height: 1px;
}

.reject-modal {
    padding: 22px;
    max-width: 460px;
}

.reject-modal h3 {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 6px;
}

.reject-modal p {
    color: var(--color-text-maxcontrast);
    margin-bottom: 14px;
}

.reject-modal label {
    display: block;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--color-text-maxcontrast);
    margin-bottom: 4px;
}

.reject-modal textarea {
    width: 100%;
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius);
    padding: 9px 11px;
    font-family: inherit;
    font-size: 14px;
}

.form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 16px;
}
</style>
