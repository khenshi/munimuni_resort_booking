/**
 * @typedef {'success' | 'warning' | 'danger' | 'info' | 'expired' | 'neutral' | 'cyan'} StatusTone
 */

/**
 * Normalizes a status string into an appropriate UI tone.
 * @param {string} [status]
 * @returns {StatusTone}
 */
export function statusTone(status = '') {
  const normalized = String(status).toUpperCase()

  if (
    [
      'CONFIRMED',
      'APPROVED',
      'ACTIVE',
      'AVAILABLE',
      'PAID',
      'SATISFIED',
      'COMPLETED',
      'GOOD',
      'NEW',
    ].includes(normalized)
  ) {
    return 'success'
  }

  if (
    [
      'PENDING',
      'PARTIALLY_PAID',
      'MAINTENANCE',
      'FAIR',
      'OUTSTANDING',
      'UNPAID',
      'PROCESSING',
      'AWAITING_PAYMENT',
      'SUBMITTED',
    ].includes(normalized)
  ) {
    return 'warning'
  }

  if (normalized === 'EXPIRED') {
    return 'expired'
  }

  if (
    [
      'REJECTED',
      'FAILED',
      'DAMAGED',
      'OVERDUE',
      'SUSPENDED',
      'POOR',
      'CANCELLED_BY_ADMIN',
    ].includes(normalized)
  ) {
    return 'danger'
  }

  if (['ASSIGNED', 'IN_USE', 'RENTED', 'REFUNDED', 'INFO'].includes(normalized)) {
    return 'info'
  }

  return 'neutral'
}
