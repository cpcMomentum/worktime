<template>
    <div class="time-tracking-view">
        <div class="view-header">
            <h2>{{ t('worktime', 'Zeiterfassung') }}</h2>
        </div>

        <PunchPanel v-if="showPunchPanel"
            :employee-id="employeeId"
            @booked="refreshKeepingScroll" />

        <div class="view-toolbar">
            <div v-if="!isNarrow" class="layout-seg" role="group" :aria-label="t('worktime', 'Ansicht')">
                <button class="seg-btn"
                    :class="{ active: layoutMode === 'list' }"
                    @click="setLayout('list')">
                    <FormatListBulletedIcon :size="18" />
                    {{ t('worktime', 'Liste') }}
                </button>
                <button class="seg-btn"
                    :class="{ active: layoutMode === 'calendar' }"
                    @click="setLayout('calendar')">
                    <CalendarIcon :size="18" />
                    {{ t('worktime', 'Kalender') }}
                </button>
                <button class="seg-btn"
                    :class="{ active: layoutMode === 'year' }"
                    @click="setLayout('year')">
                    <ChartBarIcon :size="18" />
                    {{ t('worktime', 'Jahr') }}
                </button>
            </div>

            <div class="header-actions__right">
                <span v-if="monthStatus && !isYearMode" class="month-badge" :class="monthStatus">
                    <span class="badge-dot" />
                    {{ monthStatusLabel }}
                </span>

                <span v-if="monthStatus === 'approved' && !isYearMode && monthApproval.approverName"
                    class="approved-by">
                    {{ t('worktime', 'von {name} am {date}', { name: monthApproval.approverName, date: monthApproval.approvedAtLabel }) }}
                </span>

                <span v-if="monthStatus === 'closed' && !isYearMode && monthCloseInfo.closedAtLabel"
                    class="approved-by"
                    :title="monthCloseInfo.title">
                    {{ monthCloseInfo.line }}
                </span>

                <NcButton v-if="showCloseButton"
                    variant="primary"
                    :disabled="!monthClose.monthEnded || closingMonth"
                    :title="monthClose.monthEnded ? '' : t('worktime', 'Ab dem letzten Tag des Monats möglich')"
                    @click="confirmCloseMonth">
                    <template #icon>
                        <LockIcon :size="20" />
                    </template>
                    {{ t('worktime', 'Monat abschließen') }}
                </NcButton>

                <NcButton v-if="monthStatus === 'closed' && !isYearMode && monthClose.canReopen"
                    variant="secondary"
                    @click="openReopenModal">
                    <template #icon>
                        <RestoreIcon :size="20" />
                    </template>
                    {{ t('worktime', 'Wieder öffnen') }}
                </NcButton>

                <NcButton v-if="!isYearMode && approvalRequired && monthStatus === 'draft' && hasSubmittableEntries"
                    variant="secondary"
                    @click="confirmSubmitMonth">
                    <template #icon>
                        <SendIcon :size="20" />
                    </template>
                    {{ t('worktime', 'Monat einreichen') }}
                </NcButton>

                <NcActions v-if="!isYearMode" :aria-label="t('worktime', 'Weitere Aktionen')">
                    <NcActionButton close-after-click @click="downloadPdf">
                        <template #icon>
                            <FilePdfBox :size="20" />
                        </template>
                        {{ t('worktime', 'PDF Monatsbericht') }}
                    </NcActionButton>
                    <NcActionButton close-after-click @click="openRangeModal">
                        <template #icon>
                            <CalendarIcon :size="20" />
                        </template>
                        {{ t('worktime', 'PDF über Zeitraum …') }}
                    </NcActionButton>
                </NcActions>
            </div>

            <div class="view-header__nav">
                <NcButton v-if="!isYearMode"
                    variant="tertiary"
                    @click="goToToday">
                    {{ t('worktime', 'Heute') }}
                </NcButton>
                <MonthPicker v-if="!isYearMode"
                    :year="selectedMonth.year"
                    :month="selectedMonth.month"
                    @update="onMonthChange" />
                <YearPicker v-else
                    :year="overviewYear"
                    :min="minYear"
                    :max="maxYear"
                    @update="onYearChange" />
            </div>
        </div>

        <div v-if="locked && !isYearMode" class="lock-banner">
            <LockIcon :size="20" />
            <template v-if="monthStatus === 'closed'">
                {{ t('worktime', 'Monat abgeschlossen – Einträge gesperrt. Änderungen nur durch HR.') }}
                <InfoIcon>{{ t('worktime', 'Ein abgeschlossener Monat ist festgeschrieben, damit Auswertungen und Nachweise stabil bleiben. Personalverwaltung und Administration können ihn mit Begründung wieder öffnen oder korrigieren; beides wird protokolliert.') }}</InfoIcon>
            </template>
            <template v-else>
                {{ t('worktime', 'Monat genehmigt – Einträge gesperrt. Korrektur nur durch HR.') }}
                <InfoIcon>{{ t('worktime', 'Ein genehmigter Monat ist festgeschrieben, damit Auswertungen und Nachweise stabil bleiben. Personalverwaltung und Administration können ihn dennoch korrigieren: Die Änderung verlangt eine Begründung, wird protokolliert, und der Monat geht anschließend zurück zur erneuten Genehmigung.') }}</InfoIcon>
            </template>
        </div>

        <div v-if="!isYearMode && statistics && statistics.workingDays === 0" class="schedule-warning-banner">
            <AlertIcon :size="20" />
            {{ t('worktime', '0 Arbeitstage in diesem Monat – vermutlich fehlt ein gültiges Arbeitszeitprofil mit Wochenstunden größer als 0. Bitte das Arbeitszeitprofil des Mitarbeiters prüfen.') }}
        </div>

        <!-- KPI-Leiste: monatlich (statistics) oder jährlich (yearAggregates) -->
        <!-- Eine Instanz für Monat und Jahr, damit die aufgeklappte Berechnung den Wechsel übersteht (#890) -->
        <OvertimeSummary v-if="isYearMode || statistics"
            v-bind="overtimeSummaryProps"
            :vacation-remaining="vacationRemaining"
            :vacation-carryover="vacationCarryover"
            :vacation-total="vacationTotal" />

        <p v-if="expenseAllowanceLabel" class="expense-allowance">
            {{ expenseAllowanceLabel }}
        </p>

        <NcLoadingIcon v-if="loading" :size="44" />

        <!-- Jahresansicht: Tabelle als Vollbreiten-Card -->
        <YearOverviewTable v-else-if="isYearMode"
            :months="yearlyMonths"
            :year="overviewYear"
            :carryover-minutes="carryoverMinutes"
            :carryover-is-opening-balance="carryoverIsOpeningBalance"
            :time-balance-start-date="timeBalanceStartDate"
            :paid-out-minutes="paidOutMinutes"
            :forfeited-minutes="forfeitedMinutes"
            :total-overtime-minutes="totalOvertimeMinutes"
            @select-month="selectMonth" />

        <!-- Monatsansicht: Liste/Kalender + Detail-Panel -->
        <div v-else class="zlayout" :class="{ narrow: isNarrow }">
            <div class="zlayout-main">
                <DayList v-if="effectiveLayout === 'list'"
                    ref="dayList"
                    :days="days"
                    :month="selectedMonth.month"
                    :projects="projects"
                    :selected-date="selectedDate"
                    @select="onSelectDay" />
                <MonthCalendar v-else
                    :days="days"
                    :year="selectedMonth.year"
                    :month="selectedMonth.month"
                    :selected-date="selectedDate"
                    @select="onSelectDay" />
            </div>

            <div v-if="!isNarrow && selectedDay" class="zlayout-panel card">
                <DayDetailPanel :day="selectedDay"
                    :projects="projects"
                    :month-status="monthStatus"
                    @refresh="onPanelRefresh" />
            </div>
        </div>

        <NcModal v-if="isNarrow && showDayModal && selectedDay"
            size="small"
            label-id="wt-day-panel-title"
            @close="showDayModal = false">
            <div class="modal-panel">
                <DayDetailPanel :day="selectedDay"
                    :projects="projects"
                    :month-status="monthStatus"
                    @refresh="onPanelRefresh" />
            </div>
        </NcModal>

        <NcModal v-if="showReopenModal" label-id="wt-month-reopen-title" size="small" @close="closeReopenModal">
            <div class="range-modal">
                <h3 id="wt-month-reopen-title">{{ t('worktime', 'Monat wieder öffnen') }}</h3>
                <p class="range-hint">{{ t('worktime', 'Der Monat wird wieder zur Bearbeitung freigegeben. Die Begründung wird protokolliert.') }}</p>
                <label for="month-reopen-reason">{{ t('worktime', 'Begründung') }}</label>
                <textarea id="month-reopen-reason" v-model="reopenReason" rows="3" class="reopen-reason"
                    :placeholder="t('worktime', 'Warum wird der Monat wieder geöffnet?')" />
                <div class="range-actions">
                    <NcButton variant="tertiary" @click="closeReopenModal">
                        {{ t('worktime', 'Abbrechen') }}
                    </NcButton>
                    <NcButton variant="primary"
                        :disabled="!reopenReason.trim() || reopening"
                        @click="submitReopen">
                        {{ t('worktime', 'Wieder öffnen') }}
                    </NcButton>
                </div>
            </div>
        </NcModal>

        <NcModal v-if="showRangeModal"
            size="small"
            label-id="wt-range-modal-title"
            @close="showRangeModal = false">
            <div class="range-modal">
                <h3 id="wt-range-modal-title">{{ t('worktime', 'Arbeitszeitnachweis über Zeitraum') }}</h3>
                <p class="range-hint">
                    {{ t('worktime', 'Erzeugt einen Arbeitszeitnachweis als PDF für einen frei wählbaren Zeitraum (z. B. vom 20. bis zum 20.).') }}
                </p>
                <div class="range-fields">
                    <div class="form-group">
                        <label>{{ t('worktime', 'Von') }}</label>
                        <NcDateTimePicker v-model="rangeStart" :aria-label="t('worktime', 'Von')" clearable type="date" format="dd.MM.yyyy" />
                    </div>
                    <div class="form-group">
                        <label>{{ t('worktime', 'Bis') }}</label>
                        <NcDateTimePicker v-model="rangeEnd" :aria-label="t('worktime', 'Bis')" clearable type="date" format="dd.MM.yyyy" />
                    </div>
                </div>
                <p v-if="rangeInvalid" class="range-error">
                    {{ t('worktime', 'Das Enddatum darf nicht vor dem Startdatum liegen.') }}
                </p>
                <div class="range-actions">
                    <NcButton variant="tertiary" @click="showRangeModal = false">
                        {{ t('worktime', 'Abbrechen') }}
                    </NcButton>
                    <NcButton variant="primary" :disabled="!rangeStart || !rangeEnd || rangeInvalid" @click="exportRangePdf">
                        <template #icon>
                            <FilePdfBox :size="20" />
                        </template>
                        {{ t('worktime', 'PDF erstellen') }}
                    </NcButton>
                </div>
            </div>
        </NcModal>
    </div>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import NcActions from '@nextcloud/vue/components/NcActions'
import NcActionButton from '@nextcloud/vue/components/NcActionButton'
import NcLoadingIcon from '@nextcloud/vue/components/NcLoadingIcon'
import NcModal from '@nextcloud/vue/components/NcModal'
import NcDateTimePicker from '@nextcloud/vue/components/NcDateTimePicker'
import RestoreIcon from 'vue-material-design-icons/Restore.vue'
import SendIcon from 'vue-material-design-icons/Send.vue'
import LockIcon from 'vue-material-design-icons/Lock.vue'
import InfoIcon from '../components/InfoIcon.vue'
import AlertIcon from 'vue-material-design-icons/Alert.vue'
import FilePdfBox from 'vue-material-design-icons/FilePdfBox.vue'
import FormatListBulletedIcon from 'vue-material-design-icons/FormatListBulleted.vue'
import CalendarIcon from 'vue-material-design-icons/Calendar.vue'
import ChartBarIcon from 'vue-material-design-icons/ChartBar.vue'
import { mapState, mapActions } from 'pinia'
import { useEmployeesStore } from '../stores/employees.ts'
import { usePermissionsStore } from '../stores/permissions.ts'
import { useProjectsStore } from '../stores/projects.ts'
import { useTimeEntriesStore } from '../stores/timeEntries.ts'
import { showSuccess, showError } from '@nextcloud/dialogs'
import { confirmAction } from '../utils/errorHandler.js'
import { getCurrentYear, getCurrentMonth, getMonthDays, getToday, formatDateISO, getLocale, parseISODate } from '../utils/dateUtils.js'
import { findScrollContainer } from '../utils/scrollToDay.js'
import { buildAbsenceByDate } from '../utils/absenceByDate.js'
import { formatDaysLabel, getAbsenceTypeLabel } from '../utils/formatters.js'
import MonthPicker from '../components/MonthPicker.vue'
import YearPicker from '../components/YearPicker.vue'
import OvertimeSummary from '../components/OvertimeSummary.vue'
import YearOverviewTable from '../components/YearOverviewTable.vue'
import DayList from '../components/DayList.vue'
import { markRestingDays } from '../utils/restingDays.js'
import MonthCalendar from '../components/MonthCalendar.vue'
import { panelTargetAfterSave } from '../utils/entryDate.js'
import DayDetailPanel from '../components/DayDetailPanel.vue'
import PunchPanel from '../components/PunchPanel.vue'
import ReportService from '../services/ReportService.js'
import AbsenceService from '../services/AbsenceService.js'
import TimeEntryService from '../services/TimeEntryService.js'
import MonthCloseService from '../services/MonthCloseService.js'

export default {
    name: 'TimeTrackingView',
    components: {
        NcButton,
        NcActions,
        NcActionButton,
        NcLoadingIcon,
        NcModal,
        NcDateTimePicker,
        SendIcon,
        RestoreIcon,
        LockIcon,
        InfoIcon,
        AlertIcon,
        FilePdfBox,
        FormatListBulletedIcon,
        CalendarIcon,
        ChartBarIcon,
        MonthPicker,
        YearPicker,
        OvertimeSummary,
        YearOverviewTable,
        DayList,
        MonthCalendar,
        DayDetailPanel,
        PunchPanel,
    },
    data() {
        return {
            statistics: null,
            reportAbsences: [],
            reportHolidays: [],
            reportDayWarnings: {},
            vacationRemaining: null,
            vacationCarryover: 0,
            vacationTotal: null,
            yearlyMonths: [],
            carryoverMinutes: 0,
            carryoverIsOpeningBalance: false,
            timeBalanceStartDate: null,
            paidOutMinutes: 0,
            forfeitedMinutes: 0,
            // #358: kumulierter Überstunden-Kontostand (bis heute + Übertrag), wie in der Abwesenheiten-Card.
            totalOvertimeMinutes: null,
            overviewYear: getCurrentYear(),
            layoutMode: (['list', 'calendar', 'year'].includes(localStorage.getItem('worktime_tracking_layout'))
                ? localStorage.getItem('worktime_tracking_layout')
                : 'list'),
            selectedDate: null,
            // Nur beim Öffnen und per „Heute"-Knopf springen, nicht nach Speichern oder Blättern
            scrollToTodayPending: false,
            isNarrow: false,
            showDayModal: false,
            showRangeModal: false,
            rangeStart: null,
            rangeEnd: null,
            monthClose: { closed: false, monthEnded: false, canClose: false, canReopen: false },
            closingMonth: false,
            showReopenModal: false,
            reopenReason: '',
            reopening: false,
        }
    },
    computed: {
        expenseAllowanceLabel() {
            const allowance = this.isYearMode ? null : this.statistics?.expenseAllowance
            if (!allowance || allowance.days < 1) return ''
            return this.t('worktime', 'Außer Haus: {days}, Spesen {amount}', {
                days: formatDaysLabel(allowance.days),
                amount: new Intl.NumberFormat(getLocale(), { style: 'currency', currency: 'EUR' }).format(allowance.amount),
            })
        },
        ...mapState(useTimeEntriesStore, ['selectedMonth']),
        ...mapState(useTimeEntriesStore, ['timeEntries', 'loading']),
        ...mapState(usePermissionsStore, ['activeEmployeeId', 'approvalRequired', 'employeeId', 'isEmployee', 'isCorrectionMode', 'monthCloseActive']),
        ...mapState(useEmployeesStore, ['currentEmployee']),
        ...mapState(useProjectsStore, ['activeProjects']),
        projects() {
            return this.activeProjects
        },
        overtimeSummaryProps() {
            if (this.isYearMode) {
                return {
                    period: 'year',
                    targetMinutes: this.yearTargetMinutes,
                    actualMinutes: this.yearActualMinutes,
                    overtimeMinutes: this.yearOvertimeMinutes,
                    yearBeforeStart: this.pastYearlyMonths.length > 0 && this.pastYearlyMonths.every(m => m.beforeTimeBalance),
                    year: this.overviewYear,
                }
            }
            return {
                targetMinutes: this.statistics.adjustedTargetMinutes,
                actualMinutes: this.statistics.actualMinutes,
                overtimeMinutes: this.statistics.overtimeMinutes,
                balanceMinutes: this.totalOvertimeMinutes,
                year: this.selectedMonth.year,
                month: this.selectedMonth.month,
                statistics: this.statistics,
            }
        },
        // Stopwatch (#585): only for the user's own profile, never while an
        // HR correction targets someone else.
        showPunchPanel() {
            return this.isEmployee && !!this.employeeId && !this.isCorrectionMode
        },
        rangeInvalid() {
            return !!(this.rangeStart && this.rangeEnd && formatDateISO(this.rangeEnd) < formatDateISO(this.rangeStart))
        },
        effectiveLayout() {
            if (this.layoutMode === 'year') return 'year'
            return this.isNarrow ? 'list' : this.layoutMode
        },
        isYearMode() {
            return this.layoutMode === 'year'
        },
        yearTargetMinutes() {
            return this.pastYearlyMonths.reduce((sum, m) => sum + (m.targetMinutes || 0), 0)
        },
        yearActualMinutes() {
            return this.pastYearlyMonths.reduce((sum, m) => sum + (m.actualMinutes || 0), 0)
        },
        yearOvertimeMinutes() {
            return this.totalOvertimeMinutes ?? 0
        },
        pastYearlyMonths() {
            const cY = getCurrentYear()
            const cM = getCurrentMonth()
            return this.yearlyMonths.filter(m => {
                if (this.overviewYear < cY) return true
                if (this.overviewYear > cY) return false
                return m.month <= cM
            })
        },
        minYear() {
            if (this.currentEmployee?.entryDate) {
                return parseISODate(this.currentEmployee.entryDate).getFullYear()
            }
            return getCurrentYear()
        },
        maxYear() {
            return getCurrentYear() + 1
        },
        hasSubmittableEntries() {
            return this.timeEntries.some(e => e.status === 'draft' || e.status === 'rejected')
        },
        monthStatus() {
            if (this.monthCloseActive) return this.monthClose.closed ? 'closed' : null
            if (!this.approvalRequired) return null
            const entries = this.timeEntries
            if (!entries.length) return 'draft'
            if (entries.every(e => e.status === 'approved')) return 'approved'
            if (entries.every(e => e.status !== 'draft' && e.status !== 'rejected')) return 'submitted'
            return 'draft'
        },
        locked() {
            return this.monthStatus === 'approved' || this.monthStatus === 'closed'
        },
        showCloseButton() {
            return this.monthCloseActive && !this.isYearMode && !this.monthClose.closed && this.monthClose.canClose
        },
        monthCloseInfo() {
            const c = this.monthClose
            if (!c.closedAt) return { closedAtLabel: '', line: '', title: '' }
            const closedAtLabel = new Date(c.closedAt).toLocaleDateString(getLocale())
            const line = c.closedBy
                ? this.t('worktime', 'von {name} am {date}', { name: c.closedBy, date: closedAtLabel })
                : this.t('worktime', 'am {date}', { date: closedAtLabel })
            return { closedAtLabel, line, title: line }
        },
        monthStatusLabel() {
            return {
                draft: this.t('worktime', 'Entwurf'),
                submitted: this.t('worktime', 'Eingereicht – wartet auf Genehmigung'),
                approved: this.t('worktime', 'Genehmigt'),
                closed: this.t('worktime', 'Abgeschlossen'),
            }[this.monthStatus] || ''
        },
        // #707: who approved the month and when, taken from the latest approved
        // entry (all entries of an approved month share the same approver).
        monthApproval() {
            const approved = this.timeEntries.filter(e => e.status === 'approved' && e.approvedAt)
            if (!approved.length) return { approverName: '', approvedAtLabel: '' }
            const latest = approved.reduce((a, b) => (a.approvedAt > b.approvedAt ? a : b))
            return {
                approverName: latest.approverName || '',
                approvedAtLabel: latest.approvedAt ? new Date(latest.approvedAt).toLocaleDateString(getLocale()) : '',
            }
        },
        absenceByDate() {
            const { year, month } = this.selectedMonth
            return buildAbsenceByDate(this.reportAbsences, year, month, this.statistics?.workingDayValues, getAbsenceTypeLabel)
        },
        days() {
            const { year, month } = this.selectedMonth
            const skeleton = getMonthDays(year, month)
            const entriesByDate = {}
            for (const entry of this.timeEntries) {
                if (!entriesByDate[entry.date]) entriesByDate[entry.date] = []
                entriesByDate[entry.date].push(entry)
            }
            const holidayByDate = {}
            for (const holiday of this.reportHolidays) {
                holidayByDate[holiday.date] = { name: holiday.name }
            }
            const todayStr = getToday()
            // #833: die Gutschrift je Tag rechnet der Server, damit die Spalte zum Ist passt.
            const creditByDate = this.statistics?.paidAbsenceByDay || {}
            const days = skeleton.map(s => {
                const entries = (entriesByDate[s.date] || [])
                    .slice()
                    .sort((a, b) => a.startTime.localeCompare(b.startTime))
                const totalMinutes = entries.reduce((sum, e) => sum + (e.workMinutes || 0), 0)
                return {
                    ...s,
                    entries,
                    totalMinutes,
                    creditMinutes: creditByDate[s.date] || 0,
                    firstStart: entries.length ? entries[0].startTime : null,
                    lastEnd: entries.length ? entries[entries.length - 1].endTime : null,
                    absence: this.absenceByDate[s.date] || null,
                    holiday: holidayByDate[s.date] || null,
                    warnings: this.reportDayWarnings[s.date] || [],
                    isToday: s.date === todayStr,
                    isFuture: s.date > todayStr,
                }
            })
            return markRestingDays(days, this.statistics?.restingDates, this.t)
        },
        selectedDay() {
            if (!this.days.length) return null
            return this.days.find(d => d.date === this.selectedDate) || this.days[0]
        },
    },
    watch: {
        selectedMonth: {
            immediate: true,
            handler({ year, month }) {
                this.ensureSelectedDate(year, month)
                this.loadData()
            },
        },
        activeEmployeeId(newVal, oldVal) {
            if (newVal && newVal !== oldVal) {
                this.loadData()
            }
        },
    },
    mounted() {
        // #682: keine Projekt-Gesamtliste mehr vorladen. Die Buchungs-Picker
        // (ProjectSelect) suchen serverseitig, die Listen nutzen entry.projectName.
        this.updateIsNarrow()
        window.addEventListener('resize', this.updateIsNarrow)
        this.scrollToTodayPending = this.isCurrentMonth()
    },
    beforeUnmount() {
        window.removeEventListener('resize', this.updateIsNarrow)
    },
    methods: {
        ...mapActions(useTimeEntriesStore, ['fetchTimeEntries', 'setSelectedMonth']),
        updateIsNarrow() {
            this.isNarrow = window.innerWidth <= 920
        },
        ensureSelectedDate(year, month) {
            if (year === getCurrentYear() && month === getCurrentMonth()) {
                this.selectedDate = getToday()
            } else {
                this.selectedDate = formatDateISO(new Date(year, month - 1, 1))
            }
        },
        setLayout(mode) {
            this.layoutMode = mode
            localStorage.setItem('worktime_tracking_layout', mode)
            if (mode === 'year') {
                this.overviewYear = this.selectedMonth.year
                this.loadOvertime()
            }
            this.$nextTick(() => this.scrollToTodayIfPending(false))
        },
        onYearChange(year) {
            this.overviewYear = Math.min(this.maxYear, Math.max(this.minYear, year))
            this.loadOvertime()
        },
        onSelectDay(date) {
            this.selectedDate = date
            if (this.isNarrow) {
                this.showDayModal = true
            }
        },
        async loadData() {
            if (!this.activeEmployeeId) return
            this.overviewYear = this.selectedMonth.year
            await Promise.all([
                this.fetchTimeEntries(),
                this.loadStatistics(),
                this.loadVacationStats(),
                this.loadOvertime(),
                this.loadMonthClose(),
            ])
            this.$nextTick(() => this.scrollToTodayIfPending(false))
        },
        async onPanelRefresh(date) {
            const target = panelTargetAfterSave(date, this.selectedDate, this.selectedMonth)
            if (target.type === 'refresh') {
                return this.refreshKeepingScroll()
            }
            if (target.type === 'month') {
                this.onMonthChange({ year: target.year, month: target.month })
                await this.$nextTick()
                this.selectedDate = target.date
                return
            }
            this.selectedDate = target.date
            await this.loadData()
            this.$nextTick(() => this.$refs.dayList?.scrollToDate(target.date, true))
        },
        // Beim Nachladen ersetzt der Ladekreis kurz die Liste; ohne das stünde man danach wieder oben
        async refreshKeepingScroll() {
            const container = findScrollContainer(this.$el)
            const scrollTop = container ? container.scrollTop : 0
            await this.loadData()
            this.$nextTick(() => {
                if (container) container.scrollTop = scrollTop
            })
        },
        isCurrentMonth() {
            return this.selectedMonth.year === getCurrentYear()
                && this.selectedMonth.month === getCurrentMonth()
        },
        goToToday() {
            this.scrollToTodayPending = true
            if (this.isCurrentMonth()) {
                this.selectedDate = getToday()
                this.$nextTick(() => this.scrollToTodayIfPending(true))
            } else {
                this.onMonthChange({ year: getCurrentYear(), month: getCurrentMonth() })
            }
        },
        scrollToTodayIfPending(smooth) {
            // Merker bleibt stehen, bis die Liste wirklich zu sehen ist (Kalender als Standard)
            if (!this.scrollToTodayPending || this.loading || !this.$refs.dayList) return
            this.scrollToTodayPending = false
            this.$refs.dayList.scrollToDate(getToday(), smooth)
        },
        async loadMonthClose() {
            if (!this.monthCloseActive || !this.activeEmployeeId) return
            this.monthClose = { closed: false, monthEnded: false, canClose: false, canReopen: false }
            try {
                const status = await MonthCloseService.getStatus(this.activeEmployeeId, this.selectedMonth.year, this.selectedMonth.month)
                if (status) this.monthClose = status
            } catch (error) {
                console.error('Failed to load month close status:', error)
            }
        },
        async confirmCloseMonth() {
            const monthName = new Date(this.selectedMonth.year, this.selectedMonth.month - 1)
                .toLocaleDateString(getLocale(), { month: 'long', year: 'numeric' })
            const confirmed = await confirmAction(
                this.t('worktime', 'Monat {month} abschließen? Danach können Einträge und Abwesenheiten in diesem Monat nur noch von HR geändert werden.', { month: monthName }),
                this.t('worktime', 'Monat abschließen'),
                this.t('worktime', 'Abschließen'),
                false,
            )
            if (!confirmed) return
            this.closingMonth = true
            try {
                await MonthCloseService.close(this.activeEmployeeId, this.selectedMonth.year, this.selectedMonth.month)
                showSuccess(this.t('worktime', 'Monat abgeschlossen'))
                await this.refreshKeepingScroll()
            } catch (error) {
                showError(error.message || this.t('worktime', 'Fehler beim Abschließen des Monats.'))
            } finally {
                this.closingMonth = false
            }
        },
        openReopenModal() {
            this.reopenReason = ''
            this.showReopenModal = true
        },
        closeReopenModal() {
            this.showReopenModal = false
            this.reopenReason = ''
        },
        async submitReopen() {
            if (!this.reopenReason.trim()) return
            this.reopening = true
            try {
                await MonthCloseService.reopen(this.activeEmployeeId, this.selectedMonth.year, this.selectedMonth.month, this.reopenReason.trim())
                showSuccess(this.t('worktime', 'Monat wieder geöffnet'))
                this.closeReopenModal()
                await this.refreshKeepingScroll()
            } catch (error) {
                showError(error.message || this.t('worktime', 'Fehler beim Öffnen des Monats.'))
            } finally {
                this.reopening = false
            }
        },
        async loadOvertime() {
            if (!this.activeEmployeeId) return
            try {
                const overtime = await ReportService.getOvertime(this.activeEmployeeId, this.overviewYear)
                this.yearlyMonths = overtime?.monthly || []
                this.carryoverMinutes = overtime?.carryoverMinutes || 0
                this.carryoverIsOpeningBalance = overtime?.carryoverIsOpeningBalance ?? false
                this.timeBalanceStartDate = overtime?.timeBalanceStartDate ?? null
                this.paidOutMinutes = overtime?.paidOutMinutes || 0
                this.forfeitedMinutes = overtime?.forfeitedMinutes || 0
                this.totalOvertimeMinutes = overtime?.totalOvertimeMinutes ?? null
            } catch (error) {
                console.error('Failed to load yearly overview:', error)
            }
        },
        async loadStatistics() {
            if (!this.activeEmployeeId) return
            try {
                const report = await ReportService.getMonthly(
                    this.activeEmployeeId,
                    this.selectedMonth.year,
                    this.selectedMonth.month
                )
                this.statistics = report.statistics
                this.reportAbsences = (report.absences || []).filter(a => a.status === 'approved')
                this.reportHolidays = report.holidays || []
                this.reportDayWarnings = report.dayWarnings || {}
            } catch (error) {
                console.error('Failed to load statistics:', error)
            }
        },
        async loadVacationStats() {
            if (!this.activeEmployeeId) return
            try {
                const stats = await AbsenceService.getVacationStats(this.activeEmployeeId, this.selectedMonth.year)
                this.vacationRemaining = stats?.available ?? stats?.remaining ?? null
                // #525: Übertrag exakt anzeigen (halbe Tage), damit diese
                // Anzeige mit Urlaubsübersicht und Verrechnung deckungsgleich ist.
                this.vacationCarryover = stats?.carryover ?? 0
                this.vacationTotal = stats?.total ?? null
            } catch (error) {
                console.error('Failed to load vacation stats:', error)
            }
        },
        onMonthChange({ year, month }) {
            this.setSelectedMonth({ year, month })
        },
        selectMonth(month) {
            this.layoutMode = 'list'
            localStorage.setItem('worktime_tracking_layout', 'list')
            this.setSelectedMonth({ year: this.overviewYear, month })
        },
        downloadPdf() {
            if (!this.activeEmployeeId) return
            ReportService.downloadPdf(this.activeEmployeeId, this.selectedMonth.year, this.selectedMonth.month)
        },
        openRangeModal() {
            // Prefill with the currently selected month as a sensible default.
            const { year, month } = this.selectedMonth
            this.rangeStart = new Date(year, month - 1, 1)
            this.rangeEnd = new Date(year, month, 0)
            this.showRangeModal = true
        },
        exportRangePdf() {
            if (!this.activeEmployeeId || !this.rangeStart || !this.rangeEnd || this.rangeInvalid) return
            ReportService.downloadRangePdf(
                this.activeEmployeeId,
                formatDateISO(this.rangeStart),
                formatDateISO(this.rangeEnd),
            )
            this.showRangeModal = false
        },
        async confirmSubmitMonth() {
            const monthName = new Date(this.selectedMonth.year, this.selectedMonth.month - 1)
                .toLocaleDateString(getLocale(), { month: 'long', year: 'numeric' })

            const confirmed = await confirmAction(
                this.t('worktime', 'Möchtest du die Zeiteinträge für {month} einreichen? Die eingereichten Einträge werden zur Genehmigung übermittelt.', { month: monthName }),
                this.t('worktime', 'Monat einreichen'),
                this.t('worktime', 'Einreichen'),
                false
            )
            if (!confirmed) {
                return
            }

            try {
                const result = await TimeEntryService.submitMonth(this.activeEmployeeId, this.selectedMonth.year, this.selectedMonth.month)
                showSuccess(this.t('worktime', '{count} Einträge wurden eingereicht.', { count: result.submitted }))
                await this.refreshKeepingScroll()
            } catch (error) {
                console.error('Failed to submit month:', error)
                showError(this.t('worktime', 'Fehler beim Einreichen des Monats.'))
            }
        },
    },
}
</script>

<style scoped>
.time-tracking-view {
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

.view-header__nav {
    margin-left: auto;
    display: flex;
    align-items: center;
}

.header-actions__right {
    display: flex;
    align-items: center;
    gap: 16px;
}

.layout-seg {
    display: flex;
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

.month-badge {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 12.5px;
    font-weight: 600;
    border-radius: var(--border-radius-element, 8px);
    padding: 5px 12px;
}

.month-badge .badge-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.7;
}

.month-badge.draft {
    background: var(--color-background-dark);
    color: var(--color-text-maxcontrast);
}

.month-badge.submitted {
    background: var(--color-background-hover);
    color: var(--wt-holiday);
}

.month-badge.closed,
.month-badge.approved {
    background: var(--color-background-hover);
    color: var(--wt-vacation);
}

.approved-by {
    font-size: 12.5px;
    color: var(--color-text-maxcontrast);
}

.lock-banner {
    display: flex;
    align-items: center;
    gap: 10px;
    background: var(--color-background-hover);
    border: 1px solid var(--color-border-dark, var(--color-border));
    border-radius: var(--border-radius);
    padding: 11px 15px;
    margin-bottom: 16px;
    font-size: 14px;
    font-weight: 600;
    color: var(--wt-vacation);
}

.expense-allowance {
    margin: -8px 0 16px;
    color: var(--color-text-maxcontrast);
    font-size: 14px;
}

.schedule-warning-banner {
    display: flex;
    align-items: center;
    gap: 10px;
    background: var(--color-warning-element-light, #fdf6e3);
    border: 1px solid var(--color-warning, #c8932a);
    border-radius: var(--border-radius);
    padding: 11px 15px;
    margin-bottom: 16px;
    font-size: 14px;
    font-weight: 600;
    color: var(--color-warning-text, #8a6d00);
}

.zlayout {
    display: grid;
    grid-template-columns: 1fr clamp(340px, 26%, 460px);
    gap: 18px;
    align-items: start;
}

.zlayout.narrow {
    grid-template-columns: 1fr;
}

.zlayout-main {
    min-width: 0;
}

.zlayout-panel.card {
    position: sticky;
    top: 8px;
    background: var(--color-main-background);
    border: 1px solid var(--color-border-dark, var(--color-border));
    border-radius: var(--border-radius-large, 12px);
    padding: 18px;
}

.modal-panel {
    padding: 22px;
}

.range-modal {
    padding: 22px;
}

.range-modal h3 {
    margin: 0 0 8px 0;
}

.range-hint {
    color: var(--color-text-maxcontrast);
    font-size: 0.9em;
    margin: 0 0 16px 0;
}

.range-fields {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
}

.range-fields .form-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.range-fields label {
    font-weight: 500;
}

.range-error {
    color: var(--color-error-text);
    font-size: 0.9em;
    margin: 12px 0 0 0;
}

.reopen-reason {
    width: 100%;
    margin-top: 4px;
}

.range-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 20px;
}
</style>
