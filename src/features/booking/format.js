export function formatManilaDateTime(value) {
  if (!value) return 'Not available'
  return new Intl.DateTimeFormat('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Manila',
  }).format(new Date(value))
}

/** Booking dates are calendar dates; UTC parsing keeps them stable in any browser zone. */
export function formatBookingDate(value) {
  if (!value) return 'Not available'
  return new Intl.DateTimeFormat('en-PH', {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`))
}

export function formatPaymentOption(option, percentage) {
  if (option === 'FULL') return 'Full payment'
  if (option === 'DOWNPAYMENT') {
    return Number.isInteger(percentage) && percentage > 0 && percentage < 100
      ? `${percentage}% downpayment`
      : 'Downpayment'
  }
  return null
}
