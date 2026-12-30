<template>
    <div class="balance-start">
        <h4>{{ t('worktime', 'Stundenkonto') }}</h4>
        <p class="balance-start__hint">
            {{ employee.timeBalanceStartDate
                ? t('worktime', 'Zählt ab {date}, Anfangsbestand {hours} Std.', { date: formatDate(employee.timeBalanceStartDate), hours: hours(employee.timeBalanceOpeningMinutes) })
                : t('worktime', 'Zählt ab dem Eintritt. Wer schon länger beschäftigt ist, aber erst später mit WorkTime begonnen hat, bekommt hier einen eigenen Beginn mit Anfangsbestand.') }}
        </p>
        <NcButton variant="secondary" @click="open">
            {{ employee.timeBalanceStartDate ? t('worktime', 'Beginn ändern') : t('worktime', 'Beginn festlegen') }}
        </NcButton>
        <TimeBalanceStartDialog v-if="showDialog"
            :employee="employee"
            @saved="onSaved"
            @close="showDialog = false" />
    </div>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import TimeBalanceStartDialog from './TimeBalanceStartDialog.vue'
import { formatDate } from '../utils/dateUtils.js'
import { formatSignedDuration } from '../utils/duration.js'

export default {
    name: 'TimeBalanceStartEditor',
    components: { NcButton, TimeBalanceStartDialog },
    props: {
        employee: {
            type: Object,
            required: true,
        },
    },
    emits: ['updated'],
    data() {
        return { showDialog: false }
    },
    methods: {
        formatDate,
        hours(minutes) {
            return formatSignedDuration(minutes ?? 0)
        },
        open() {
            this.showDialog = true
        },
        onSaved(employee) {
            this.showDialog = false
            this.$emit('updated', employee)
        },
    },
}
</script>

<style scoped>
.balance-start {
    margin-top: 16px;
    padding: 12px;
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius-large);
}

.balance-start h4 {
    font-size: 1em;
    font-weight: bold;
    margin: 0 0 4px;
}

.balance-start__hint {
    color: var(--color-text-maxcontrast);
    margin: 0 0 8px;
}
</style>
