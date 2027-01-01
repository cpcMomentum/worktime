<template>
    <FormDialog label-id="wt-deletion-title"
        :title="title"
        :error="error"
        :saving="saving"
        @close="$emit('close')">
        <div v-if="request" class="deletion-text">
            <p>{{ t('worktime', '{requester} hat am {date} beantragt, „{name}“ mit allen Daten zu löschen.', { requester: request.requestedByName, date: day(request.requestedAt), name: employee.fullName }, undefined, { escape: false }) }}</p>
            <p>{{ t('worktime', 'Grund: {reason}', { reason: reasonLabel }) }}</p>
            <p>
                <strong>{{ t('worktime', 'Ohne Bestätigung wird am {date} gelöscht.', { date: day(request.dueAt) }) }}</strong>
                {{ t('worktime', 'Bis dahin lässt sich der Antrag widerrufen.') }}
            </p>
            <p v-if="!request.canConfirm" class="deletion-text__hint">
                {{ t('worktime', 'Sofort löschen kann nur eine andere Person mit HR- oder Adminrecht: nicht, wer den Antrag gestellt hat, und nicht die betroffene Person selbst.') }}
            </p>
        </div>
        <p v-else-if="immediate">
            {{ t('worktime', 'Für „{name}“ sind keine Zeiten, Abwesenheiten, Überträge oder Auszahlungen erfasst. Gelöscht wird sofort.', { name: employee.fullName }, undefined, { escape: false }) }}
        </p>
        <p v-else-if="impact">
            {{ t('worktime', 'Du beantragst, „{name}“ mit allen Daten zu löschen. Bestätigt eine zweite Person mit HR- oder Adminrecht, wird sofort gelöscht, sonst nach 30 Tagen. Bis dahin lässt sich der Antrag widerrufen.', { name: employee.fullName }, undefined, { escape: false }) }}
        </p>

        <p v-if="loading" class="field-hint">{{ t('worktime', 'Umfang wird ermittelt …') }}</p>

        <div v-if="impact && !immediate && !request" class="form-group deletion-reason">
            <label for="deletion-reason">{{ t('worktime', 'Grund') }} *</label>
            <NcSelect v-model="reason"
                label-outside
                input-id="deletion-reason"
                :options="reasonOptions"
                :placeholder="t('worktime', 'Grund auswählen')"
                label="label" />
            <p class="field-hint">
                {{ reason?.id === 'own_request' ? t('worktime', 'Auch auf Wunsch der Person gilt dieser Ablauf.') : t('worktime', 'Der Grund bleibt im Audit-Log stehen, der Name nicht.') }}
            </p>
        </div>

        <NcNoteCard v-if="recentCount > 0" type="warning">
            {{ n('worktime', '%n Datensatz ist jünger als {years} Jahre ({list}).', '%n Datensätze sind jünger als {years} Jahre ({list}).', recentCount, { years: impact.suggestedYears, list: recentList }) }}
            {{ t('worktime', 'WorkTime schlägt vor, Arbeitszeitnachweise so lange aufzubewahren. Welche Frist für euch gilt, entscheidet eure Firma.') }}
        </NcNoteCard>

        <div v-if="rows.length > 0" class="deletion-block">
            <strong>{{ t('worktime', 'Mitgelöscht werden:') }}</strong>
            <ul class="deletion-counts">
                <li v-for="row in rows" :key="row.key">
                    <span>{{ row.label }}</span>
                    <span class="deletion-count">{{ row.count }}</span>
                </li>
            </ul>
        </div>

        <div v-if="impact && impact.supervisorOf.length > 0" class="deletion-block deletion-block--warning">
            <strong>{{ t('worktime', 'Diese Mitarbeiter haben dann keinen Vorgesetzten mehr:') }}</strong>
            <ul>
                <li v-for="person in impact.supervisorOf" :key="person.id">{{ person.fullName }}</li>
            </ul>
            <p>{{ t('worktime', 'Genehmigungen für diese Mitarbeiter laufen dann nur noch über Admin oder Personalverwaltung.') }}</p>
        </div>

        <div v-if="impact && impact.deputyFor.length > 0" class="deletion-block">
            <strong>{{ t('worktime', 'Vertretung wird gestrichen bei:') }}</strong>
            <ul>
                <li v-for="person in impact.deputyFor" :key="person.id">{{ person.fullName }}</li>
            </ul>
        </div>

        <NcNoteCard v-if="impact?.archivePath && !immediate" type="info">
            {{ t('worktime', 'Monats-PDFs im Archivordner „{path}“ werden nicht mitgelöscht. Sie enthalten Namen, Zeiten und Krankheitstage.', { path: impact.archivePath }, undefined, { escape: false }) }}
        </NcNoteCard>

        <NcNoteCard v-if="impact && !request && !immediate" type="info">
            {{ t('worktime', 'Für ausgeschiedene Mitarbeiter ist meist „Ruhend setzen“ richtig: Die Erfassung wird beendet, die Daten bleiben einsehbar und exportierbar.') }}
        </NcNoteCard>

        <template #actions>
            <NcButton variant="tertiary" :disabled="saving" @click="$emit('close')">
                {{ request ? t('worktime', 'Schließen') : t('worktime', 'Abbrechen') }}
            </NcButton>
            <template v-if="request">
                <NcButton :disabled="saving" @click="withdraw">
                    {{ t('worktime', 'Antrag widerrufen') }}
                </NcButton>
                <NcButton v-if="request.canConfirm" variant="error" :disabled="saving || !impact" @click="confirm">
                    {{ t('worktime', 'Jetzt endgültig löschen') }}
                </NcButton>
            </template>
            <NcButton v-else variant="error" :disabled="saving || !impact || (!immediate && !reason)" @click="submit">
                {{ immediate ? t('worktime', 'Löschen') : t('worktime', 'Löschung beantragen') }}
            </NcButton>
        </template>
    </FormDialog>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import NcNoteCard from '@nextcloud/vue/components/NcNoteCard'
