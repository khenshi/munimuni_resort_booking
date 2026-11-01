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

export function previewBookingAmendment(managementToken, details, options = {}) {
  return apiRequest('/public/booking-management/preview', {
    method: 'POST',
    headers: { Authorization: `Bearer ${managementToken}` },
    body: JSON.stringify({ kind: 'AMENDMENT', ...options, details }),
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

export async function getBookingChange(managementToken, id) {
  let page = 1
  while (true) {
    const result = await listBookingChanges(managementToken, page)
    const match = result.data.find((item) => item.id === id)
    if (match) return match
    if (!result.data.length || page * result.limit >= result.total) return null
    page += 1
  }
}

export async function withdrawBookingChange(managementToken, id) {
  return parseGuestBookingChange(
    await apiRequest(`/public/booking-management/requests/${encodeURIComponent(id)}/withdraw`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${managementToken}` },
    }),
  )
}

export function submitBookingChangePaymentProof(managementToken, changeId, fields) {
  const form = new FormData()
  form.append('amount', fields.amount)
  form.append('externalReference', fields.externalReference)
  form.append('idempotencyKey', fields.idempotencyKey)
  form.append('file', fields.file)
  return apiRequest(
    `/public/booking-management/requests/${encodeURIComponent(changeId)}/payment-submissions`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${managementToken}` },
      body: form,
      timeout: 30000,
    },
  )
}
