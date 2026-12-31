<template>
    <input type="text"
        class="input-field"
        :value="shown"
        @change="onChange">
</template>

<script>
import { formatSignedDuration, parseSignedHours } from '../utils/duration.js'

export default {
    name: 'HoursInput',
    props: {
        // Decimal hours, as the server stores them
        modelValue: {
            type: Number,
            default: 0,
        },
    },
    emits: ['update:modelValue', 'change', 'invalid'],
    computed: {
        shown() {
            return formatSignedDuration(Math.round((this.modelValue || 0) * 60))
        },
    },
    methods: {
        onChange(event) {
            const text = event.target.value.trim()
            const minutes = text === '' ? 0 : parseSignedHours(text)
            if (minutes === null) {
                event.target.value = this.shown
                this.$emit('invalid')
                return
            }
            event.target.value = formatSignedDuration(minutes)
            this.$emit('update:modelValue', Math.round(minutes / 60 * 100) / 100)
            this.$emit('change')
        },
    },
}
</script>