import NcSelect from '@nextcloud/vue/components/NcSelect'
import { mapActions } from 'pinia'
import FormDialog from './FormDialog.vue'
import EmployeeService from '../services/EmployeeService.js'
import { useEmployeesStore } from '../stores/employees.ts'
import { formatDate } from '../utils/dateUtils.js'
import { deletionReasonLabel, deletionReasonOptions } from '../utils/deletionReasons.js'
import { showSuccessMessage } from '../utils/errorHandler.js'

export default {
    name: 'EmployeeDeletionDialog',
    components: { FormDialog, NcButton, NcNoteCard, NcSelect },
    props: {
        employee: {
            type: Object,
            required: true,
        },
        /** The open request, if there is one. */
        request: {
            type: Object,
            default: null,
        },
    },
    emits: ['close'],
    data() {
        return {
            impact: null,
            loading: true,
            reason: null,
            error: '',
            saving: false,
        }
    },
    computed: {
        immediate() {
            return !this.request && this.impact?.immediate === true
        },
        title() {
            if (this.request) return this.t('worktime', 'Löschung beantragt')
            return this.loading || this.immediate ? this.t('worktime', 'Mitarbeiter löschen?') : this.t('worktime', 'Löschung beantragen?')
        },
        reasonOptions() {
            return deletionReasonOptions(this.t)
        },
        reasonLabel() {
            return deletionReasonLabel(this.request.reason, this.t)
        },
        recentCount() {
            return (this.impact?.recentYears ?? []).reduce((sum, { count }) => sum + count, 0)
        },
        recentList() {
            return this.impact.recentYears.map(({ year, count }) => `${year}: ${count}`).join(', ')
        },
        // Empty tables are left out: rows of "0" bury the numbers that matter.
        rows() {
            const labels = [
                ['timeEntries', this.t('worktime', 'Zeiteinträge')],
                ['absences', this.t('worktime', 'Abwesenheiten')],
                ['workSchedules', this.t('worktime', 'Arbeitszeitprofile')],
                ['carryovers', this.t('worktime', 'Jahresüberträge')],
                ['payouts', this.t('worktime', 'Überstunden-Auszahlungen')],
                ['projectAssignments', this.t('worktime', 'Projektzuordnungen')],
                ['archiveJobs', this.t('worktime', 'Archiv-Aufträge')],
                ['auditLogs', this.t('worktime', 'Protokolleinträge')],
            ]
            return labels
                .map(([key, label]) => ({ key, label, count: this.impact?.counts[key] || 0 }))
                .filter(({ count }) => count > 0)
        },
    },
    async created() {
        try {
            await this.loadImpact()
        } catch (error) {
            this.error = error.message
        } finally {
            this.loading = false
        }
    },
    methods: {
        ...mapActions(useEmployeesStore, ['deleteEmployee', 'confirmDeletion', 'withdrawDeletion']),
        async loadImpact() {
            this.impact = await EmployeeService.getDeletionImpact(this.employee.id)
        },
        day(iso) {
            return formatDate(new Date(iso))
        },
        submit() {
            return this.run(async () => {
                const request = await this.deleteEmployee(this.employee.id, this.reason?.id ?? null)
                return request ? this.t('worktime', 'Löschung beantragt') : this.t('worktime', 'Mitarbeiter gelöscht')
            })
        },
        confirm() {
            return this.run(async () => {
                await this.confirmDeletion(this.request)
                return this.t('worktime', 'Mitarbeiter gelöscht')
            })
        },
        withdraw() {
            return this.run(async () => {
                await this.withdrawDeletion(this.request)
                return this.t('worktime', 'Löschantrag widerrufen')
            })
        },
        // A failure keeps the dialog and its input.
        async run(action) {
            if (this.saving) return
            this.saving = true
            this.error = ''
            try {
                showSuccessMessage(await action())
                this.$emit('close')
            } catch (error) {
                this.error = error.message
                // Data may have come in since the dialog opened, and then a reason is needed.
                await this.loadImpact().catch(() => {})
            } finally {
                this.saving = false
            }
        },
    },
}
</script>

<style scoped>
.deletion-text p + p {
    margin-top: 12px;
}

.deletion-text__hint {
    color: var(--color-text-maxcontrast);
}

.deletion-reason {
    margin-top: 16px;
}

.deletion-block {
    margin-top: 12px;
}

.deletion-block ul {
    margin: 4px 0 0 16px;
    list-style: disc;
}

.deletion-block--warning {
    color: var(--color-error-text);
}

.deletion-block ul.deletion-counts {
    max-width: 22rem;
    margin: 4px 0 16px;
    list-style: none;
}

.deletion-counts li {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    padding: 2px 0;
}

.deletion-count {
    font-variant-numeric: tabular-nums;
    font-weight: 600;
}
</style>
