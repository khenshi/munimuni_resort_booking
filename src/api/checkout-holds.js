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
