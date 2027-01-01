<template>
	<FormDialog label-id="wt-correction-reason-title"
		:title="t('worktime', 'Begründung für die Korrektur')"
		:hint="t('worktime', 'Die Änderung wird protokolliert. In abgeschlossenen Monaten ist eine Begründung Pflicht; der Monat wird danach zur erneuten Genehmigung geöffnet.')"
		@close="$emit('close')">
		<div class="form-group">
			<label for="correction-reason-text">{{ t('worktime', 'Begründung (mindestens 10 Zeichen)') }}</label>
			<textarea id="correction-reason-text"
				ref="textarea"
				v-model="reason"
				rows="3"
				class="input-field"
				:placeholder="t('worktime', 'z. B. Stempelfehler nach Rücksprache mit der Mitarbeiterin korrigiert')" />
			<p class="field-hint" :class="{ 'field-hint--error': reason.trim().length > 0 && reason.trim().length < 10 }">
				{{ reason.trim().length }} / 10
			</p>
		</div>
		<template #actions>
			<NcButton variant="tertiary" @click="$emit('close')">
				{{ t('worktime', 'Abbrechen') }}
			</NcButton>
			<NcButton variant="primary"
				:disabled="reason.trim().length < 10"
				@click="confirm">
				{{ t('worktime', 'Korrektur speichern') }}
			</NcButton>
		</template>
	</FormDialog>
</template>

<script>
import NcButton from '@nextcloud/vue/components/NcButton'
import FormDialog from './FormDialog.vue'

export default {
	name: 'CorrectionReasonModal',
	components: {
		NcButton,
		FormDialog,
	},
	emits: ['confirm', 'close'],
	data() {
		return {
			reason: '',
		}
	},
	mounted() {
		this.$nextTick(() => this.$refs.textarea?.focus())
	},
	methods: {
		confirm() {
			const reason = this.reason.trim()
			if (reason.length >= 10) {
				this.$emit('confirm', reason)
			}
		},
	},
}
</script>
