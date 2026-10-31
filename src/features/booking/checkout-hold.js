import { isPositiveMoney } from './payment'

const storageKey = 'resortCheckoutRecoveryV1'
const recoveryLifetime = 24 * 60 * 60 * 1000

export function readCheckoutRecovery() {
  try {
    const record = JSON.parse(window.sessionStorage.getItem(storageKey) || 'null')
    if (!record) return null
    if (
      !Number.isFinite(record.savedAt) ||
      Date.now() - record.savedAt >= recoveryLifetime ||
      record.savedAt > Date.now() ||
      typeof record.offerId !== 'string' ||
      !['overnight', 'daytour'].includes(record.offerType) ||
      (record.reference && !/^HOLD-[A-F0-9]{16}$/.test(record.reference)) ||
      (record.requestReference && !/^PAYREQ-[A-F0-9]{16}$/.test(record.requestReference)) ||
      !/^[\da-f-]{36}$/i.test(record.startKey)
    ) {
      window.sessionStorage.removeItem(storageKey)
      return null
    }
    delete record.transferMade
    return record
  } catch {
    return null
  }
}

export function writeCheckoutRecovery(record) {
  try {
    if (record) {
      // Keep credentials and non-personal progress only, never payment or contact details.
      const {
        reference,
        requestReference,
        startKey,
        proofKey,
        offerId,
        offerType,
        savedAt,
        cancelRequested,
      } = record
      window.sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          reference,
          requestReference,
          startKey,
          proofKey,
          offerId,
          offerType,
          savedAt,
          cancelRequested: cancelRequested === true,
        }),
      )
    } else {
      window.sessionStorage.removeItem(storageKey)
    }
    return true
  } catch {
    return false
  }
}

export function isActiveCheckoutHold(hold, now = Date.now()) {
  return Boolean(
    hold?.status === 'ACTIVE' &&
    hold.inventoryHeld === true &&
    Date.parse(hold.expiresAt) > now &&
    isPositiveMoney(hold.requiredInitialAmount),
  )
}

export function hasCheckoutSubmission(recovery) {
  return Boolean(recovery?.proofKey || recovery?.requestReference)
}

export function canRestartExpiredCheckout(hold, recovery) {
  return Boolean(
    hold?.reference &&
    hold.reference === recovery?.reference &&
    hold.status === 'EXPIRED' &&
    hold.inventoryHeld === false &&
    !recovery?.proofKey &&
    !recovery?.requestReference,
  )
}

export function canCancelCheckoutHold(hold, recovery, now = Date.now()) {
  return Boolean(
    hold?.reference &&
    hold.reference === recovery?.reference &&
    typeof recovery?.startKey === 'string' &&
    /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(recovery.startKey) &&
    !hasCheckoutSubmission(recovery) &&
    hold?.status !== 'CONVERTED' &&
    (isActiveCheckoutHold(hold, now) || recovery?.cancelRequested === true),
  )
}

export function quoteFromCheckoutHold(hold) {
  return {
    ...hold.booking,
    pricing: { ...hold.booking.pricing, totalAmount: hold.totalAmount },
    availability: { available: true, unavailableReasons: [] },
    payment: {
      fullAmount: hold.totalAmount,
      fullPaymentRequired: hold.paymentOption === 'FULL',
      downpaymentPercentage: hold.downpaymentPercentage,
      requiredAmount: hold.requiredInitialAmount,
    },
  }
}

export function formFromCheckoutHold(hold) {
  const { stay, contact, extras, specialRequests } = hold.booking
  return {
    checkInDate: stay.startDate,
    checkOutDate: hold.booking.package.type === 'OVERNIGHT' ? stay.endDate : '',
    guests: String(stay.guestCount),
    firstName: contact.firstName,
    lastName: contact.lastName,
    email: contact.email,
    phone: contact.phone,
    specialRequest: specialRequests || '',
    selectedExtras: (extras || []).map((extra) => ({
      extraId: extra.id,
      ...(extra.quantity == null ? {} : { quantity: extra.quantity }),
    })),
    voucherCode: hold.booking.pricing?.voucher?.code ?? '',
    paymentOption: hold.paymentOption,
    termsAccepted: false,
  }
}
