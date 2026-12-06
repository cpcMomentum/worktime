import { showError, showMessage, showWarning, showSuccess, getDialogBuilder, ToastType } from '@nextcloud/dialogs'
import { translate as t } from '@nextcloud/l10n'
import { werkplusLink } from '../werkplusLinks.js'

/**
 * Handle and display API errors
 * @param {Error} error
 * @param {string} defaultMessage
 */
export function handleError(error, defaultMessage = 'Ein Fehler ist aufgetreten') {
    console.error('Error:', error)
    const message = error.message || defaultMessage
    showError(message)
}

/**
 * Show a success message
 * @param {string} message
 */
export function showSuccessMessage(message) {
    showSuccess(message)
}

/**
 * Show a warning message
 * @param {string} message
 */
export function showWarningMessage(message) {
    showWarning(message)
}

/**
 * Show an error message; at a limit of the free tier with the unlock link
 * @param {string} message
 * @param {object|null} error
 */
export function showErrorMessage(message, error = null) {
    const href = error?.werkplusLimit === true ? werkplusLink('buy') : ''
    if (!href) {
        showError(message)
        return
    }
    const node = document.createElement('span')
    node.append(document.createTextNode(message + ' '))
    const link = document.createElement('a')
    link.href = href
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.textContent = t('worktime', 'Mit WerkPlus freischalten')
    link.style.textDecoration = 'underline'
    node.append(link)
    showMessage(node, { type: ToastType.ERROR })
}

/**
 * Extract validation errors from API response
 * @param {Object} errors
 * @returns {Array<string>}
 */
export function extractValidationErrors(errors) {
    if (!errors || typeof errors !== 'object') return []
    const messages = []
    for (const field in errors) {
        if (Array.isArray(errors[field])) {
            messages.push(...errors[field])
        } else if (typeof errors[field] === 'string') {
            messages.push(errors[field])
        }
    }
    return messages
}

/**
 * Confirm action with Nextcloud dialog
 * @param {string} message
 * @param {string} title
 * @param {string} confirmLabel
 * @param {boolean} destructive - If true, shows destructive/warning style
 * @returns {Promise<boolean>}
 */
export function confirmAction(message, title = 'Bestätigung', confirmLabel = 'OK', destructive = false) {
    return new Promise((resolve) => {
        const dialog = getDialogBuilder(title)
            .setText(message)
            .setButtons([
                {
                    label: 'Abbrechen',
                    variant: 'secondary',
                    callback: () => resolve(false),
                },
                {
                    label: confirmLabel,
                    variant: destructive ? 'error' : 'primary',
                    callback: () => resolve(true),
                },
            ])
        if (destructive) {
            dialog.setSeverity('warning')
        }
        // Schliessen ohne Auswahl lehnt das Promise ab und zaehlt als Abbruch
        dialog.build().show().catch(() => resolve(false))
    })
}

export default {
    handleError,
    showSuccessMessage,
    showWarningMessage,
    showErrorMessage,
    extractValidationErrors,
    confirmAction,
}
