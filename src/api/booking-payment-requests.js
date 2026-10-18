import { apiRequest } from './client'

export function submitBookingPaymentRequest({
  file,
  holdReference,
  amount,
  externalReference,
  idempotencyKey,
}) {
  const form = new FormData()
  Object.entries({ holdReference, amount, externalReference, idempotencyKey }).forEach(
    ([key, value]) => {
      if (value !== null && value !== undefined && value !== '') form.append(key, String(value))
    },
  )
  form.append('file', file)

  return apiRequest('/public/booking-payment-requests', {
    method: 'POST',
    body: form,
    timeout: 30000,
  })
}

export function lookupBookingPaymentRequest(credentials) {
  return apiRequest('/public/booking-payment-requests/lookup', {
    method: 'POST',
    body: JSON.stringify({ reference: credentials.reference }),
  })
}

export function getPaymentRequestReference(request) {
  return (
    request?.reference ??
    request?.requestReference ??
    request?.paymentRequestReference ??
    request?.bookingPaymentRequestReference ??
    ''
  )
}

export function getApprovedBookingReference(request) {
  return request?.bookingReference ?? request?.reservation?.bookingReference ?? ''
}
