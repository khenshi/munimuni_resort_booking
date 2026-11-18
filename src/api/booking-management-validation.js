const statuses = [
  'PENDING',
  'AWAITING_CONTACT',
  'AWAITING_PAYMENT',
  'APPROVED',
  'REJECTED',
  'WITHDRAWN',
  'SUPERSEDED',
  'EXPIRED',
]
const money = (value) => typeof value === 'string' && /^(?:0|[1-9]\d{0,9})\.\d{2}$/.test(value)
const nullableText = (value) => value === null || typeof value === 'string'
const nullableMoney = (value) => value === null || value === undefined || money(value)
const nullableDate = (value) =>
  value === null || value === undefined || Number.isFinite(Date.parse(value))
const fail = () => {
  throw new Error('The booking request response could not be read. Please refresh.')
}

function parsePaymentFields(value) {
  const fields = {}
  for (const [field, target] of [
    ['paymentRequiredAmount', 'requiredPayment'],
    ['paymentFullAmount', 'fullPaymentAmount'],
  ]) {
    if (field in value) {
      if (!nullableMoney(value[field])) fail()
      fields[target] = value[field]
    }
  }
  if ('paymentDueAt' in value) {
    if (!nullableDate(value.paymentDueAt)) fail()
    fields.paymentDueAt = value.paymentDueAt
  }
  if ('acceptedPaymentAmounts' in value) {
    if (
      value.acceptedPaymentAmounts !== null &&
      (!Array.isArray(value.acceptedPaymentAmounts) || !value.acceptedPaymentAmounts.every(money))
    )
      fail()
    fields.acceptedPaymentAmounts = value.acceptedPaymentAmounts
  }
  for (const field of ['requiredPayment', 'paymentShortfall', 'fullPaymentAmount']) {
    if (field in value) {
      if (!nullableMoney(value[field])) fail()
      fields[field] = value[field]
    }
  }
  if ('paymentOption' in value) {
    if (value.paymentOption !== null && !['FULL', 'DOWNPAYMENT'].includes(value.paymentOption))
      fail()
    fields.paymentOption = value.paymentOption
  }
  if ('depositPercentage' in value) {
    if (
      value.depositPercentage !== null &&
      (!Number.isInteger(value.depositPercentage) ||
        value.depositPercentage < 1 ||
        value.depositPercentage > 99)
    )
      fail()
    fields.depositPercentage = value.depositPercentage
  }
  if ('refundTiming' in value) {
    if (value.refundTiming !== null && typeof value.refundTiming !== 'string') fail()
    fields.refundTiming = value.refundTiming
  }
  if ('refundTimingOptions' in value) {
    if (
      !Array.isArray(value.refundTimingOptions) ||
      !value.refundTimingOptions.every((option) => typeof option === 'string')
    )
      fail()
    fields.refundTimingOptions = value.refundTimingOptions
  }
  return fields
}

/** Project only guest-visible fields, even if an unexpected private field reaches the client. */
export function parseGuestBookingChange(value) {
  if (
    !value ||
    typeof value.id !== 'string' ||
    !['AMENDMENT', 'CANCELLATION', 'REVISION_HOLD'].includes(value.kind) ||
    !statuses.includes(value.status) ||
    !['GUEST', 'STAFF'].includes(value.source) ||
    !Number.isInteger(value.bookingVersion) ||
    !nullableText(value.guestMessage) ||
    !nullableText(value.guestReason) ||
    !Number.isFinite(Date.parse(value.createdAt)) ||
    !(value.decidedAt === null || Number.isFinite(Date.parse(value.decidedAt)))
  )
    fail()
  let settlement = null
  if (value.settlement !== null) {
    const saved = value.settlement
    if (
      !saved ||
      !['agreedAmount', 'retainedFee', 'refundedAmount', 'remainingAmount'].every((field) =>
        money(saved[field]),
      )
    )
      fail()
    settlement = Object.fromEntries(
      ['agreedAmount', 'retainedFee', 'refundedAmount', 'remainingAmount'].map((field) => [
        field,
        saved[field],
      ]),
    )
  }
  let feeQuote = null
  if (value.feeQuote !== null && value.feeQuote !== undefined) {
    if (!money(value.feeQuote.appliedFee) || !money(value.feeQuote.netRefund)) fail()
    feeQuote = { appliedFee: value.feeQuote.appliedFee, netRefund: value.feeQuote.netRefund }
  }
  return {
    id: value.id,
    kind: value.kind,
    status: value.status,
    source: value.source,
    bookingVersion: value.bookingVersion,
    guestMessage: value.guestMessage,
    guestReason: value.guestReason,
    createdAt: value.createdAt,
    decidedAt: value.decidedAt,
    settlement,
    feeQuote,
    ...parsePaymentFields(value),
  }
}

export function parseGuestBookingChangeList(value) {
  if (
    !value ||
    !Array.isArray(value.data) ||
    !Number.isInteger(value.page) ||
    value.page < 1 ||
    !Number.isInteger(value.limit) ||
    value.limit < 1 ||
    !Number.isInteger(value.total) ||
    value.total < 0
  )
    fail()
  return {
    data: value.data.map(parseGuestBookingChange),
    page: value.page,
    limit: value.limit,
    total: value.total,
  }
}
