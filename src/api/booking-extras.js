// @ts-check
import { apiRequest } from './client'

/**
 * Discover active extras for the backend-provided package type.
 * @param {import('./types/booking-extras').BookingPackageType} packageType
 * @returns {Promise<import('./types/booking-extras').BookingExtraListResponse>}
 */
export function listBookingExtras(packageType) {
  const query = new URLSearchParams({ packageType })
  return apiRequest(`/public/booking-extras?${query}`)
}
