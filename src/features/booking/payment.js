import { TRANSACTION_REFERENCE_MAX_LENGTH } from './input-limits.js'

const moneyPattern = /^(?:0|[1-9]\d{0,9})\.\d{2}$/

export function isPositiveMoney(value) {
  return typeof value === 'string' && moneyPattern.test(value) && value !== '0.00'
}

/** Select server amounts without calculating a percentage in the browser. */
export function getInitialPayment(quote, requestedOption = 'FULL') {
  const payment = quote?.payment
  const fullAmount = payment?.fullAmount ?? quote?.pricing?.totalAmount
  const options = []
  if (isPositiveMoney(fullAmount)) {
    options.push({ value: 'FULL', label: 'Full payment', amount: fullAmount })
  }
  if (
    payment?.fullPaymentRequired === false &&
    Number.isInteger(payment.downpaymentPercentage) &&
    payment.downpaymentPercentage > 0 &&
    payment.downpaymentPercentage < 100 &&
    isPositiveMoney(payment.requiredAmount)
  ) {
    options.push({
      value: 'DOWNPAYMENT',
      label: `${payment.downpaymentPercentage}% downpayment`,
      amount: payment.requiredAmount,
    })
  }
  const selected = options.find((option) => option.value === requestedOption) ?? options[0]
  return { options, option: selected?.value ?? 'FULL', amount: selected?.amount ?? null }
}

export function getPaymentReferenceError(reference) {
  if (!reference?.trim()) return 'Enter the transaction reference for your online payment.'
  return reference.length > TRANSACTION_REFERENCE_MAX_LENGTH
    ? `Use ${TRANSACTION_REFERENCE_MAX_LENGTH} characters or fewer for the transaction reference.`
    : ''
}

export function getPaymentProofError(file) {
  if (!file) return 'Choose a payment-proof image.'
  if (file.size === 0) return 'The image is empty. Choose another receipt.'
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
    return 'Use a JPEG, PNG, or WebP image.'
  return file.size > 5 * 1024 * 1024 ? 'The image must be 5 MB or smaller.' : ''
}

export function getImmediatePaymentRejection(result) {
  const code =
    result?.rejectionCode ??
    (['AMOUNT_MISMATCH', 'PAYMENT_WINDOW_EXPIRED'].includes(result?.status) ? result.status : null)
  return ['AMOUNT_MISMATCH', 'PAYMENT_WINDOW_EXPIRED'].includes(code) &&
    result?.inventoryHeld === false
    ? code
    : null
}

export function buildCheckoutHoldPayload(quoteInput, formData, quote) {
  const payment = getInitialPayment(quote, formData.paymentOption)
  if (!payment.amount) throw new Error('Refresh the quote before submitting payment.')
  return {
    ...quoteInput,
    firstName: formData.firstName.trim(),
    lastName: formData.lastName.trim(),
    email: formData.email.trim().toLowerCase(),
    phone: formData.phone.trim(),
    specialRequests: formData.specialRequest.trim() || null,
    paymentOption: payment.option,
    ...(quote.pricing?.voucher?.code ? { voucherCode: quote.pricing.voucher.code } : {}),
  }
}

export function buildBookingPaymentPayload(hold, formData) {
  if (!/^HOLD-[A-F0-9]{16}$/.test(hold?.reference) || !isPositiveMoney(hold.requiredInitialAmount))
    throw new Error('Load the checkout hold before submitting payment.')
  return {
    holdReference: hold.reference,
    amount: hold.requiredInitialAmount,
    externalReference: formData.externalReference.trim(),
    file: formData.paymentProof,
  }
}

/** A satisfied initial deposit can still leave a payable reservation balance. */
export function getBalancePaymentState(reservation, submissions = []) {
  const amount = reservation.paymentSummary?.balanceDue
  if (reservation.status !== 'CONFIRMED')
    return {
      amount,
      disabled: true,
      message: 'Payment uploads are closed for this booking status.',
    }
  if (amount === '0.00')
    return { amount, disabled: true, message: 'This booking has no outstanding balance.' }
  if (!isPositiveMoney(amount))
    return {
      amount: null,
      disabled: true,
      message: 'Refresh this booking to load the current balance.',
    }
  if (submissions.some((submission) => submission.status === 'PENDING'))
    return {
      amount,
      disabled: true,
      message: 'A payment proof is awaiting staff review. Refresh to check its status.',
    }
  return { amount, disabled: false, message: '' }
}
