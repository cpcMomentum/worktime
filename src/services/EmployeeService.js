import api, { handleApiError } from './api.js'

export default {
    async getAll() {
        try {
            const response = await api.get('/employees')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async get(id) {
        try {
            const response = await api.get(`/employees/${id}`)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async getMe() {
        try {
            const response = await api.get('/employees/me')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async create(data) {
        try {
            const response = await api.post('/employees', data)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async update(id, data) {
        try {
            const response = await api.put(`/employees/${id}`, data)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    /**
     * Resolves to { status: 'deleted' } or, when there is recorded data, { status: 'requested', request }.
     *
     * @param {number} id
     * @param {string|null} reason
     */
    async delete(id, reason = null) {
        try {
            const response = await api.delete(`/employees/${id}`, { data: { reason } })
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async getDeletionRequests() {
        try {
            const response = await api.get('/employees/deletion-requests')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async confirmDeletion(requestId) {
        try {
            await api.post(`/employees/deletion-requests/${requestId}/confirm`)
        } catch (error) {
            handleApiError(error)
        }
    },

    async withdrawDeletion(requestId) {
        try {
            await api.delete(`/employees/deletion-requests/${requestId}`)
        } catch (error) {
            handleApiError(error)
        }
    },

    async getTeam() {
        try {
            const response = await api.get('/employees/team')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async getFederalStates() {
        try {
            const response = await api.get('/employees/federal-states')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async getAvailableUsers() {
        try {
            const response = await api.get('/employees/available-users')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    /**
     * Preview what a deletion removes (#424): the record count per table plus
     * the colleagues who lose this employee as supervisor or deputy.
     */
    async getDeletionImpact(id) {
        try {
            const response = await api.get(`/employees/${id}/deletion-impact`)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    /**
     * Preview which colleagues are affected when this employee is put to rest
     * (#486): deputy links that get cleared, team members losing a supervisor.
     */
    async getRestingImpact(id) {
        try {
            const response = await api.get(`/employees/${id}/resting-impact`)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async setResting(id, resting, reason = null, restingFrom = null, restingUntil = null) {
        try {
            const response = await api.put(`/employees/${id}/resting`, { resting, reason, restingFrom, restingUntil })
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async updateRestingPeriod(id, restingFrom, restingUntil) {
        try {
            const response = await api.put(`/employees/${id}/resting-period`, { restingFrom, restingUntil })
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async previewTimeBalanceStart(id, startDate, openingMinutes) {
        try {
            const response = await api.post(`/employees/${id}/time-balance-start/preview`, { startDate, openingMinutes })
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async updateTimeBalanceStart(id, startDate, openingMinutes, previewToken) {
        try {
            const response = await api.put(`/employees/${id}/time-balance-start`, { startDate, openingMinutes, previewToken })
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async updateMyDefaults(data) {
        try {
            const response = await api.put('/employees/me/defaults', data)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async updateMyDeputy(deputyId) {
        try {
            const response = await api.put('/employees/me/deputy', { deputyId })
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async getSelectableEmployees() {
        try {
            const response = await api.get('/employees/selectable')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },
}
