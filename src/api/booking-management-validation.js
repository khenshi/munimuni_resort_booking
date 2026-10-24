const statuses = ['PENDING', 'AWAITING_CONTACT', 'APPROVED', 'REJECTED', 'WITHDRAWN', 'SUPERSEDED']
const money = (value) => typeof value === 'string' && /^(?:0|[1-9]\d{0,9})\.\d{2}$/.test(value)
const nullableText = (value) => value === null || typeof value === 'string'
const fail = () => {
  throw new Error('The booking request response could not be read. Please refresh.')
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
