<template>
    <div v-if="employee.restingFrom" class="resting-period">
        <h4>{{ t('worktime', 'Ruhezeitraum') }}</h4>
        <p class="resting-period__hint">
            {{ isResting
                ? t('worktime', 'Für diese Tage zählt kein Soll. Das Ende entsteht beim Reaktivieren.')
                : t('worktime', 'Für diese Tage zählt kein Soll. Ändern oder entfernen, falls der Zeitraum nicht stimmt.') }}
        </p>
        <div class="resting-period__fields">
            <label>
                {{ t('worktime', 'Ruhend ab') }}
                <input v-model="from" name="restingFrom" type="date">
            </label>
            <label v-if="!isResting">
                {{ t('worktime', 'Ruhend bis einschließlich') }}
                <input v-model="until" name="restingUntil" type="date">
            </label>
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
import EmployeeService from '../services/EmployeeService.js'
import { showErrorMessage, showSuccessMessage } from '../utils/errorHandler.js'

export default {
    name: 'RestingPeriodEditor',
    components: { NcButton },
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
.resting-period {
    margin-top: 16px;
    padding: 12px;
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius-large);
}

.resting-period h4 {
    margin: 0 0 4px;
}

.resting-period__hint {
    color: var(--color-text-maxcontrast);
    margin: 0 0 8px;
}

.resting-period__fields {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
}

.resting-period__fields label {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.resting-period__actions {
    display: flex;
    gap: 8px;
    margin-top: 12px;
}
</style>
