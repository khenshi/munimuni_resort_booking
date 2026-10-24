import { apiRequest } from './client'

export function listPackages(type, page = 1) {
  const query = new URLSearchParams({ page: String(page), limit: '100' })
  if (type) query.set('type', type)
  return apiRequest(`/public/packages?${query}`)
}

export function getPackage(slug) {
  return apiRequest(`/public/packages/${encodeURIComponent(slug)}`)
}

export function checkPackageAvailability(slug, { startDate, endDate, guestCount }) {
  const query = new URLSearchParams({ startDate, guestCount: String(guestCount) })
  if (endDate) query.set('endDate', endDate)
  return apiRequest(`/public/packages/${encodeURIComponent(slug)}/availability?${query}`)
}
