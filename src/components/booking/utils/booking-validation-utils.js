import { isValidISODate } from '../../../features/offers/utils/availability'
import { findOffer } from '../../../features/offers/utils/offer-catalog'
import { isItemAvailableForDate } from '../../packages/packages-list-page'

export function resolveSelectedAvailabilityItem(offerType, offerId) {
  return findOffer(offerType, offerId)
}

export function getMaxAllowedGuests(selectedOffer, selectedAvailabilityItem, checkInDate) {
  if (selectedOffer?.offerType === 'daytour' && selectedOffer?.offerId === 'basic') {
    const capacity = Number(selectedAvailabilityItem?.availability?.dailySlotCapacity)
    if (!Number.isFinite(capacity) || capacity <= 0) return null

    if (!checkInDate) return capacity

    const blockedDates = selectedAvailabilityItem?.availability?.unavailableCheckInDates ?? []
    if (blockedDates.includes(checkInDate)) return 0

    const reservedGuestsByDate = selectedAvailabilityItem?.availability?.reservedGuestsByDate ?? {}
    const reservedGuests = Number(reservedGuestsByDate[checkInDate] ?? 0)
    const safeReservedGuests = Number.isFinite(reservedGuests) ? reservedGuests : 0
    return Math.max(0, capacity - safeReservedGuests)
  }

  const staticMaxGuests = Number(selectedOffer?.paxMax)
  return Number.isFinite(staticMaxGuests) ? staticMaxGuests : null
}

export function getCheckInValidationMessage(checkInDate, todayISODate) {
  if (!checkInDate) return ''
  if (!isValidISODate(checkInDate)) return 'Choose a valid check-in date.'
  return checkInDate < todayISODate ? 'Check-in date cannot be in the past.' : ''
}

export function getActiveDateUnavailable(selectedAvailabilityItem, checkInDate) {
  return Boolean(
    checkInDate &&
    selectedAvailabilityItem &&
    !isItemAvailableForDate(selectedAvailabilityItem, checkInDate),
  )
}
