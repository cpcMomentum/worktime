<template>
	<NcContent app-name="worktime">
		<NcAppNavigation :aria-label="t('worktime', 'Hauptnavigation')">
			<NcAppNavigationItem
				v-if="navVisible('tracking')"
				:name="t('worktime', 'Zeiterfassung')"
				to="/tracking">
				<template #icon>
					<ClockIcon :size="20" />
				</template>
			</NcAppNavigationItem>

			<NcAppNavigationItem
				v-if="navVisible('absences')"
				:name="t('worktime', 'Abwesenheiten')"
				to="/absences">
				<template #icon>
					<CalendarIcon :size="20" />
				</template>
			</NcAppNavigationItem>

			<NcAppNavigationItem
				v-if="navVisible('team')"
				:name="t('worktime', 'Team')"
				to="/team">
				<template #icon>
					<AccountGroupIcon :size="20" />
				</template>
			</NcAppNavigationItem>

			<NcAppNavigationItem
				v-if="navVisible('approvals')"
				:name="t('worktime', 'Genehmigungen')"
				to="/approvals">
				<template #icon>
					<CheckDecagramIcon :size="20" />
				</template>
			</NcAppNavigationItem>

			<NcAppNavigationItem
				v-if="navVisible('evaluation')"
				:name="t('worktime', 'Auswertung')"
				to="/evaluation">
				<template #icon>
					<ChartBarIcon :size="20" />
				</template>
			</NcAppNavigationItem>

			<NcAppNavigationItem
				v-if="navVisible('audit')"
				:name="t('worktime', 'Audit-Log')"
				to="/audit">
				<template #icon>
					<ShieldIcon :size="20" />
				</template>
			</NcAppNavigationItem>

			<template #footer>
				<SourceCodeLink />
				<NcAppNavigationItem
					:name="t('worktime', 'Neuerungen')"
					@click="openWhatsNew">
					<template #icon>
						<BullhornOutlineIcon :size="20" />
					</template>
				</NcAppNavigationItem>
				<NcAppNavigationItem
					v-if="navVisible('my-settings')"
					:name="t('worktime', 'Einstellungen')"
					to="/my-settings">
					<template #icon>
						<CogIcon :size="20" />
					</template>
				</NcAppNavigationItem>
				<NcAppNavigationItem
					v-if="navVisible('settings')"
					:name="t('worktime', 'Verwaltung')"
					to="/settings">
					<template #icon>
						<ShieldAccountIcon :size="20" />
					</template>
				</NcAppNavigationItem>
			</template>
		</NcAppNavigation>

		<NcAppContent>
			<!-- Frische Installation: Keine Employees vorhanden, Admin sieht Willkommen (ausser auf /settings) -->
			<!-- HR-Korrektur-Modus (#148): Kontext-Banner über allen Ansichten -->
			<div v-if="isCorrectionMode" class="correction-banner">
				<span class="correction-banner__who">
					<WrenchIcon :size="20" />
					<span class="correction-banner__text">
						{{ t('worktime', 'Korrektur-Modus · {name}', { name: correctionEmployeeName }) }}
						<small>{{ t('worktime', 'Änderungen werden protokolliert und dem Mitarbeiter angezeigt.') }}</small>
					</span>
				</span>
				<NcButton variant="tertiary" @click="exitCorrection">
					{{ t('worktime', 'Korrektur beenden') }}
				</NcButton>
			</div>

			<!-- Ruhender Mitarbeiter (#486): lesend, aber keine Erfassung mehr -->
			<div v-if="isResting" class="resting-banner">
				<SleepIcon :size="20" />
				<span class="resting-banner__text">
					{{ t('worktime', 'Dein Profil ist ruhend gestellt. Du kannst deine bisherigen Daten weiterhin einsehen und exportieren, aber keine neuen Zeiten oder Abwesenheiten erfassen.') }}
					<small v-if="restingReason">{{ t('worktime', 'Grund: {reason}', { reason: restingReason }) }}</small>
				</span>
			</div>

			<div v-if="!hasEmployees && canManageSettings && $route.path !== '/settings'" class="no-employee-warning">
				<NcEmptyContent :name="t('worktime', 'Willkommen bei WorkTime')">
					<template #icon>
						<AccountGroupIcon />
					</template>
					<template #description>
						<p>{{ t('worktime', 'Es sind noch keine Mitarbeiter eingerichtet. Lege unter Verwaltung Mitarbeiter an, um zu starten.') }}</p>
						<NcButton variant="primary"
							@click="$router.push('/settings')">
							{{ t('worktime', 'Zur Verwaltung') }}
						</NcButton>
					</template>
				</NcEmptyContent>
			</div>

			<!-- Normaler User ohne Employee: Hinweis an Admin/HR wenden -->
			<div v-else-if="!isEmployee && !canManageSettings && !canApprove" class="no-employee-warning">
				<NcEmptyContent :name="t('worktime', 'Kein Mitarbeiterprofil')">
					<template #icon>
						<AlertIcon />
					</template>
					<template #description>
						{{ t('worktime', 'Du hast noch kein Mitarbeiterprofil. Bitte wende dich an deinen Administrator oder HR-Manager, um freigeschaltet zu werden.') }}
					</template>
				</NcEmptyContent>
			</div>

			<!-- Alle anderen: normale Ansicht -->
			<router-view v-else />
		</NcAppContent>

		<!-- Was ist neu? (#730): einmal je Nutzer und Version nach einem Update. -->
		<WhatsNewDialog ref="whatsNew" />
	</NcContent>
</template>

<script>
import NcContent from '@nextcloud/vue/components/NcContent'
import NcAppNavigation from '@nextcloud/vue/components/NcAppNavigation'
import NcAppNavigationItem from '@nextcloud/vue/components/NcAppNavigationItem'
import NcAppContent from '@nextcloud/vue/components/NcAppContent'
import NcButton from '@nextcloud/vue/components/NcButton'
import NcEmptyContent from '@nextcloud/vue/components/NcEmptyContent'
import ClockIcon from 'vue-material-design-icons/Clock.vue'
import CalendarIcon from 'vue-material-design-icons/Calendar.vue'
import AccountGroupIcon from 'vue-material-design-icons/AccountGroup.vue'
import CheckDecagramIcon from 'vue-material-design-icons/CheckDecagram.vue'
import CogIcon from 'vue-material-design-icons/Cog.vue'
import ShieldAccountIcon from 'vue-material-design-icons/ShieldAccount.vue'
import AlertIcon from 'vue-material-design-icons/Alert.vue'
import ShieldIcon from 'vue-material-design-icons/Shield.vue'
import ChartBarIcon from 'vue-material-design-icons/ChartBar.vue'
import BullhornOutlineIcon from 'vue-material-design-icons/BullhornOutline.vue'
import WrenchIcon from 'vue-material-design-icons/Wrench.vue'
import SleepIcon from 'vue-material-design-icons/Sleep.vue'
import { mapState, mapActions } from 'pinia'
import { useAbsencesStore } from './stores/absences.ts'
import { useEmployeesStore } from './stores/employees.ts'
import { usePermissionsStore } from './stores/permissions.ts'
import { isNavVisible } from './router/access.js'
import WhatsNewDialog from './components/WhatsNewDialog.vue'
import SourceCodeLink from './components/SourceCodeLink.vue'

export default {
	name: 'App',
	components: {
		NcContent,
		NcAppNavigation,
		NcAppNavigationItem,
		NcAppContent,
		NcButton,
		NcEmptyContent,
		WhatsNewDialog,
		SourceCodeLink,
		ClockIcon,
		CalendarIcon,
		AccountGroupIcon,
		CheckDecagramIcon,
		CogIcon,
		ShieldAccountIcon,
		AlertIcon,
		ShieldIcon,
		ChartBarIcon,
		BullhornOutlineIcon,
		WrenchIcon,
		SleepIcon,
	},
	computed: {
		...mapState(usePermissionsStore, ['accessProfile', 'isEmployee', 'hasEmployees', 'canManageSettings', 'canApprove', 'isCorrectionMode', 'correctionEmployeeName']),
		...mapState(useEmployeesStore, ['currentEmployee']),

		/**
		 * A resting employee (#486) keeps read access to their own history but
		 * cannot record anything. Say so once, at the top, instead of letting
		 * them discover it through failing saves.
		 */
		isResting() {
			return this.currentEmployee !== null && this.currentEmployee.isActive === false
		},
		restingReason() {
			return this.currentEmployee?.lockedReason || ''
		},
	},
	created() {
		this.initializeApp()
	},
	methods: {
		// Single source of truth (src/router/access.js): a tab is shown only if the
		// router guard would also let this role in — prevents 0.12.0 "tote Tabs".
		navVisible(routeName) {
			// #631: correction-aware profile so the correctable tabs appear while
			// correcting an employee, even for HR/admin without an own profile.
			return isNavVisible(routeName, this.accessProfile)
		},
		...mapActions(useEmployeesStore, ['fetchCurrentEmployee', 'fetchFederalStates']),
		...mapActions(useAbsencesStore, ['fetchAbsenceTypes']),
		...mapActions(usePermissionsStore, ['endCorrection']),
		openWhatsNew(event) {
			// Der Eintrag rendert href="#"; ohne das springt der Router auf die Startansicht
			event?.preventDefault()
			this.$refs.whatsNew.openArchive()
		},
		exitCorrection() {
			this.endCorrection()
			this.$router.push('/settings').catch(() => {})
		},
		async initializeApp() {
			// Load initial data. #682: die Projekt-Gesamtliste wird NICHT mehr
			// vorgeladen — Buchungs-Picker suchen serverseitig (ProjectSelect),
			// Listen nutzen entry.projectName.
			await Promise.all([
				this.fetchFederalStates(),
				this.fetchAbsenceTypes(),
			])

			// Only fetch employee data if user has an employee profile
			if (this.isEmployee) {
				await this.fetchCurrentEmployee()
			}
		},
	},
}
</script>

<style scoped>
.no-employee-warning {
	display: flex;
	justify-content: center;
	align-items: center;
	height: 100%;
	padding: 40px;
}

.resting-banner {
	display: flex;
	align-items: center;
	gap: 10px;
	margin: 12px 16px 0;
	padding: 10px 16px;
	background: var(--color-background-dark);
	border: 1px solid var(--color-border-dark, var(--color-border));
	border-left: 4px solid var(--color-text-maxcontrast);
	border-radius: var(--border-radius-large, 8px);
	color: var(--color-main-text);
}

.resting-banner__text small {
	display: block;
	font-weight: normal;
	color: var(--color-text-maxcontrast);
}

.correction-banner {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	margin: 12px 16px 0;
	padding: 10px 16px;
	background: var(--color-warning-hover, #fbe7d0);
	border: 1px solid var(--color-warning, #c7870e);
	border-left: 4px solid var(--color-warning, #c7870e);
	border-radius: var(--border-radius-large, 8px);
}

.correction-banner__who {
	display: flex;
	align-items: center;
	gap: 10px;
	font-weight: 600;
	color: var(--color-main-text);
}

.correction-banner__text small {
	display: block;
	font-weight: 400;
	color: var(--color-text-maxcontrast);
}
</style>

<!-- Globale Abwesenheits-/Feiertags-Farben (geteilt von DayList, MonthCalendar, DayDetailPanel) -->
<style>
:root {
	--wt-vacation: #4a9d63;
	--wt-sick: #cc4b42;
	--wt-holiday: #c98b3a;
	--wt-child-sick: #d4763a;
	--wt-compensatory: #7c3aed;
	--wt-unpaid: #6b7280;
	--wt-special: #0891b2;
}

/* Uhr-Symbol ist in Chromium ein eigener Tab-Stopp; global, weil NcModal im body hängt */
input[type="time"]::-webkit-calendar-picker-indicator {
	display: none;
}
</style>
