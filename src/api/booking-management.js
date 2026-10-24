import { apiRequest } from './client'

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
