<template>
    <div class="audit-view">
        <div class="view-header">
            <h2>{{ t('worktime', 'Audit-Log') }}</h2>
        </div>

        <div class="view-toolbar">
            <div class="view-header__controls">
                <NcSelect label-outside
                    :aria-label-combobox="t('worktime', 'Alle Mitarbeiter')"
                    v-model="filterEmployee"
                    :options="employeeOptions"
                    :placeholder="t('worktime', 'Alle Mitarbeiter')"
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
            :name="t('worktime', 'Keine Einträge')">
            <template #icon>
                <ShieldIcon />
            </template>
        </NcEmptyContent>

        <div v-else class="audit-card">
            <table class="audit-table">
                <thead>
                    <tr>
                        <th>{{ t('worktime', 'Zeitpunkt') }}</th>
                        <th>{{ t('worktime', 'Benutzer') }}</th>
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
                        role="button"
                        tabindex="0"
                        :aria-label="t('worktime', 'Details anzeigen')"
                        @click="openDetail(entry)"
                        @keydown.enter="openDetail(entry)"
                        @keydown.space.prevent="openDetail(entry)">
                        <td class="nowrap">{{ formatDateTime(entry.createdAt) }}</td>
                        <td>{{ entry.userId }}</td>
                        <td>
                            <span class="action-badge" :class="'action-' + entry.action">
                                {{ translateAction(entry.action) }}
                            </span>
                        </td>
                        <td>{{ translateEntityType(entry.entityType) }}</td>
                        <td>{{ entry.entityId || '-' }}</td>
                        <td class="diff-cell">
                            <template v-if="entry.action === 'update'">
                                <div v-for="d in updateDiff(entry)" :key="d.key" class="diff-item">
                                    <span class="diff-key">{{ d.key }}:</span>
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

        <p v-if="entries.length >= 200" class="limit-hint">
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
import { formatDateISO, getLocale } from '../utils/dateUtils.js'
import { mapState, mapActions } from 'pinia'
import { useEmployeesStore } from '../stores/employees.ts'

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
            filterAction: null,
            filterEntityType: null,
            filterFrom: null,
            filterTo: null,
            selectedEntry: null,
        }
    },
    computed: {
        ...mapState(useEmployeesStore, ['employees']),
        employeeOptions() {
            return this.employees.map((e) => ({
                id: e.userId,
                label: e.displayName || (e.firstName + ' ' + e.lastName).trim() || e.userId,
            }))
        },
        actionOptions() {
            return [
                { id: 'create', label: this.t('worktime', 'Erstellt') },
                { id: 'update', label: this.t('worktime', 'Bearbeitet') },
                { id: 'delete', label: this.t('worktime', 'Gelöscht') },
                { id: 'submit', label: this.t('worktime', 'Eingereicht') },
                { id: 'approve', label: this.t('worktime', 'Genehmigt') },
                { id: 'reject', label: this.t('worktime', 'Abgelehnt') },
                { id: 'close_month', label: this.t('worktime', 'Monat abgeschlossen') },
                { id: 'reopen_month', label: this.t('worktime', 'Monat wieder geöffnet') },
            ]
        },
        entityTypeOptions() {
            return [
                { id: 'time_entry', label: this.t('worktime', 'Zeiteintrag') },
                { id: 'absence', label: this.t('worktime', 'Abwesenheit') },
                { id: 'employee', label: this.t('worktime', 'Mitarbeiter') },
                { id: 'project', label: this.t('worktime', 'Projekt') },
                { id: 'setting', label: this.t('worktime', 'Einstellung') },
            ]
        },
    },
    created() {
        this.fetchEmployees()
        this.load()
    },
    methods: {
        ...mapActions(useEmployeesStore, ['fetchEmployees']),
        openDetail(entry) {
            this.selectedEntry = entry
        },
        async load() {
            this.loading = true
            this.entries = await AuditService.getFiltered({
                action: this.filterAction?.id || '',
                entityType: this.filterEntityType?.id || '',
                from: this.filterFrom ? formatDateISO(this.filterFrom) : '',
                to: this.filterTo ? formatDateISO(this.filterTo) : '',
                userId: this.filterEmployee?.id || '',
            }) || []
            this.loading = false
        },
        translateAction(action) {
            const map = {
                create: this.t('worktime', 'Erstellt'),
                update: this.t('worktime', 'Bearbeitet'),
                delete: this.t('worktime', 'Gelöscht'),
                submit: this.t('worktime', 'Eingereicht'),
                approve: this.t('worktime', 'Genehmigt'),
                reject: this.t('worktime', 'Abgelehnt'),
                close_month: this.t('worktime', 'Monat abgeschlossen'),
                reopen_month: this.t('worktime', 'Monat wieder geöffnet'),
            }
            return map[action] || action
        },
        translateEntityType(type) {
            const map = {
                time_entry: this.t('worktime', 'Zeiteintrag'),
                absence: this.t('worktime', 'Abwesenheit'),
                employee: this.t('worktime', 'Mitarbeiter'),
                project: this.t('worktime', 'Projekt'),
                setting: this.t('worktime', 'Einstellung'),
            }
            return map[type] || type
        },
        formatDateTime(iso) {
            if (!iso) return '-'
            const d = new Date(iso)
            return d.toLocaleString(getLocale(), { dateStyle: 'short', timeStyle: 'short' })
        },
        updateDiff(entry) {
            const skip = new Set(['id', 'employeeId', 'createdAt', 'updatedAt', 'userId'])
            const old = entry.oldValues || {}
            const neu = entry.newValues || {}
            const allKeys = [...new Set([...Object.keys(old), ...Object.keys(neu)])].filter(k => !skip.has(k))
            return allKeys
                .filter(k => String(old[k] ?? '') !== String(neu[k] ?? ''))
                .map(k => ({ key: k, old: old[k] ?? '—', new: neu[k] ?? '—' }))
        },
        formatValues(values) {
            if (!values || typeof values !== 'object') return '-'
            const skip = new Set(['id', 'employeeId', 'createdAt', 'updatedAt', 'userId'])
            return Object.entries(values)
                .filter(([k, v]) => !skip.has(k) && v !== null && v !== '')
                .map(([k, v]) => `${k}: ${v}`)
                .join(', ') || '-'
        },
    },
}
</script>

<style scoped>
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

.audit-table {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    font-size: 14px;
}

.audit-table th:nth-child(1) { width: 160px; } /* Zeitpunkt */
.audit-table th:nth-child(2) { width: 130px; } /* Benutzer */
.audit-table th:nth-child(3) { width: 110px; } /* Aktion */
.audit-table th:nth-child(4) { width: 120px; } /* Typ */
.audit-table th:nth-child(5) { width: 60px; }  /* ID */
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
    white-space: nowrap;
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
