<template>
    <NcModal :label-id="labelId" :size="size" :no-close="saving" @close="$emit('close')">
        <div class="wt-dialog wt-form">
            <div class="wt-dialog__head">
                <h3 :id="labelId">{{ title }}</h3>
                <slot name="head" />
            </div>
            <p v-if="hint" class="wt-dialog__hint">{{ hint }}</p>
            <div class="wt-dialog__body" :inert="saving || undefined">
                <slot />
            </div>
            <NcNoteCard v-if="error" type="error">{{ error }}</NcNoteCard>
            <div class="form-actions">
                <div v-if="$slots.remove" class="wt-dialog__remove"><slot name="remove" /></div>
                <slot name="actions" />
            </div>
        </div>
    </NcModal>
</template>

<script>
import NcModal from '@nextcloud/vue/components/NcModal'
import NcNoteCard from '@nextcloud/vue/components/NcNoteCard'

export default {
    name: 'FormDialog',
    components: { NcModal, NcNoteCard },
    props: {
        labelId: {
            type: String,
            required: true,
        },
        title: {
            type: String,
            required: true,
        },
        hint: {
            type: String,
            default: '',
        },
        error: {
            type: String,
            default: '',
        },
        size: {
            type: String,
            default: 'normal',
        },
        saving: {
            type: Boolean,
            default: false,
        },
    },
    emits: ['close'],
}
</script>
