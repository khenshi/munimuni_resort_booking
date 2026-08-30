import { apiRequest } from './client'

export function createReservation(payload) {
  return apiRequest('/public/reservations', { method: 'POST', body: JSON.stringify(payload) })
}

export function quoteReservation(payload) {
  return apiRequest('/public/reservations/quote', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function lookupReservation(credentials) {
  return apiRequest('/public/reservations/lookup', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}
