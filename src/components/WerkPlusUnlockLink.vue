<!--
  - SPDX-FileCopyrightText: 2026 cpcMomentum
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->
<template>
    <a v-if="href"
        class="werkplus-unlock"
        :href="href"
        target="_blank"
        rel="noopener noreferrer">{{ t('worktime', 'Mit WerkPlus freischalten') }}</a>
</template>

<script>
import { werkplusLink } from '../werkplusLinks.js'

export default {
    name: 'WerkPlusUnlockLink',
    data() {
        return { href: werkplusLink('buy') }
    },
}
</script>

<style scoped>
.werkplus-unlock {
    color: var(--color-primary-element);
    text-decoration: underline;
    white-space: nowrap;
}
</style>
