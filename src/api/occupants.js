import { apiRequest } from './client'

export function lookupOccupants(credentials) {
  return apiRequest('/public/reservations/occupants/lookup', {
    method: 'POST',
    body: JSON.stringify({ bookingReference: credentials.bookingReference }),
  })
}

export function replaceOccupants(payload) {
  return apiRequest('/public/reservations/occupants', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}
