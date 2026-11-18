import { resolveAutoCheckOutDate } from './booking-utils'

export const EMAIL_REGEX =
  /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/i
export const PHILIPPINE_NATIONAL_PHONE_PATTERN = '(?:9[0-9]{9}|[2-8][0-9]{8})'
const philippinePhone = new RegExp(`^\\+63${PHILIPPINE_NATIONAL_PHONE_PATTERN}$`)

export function createInitialBookingFormData({
  prefilledCheckInDate,
  prefilledCheckOutDate,
  prefilledGuests,
  stayTab,
}) {
  return {
    checkInDate: prefilledCheckInDate,
    checkOutDate:
      prefilledCheckOutDate ||
      (prefilledCheckInDate ? resolveAutoCheckOutDate(prefilledCheckInDate, stayTab) : ''),
    guests: prefilledGuests || '1',
    selectedExtras: [],
    voucherCode: '',
    specialRequest: '',
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    address: '',
    paymentOption: 'FULL',
    externalReference: '',
    paymentProof: null,
    termsAccepted: false,
  }
}

export function sanitizeGuestCountInput(rawValue, maxAllowedGuests) {
  const digitsOnly = String(rawValue ?? '')
    .replace(/\D/g, '')
    .slice(0, 4)
  if (!digitsOnly) return ''

  let nextGuestCount = Number.parseInt(digitsOnly, 10)
  if (maxAllowedGuests !== null && maxAllowedGuests > 0) {
    nextGuestCount = Math.min(nextGuestCount, maxAllowedGuests)
  }

  return String(nextGuestCount)
}

export function sanitizePhoneInput(rawValue, { preserveLength = false } = {}) {
  const normalizedValue = String(rawValue ?? '').trim()
  const nationalNumber = normalizedValue.startsWith('+63')
    ? normalizedValue.slice(3)
    : normalizedValue
  const digits = nationalNumber.replace(/\D/g, '').replace(/^0+/, '')
  const phone = preserveLength ? digits : digits.slice(0, 10)
  return phone ? `+63${phone}` : ''
}

export function getGuestValidationMessage(guests, maxAllowedGuests) {
  const guestValue = String(guests ?? '').trim()
  if (!guestValue) return ''

  const guestCount = Number(guestValue)
  if (!Number.isInteger(guestCount) || guestCount <= 0) {
    return 'Enter a whole number of guests greater than 0.'
  }

  if (maxAllowedGuests === 0) {
    return 'No available slots left for the selected date.'
  }

  if (maxAllowedGuests !== null && guestCount > maxAllowedGuests) {
    return `Number of guests cannot exceed ${maxAllowedGuests} for this offer.`
  }

  return ''
}

export function getGuestInfoErrors({ firstName, lastName, phone, email }) {
  const errors = {
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
  }

  for (const [key, label] of [
    ['firstName', 'First name'],
    ['lastName', 'Last name'],
  ]) {
    const value = String((key === 'firstName' ? firstName : lastName) ?? '').trim()
    if (value.length > 100) errors[key] = `${label} must be 100 characters or fewer.`
  }

  const phoneValue = String(phone ?? '').trim()
  if (phoneValue && !philippinePhone.test(phoneValue)) {
    errors.phone = 'Enter a valid Philippine mobile or landline number.'
  }

  const emailValue = String(email ?? '').trim()
  if (emailValue && (!EMAIL_REGEX.test(emailValue) || emailValue.length > 320)) {
    errors.email = 'Enter a valid email address.'
  }

  return errors
}

export function buildFullName(firstName, lastName) {
  return [firstName, lastName]
    .map((value) => String(value ?? '').trim())
    .filter(Boolean)
    .join(' ')
}

export function getGuestCapacityHint(selectedOffer, checkInDate, maxAllowedGuests) {
  const isBasicDayTour =
    selectedOffer?.offerType === 'daytour' && selectedOffer?.offerId === 'basic'
  if (!isBasicDayTour || !checkInDate || maxAllowedGuests === null) return ''

  if (maxAllowedGuests > 0) {
    return `${maxAllowedGuests} resort slot${maxAllowedGuests > 1 ? 's' : ''} available on selected date.`
  }

  return 'No resort slots left on selected date.'
}
