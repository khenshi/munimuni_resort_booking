import { apiRequest } from './client'

export function quoteReservation(payload) {
  return apiRequest('/public/reservations/quote', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function lookupReservation(credentials) {
  return apiRequest('/public/reservations/lookup', {
    method: 'POST',
    body: JSON.stringify({ bookingReference: credentials.bookingReference }),
  })
}
