import { apiRequest } from './client'

export function startCheckoutHold(payload) {
  return apiRequest('/public/checkout-holds', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function getCheckoutHold(reference) {
  return apiRequest(`/public/checkout-holds/${encodeURIComponent(reference)}`)
}

export function cancelCheckoutHold(reference, idempotencyKey) {
  return apiRequest(`/public/checkout-holds/${encodeURIComponent(reference)}/cancel`, {
    method: 'POST',
    body: JSON.stringify({ idempotencyKey }),
  })
}
