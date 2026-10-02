import { apiRequest } from './client'

export function lookupPaymentSubmissions(credentials) {
  return apiRequest('/public/reservations/payment-submissions/lookup', {
    method: 'POST',
    body: JSON.stringify({ bookingReference: credentials.bookingReference }),
  })
}

export function submitPaymentProof({ file, ...fields }) {
  const form = new FormData()
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') form.append(key, String(value))
  })
  form.append('file', file)
  return apiRequest('/public/reservations/payment-submissions', {
    method: 'POST',
    body: form,
    timeout: 30000,
  })
}
