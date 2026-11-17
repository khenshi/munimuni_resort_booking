import { getTodayISODate, isValidISODate } from '../offers/utils/availability.js'

/** Keep the saved payment arrangement when editing an existing booking. */
export function existingBookingPaymentOption(reservation) {
  const deposit = reservation.deposit
  if (deposit?.paymentOption === 'FULL' || deposit?.paymentOption === 'DOWNPAYMENT')
    return deposit.paymentOption
  return Number.isInteger(deposit?.percentage) && deposit.percentage > 0 && deposit.percentage < 100
    ? 'DOWNPAYMENT'
    : 'FULL'
}

export function amendmentDraft(reservation) {
  return {
    packageId: reservation.package.id,
    startDate: reservation.stay.startDate,
    endDate: reservation.package.type === 'OVERNIGHT' ? reservation.stay.endDate : '',
    guestCount: String(reservation.stay.guestCount),
    firstName: reservation.contact.firstName,
    lastName: reservation.contact.lastName,
    email: reservation.contact.email ?? '',
    phone: reservation.contact.phone,
    specialRequests: reservation.specialRequests ?? '',
    voucherCode: reservation.pricing?.voucher?.code ?? '',
    selectedExtras: (reservation.extras ?? []).map((extra) => ({
      extraId: extra.id,
      ...(extra.pricingMode === 'PER_QUANTITY' ? { quantity: String(extra.quantity) } : {}),
    })),
  }
}

export function amendmentDetails(draft, packageType) {
  const { endDate, ...details } = draft
  return {
    ...details,
    guestCount: Number(draft.guestCount),
    ...(packageType === 'OVERNIGHT' ? { endDate } : {}),
    firstName: draft.firstName.trim(),
    lastName: draft.lastName.trim(),
    email: draft.email.trim().toLowerCase(),
    phone: draft.phone.trim(),
    specialRequests: draft.specialRequests.trim() || null,
    voucherCode: draft.voucherCode.trim().toUpperCase() || null,
    selectedExtras: draft.selectedExtras.map((selection) => ({
      extraId: selection.extraId,
      ...(selection.quantity !== undefined ? { quantity: Number(selection.quantity) } : {}),
    })),
  }
}

export function amendmentErrors(draft, packageType, reservation, today = getTodayISODate()) {
  const errors = {}
  if (!draft.packageId) errors.packageId = 'Choose a package.'
  if (!isValidISODate(draft.startDate)) errors.startDate = 'Choose a valid date.'
  else if (draft.startDate < today && draft.startDate !== reservation.stay.startDate)
    errors.startDate = 'Choose today or a future date.'
  if (
    packageType === 'OVERNIGHT' &&
    (!isValidISODate(draft.endDate) || draft.endDate <= draft.startDate)
  )
    errors.endDate = 'Choose a check-out date after check-in.'
  if (
    !Number.isInteger(Number(draft.guestCount)) ||
    Number(draft.guestCount) < 1 ||
    Number(draft.guestCount) > 1000
  )
    errors.guestCount = 'Enter between 1 and 1,000 guests.'
  for (const field of ['firstName', 'lastName', 'email', 'phone'])
    if (!draft[field].trim()) errors[field] = 'This field is required.'
  if (draft.selectedExtras.length > 20) errors.selectedExtras = 'Choose no more than 20 extras.'
  draft.selectedExtras.forEach((selection, index) => {
    if (
      selection.quantity !== undefined &&
      (!/^\d+$/.test(String(selection.quantity)) || Number(selection.quantity) < 1)
    )
      errors[`selectedExtras.${index}.quantity`] = 'Enter a whole quantity of at least 1.'
  })
  return errors
}

export function amendmentFieldErrors(error) {
  return Object.fromEntries(
    Object.entries(error?.fieldErrors ?? {}).map(([path, message]) => [
      path.replace(/^details\./, ''),
      message,
    ]),
  )
}

/** Refuse incomplete financial previews instead of displaying missing money as zero. */
export function isBookingChangePreview(result, kind = 'AMENDMENT') {
  const money = (value) => typeof value === 'string' && /^(?:0|[1-9]\d*)\.\d{2}$/.test(value)
  const nullableMoney = (value) => value === null || value === undefined || money(value)
  const validDate = (value) => Number.isFinite(Date.parse(value))
  const eligibility = result?.submissionEligibility
  const validEligibility = Boolean(
    eligibility &&
    typeof eligibility.canSubmit === 'boolean' &&
    (eligibility.reason === null || typeof eligibility.reason === 'string') &&
    (eligibility.cutoffAt === null || validDate(eligibility.cutoffAt)) &&
    validDate(eligibility.serverNow),
  )
  const acceptedAmounts = result?.acceptedPaymentAmounts
  const validAcceptedAmounts =
    acceptedAmounts === undefined ||
    acceptedAmounts === null ||
    (Array.isArray(acceptedAmounts) && acceptedAmounts.every(money))
  const refundTimingOptions = result?.refundTimingOptions
  const validRefundTimingOptions =
    refundTimingOptions === undefined ||
    (Array.isArray(refundTimingOptions) &&
      refundTimingOptions.every((option) => typeof option === 'string'))
  const validPaymentOption =
    kind === 'CANCELLATION' || ['FULL', 'DOWNPAYMENT'].includes(result?.paymentOption)
  return (
    result?.kind === kind &&
    /^[a-f0-9]{64}$/.test(result.previewToken) &&
    validDate(result.expiresAt) &&
    Date.parse(result.expiresAt) > Date.now() &&
    Number.isInteger(result.bookingVersion) &&
    result.feeQuote?.version === 2 &&
    validEligibility &&
    validPaymentOption &&
    validAcceptedAmounts &&
    validRefundTimingOptions &&
    nullableMoney(result.requiredPayment) &&
    nullableMoney(result.paymentShortfall) &&
    nullableMoney(result.fullPaymentAmount) &&
    (kind === 'CANCELLATION'
      ? result.proposal === null
      : Boolean(
          result.proposal?.package?.name &&
          result.proposal?.stay?.startDate &&
          result.proposal?.contact &&
          money(result.proposal?.pricing?.totalAmount),
        )) &&
    money(result.balanceDue) &&
    money(result.maximumRefund) &&
    [
      'configuredFee',
      'appliedFee',
      'refundableBeforeFee',
      'revisedCharges',
      'revisedPayable',
      'netRefund',
      'balanceDue',
      'availablePayments',
    ].every((field) => money(result.feeQuote?.[field]))
  )
}

export const isAmendmentPreview = (result) => isBookingChangePreview(result)
