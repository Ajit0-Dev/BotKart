import { clsx } from 'clsx'

/**
 * Merge class names conditionally (like cn from shadcn).
 * @param {...any} inputs - Class name strings/objects/arrays.
 * @returns {string} Merged class string.
 */
export function cn(...inputs) {
    return clsx(inputs)
}

/**
 * Format a UTC date string to a human-readable relative or absolute date.
 * @param {string} dateString - ISO date string.
 * @returns {string} Human-readable date.
 */
export function formatDate(dateString) {
    if (!dateString) return ''
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`

    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    })
}

/**
 * Format a timestamp to HH:MM.
 * @param {string} dateString - ISO date string.
 * @returns {string} Time string.
 */
export function formatTime(dateString) {
    if (!dateString) return ''
    return new Date(dateString).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
    })
}

/**
 * Get initials from a name string.
 * @param {string} name - Full or partial name.
 * @returns {string} Up to 2 uppercase initials.
 */
export function getInitials(name) {
    if (!name) return '?'
    return name
        .split(' ')
        .slice(0, 2)
        .map(w => w[0]?.toUpperCase() || '')
        .join('')
}

/**
 * Copy text to clipboard and return a promise.
 * @param {string} text - Text to copy.
 * @returns {Promise<void>}
 */
export async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text)
    } catch {
        // Fallback for older browsers
        const el = document.createElement('textarea')
        el.value = text
        document.body.appendChild(el)
        el.select()
        document.execCommand('copy')
        document.body.removeChild(el)
    }
}

/**
 * Truncate a string to maxLength with ellipsis.
 * @param {string} str
 * @param {number} maxLength
 * @returns {string}
 */
export function truncate(str, maxLength = 60) {
    if (!str || str.length <= maxLength) return str || ''
    return str.slice(0, maxLength) + '…'
}

/**
 * Map a conversation status to badge CSS class.
 * @param {string} status
 * @returns {string}
 */
export function statusBadgeClass(status) {
    const map = {
        active: 'badge-active',
        resolved: 'badge-resolved',
        human_takeover: 'badge-human',
    }
    return map[status] || 'badge-resolved'
}
