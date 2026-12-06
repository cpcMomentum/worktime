import { generateUrl } from '@nextcloud/router'
import api, { handleApiError } from './api.js'

export default {
    async getOverview() {
        try {
            const response = await api.get('/project-budgets')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async getUsage(projectId) {
        try {
            const response = await api.get(`/projects/${projectId}/budget/usage`)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async getSettings(projectId) {
        try {
            const response = await api.get(`/projects/${projectId}/budget`)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async saveSettings(projectId, data) {
        try {
            const response = await api.put(`/projects/${projectId}/budget`, data)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    csvUrl(projectId) {
        return generateUrl(`/apps/worktime/api/projects/${projectId}/budget/csv`)
    },
}
