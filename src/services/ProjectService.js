import api, { handleApiError } from './api.js'

export default {
    async getActive() {
        try {
            const response = await api.get('/projects')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async getAll() {
        try {
            const response = await api.get('/projects/all')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    // #682: server-side search over the bookable, visibility-scoped projects.
    // Returns only matches (name or code), capped by `limit`, so the client
    // never has to load the whole project list.
    // `date` (YYYY-MM-DD): the booking day; projects whose term ended before it are left out.
    async search(query = '', limit = 20, date = undefined) {
        try {
            const response = await api.get('/projects/search', { params: { q: query, limit, ...(date ? { date } : {}) } })
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async getById(id) {
        try {
            const response = await api.get(`/projects/${id}`)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async create(data) {
        try {
            const response = await api.post('/projects', data)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async update(id, data) {
        try {
            const response = await api.put(`/projects/${id}`, data)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async delete(id) {
        try {
            await api.delete(`/projects/${id}`)
        } catch (error) {
            handleApiError(error)
        }
    },

    // #711: per-employee project favorites (backend #710). Toggle the star on a
    // bookable project; the server scopes it to the current employee.
    async addFavorite(id) {
        try {
            const response = await api.put(`/projects/${id}/favorite`)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async removeFavorite(id) {
        try {
            const response = await api.delete(`/projects/${id}/favorite`)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },
}
