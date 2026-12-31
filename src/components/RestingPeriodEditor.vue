<template>
    <div v-if="employee.restingFrom" class="wt-dialog__section">
        <h4>{{ t('worktime', 'Ruhezeitraum') }}</h4>
        <p class="wt-dialog__hint">
            {{ isResting
                ? t('worktime', 'Für diese Tage zählt kein Soll. Das Ende entsteht beim Reaktivieren.')
                : t('worktime', 'Für diese Tage zählt kein Soll. Ändern oder entfernen, falls der Zeitraum nicht stimmt.') }}
        </p>
        <div class="form-row">
            <div class="form-group">
                <label for="edit-resting-from">{{ t('worktime', 'Ruhend ab') }}</label>
                <DateField id="edit-resting-from" v-model="from" :label="t('worktime', 'Ruhend ab')" />
            </div>
            <div v-if="!isResting" class="form-group">
                <label for="edit-resting-until">{{ t('worktime', 'Ruhend bis einschließlich') }}</label>
                <DateField id="edit-resting-until" v-model="until" :label="t('worktime', 'Ruhend bis einschließlich')" />
            </div>
        </div>
        <div class="resting-period__actions">
            <NcButton variant="secondary" :disabled="saving || !from" @click="save(from, isResting ? null : until)">
                {{ t('worktime', 'Zeitraum speichern') }}
            </NcButton>
            <NcButton v-if="!isResting" variant="tertiary" :disabled="saving" @click="save(null, null)">
                {{ t('worktime', 'Zeitraum entfernen') }}
            </NcButton>
        </div>
    </div>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import DateField from './DateField.vue'
import EmployeeService from '../services/EmployeeService.js'
import { showErrorMessage, showSuccessMessage } from '../utils/errorHandler.js'

export default {
    name: 'RestingPeriodEditor',
    components: { NcButton, DateField },
    props: {
        employee: {
            type: Object,
            required: true,
        },
    },
    emits: ['updated'],
    data() {
        return {
            from: this.employee.restingFrom || '',
            until: this.employee.restingUntil || '',
            saving: false,
        }
    },
    computed: {
        isResting() {
            return Number(this.employee.isActive) === 0
        },
    },
    watch: {
        employee(employee) {
            this.from = employee.restingFrom || ''
            this.until = employee.restingUntil || ''
        },
    },
    methods: {
        async save(from, until) {
            this.saving = true
            try {
                const updated = await EmployeeService.updateRestingPeriod(this.employee.id, from || null, until || null)
                showSuccessMessage(from ? this.t('worktime', 'Ruhezeitraum gespeichert') : this.t('worktime', 'Ruhezeitraum entfernt'))
                this.$emit('updated', updated)
            } catch (error) {
                showErrorMessage(error.message)
            } finally {
                this.saving = false
            }
        },
    },
}
</script>

<style scoped>
.resting-period__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}
</style>
