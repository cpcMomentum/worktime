import axios from '@nextcloud/axios'
import { generateUrl } from '@nextcloud/router'
import { translate as t } from '@nextcloud/l10n'

const baseUrl = generateUrl('/apps/worktime/api')

// Server rechnet sonst ohne gespeicherte Nutzer-Zeitzone in UTC
function browserTimeZone() {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || ''
    } catch {
        return ''
    }
}

const timeZone = browserTimeZone()

export const api = axios.create({
    baseURL: baseUrl,
    headers: {
        'Content-Type': 'application/json',
        'OCS-APIREQUEST': 'true',
        ...(timeZone ? { 'X-WorkTime-Timezone': timeZone } : {}),
    },
})

export function handleApiError(error) {
    if (error.response) {
        // Check for validation errors (array of field-specific errors)
        const validationErrors = error.response.data?.errors
        if (validationErrors && typeof validationErrors === 'object') {
            // Flatten validation errors into a single message
            const messages = []
            for (const field in validationErrors) {
                if (Array.isArray(validationErrors[field])) {
                    messages.push(...validationErrors[field])
                } else if (typeof validationErrors[field] === 'string') {
                    messages.push(validationErrors[field])
                }
            }
            if (messages.length > 0) {
                const text = messages.reduce((acc, msg, i) => i === 0 ? msg : acc + (/[.!?]$/.test(acc) ? ' ' : '. ') + msg, '')
                const validationError = new Error(text)
                validationError.userMessage = validationError.message
                throw validationError
            }
        }
        const data = error.response.data
        const message = data?.error || data?.message || t('worktime', 'Ein Fehler ist aufgetreten')
        const err = new Error(message)
        // Preserve the server's machine-readable hints (e.g. #664 reason_required,
        // #584 confirmation_required) so callers can react beyond the message.
        if (data?.code) err.code = data.code
        if (data?.suggested) err.suggested = data.suggested
        if (data?.werkplusLimit === true) err.werkplusLimit = true
        throw err
    }
    throw error
}

export default api
