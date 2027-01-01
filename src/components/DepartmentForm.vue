<template>
    <FormDialog label-id="wt-department-form-title"
        :title="isEdit ? t('worktime', 'Abteilung bearbeiten') : t('worktime', 'Neue Abteilung')"
        :hint="t('worktime', 'Inaktive Abteilungen stehen nicht mehr zur Auswahl.')"
        :error="error"
        :saving="saving"
        @close="cancel">
        <template #head>
            <NcCheckboxRadioSwitch v-model="form.isActive" type="switch">
                {{ t('worktime', 'Aktiv') }}
            </NcCheckboxRadioSwitch>
        </template>

        <div class="form-group">
            <label for="departmentName">{{ t('worktime', 'Name') }} *</label>
            <input id="departmentName"
                v-model="form.name"
                type="text"
                class="input-field"
                required
                @keyup.enter="isValid && save()">
        </div>

        <template #actions>
            <NcButton variant="tertiary" :disabled="saving" @click="cancel">
                {{ t('worktime', 'Abbrechen') }}
            </NcButton>
            <NcButton variant="primary" :disabled="!isValid || saving" @click="save">
                {{ t('worktime', 'Speichern') }}
            </NcButton>
        </template>
    </FormDialog>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import NcCheckboxRadioSwitch from '@nextcloud/vue/components/NcCheckboxRadioSwitch'
import FormDialog from './FormDialog.vue'
import { mapActions } from 'pinia'
import { useDepartmentsStore } from '../stores/departments.ts'
import { showSuccessMessage } from '../utils/errorHandler.js'

export default {
    name: 'DepartmentForm',
    emits: ['cancel', 'saved'],
    components: {
        NcButton,
        NcCheckboxRadioSwitch,
        FormDialog,
    },
    props: {
        department: {
            type: Object,
            default: null,
        },
    },
    data() {
        return {
            form: {
                name: '',
                isActive: true,
            },
            saving: false,
            error: '',
        }
    },
    computed: {
        isEdit() {
            return !!this.department
        },
        isValid() {
            return this.form.name.trim().length > 0
        },
    },
    watch: {
        department: {
            immediate: true,
            handler(department) {
                if (department) {
                    this.form = {
                        name: department.name || '',
                        isActive: department.isActive ?? true,
                    }
                } else {
                    this.form = { name: '', isActive: true }
                }
            },
        },
    },
    methods: {
        ...mapActions(useDepartmentsStore, ['createDepartment', 'updateDepartment']),
        cancel() {
            this.$emit('cancel')
        },
        async save() {
            if (this.saving) return
            this.saving = true
            this.error = ''
            try {
                const data = {
                    name: this.form.name.trim(),
                    isActive: this.form.isActive,
                }

                if (this.isEdit) {
                    await this.updateDepartment({ id: this.department.id, data })
                    showSuccessMessage(this.t('worktime', 'Abteilung aktualisiert'))
                } else {
                    await this.createDepartment(data)
                    showSuccessMessage(this.t('worktime', 'Abteilung erstellt'))
                }

                this.$emit('saved')
            } catch (error) {
                this.error = error.message || this.t('worktime', 'Fehler beim Speichern')
            } finally {
                this.saving = false
            }
        },
    },
}
</script>
