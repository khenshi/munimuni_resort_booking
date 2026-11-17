import { apiRequest } from './client'

export async function listPublicAccommodationTypes() {
  const response = await apiRequest('/public/accommodation-types')
  if (
    !Array.isArray(response?.data) ||
    !response.data.every(
      (item) =>
        typeof item?.id === 'string' &&
        Array.isArray(item.amenities) &&
        item.amenities.every(
          (amenity) => typeof amenity?.name === 'string' && typeof amenity?.isActive === 'boolean',
        ),
    )
  )
    throw new Error('Accommodation amenities could not be loaded.')
  return response.data
}
