<template>
    <div class="audit-view">
        <div class="view-header">
            <h2>{{ t('worktime', 'Audit-Log') }}</h2>
        </div>

        <div v-if="history" class="history-bar">
            <NcButton variant="secondary" @click="closeHistory">
                {{ t('worktime', 'Zurück zur Liste') }}
            </NcButton>
            <h3 ref="historyTitle" class="history-title" tabindex="-1">
                {{ t('worktime', 'Historie: {type} {id}', { type: translateEntityType(history.entityType), id: history.entityId }) }}
                <span v-if="history.name" class="history-name">{{ history.name }}</span>
            </h3>
        </div>

        <div v-else class="view-toolbar">
            <div class="view-header__controls">
                <NcSelect label-outside
                    :aria-label-combobox="t('worktime', 'Betroffene Person')"
                    v-model="filterAffected"
                    :options="affectedOptions"
                    :placeholder="t('worktime', 'Betroffene Person: alle')"
                    :clearable="true"
                    label="label" />
                <NcSelect label-outside
                    :aria-label-combobox="t('worktime', 'Geändert von')"
                    v-model="filterEmployee"
                    :options="employeeOptions"
                    :placeholder="t('worktime', 'Geändert von: alle')"
                    :clearable="true"
                    label="label" />
                <NcSelect label-outside
                    :aria-label-combobox="t('worktime', 'Alle Aktionen')"
                    v-model="filterAction"
                    :options="actionOptions"
                    :placeholder="t('worktime', 'Alle Aktionen')"
                    :clearable="true"
                    label="label" />
                <NcSelect label-outside
                    :aria-label-combobox="t('worktime', 'Alle Typen')"
                    v-model="filterEntityType"
                    :options="entityTypeOptions"
                    :placeholder="t('worktime', 'Alle Typen')"
                    :clearable="true"
                    label="label" />
                <NcDateTimePicker v-model="filterFrom" clearable
                    :aria-label="t('worktime', 'Von')"
                    type="date"
                    format="dd.MM.yyyy"
                    :placeholder="t('worktime', 'Von')" />
                <NcDateTimePicker v-model="filterTo" clearable
                    :aria-label="t('worktime', 'Bis')"
                    type="date"
                    format="dd.MM.yyyy"
                    :placeholder="t('worktime', 'Bis')" />
                <NcButton variant="secondary" @click="load">
                    {{ t('worktime', 'Filtern') }}
                </NcButton>
            </div>
        </div>

        <div v-if="loading" class="loading-hint">
            {{ t('worktime', 'Wird geladen…') }}
        </div>

        <NcEmptyContent v-else-if="entries.length === 0"
            :name="loadFailed ? t('worktime', 'Fehler beim Laden') : t('worktime', 'Keine Einträge')">
            <template #icon>
                <ShieldIcon />
            </template>
        </NcEmptyContent>

        <div v-else class="audit-card wt-fit">
            <table class="audit-table wt-fit-table">
                <thead>
                    <tr>
                        <th>{{ t('worktime', 'Zeitpunkt') }}</th>
                        <th>{{ t('worktime', 'Geändert von') }}</th>
                        <th>{{ t('worktime', 'Aktion') }}</th>
                        <th>{{ t('worktime', 'Typ') }}</th>
                        <th>{{ t('worktime', 'ID') }}</th>
                        <th>{{ t('worktime', 'Änderung') }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="entry in entries"
                        :key="entry.id"
                        class="audit-row"
                        :data-entry-id="entry.id"
                        tabindex="0"
                        :title="t('worktime', 'Details anzeigen')"
                        @click="openDetail(entry)"
                        @keydown.enter="openDetail(entry)"
                        @keydown.space.prevent="openDetail(entry)">
                        <td class="nowrap">{{ formatDateTime(entry.createdAt) }}</td>
                        <td :data-label="t('worktime', 'Geändert von')">{{ entry.userId }}</td>
                        <td>
                            <span class="action-badge" :class="'action-' + entry.action">
                                {{ translateAction(entry.action) }}
                            </span>
                        </td>
                        <td>{{ translateEntityType(entry.entityType) }}</td>
                        <td :data-label="t('worktime', 'ID')">
                            <button v-if="entry.entityId && !history"
                                type="button"
                                class="entity-link"
                                :title="t('worktime', 'Historie zu ID {id} anzeigen', { id: entry.entityId })"
                                :aria-label="t('worktime', 'Historie zu ID {id} anzeigen', { id: entry.entityId })"
                                @click.stop="openHistory(entry)"
                                @keydown.enter.stop
                                @keydown.space.stop>
                                {{ entry.entityId }}
                            </button>
                            <template v-else>{{ entry.entityId || '-' }}</template>
                            <div v-if="affectedName(entry)" class="affected-name">
                                {{ affectedName(entry) }}
                            </div>
                        </td>
                        <td class="diff-cell">
                            <template v-if="entry.action === 'update'">
                                <div v-for="d in auditChanges(entry)" :key="d.key" class="diff-item">
                                    <span class="diff-key">{{ d.label }}:</span>
                                    <span class="diff-old-val">{{ d.old }}</span>
                                    <span class="diff-arrow">→</span>
                                    <span class="diff-new-val">{{ d.new }}</span>
                                </div>
                            </template>
                            <span v-else-if="entry.action === 'delete' && entry.oldValues" class="diff-old">
                                {{ formatValues(entry.oldValues) }}
                            </span>
                            <span v-else-if="entry.action === 'create' && entry.newValues" class="diff-new">
                                {{ formatValues(entry.newValues) }}
                            </span>
                            <span v-else>-</span>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <p v-if="history && entries.length >= historyLimit" class="limit-hint">
            {{ t('worktime', 'Es werden nur die neuesten {count} Einträge angezeigt.', { count: historyLimit }) }}
        </p>
        <p v-else-if="!history && entries.length >= 200" class="limit-hint">
            {{ t('worktime', 'Es werden maximal 200 Einträge angezeigt. Bitte Filter verwenden um die Ergebnisse einzuschränken.') }}
        </p>

        <AuditDetailModal v-if="selectedEntry"
            :entry="selectedEntry"
            :action-label="translateAction(selectedEntry.action)"
            :entity-label="translateEntityType(selectedEntry.entityType)"
            :date-label="formatDateTime(selectedEntry.createdAt)"
            @close="selectedEntry = null" />
    </div>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import NcSelect from '@nextcloud/vue/components/NcSelect'
import NcDateTimePicker from '@nextcloud/vue/components/NcDateTimePicker'
import NcEmptyContent from '@nextcloud/vue/components/NcEmptyContent'
import ShieldIcon from 'vue-material-design-icons/Shield.vue'
import AuditService from '../services/AuditService.js'
import AuditDetailModal from '../components/AuditDetailModal.vue'
import { showErrorMessage } from '../utils/errorHandler.js'
import { formatDateISO, getLocale } from '../utils/dateUtils.js'
import { auditActionLabel, auditActionOptions } from '../utils/auditActions.js'
import { auditEntityTypeLabel, auditEntityTypeOptions } from '../utils/auditEntityTypes.js'
import { auditChanges, auditValues } from '../utils/auditFields.js'
import { mapState, mapActions } from 'pinia'
import { useEmployeesStore } from '../stores/employees.ts'

const HISTORY_LIMIT = 500

export default {
    name: 'AuditView',
    components: {
        NcButton,
        NcSelect,
        NcDateTimePicker,
        NcEmptyContent,
        ShieldIcon,
        AuditDetailModal,
    },
    data() {
        return {
            entries: [],
            loading: false,
            filterEmployee: null,
            filterAffected: null,
            filterAction: null,
            filterEntityType: null,
            filterFrom: null,
            filterTo: null,
            selectedEntry: null,
            history: null,
            historyLimit: HISTORY_LIMIT,
            requestId: 0,
            loadFailed: false,
        }
    },
    computed: {
        ...mapState(useEmployeesStore, ['employees']),
        employeeOptions() {
            return this.employees.map((e) => ({
                id: e.userId,
                label: this.employeeLabel(e),
            }))
        },
        affectedOptions() {
            return this.employees.map((e) => ({ id: e.id, label: this.employeeLabel(e) }))
        },
        employeeNames() {
            return new Map(this.employees.map((e) => [e.id, this.employeeLabel(e)]))
        },
        actionOptions() {
            return auditActionOptions(this.t)
        },
        entityTypeOptions() {
            return auditEntityTypeOptions(this.t)
        },
    },
    created() {
        this.fetchEmployees()
        this.load()
    },
    methods: {
        ...mapActions(useEmployeesStore, ['fetchEmployees']),
        employeeLabel(e) {
            return e.displayName || (e.firstName + ' ' + e.lastName).trim() || e.userId
        },
        affectedName(entry) {
            const id = entry.entityType === 'employee'
                ? entry.entityId
                : (entry.newValues?.employeeId ?? entry.oldValues?.employeeId)
            return this.employeeNames.get(id) || ''
        },
        openDetail(entry) {
            this.selectedEntry = entry
        },
        openHistory(entry) {
            this.history = { entityType: entry.entityType, entityId: entry.entityId, name: this.affectedName(entry), originId: entry.id, list: this.entries }
            this.load()
            this.$nextTick(() => this.$refs.historyTitle?.focus())
        },
        closeHistory() {
            const { originId, list } = this.history
            this.requestId++
            this.loading = false
            this.loadFailed = false
            this.entries = list
            this.history = null
            this.$nextTick(() => this.$el.querySelector(`[data-entry-id="${originId}"] .entity-link`)?.focus())
        },
        query() {
            if (this.history) {
                const { entityType, entityId } = this.history
                return { entityType, entityId, limit: HISTORY_LIMIT }
            }
            return {
                action: this.filterAction?.id || '',
                entityType: this.filterEntityType?.id || '',
                from: this.filterFrom ? formatDateISO(this.filterFrom) : '',
                to: this.filterTo ? formatDateISO(this.filterTo) : '',
                userId: this.filterEmployee?.id || '',
                employeeId: this.filterAffected?.id || 0,
            }
        },
        async load() {
            const requestId = ++this.requestId
            this.loading = true
            this.loadFailed = false
            this.entries = []
            try {
                const entries = await AuditService.getFiltered(this.query()) || []
                if (requestId === this.requestId) this.entries = entries
            } catch (error) {
                if (requestId === this.requestId) {
                    this.loadFailed = true
                    showErrorMessage(error.message || this.t('worktime', 'Fehler beim Laden'))
                }
            } finally {
                if (requestId === this.requestId) this.loading = false
            }
        },
        translateAction(action) {
            return auditActionLabel(action, this.t)
        },
        translateEntityType(type) {
            return auditEntityTypeLabel(type, this.t)
        },
        formatDateTime(iso) {
            if (!iso) return '-'
            const d = new Date(iso)
            return d.toLocaleString(getLocale(), { dateStyle: 'short', timeStyle: 'short' })
        },
        auditChanges(entry) {
            return auditChanges(entry, this.t)
        },
        formatValues(values) {
            return auditValues(values, this.t).map((v) => `${v.label}: ${v.value}`).join(', ') || '-'
        },
    },
}
</script>

<style scoped>
.affected-name {
    color: var(--color-text-maxcontrast);
    font-size: 0.9em;
    overflow-wrap: anywhere;
}

.audit-view {
    padding: 20px;
    padding-left: 50px;
    max-width: 1600px;
}

.audit-card {
    background: var(--color-main-background);
    border: 1px solid var(--color-border-dark, var(--color-border));
    border-radius: var(--border-radius-large, 12px);
    padding: 8px 16px;
    overflow-x: hidden;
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

.view-header__controls {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}

.history-bar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 20px;
}

.history-title {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    outline: none;
}

.history-name {
    margin-inline-start: 8px;
    color: var(--color-text-maxcontrast);
    font-weight: normal;
}

/* Nextcloud styles bare buttons with a more specific selector. */
.audit-table td button.entity-link {
    min-height: 34px;
    margin: -7px 0 -7px -8px;
    padding: 0 8px;
    border: none;
    border-radius: var(--border-radius, 4px);
    background: transparent;
    color: var(--color-primary-element);
    font-weight: normal;
    text-decoration: underline;
    cursor: pointer;
}

.audit-table td button.entity-link:hover {
    background: var(--color-background-dark);
}

.audit-table td button.entity-link:focus-visible {
    outline: 2px solid var(--color-primary-element);
}

.audit-table {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    font-size: 14px;
}

.audit-table th:nth-child(1) { width: 140px; } /* Zeitpunkt */
.audit-table th:nth-child(2) { width: 130px; } /* Geändert von */
.audit-table th:nth-child(3) { width: 140px; } /* Aktion */
.audit-table th:nth-child(4) { width: 150px; } /* Typ */
.audit-table th:nth-child(5) { width: 150px; } /* ID und betroffene Person */
/* Spalte 6 (Änderung) nimmt die Restbreite und bricht um */

.audit-table th {
    text-align: left;
    padding: 10px 12px;
    border-bottom: 2px solid var(--color-border-dark, var(--color-border));
    font-weight: 600;
    color: var(--color-text-maxcontrast);
    white-space: nowrap;
}

.audit-table td {
    padding: 8px 12px;
    overflow-wrap: anywhere;
    border-bottom: 1px solid var(--color-border);
    vertical-align: top;
}

.audit-row {
    cursor: pointer;
}

.audit-row:hover {
    background: var(--color-background-hover);
}

.audit-row:focus-visible {
    outline: 2px solid var(--color-primary-element);
    outline-offset: -2px;
}

.nowrap {
    white-space: nowrap;
}

.action-badge {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 0.82em;
    font-weight: 500;
}

.action-create { background: var(--wt-vacation, #4a9d63); color: #fff; }
.action-update { background: var(--color-primary-element, #2563eb); color: #fff; }
.action-delete { background: var(--wt-sick, #cc4b42); color: #fff; }
.action-submit { background: var(--wt-holiday, #c98b3a); color: #fff; }
.action-approve { background: var(--wt-vacation, #4a9d63); color: #fff; }
.action-reject { background: var(--wt-sick, #cc4b42); color: #fff; }
.action-close_month { background: var(--wt-vacation, #4a9d63); color: #fff; }
.action-reopen_month { background: var(--wt-holiday, #c98b3a); color: #fff; }
.action-reopen { background: var(--wt-holiday, #c98b3a); color: #fff; }
.action-cancel { background: var(--wt-sick, #cc4b42); color: #fff; }
.action-approve_emergency { background: var(--wt-vacation, #4a9d63); color: #fff; }

@container wt-fit (min-width: 540px) and (max-width: 899px) {
    .audit-table,
    .audit-table thead,
    .audit-table tbody {
        display: block;
    }

    .audit-table tr {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr 1.3fr 1fr;
        border-bottom: 1px solid var(--color-border);
    }

    .audit-table tr > *:nth-child(n) {
        width: auto;
        padding: 6px;
        border: none;
    }

    .audit-table th:nth-child(6) {
        display: none;
    }

    .audit-table .diff-cell {
        grid-column: 1 / -1;
    }
}

.diff-cell {
    font-size: 0.8em;
    font-family: monospace;
    white-space: normal;
    overflow-wrap: anywhere;
}

.diff-old {
    display: block;
    color: var(--color-error-text);
    text-decoration: line-through;
    white-space: normal;
}

.diff-new {
    display: block;
    color: var(--color-success-text);
    white-space: normal;
}

.diff-item {
    display: flex;
    align-items: baseline;
    gap: 4px;
    flex-wrap: wrap;
    margin-bottom: 2px;
}

.diff-key {
    font-weight: 600;
    color: var(--color-main-text);
}

.diff-old-val {
    color: var(--color-error-text);
    text-decoration: line-through;
    overflow-wrap: anywhere;
    min-width: 0;
}

.diff-arrow {
    color: var(--color-text-maxcontrast);
}

.diff-new-val {
    color: var(--color-success-text);
    overflow-wrap: anywhere;
    min-width: 0;
}

.loading-hint {
    padding: 20px;
    color: var(--color-text-maxcontrast);
}

.limit-hint {
    margin-top: 12px;
    font-size: 0.85em;
    color: var(--color-text-maxcontrast);
}
</style>
