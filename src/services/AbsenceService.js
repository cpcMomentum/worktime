import api, { handleApiError } from './api.js'

export default {
    /**
     * @param {number} employeeId
     * @param {number|null} [year]
     * @param {number|null} [month]
     */
    async getByEmployee(employeeId, year = null, month = null) {
        try {
            const params = { employeeId }
            if (year) params.year = year
            if (month) params.month = month
            const response = await api.get('/absences', { params })
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async get(id) {
        try {
            const response = await api.get(`/absences/${id}`)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async create(data) {
        try {
            const response = await api.post('/absences', data)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async update(id, data) {
        try {
            const response = await api.put(`/absences/${id}`, data)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    /**
     * @param {number} id
     * @param {string|null} [reason]
     */
    async delete(id, reason = null) {
        try {
            await api.delete(`/absences/${id}`, reason ? { params: { reason } } : undefined)
        } catch (error) {
            handleApiError(error)
        }
    },

    async approve(id) {
        try {
            const response = await api.post(`/absences/${id}/approve`)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async reject(id) {
        try {
            const response = await api.post(`/absences/${id}/reject`)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async cancel(id) {
        try {
            const response = await api.post(`/absences/${id}/cancel`)
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async getVacationStats(employeeId, year) {
        try {
            const response = await api.get('/absences/vacation-stats', {
                params: { employeeId, year },
            })
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async previewDays(employeeId, startDate, endDate, scope) {
        try {
            const response = await api.get('/absences/preview-days', {
                params: { employeeId, startDate, endDate, scope },
            })
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async getTypes() {
        try {
            const response = await api.get('/absences/types')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async getPending() {
        try {
            const response = await api.get('/absences/pending')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async getApproved() {
        try {
            const response = await api.get('/absences/approved')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async getInformational() {
        try {
            const response = await api.get('/absences/informational')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async getOverview(year, month) {
        try {
            const response = await api.get('/absences/overview', {
                params: { year, month },
            })
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    // #15 Betriebsferien
    async createCompanyVacation(data) {
        try {
            const response = await api.post('/absences/company-vacation', data)
            return response.data
        } catch (error) {
            handleApiError(error)
            throw error
        }
    },

    async addCompanyVacationEmployees(group, data) {
        try {
            const response = await api.post(`/absences/company-vacation/${group}/employees`, data)
            return response.data
        } catch (error) {
            handleApiError(error)
            throw error
        }
    },

    async removeCompanyVacationEmployee(group, employeeId) {
        try {
            const response = await api.delete(`/absences/company-vacation/${group}/employees/${employeeId}`)
            return response.data
        } catch (error) {
            handleApiError(error)
            throw error
        }
    },

    async getCentralAbsences() {
        try {
            const response = await api.get('/absences/central')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async deleteCompanyVacation(startDate, endDate, group = null) {
        try {
            // #15 Stufe 2: bevorzugt per Gruppen-ID (deckt Split-Einträge ab),
            // Zeitraum bleibt als Fallback für Alt-Einträge ohne Gruppe.
            const response = await api.post('/absences/company-vacation/delete', { startDate, endDate, group: group || '' })
            return response.data
        } catch (error) {
            handleApiError(error)
            throw error
        }
    },

    async createPaidRelease(data) {
        try {
            const response = await api.post('/absences/paid-release', data)
            return response.data
        } catch (error) {
            handleApiError(error)
            throw error
        }
    },

    async getPaidReleases() {
        try {
            const response = await api.get('/absences/paid-release')
            return response.data
        } catch (error) {
            handleApiError(error)
        }
    },

    async deletePaidRelease(group) {
        try {
            const response = await api.post('/absences/paid-release/delete', { group })
            return response.data
        } catch (error) {
            handleApiError(error)
            throw error
        }
    },
}
