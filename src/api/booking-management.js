import { apiRequest } from './client'
import {
  parseGuestBookingChange,
  parseGuestBookingChangeList,
} from './booking-management-validation'

export function requestBookingOtp(identity) {
  return apiRequest('/public/booking-management/otp', {
    method: 'POST',
    body: JSON.stringify(identity),
  })
}

export function verifyBookingOtp(identity, otp) {
  return apiRequest('/public/booking-management/otp/verify', {
    method: 'POST',
    body: JSON.stringify({ ...identity, otp }),
  })
}

export function getBookingFeePolicy(managementToken) {
  return apiRequest('/public/booking-management/fee-policy', {
    headers: { Authorization: `Bearer ${managementToken}` },
  })
}

export function previewBookingAmendment(managementToken, details) {
  return apiRequest('/public/booking-management/preview', {
    method: 'POST',
    headers: { Authorization: `Bearer ${managementToken}` },
    body: JSON.stringify({ kind: 'AMENDMENT', details }),
  })
}

export function submitBookingChangeRequest(managementToken, request) {
  return apiRequest('/public/booking-management/requests', {
    method: 'POST',
    headers: { Authorization: `Bearer ${managementToken}` },
    body: JSON.stringify(request),
  })
}

export function listOpenBookingRequests(managementToken, status) {
  const query = new URLSearchParams({ status, limit: '1' })
  return apiRequest(`/public/booking-management/requests?${query}`, {
    headers: { Authorization: `Bearer ${managementToken}` },
  })
}

export function previewBookingCancellation(managementToken) {
  return apiRequest('/public/booking-management/preview', {
    method: 'POST',
    headers: { Authorization: `Bearer ${managementToken}` },
    body: JSON.stringify({ kind: 'CANCELLATION' }),
  })
}

export async function listBookingChanges(managementToken, page = 1) {
  const query = new URLSearchParams({ page: String(page), limit: '100' })
  return parseGuestBookingChangeList(
    await apiRequest(`/public/booking-management/requests?${query}`, {
      headers: { Authorization: `Bearer ${managementToken}` },
    }),
  )
}

export async function withdrawBookingChange(managementToken, id) {
  return parseGuestBookingChange(
    await apiRequest(`/public/booking-management/requests/${encodeURIComponent(id)}/withdraw`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${managementToken}` },
    }),
  )
}
