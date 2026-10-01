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

export function getPaymentReferenceError(method, reference) {
  return method !== 'CASH' && !reference?.trim()
    ? 'Enter the transaction reference for your online payment.'
    : ''
}

export function getPaymentProofError(file) {
  if (!file) return 'Choose a payment-proof image.'
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
    return 'Use a JPEG, PNG, or WebP image.'
  return file.size > 5 * 1024 * 1024 ? 'The image must be 5 MB or smaller.' : ''
}

export function buildBookingPaymentPayload(quoteInput, formData, quote) {
  const payment = getInitialPayment(quote, formData.paymentOption)
  if (!payment.amount) throw new Error('Refresh the quote before submitting payment.')
  return {
    ...quoteInput,
    firstName: formData.firstName.trim(),
    lastName: formData.lastName.trim(),
    email: formData.email.trim().toLowerCase(),
    phone: formData.phone.trim(),
    specialRequests: formData.specialRequest.trim() || null,
    quotedTotalAmount: quote.pricing.totalAmount,
    paymentOption: payment.option,
    amount: payment.amount,
    method: formData.paymentMethod,
    externalReference: formData.externalReference.trim() || null,
    file: formData.paymentProof,
  }
}

/** A satisfied initial deposit can still leave a payable reservation balance. */
export function getBalancePaymentState(reservation, submissions = [], now = Date.now()) {
  const amount = reservation.paymentSummary?.balanceDue
  if (!['PENDING', 'CONFIRMED'].includes(reservation.status))
    return {
      amount,
      disabled: true,
      message: 'Payment uploads are closed for this booking status.',
    }
  if (
    reservation.status === 'PENDING' &&
    (!reservation.deposit?.paymentDeadline ||
      new Date(reservation.deposit.paymentDeadline).getTime() <= now)
  )
    return {
      amount,
      disabled: true,
      message: 'The payment deadline has passed. Refresh this booking for its latest status.',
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
