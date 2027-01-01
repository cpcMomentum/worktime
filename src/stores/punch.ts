import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import TimeEntryService from '../services/TimeEntryService.js'
import type { Punch } from './types.ts'
import { startRequest } from '../utils/latestRequest.ts'

// Der offene Stempel kommt immer vom Server; die laufende Uhr wird nur clientseitig gerendert
export const usePunchStore = defineStore('punch', () => {
	const activePunch = ref<Punch | null>(null)
	const punchLoading = ref(false)

	const isPunchedIn = computed(() => activePunch.value !== null)
	const isPunchPaused = computed(() => activePunch.value?.isPaused === true)

	function setActivePunch(punch: Punch | null): void {
		startRequest(activePunch, 'activePunch')
		punchLoading.value = false
		activePunch.value = punch
	}

	async function fetchActivePunch(employeeId: number | null): Promise<void> {
		if (!employeeId) {
			setActivePunch(null)
			return
		}
		const isNewest = startRequest(activePunch, 'activePunch')
		punchLoading.value = true
		try {
			const punch = (await TimeEntryService.getActivePunch(employeeId)) || null
			if (isNewest()) activePunch.value = punch
		} finally {
			if (isNewest()) punchLoading.value = false
		}
	}

	async function punchIn({ employeeId, projectId = null, description = null }: { employeeId: number, projectId?: number | null, description?: string | null }): Promise<Punch> {
		const punch: Punch = await TimeEntryService.punchIn(employeeId, projectId, description)
		setActivePunch(punch)
		return punch
	}

	async function punchPause(employeeId: number): Promise<Punch> {
		const punch: Punch = await TimeEntryService.punchPause(employeeId)
		setActivePunch(punch)
		return punch
	}

	async function punchResume(employeeId: number): Promise<Punch> {
		const punch: Punch = await TimeEntryService.punchResume(employeeId)
		setActivePunch(punch)
		return punch
	}

	async function punchOut({ employeeId, ...overrides }: { employeeId: number, [key: string]: unknown }): Promise<unknown> {
		const entry = await TimeEntryService.punchOut(employeeId, overrides)
		setActivePunch(null)
		return entry
	}

	async function punchDiscard(employeeId: number): Promise<void> {
		await TimeEntryService.punchDiscard(employeeId)
		setActivePunch(null)
	}

	return {
		activePunch,
		punchLoading,
		isPunchedIn,
		isPunchPaused,
		fetchActivePunch,
		punchIn,
		punchPause,
		punchResume,
		punchOut,
		punchDiscard,
	}
})
