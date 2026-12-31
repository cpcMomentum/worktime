<template>
    <div class="day-hours-input">
        <div class="day-hours-row">
            <div v-for="day in weekdays" :key="day.key" class="day-input">
                <label :for="inputId(day.key)">{{ day.label }}</label>
                <input :id="inputId(day.key)"
                    v-model="raw[day.key]"
                    type="number"
                    min="0"
                    :max="maxDailyHours"
                    step="0.25"
                    :class="['input-field', 'input-day', { 'input-error': isAboveMax(day.key) }]"
                    @input="emitDay(day.key)">
            </div>
        </div>
        <p class="field-hint day-hours-max">{{ t('worktime', 'Max. {hours} h/Tag', { hours: formatContractHours(maxDailyHours) }) }}</p>

        <div class="form-group">
            <label :for="inputId('total')">{{ t('worktime', 'Wochenstunden (berechnet)') }}</label>
            <input :id="inputId('total')"
                :value="weeklyTotal"
                type="text"
                class="input-field input-total"
                disabled>
        </div>
    </div>
</template>

<script>
import { DAY_KEYS, normalize, sum } from '../utils/dayHours.js'
import { formatContractHours } from '../utils/timeUtils.js'

let instanceCounter = 0

// v-model: { mon..sun } as numbers; an emptied field counts as 0.
export default {
    name: 'DayHoursInput',
    emits: ['update:modelValue'],
    props: {
        modelValue: {
            type: Object,
            required: true,
        },
        maxDailyHours: {
            type: Number,
            required: true,
        },
    },
    data() {
        instanceCounter++
        return {
            uid: instanceCounter,
            // Typed text, kept while editing so a cleared field does not jump to "0".
            raw: this.toRaw(this.modelValue),
            weekdays: [
                { key: 'mon', label: this.t('worktime', 'Mo') },
                { key: 'tue', label: this.t('worktime', 'Di') },
                { key: 'wed', label: this.t('worktime', 'Mi') },
                { key: 'thu', label: this.t('worktime', 'Do') },
                { key: 'fri', label: this.t('worktime', 'Fr') },
                { key: 'sat', label: this.t('worktime', 'Sa') },
                { key: 'sun', label: this.t('worktime', 'So') },
            ],
        }
    },
    computed: {
        weeklyTotal() {
            return formatContractHours(sum(this.modelValue))
        },
    },
    watch: {
        modelValue: {
            deep: true,
            handler(value) {
                DAY_KEYS.forEach((key) => {
                    if (normalize(this.raw[key]) !== normalize(value[key])) {
                        this.raw[key] = value[key]
                    }
                })
            },
        },
    },
    methods: {
        formatContractHours,
        toRaw(value) {
            return Object.fromEntries(DAY_KEYS.map(key => [key, value[key]]))
        },
        inputId(key) {
            return `day-hours-${this.uid}-${key}`
        },
        isAboveMax(key) {
            return normalize(this.raw[key]) > this.maxDailyHours
        },
        emitDay(key) {
            this.$emit('update:modelValue', { ...this.modelValue, [key]: normalize(this.raw[key]) })
        },
    },
}
</script>

<style scoped>
.day-hours-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.day-input {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.day-input label {
    display: block;
    margin-bottom: 4px;
    font-weight: 500;
    font-size: 0.9em;
    text-align: center;
}

/* Room for quarter hours ("7,75") next to the spin buttons. */
.input-field.input-day {
    width: 4.5rem;
}

.input-field.input-total {
    width: 5rem;
}

.input-field {
    text-align: center;
}

.field-hint.day-hours-max {
    margin-bottom: 16px;
}
</style>
