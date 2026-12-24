import api, { handleApiError } from './api.js'

export default {
    async get() {
        try {
            const response = await api.get('/time-surcharges')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async save(rules) {
        try {
            const response = await api.put('/time-surcharges', { rules })
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },
}
