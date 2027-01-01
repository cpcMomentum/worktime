<template>
    <div class="absence-view">
        <div class="view-header">
            <h2>{{ t('worktime', 'Abwesenheiten') }}</h2>
        </div>

        <div class="view-toolbar">
            <div class="view-header__nav">
                <YearPicker :year="currentYear" :max="maxYear" @update="onYearChange" />
            </div>
        </div>

        <!-- ============ MEIN KONTO (Team-Kalender lebt jetzt unter „Team") ============ -->
        <div>
            <div class="konto-stats">
            <section v-if="vacationStats" class="konto-box">
                <h3>{{ t('worktime', 'Urlaub') }}</h3>
                <div class="konto-hero" :class="vacationAvailable >= 0 ? 'konto-hero--pos' : 'konto-hero--neg'">
                    {{ vacationAvailable }} <small>/ {{ vacationStats.total }} {{ t('worktime', 'Tage übrig') }}</small>
                </div>
                <p v-if="vacationStats.exitNoRefund" class="konto-barlab">
                    {{ t('worktime', 'Beim Austritt wird zu viel genommener Urlaub nicht zurückgefordert.') }}
                </p>
                <div class="vac-progress"
                    role="progressbar"
                    :aria-valuenow="vacationStats.used"
                    :aria-valuemin="0"
                    :aria-valuemax="vacationStats.total">
                    <div class="vac-progress__fill" :style="{ width: vacationUsedPercent + '%' }" />
                </div>
                <div class="konto-barlab">
                    {{ t('worktime', '{used} von {total} Tagen genommen', { used: vacationStats.used, total: vacationStats.total }) }}
                </div>
                <div class="konto-substats">
                    <div class="substat">
                        <span class="substat__l">{{ t('worktime', 'Anspruch') }}</span>
                        <span class="substat__v">{{ vacationBase }}</span>
                    </div>
                    <div class="substat">
                        <span class="substat__l">{{ t('worktime', 'Genommen') }}</span>
                        <span class="substat__v">{{ vacationStats.used }} <small v-if="vacationStats.pending > 0">{{ t('worktime', '+ {days} beantragt', { days: vacationStats.pending }) }}</small></span>
                    </div>
                    <div class="substat">
                        <span class="substat__l">{{ t('worktime', 'Übertrag Vorjahr') }}</span>
                        <span class="substat__v">{{ vacationCarryover !== 0 ? vacationCarryover : '–' }}</span>
                    </div>
                    <div v-if="vacationUsedBeforeEntry > 0" class="substat">
                        <span class="substat__l">{{ t('worktime', 'Vor Eintritt verbraucht') }}</span>
                        <span class="substat__v">−{{ vacationUsedBeforeEntry }}</span>
                    </div>
                </div>
            </section>

            <section v-if="overtime" class="konto-box">
                <h3>
                    {{ t('worktime', 'Überstunden') }}
                    <InfoIcon>{{ t('worktime', 'Freizeitausgleich reduziert die Überstunden automatisch.') }}</InfoIcon>
                </h3>
                <div class="konto-hero" :class="overtimeSaldoMin >= 0 ? 'konto-hero--pos' : 'konto-hero--neg'">
                    {{ signedHours(overtimeSaldoMin) }}
                </div>
                <div class="konto-barlab">{{ t('worktime', 'Stand heute') }}</div>
                <div class="konto-substats">
                    <div class="substat">
                        <span class="substat__l">{{ t('worktime', 'Freizeitausgleich') }}</span>
                        <span class="substat__v">{{ formatDaysLabel(compensatoryDays) }} <small v-if="compensatoryDays > 0">(≈{{ compensatoryHoursLabel }})</small></span>
                    </div>
                    <div v-if="overtimePaidOutMin > 0" class="substat">
                        <span class="substat__l">{{ t('worktime', 'Ausgezahlt {year}', { year: currentYear }) }}</span>
                        <span class="substat__v">{{ signedHours(-overtimePaidOutMin) }}</span>
                        <span v-for="(line, i) in deductionLines(overtime.deductions, 'payout')" :key="i" class="deduction-line">{{ line }}</span>
                    </div>
                    <div v-if="overtimeForfeitedMin > 0" class="substat">
                        <span class="substat__l">{{ t('worktime', 'Ausgebucht {year}', { year: currentYear }) }}</span>
                        <span class="substat__v">{{ signedHours(-overtimeForfeitedMin) }}</span>
                        <span v-for="(line, i) in deductionLines(overtime.deductions, 'forfeit')" :key="i" class="deduction-line">{{ line }}</span>
                    </div>
                    <div class="substat">
                        <span class="substat__l">{{ overtime.carryoverIsOpeningBalance ? t('worktime', 'Anfangsbestand ab {date}', { date: formatDate(overtime.timeBalanceStartDate) }) : t('worktime', 'Übertrag Vorjahr') }}</span>
                        <span class="substat__v">{{ overtimeCarryMin !== 0 ? signedHours(overtimeCarryMin) : '–' }}</span>
                    </div>
                </div>
            </section>
            </div>

            <div class="absence-card">
            <div class="list-head">
                <h3 class="list-title">{{ t('worktime', 'Meine Abwesenheiten') }}</h3>
                <NcButton v-if="!isResting"
                    variant="primary"
                    @click="startCreate">
                    <template #icon>
                        <PlusIcon :size="20" />
                    </template>
                    {{ t('worktime', 'Neue Abwesenheit') }}
                </NcButton>
            </div>
            <div v-if="absences.length > 0" class="list-filter">
                <NcCheckboxRadioSwitch
                    v-model="hideCancelledRejected"
                    type="switch">
                    {{ t('worktime', 'Stornierte und abgelehnte ausblenden') }}
                </NcCheckboxRadioSwitch>
                <button v-if="hideCancelledRejected && hiddenCount > 0"
                    class="list-filter__hint"
                    @click="hideCancelledRejected = false">
                    {{ t('worktime', '{count} ausgeblendet', { count: hiddenCount }) }}
                </button>
            </div>
            <NcLoadingIcon v-if="loading" :size="44" />
            <div v-else-if="visibleAbsences.length > 0 || isCreating" class="wt-fit">
            <table class="absence-table wt-fit-table">
                <thead>
                    <tr>
                        <th>{{ t('worktime', 'Zeitraum') }}</th>
                        <th>{{ t('worktime', 'Art') }}</th>
                        <th>{{ t('worktime', 'Tage') }}</th>
                        <th class="note-col">{{ t('worktime', 'Bemerkung') }}</th>
                        <th>{{ t('worktime', 'Status') }}</th>
                        <th>{{ t('worktime', 'Aktionen') }}</th>
                    </tr>
                </thead>
                <tbody>
                    <AbsenceRow
                        v-if="isCreating"
                        :absence="null"
                        mode="create"
                        :absence-types="absenceTypes"
                        :vacation-stats="vacationStats"
                        :stats-year="currentYear"
                        :employee-absences="absences"
                        :employee-id="activeEmployeeId"
                        :hourly-sick-enabled="hourlySickEnabled"
                        @save="onCreate"
                        @cancel="cancelCreate" />
                    <AbsenceRow
                        v-for="absence in visibleAbsences"
                        :key="absence.id"
                        :absence="absence"
                        :mode="editingId === absence.id ? 'edit' : 'view'"
                        :absence-types="absenceTypes"
                        :vacation-stats="vacationStats"
                        :stats-year="currentYear"
                        :employee-absences="absences"
                        :employee-id="activeEmployeeId"
                        :hourly-sick-enabled="hourlySickEnabled"
                        @edit="startEdit(absence.id)"
                        @save="onUpdate"
                        @cancel="cancelEdit"
                        @remove="confirmRemove" />
                </tbody>
            </table>
            </div>
            <NcEmptyContent v-else-if="hiddenCount > 0" :name="t('worktime', 'Alle Abwesenheiten sind ausgeblendet')">
                <template #icon>
                    <CalendarIcon />
                </template>
                <template #description>
                    {{ t('worktime', 'In diesem Jahr gibt es nur stornierte oder abgelehnte Abwesenheiten.') }}
                </template>
                <template #action>
                    <NcButton @click="hideCancelledRejected = false">
                        {{ t('worktime', 'Alle anzeigen') }}
                    </NcButton>
                </template>
            </NcEmptyContent>
            <NcEmptyContent v-else :name="t('worktime', 'Keine Abwesenheiten')">
                <template #icon>
                    <CalendarIcon />
                </template>
                <template #description>
                    {{ t('worktime', 'Du hast noch keine Abwesenheiten eingetragen.') }}
                </template>
            </NcEmptyContent>
            </div>

            <div class="absence-legend">
                <h3>{{ t('worktime', 'Abwesenheitstypen') }}</h3>
                <div class="legend-grid">
                    <div class="legend-item">
                        <span class="legend-color type-vacation" />
                        <div class="legend-text">
                            <strong>{{ t('worktime', 'Urlaub') }}</strong>
                            <span>{{ t('worktime', 'Bezahlter Erholungsurlaub. Wird vom Urlaubskonto abgezogen.') }}</span>
                        </div>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color type-sick" />
                        <div class="legend-text">
                            <strong>{{ t('worktime', 'Krankheit') }}</strong>
                            <span>{{ t('worktime', 'Krankmeldung. Arbeitszeit gilt als geleistet, keine Urlaubstage.') }}</span>
                        </div>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color type-child_sick" />
                        <div class="legend-text">
                            <strong>{{ t('worktime', 'Kind krank') }}</strong>
                            <span>{{ t('worktime', 'Dein Kind ist krank. Wie Krankheit, keine Urlaubstage.') }}</span>
                        </div>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color type-special" />
                        <div class="legend-text">
                            <strong>{{ t('worktime', 'Sonderurlaub') }}</strong>
                            <span>{{ t('worktime', 'Bezahlte Freistellung, z.B. Hochzeit, Umzug oder Trauerfall.') }}</span>
                        </div>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color type-training" />
                        <div class="legend-text">
                            <strong>{{ t('worktime', 'Fortbildung') }}</strong>
                            <span>{{ t('worktime', 'Schulung, Seminar oder Konferenz. Zählt als Arbeitszeit.') }}</span>
                        </div>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color type-unpaid" />
                        <div class="legend-text">
                            <strong>{{ t('worktime', 'Unbezahlter Urlaub') }}</strong>
                            <span>{{ t('worktime', 'Freistellung ohne Gehalt. Reduziert die Soll-Stunden.') }}</span>
                        </div>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color type-compensatory" />
                        <div class="legend-text">
                            <strong>{{ t('worktime', 'Freizeitausgleich') }}</strong>
                            <span>{{ t('worktime', 'Überstunden als Freizeit nehmen. Reduziert die Überstunden.') }}</span>
                        </div>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color type-paid_release" />
                        <div class="legend-text">
                            <strong>{{ t('worktime', 'Bezahlte Freistellung') }}</strong>
                            <span>{{ t('worktime', 'Vom Arbeitgeber eingetragen, ganztags oder stundenweise. Zählt als Arbeitszeit, kein Urlaubs- oder Überstundenabzug.') }}</span>
                        </div>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color type-company_closure" />
                        <div class="legend-text">
                            <strong>{{ t('worktime', 'Betriebsschließung') }}</strong>
                            <span>{{ t('worktime', 'Bezahlte Freistellung bei Betriebsferien. Kein Urlaubs- oder Überstundenabzug.') }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <CorrectionReasonModal v-if="pendingCorrection"
            @confirm="onReasonConfirm"
            @close="pendingCorrection = null" />
    </div>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import NcLoadingIcon from '@nextcloud/vue/components/NcLoadingIcon'
import NcEmptyContent from '@nextcloud/vue/components/NcEmptyContent'
import NcCheckboxRadioSwitch from '@nextcloud/vue/components/NcCheckboxRadioSwitch'
import PlusIcon from 'vue-material-design-icons/Plus.vue'
import CalendarIcon from 'vue-material-design-icons/Calendar.vue'
import { mapState, mapActions } from 'pinia'
import { useAbsencesStore } from '../stores/absences.ts'
import { useEmployeesStore } from '../stores/employees.ts'
import { usePermissionsStore } from '../stores/permissions.ts'
import AbsenceRow from '../components/AbsenceRow.vue'
import CorrectionReasonModal from '../components/CorrectionReasonModal.vue'
import YearPicker from '../components/YearPicker.vue'
import InfoIcon from '../components/InfoIcon.vue'
import { formatDate, getCurrentYear } from '../utils/dateUtils.js'
import { deductionLines } from '../utils/deductions.js'
import { formatHours, formatSignedHours } from '../utils/timeUtils.js'
import { formatDaysLabel } from '../utils/formatters.js'
import { quotaAvailableDays } from '../utils/vacationQuota.js'
import { confirmAction, showErrorMessage, showSuccessMessage } from '../utils/errorHandler.js'
import ReportService from '../services/ReportService.js'
import { startRequest } from '../utils/latestRequest.ts'

export default {
    name: 'AbsenceView',
    components: {
        NcButton,
        NcLoadingIcon,
        NcEmptyContent,
        NcCheckboxRadioSwitch,
        PlusIcon,
        CalendarIcon,
        AbsenceRow,
        CorrectionReasonModal,
        YearPicker,
        InfoIcon,
    },
    data() {
        return {
            currentYear: getCurrentYear(),
            editingId: null,
            isCreating: false,
            overtime: null,
            pendingCorrection: null,
            // #586: stornierte/abgelehnte Eintraege sammeln sich an; standardmaessig
            // ausblenden, damit die Liste uebersichtlich bleibt (reine Anzeige).
            hideCancelledRejected: true,
        }
    },
    computed: {
        ...mapState(useAbsencesStore, ['absences', 'absenceTypes', 'vacationStats', 'loading']),
        ...mapState(usePermissionsStore, ['activeEmployeeId', 'isCorrectionMode', 'hourlySickEnabled']),
        ...mapState(useEmployeesStore, ['currentEmployee']),
        // Ruhende Mitarbeiter (#486) koennen nichts mehr beantragen.
        isResting() {
            return this.currentEmployee !== null && this.currentEmployee.isActive === false
        },
        maxYear() {
            // Absences can be planned ahead, so allow the following year (same as TimeTrackingView).
            return getCurrentYear() + 1
        },
        vacationAvailable() {
            return quotaAvailableDays(this.vacationStats)
        },
        vacationUsedPercent() {
            const total = this.vacationStats?.total
            if (!total || total <= 0) return 0
            const used = this.vacationStats.used || 0
            return Math.min(100, Math.max(0, Math.round((used / total) * 100)))
        },
        sortedAbsences() {
            return [...this.absences].sort((a, b) => b.startDate.localeCompare(a.startDate))
        },
        // #586: Ansicht-Filter (keine Datenaenderung). Blendet stornierte und
        // abgelehnte Eintraege aus, wenn der Schalter aktiv ist.
        visibleAbsences() {
            if (!this.hideCancelledRejected) {
                return this.sortedAbsences
            }
            return this.sortedAbsences.filter(
                a => a.status !== 'cancelled' && a.status !== 'rejected',
            )
        },
        hiddenCount() {
            return this.sortedAbsences.length - this.visibleAbsences.length
        },
        vacationCarryover() {
            // #525: zeige den Übertrag exakt (halbe Tage), damit Anzeige und
            // Verrechnung deckungsgleich sind.
            return this.vacationStats?.carryover ?? 0
        },
        vacationBase() {
            if (!this.vacationStats) return 0
            // #522: seit dem Abzug im Eintrittsjahr laesst sich der Anspruch nicht
            // mehr aus total minus Übertrag zurückrechnen — das Backend liefert
            // ihn deshalb als eigenen Wert.
            if (this.vacationStats.entitlement !== undefined && this.vacationStats.entitlement !== null) {
                return this.vacationStats.entitlement
            }
            return (this.vacationStats.total ?? 0) - (this.vacationStats.carryover ?? 0)
        },
        vacationUsedBeforeEntry() {
            return this.vacationStats?.usedBeforeEntry ?? 0
        },
        overtimeSaldoMin() {
            return this.overtime?.totalOvertimeMinutes ?? 0
        },
        overtimeCarryMin() {
            return this.overtime?.carryoverMinutes ?? 0
        },
        overtimePaidOutMin() {
            return this.overtime?.paidOutMinutes ?? 0
        },
        overtimeForfeitedMin() {
            return this.overtime?.forfeitedMinutes ?? 0
        },
        compensatoryDays() {
            return this.absences
                .filter(a => a.type === 'compensatory' && a.status === 'approved')
                .reduce((sum, a) => sum + (Number(a.days) || 0), 0)
        },
        compensatoryHoursLabel() {
            const daily = this.overtime?.dailyMinutes ?? 0
            return formatHours(this.compensatoryDays * daily)
        },
    },
    watch: {
        activeEmployeeId: {
            immediate: true,
            handler() {
                if (this.activeEmployeeId) {
                    this.loadData()
                }
            },
        },
    },
    methods: {
        deductionLines,
        formatDate,
        formatDaysLabel,
        ...mapActions(useAbsencesStore, [
            'fetchAbsences',
            'fetchVacationStats',
            'createAbsence',
            'updateAbsence',
            'deleteAbsence',
            'cancelAbsence',
        ]),
        onYearChange(year) {
            this.currentYear = year
            this.loadData()
        },
        async loadData() {
            await Promise.all([
                this.fetchAbsences(this.currentYear),
                this.fetchVacationStats(this.currentYear),
                this.loadOvertime(),
            ])
        },
        async loadOvertime() {
            if (!this.activeEmployeeId) return
            const isNewest = startRequest(this, 'overtime')
            try {
                const overtime = await ReportService.getOvertime(this.activeEmployeeId, this.currentYear)
                if (isNewest()) this.overtime = overtime
            } catch (error) {
                console.error('Failed to load overtime stats:', error)
            }
        },
        signedHours: formatSignedHours,
        startCreate() {
            this.editingId = null
            this.isCreating = true
        },
        cancelCreate() {
            this.isCreating = false
        },
        startEdit(id) {
            this.isCreating = false
            this.editingId = id
        },
        cancelEdit() {
            this.editingId = null
        },
        onCreate({ data }) {
            // In HR correction mode, capture a mandatory reason before saving.
            if (this.isCorrectionMode) {
                this.pendingCorrection = { mode: 'create', data }
                return
            }
            this.doCreate(data)
        },
        onUpdate({ id, data }) {
            if (this.isCorrectionMode) {
                this.pendingCorrection = { mode: 'update', id, data }
                return
            }
            this.doUpdate(id, data)
        },
        onReasonConfirm(reason) {
            const pending = this.pendingCorrection
            this.pendingCorrection = null
            if (!pending) return
            if (pending.mode === 'create') {
                this.doCreate({ ...pending.data, reason })
            } else if (pending.mode === 'update') {
                this.doUpdate(pending.id, { ...pending.data, reason })
            } else if (pending.mode === 'delete') {
                this.doDeleteAbsence(pending.id, reason)
            }
        },
        async doDeleteAbsence(id, reason) {
            try {
                await this.deleteAbsence({ id, reason })
                showSuccessMessage(this.t('worktime', 'Abwesenheit gelöscht'))
                this.loadData()
            } catch (error) {
                console.error('Failed to delete absence:', error)
                showErrorMessage(error.message || this.t('worktime', 'Fehler beim Entfernen'))
            }
        },
        // The list shows one year; jump to the saved absence's year so it does not vanish.
        showYearOf(data) {
            const year = parseInt(String(data?.startDate || '').slice(0, 4), 10)
            if (year && year !== this.currentYear) {
                this.currentYear = year
            }
        },
        async doCreate(data) {
            try {
                await this.createAbsence(data)
                this.isCreating = false
                showSuccessMessage(this.t('worktime', 'Abwesenheit erstellt'))
                this.showYearOf(data)
                this.loadData()
            } catch (error) {
                console.error('Failed to create absence:', error)
                showErrorMessage(error.message || this.t('worktime', 'Fehler beim Erstellen'))
            }
        },
        async doUpdate(id, data) {
            try {
                await this.updateAbsence({ id, data })
                this.editingId = null
                showSuccessMessage(this.t('worktime', 'Abwesenheit aktualisiert'))
                this.showYearOf(data)
                this.loadData()
            } catch (error) {
                console.error('Failed to update absence:', error)
                showErrorMessage(error.message || this.t('worktime', 'Fehler beim Speichern'))
            }
        },
        async confirmRemove(absence) {
            const shouldCancel = absence.status === 'approved'
                && !['sick', 'child_sick', 'paid_release'].includes(absence.type)

            // In HR correction mode, deleting requires a mandatory reason (storno keeps its own flow).
            if (!shouldCancel && this.isCorrectionMode) {
                this.pendingCorrection = { mode: 'delete', id: absence.id }
                return
            }

            const question = shouldCancel
                ? this.t('worktime', 'Diese Abwesenheit stornieren? Sie bleibt mit Status "Storniert" sichtbar.')
                : this.t('worktime', 'Diese Abwesenheit löschen?')
            const title = shouldCancel
                ? this.t('worktime', 'Abwesenheit stornieren')
                : this.t('worktime', 'Abwesenheit löschen')
            const button = shouldCancel
                ? this.t('worktime', 'Stornieren')
                : this.t('worktime', 'Löschen')

            const confirmed = await confirmAction(question, title, button, true)
            if (!confirmed) return

            try {
                if (shouldCancel) {
                    await this.cancelAbsence(absence.id)
                    showSuccessMessage(this.t('worktime', 'Abwesenheit storniert'))
                } else {
                    await this.deleteAbsence(absence.id)
                    showSuccessMessage(this.t('worktime', 'Abwesenheit gelöscht'))
                }
                this.loadData()
            } catch (error) {
                console.error('Failed to remove absence:', error)
                showErrorMessage(error.message || this.t('worktime', 'Fehler beim Entfernen'))
            }
        },
    },
}
</script>

<style scoped>
.absence-view {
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

/* Segment-Umschalter (NC-Control-Form, konsistent mit Zeiten) */
.seg {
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
    padding: 6px 16px;
    border-radius: var(--border-radius-element, 8px);
    cursor: pointer;
}

.seg-btn.active {
    background: var(--color-main-background);
    color: var(--color-primary-element);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
}

/* Urlaub- und Überstunden-Box nebeneinander (#252.9), auf schmalen Screens gestapelt */
.konto-stats {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    align-items: stretch;
}

@media (max-width: 880px) {
    .konto-stats {
        grid-template-columns: 1fr;
    }
}

/* Konto-Box: ein Thema (Urlaub/Überstunden) als eigene Box,
   Hero-Wert oben + kleine Stützwerte unten (Sprache der Zeiterfassungs-KPI-Cards) */
.konto-box {
    display: flex;
    flex-direction: column;
    background: var(--color-main-background);
    border: 1px solid var(--color-border-dark, var(--color-border));
    border-radius: var(--border-radius-large, 12px);
    padding: 16px;
}

.konto-box h3 {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: var(--default-font-size);
    font-weight: 600;
    margin: 0 0 12px;
}

.konto-hero {
    font-size: 24px;
    font-weight: 700;
    line-height: 1;
    font-variant-numeric: tabular-nums;
}

.konto-hero small {
    font-size: 16px;
    font-weight: 600;
    color: var(--color-text-maxcontrast);
}

.konto-hero--pos { color: var(--color-success-text); }
.konto-hero--neg { color: var(--color-error-text); }

.konto-barlab {
    font-size: 13px;
    color: var(--color-text-maxcontrast);
    margin-top: 6px;
}

.konto-substats {
    display: flex;
    gap: 24px;
    flex-wrap: wrap;
    margin-top: 16px;
}

.substat__l {
    display: block;
    font-size: 13px;
    color: var(--color-text-maxcontrast);
}

.substat__v {
    display: block;
    font-size: 16px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    margin-top: 2px;
}

.substat__v small {
    font-size: 13px;
    font-weight: 400;
    color: var(--color-text-maxcontrast);
}

.deduction-line {
    display: block;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    color: var(--color-text-maxcontrast);
}

/* Urlaubs-Auslastung als dezente Progressbar (#252.4) */
.vac-progress {
    margin-top: 12px;
    height: 8px;
    border-radius: var(--border-radius-element, 8px);
    background: var(--color-background-dark);
    overflow: hidden;
}

.vac-progress__fill {
    height: 100%;
    border-radius: var(--border-radius-element, 8px);
    background: var(--wt-vacation, var(--color-primary-element));
}

/* Abwesenheitsliste als eigene Karte (konsistent zur Zeiterfassungs-Liste),
   mit klarem Abstand zu den Konto-Boxen darüber */
.absence-card {
    margin-top: 24px;
    background: var(--color-main-background);
    border: 1px solid var(--color-border-dark, var(--color-border));
    border-radius: var(--border-radius-large, 12px);
    padding: 8px 16px 16px;
}

/* Kopfzeile der Abwesenheitsliste mit Aktion (#252.10) */
.list-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin: 4px 0 12px;
}

.list-head .list-title {
    margin: 0;
}

/* #586: Ansicht-Filter ueber der Abwesenheitsliste */
.list-filter {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    margin: 0 0 12px;
}

.list-filter__hint {
    background: none;
    border: none;
    padding: 0;
    font-size: 13px;
    color: var(--color-text-maxcontrast);
    text-decoration: underline;
    cursor: pointer;
}

.list-filter__hint:hover {
    color: var(--color-main-text);
}

.list-title {
    font-size: var(--default-font-size);
    font-weight: 600;
    margin: 4px 0 12px;
}

.team-head {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 12px;
    margin-bottom: 16px;
}

.absence-table {
    width: 100%;
    border-collapse: collapse;
}

.absence-table th,
.absence-table td {
    padding: 10px;
    text-align: left;
}

.absence-table th {
    font-size: 13px;
    font-weight: 600;
    color: var(--color-main-text);
    border-bottom: 2px solid var(--color-border-dark, var(--color-border));
}

.absence-table td {
    font-variant-numeric: tabular-nums;
    border-bottom: 1px solid var(--color-border);
}

@container wt-fit (min-width: 540px) and (max-width: 719px) {
    .absence-table .note-col {
        display: none;
    }
}

.absence-legend {
    margin-top: 32px;
    padding-top: 16px;
    border-top: 1px solid var(--color-border);
}

.absence-legend h3 {
    font-size: var(--default-font-size);
    font-weight: 600;
    margin-bottom: 12px;
}

.legend-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 12px;
}

.legend-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
}

.legend-color {
    width: 12px;
    height: 12px;
    min-width: 12px;
    border-radius: 50%;
    margin-top: 3px;
}

.type-vacation { background-color: #4a9d63; }
.type-sick { background-color: #cc4b42; }
.type-child_sick { background-color: #e0863a; }
.type-special { background-color: #9b59b6; }
.type-training { background-color: #2ecc71; }
.type-unpaid { background-color: #34495e; }
.type-compensatory { background-color: #1abc9c; }
.type-company_closure { background-color: #4a7dbd; }
.type-paid_release { background-color: #5a6fc0; }

.legend-text {
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 13px;
    line-height: 1.4;
}

.legend-text strong {
    font-weight: 600;
    color: var(--color-main-text);
}

.legend-text span {
    color: var(--color-text-maxcontrast);
}
</style>
