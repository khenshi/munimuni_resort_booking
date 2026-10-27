export const requestStatuses = {
  PENDING: 'Awaiting staff review',
  AWAITING_CONTACT: 'Please contact the resort',
  APPROVED: 'Approved',
  REJECTED: 'Not approved',
  WITHDRAWN: 'Withdrawn',
  SUPERSEDED: 'Replaced by a newer request',
}
export const requestKinds = {
  AMENDMENT: 'Booking change',
  CANCELLATION: 'Cancellation',
  REVISION_HOLD: 'Resort follow-up',
}
export const changeStatuses = {
  NONE: 'No pending changes',
  PENDING_REVIEW: 'Request awaiting staff review',
  AWAITING_CONTACT: 'Please contact the resort about your booking',
}
export const canWithdrawRequest = (request) =>
  request.source === 'GUEST' && ['PENDING', 'AWAITING_CONTACT'].includes(request.status)
export const settlementAmounts = (settlement) => [
  ['Refund agreed', settlement.agreedAmount],
  ['Fees retained', settlement.retainedFee],
  ['Refund paid', settlement.refundedAmount],
  ['Still to refund', settlement.remainingAmount],
]
