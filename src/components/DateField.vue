<template>
    <input v-if="disabled"
        :id="id || undefined"
        type="text"
        class="input-field"
        :value="shown"
        :aria-label="label"
        disabled>
    <NcDateTimePicker v-else
        :model-value="modelValue ? parseISODate(modelValue) : null"
        :aria-label="label"
        clearable
        type="date"
        format="dd.MM.yyyy"
        @update:model-value="onPick" />
</template>

<script>
import NcDateTimePicker from '@nextcloud/vue/components/NcDateTimePicker'
import { formatDateISO, parseISODate } from '../utils/dateUtils.js'

export default {
    name: 'DateField',
    components: { NcDateTimePicker },
    props: {
        // Day as YYYY-MM-DD, empty string for no date
        modelValue: {
            type: String,
            default: '',
        },
        label: {
            type: String,
            required: true,
        },
        id: {
            type: String,
            default: '',
        },
        disabled: {
            type: Boolean,
            default: false,
        },
    },
    emits: ['update:modelValue'],
    computed: {
        shown() {
            return this.modelValue.split('-').reverse().join('.')
        },
    },
    mounted() {
        this.passIdToInput()
    },
    updated() {
        this.passIdToInput()
    },
    methods: {
        parseISODate,
        // The picker has no prop for the id of its input, and a label needs it.
        passIdToInput() {
            if (this.id && !this.disabled) this.$el.querySelector?.('input')?.setAttribute('id', this.id)
        },
        onPick(date) {
            const day = date ? formatDateISO(date) : ''
            // The picker reports the same date again when it loses focus.
            if (day !== (this.modelValue || '')) this.$emit('update:modelValue', day)
        },
    },
}
</script>
