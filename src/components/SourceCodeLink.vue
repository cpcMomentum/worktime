<template>
	<NcAppNavigationItem
		v-if="url"
		ref="item"
		:name="t('worktime', 'Quellcode (AGPL)')"
		:href="url">
		<template #icon>
			<SourceRepositoryIcon :size="20" />
		</template>
	</NcAppNavigationItem>
</template>

<script>
import { t } from '@nextcloud/l10n'
import NcAppNavigationItem from '@nextcloud/vue/components/NcAppNavigationItem'
import SourceRepositoryIcon from 'vue-material-design-icons/SourceRepository.vue'
import { werkplusLink } from '../werkplusLinks.js'

export default {
	name: 'SourceCodeLink',
	components: { NcAppNavigationItem, SourceRepositoryIcon },
	data() {
		return { url: werkplusLink('source') }
	},
	mounted() {
		// NcAppNavigationItem sets target="_blank" but no rel; the customer's Nextcloud address must not leave as referrer.
		this.$refs.item?.$el?.querySelector('a')?.setAttribute('rel', 'noopener noreferrer')
	},
	methods: { t },
}
</script>
