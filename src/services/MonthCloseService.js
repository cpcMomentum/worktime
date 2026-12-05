import api, { handleApiError } from './api.js'

export default {
    async getStatus(employeeId, year, month) {
        try {
            const response = await api.get('/month-close/status', { params: { employeeId, year, month } })
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async close(employeeId, year, month) {
        try {
            const response = await api.post('/month-close', { employeeId, year, month })
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async reopen(employeeId, year, month, reason) {
        try {
            const response = await api.post('/month-close/reopen', { employeeId, year, month, reason })
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async getOverview(year, month) {
        try {
            const response = await api.get('/month-close/overview', { params: { year, month } })
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },
}
