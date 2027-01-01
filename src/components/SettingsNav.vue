<!--
  - SPDX-FileCopyrightText: 2026 cpcMomentum
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->
<template>
    <div class="settings-nav-select">
        <NcSelect :model-value="activeOption"
            :options="options"
            :clearable="false"
            :searchable="false"
            :aria-label-combobox="t('worktime', 'Einstellungs-Navigation')"
            label-outside
            label="label"
            @update:model-value="option => $emit('select', option.id)">
            <template #option="option">
                <span class="settings-nav-option">
                    <component :is="option.icon" :size="18" />
                    <span class="settings-nav-option__label">{{ option.label }}</span>
                    <span class="settings-nav-option__group">{{ option.group }}</span>
                </span>
            </template>
        </NcSelect>
    </div>
    <nav class="settings-nav" :aria-label="t('worktime', 'Einstellungs-Navigation')">
        <template v-for="group in groups" :key="group.label">
            <div v-if="group.items.length" class="settings-nav-group">
                {{ group.label }}
            </div>
            <button v-for="item in group.items"
                :key="item.id"
                type="button"
                class="settings-nav-item"
                :class="{ active: active === item.id }"
                :aria-current="active === item.id ? 'page' : null"
                @click="$emit('select', item.id)">
                <component :is="item.icon" :size="18" />
                {{ item.label }}
            </button>
        </template>
    </nav>
</template>

<script>
import { translate as t } from '@nextcloud/l10n'
import NcSelect from '@nextcloud/vue/components/NcSelect'

// Gruppen-Navigation fuer Einstellungen und Verwaltung, Werte aus docs/design-system.md, Abschnitt 3.
export default {
    name: 'SettingsNav',
    components: { NcSelect },
    emits: ['select'],
    props: {
        groups: {
            type: Array,
            required: true,
            validator: groups => groups.every(g => Array.isArray(g.items)),
        },
        active: {
            type: String,
            default: null,
        },
    },
    computed: {
        options() {
            return this.groups.flatMap(group => group.items.map(item => ({ ...item, group: group.label })))
        },
        activeOption() {
            return this.options.find(option => option.id === this.active) ?? null
        },
    },
    methods: {
        t,
    },
}
</script>

<style scoped>
.settings-nav-select {
    display: none;
}

.settings-nav-select .v-select.select {
    width: 100%;
    min-width: 0;
    margin: 0;
}

.settings-nav-option {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 34px;
}

.settings-nav-option__label {
    flex: 1;
    min-width: 0;
    white-space: normal;
}

.settings-nav-option__group {
    font-size: 12px;
    color: var(--color-text-maxcontrast);
}

.settings-nav {
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    padding: 0 16px 0 0;
    border-right: 1px solid var(--color-border-dark, var(--color-border));
}

.settings-nav-group {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    color: var(--color-text-maxcontrast);
    padding: 16px 12px 6px;
    border-top: 1px solid var(--color-border-dark, var(--color-border));
    margin-top: 8px;
}

.settings-nav-group:first-child {
    padding-top: 0;
    border-top: none;
    margin-top: 0;
}

.settings-nav-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 12px;
    border: none;
    background: none;
    color: var(--color-main-text);
    font-size: 14px;
    font-weight: 500;
    text-align: left;
    border-radius: var(--border-radius-element, 8px);
    cursor: pointer;
    width: 100%;
    transition: background-color 0.15s;
}

.settings-nav-item :deep(.material-design-icon) {
    color: var(--color-text-maxcontrast);
}

.settings-nav-item:hover {
    background: var(--color-background-hover);
}

.settings-nav-item.active {
    background: var(--color-primary-element-light);
    color: var(--color-primary-element);
    font-weight: 600;
}

.settings-nav-item.active :deep(.material-design-icon) {
    color: var(--color-primary-element);
}

.settings-nav-item:focus-visible {
    outline: 2px solid var(--color-primary-element);
    outline-offset: -2px;
}

@media (max-width: 900px) {
    .settings-nav {
        display: none;
    }

    .settings-nav-select {
        display: block;
    }
}
</style>
