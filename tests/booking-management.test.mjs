import assert from 'node:assert/strict'
import test from 'node:test'
import {
  parseGuestBookingChange,
  parseGuestBookingChangeList,
} from '../src/api/booking-management-validation.js'
import { canWithdrawRequest } from '../src/features/booking/booking-changes.js'
import { isBookingChangePreview } from '../src/features/booking/amendment.js'

const request = {
  id: 'request-id',
  kind: 'CANCELLATION',
  source: 'GUEST',
  status: 'PENDING',
  bookingVersion: 3,
  guestMessage: 'We will review this request.',
  guestReason: null,
  createdAt: '2026-10-24T04:00:00Z',
  decidedAt: null,
  feeQuote: { appliedFee: '123.45', netRefund: '3000.12' },
  settlement: {
    agreedAmount: '3000.12',
    retainedFee: '123.45',
    refundedAmount: '2000.01',
    remainingAmount: '1000.11',
  },
}
test('guest history projects allowed fields and preserves exact settlement money; missing amounts never become zero', () => {
  const parsed = parseGuestBookingChange({
    ...request,
    internalReason: 'private',
    actorUserId: 'private',
    waiverReason: 'private',
    proposal: { contact: { email: 'private@example.com' } },
  })
  assert.deepEqual(parsed.settlement, request.settlement)
  for (const field of ['internalReason', 'actorUserId', 'waiverReason', 'proposal'])
    assert.equal(Object.hasOwn(parsed, field), false)
  for (const amount of [undefined, null, '1', 100, 'NaN', '-1.00'])
    assert.throws(() =>
      parseGuestBookingChange({
        ...request,
        settlement: { ...request.settlement, remainingAmount: amount },
      }),
    )
  assert.throws(() => parseGuestBookingChangeList({ data: [request], total: 1, page: 1 }))
  assert.equal(parseGuestBookingChange({ ...request, settlement: null }).settlement, null)
})
test('only unresolved guest requests offer withdrawal', () => {
  for (const status of ['PENDING', 'AWAITING_CONTACT'])
    assert.equal(canWithdrawRequest({ ...request, status }), true)
  for (const status of [
    'AWAITING_PAYMENT',
    'APPROVED',
    'REJECTED',
    'WITHDRAWN',
    'SUPERSEDED',
    'EXPIRED',
  ])
    assert.equal(canWithdrawRequest({ ...request, status }), false)
  assert.equal(canWithdrawRequest({ ...request, source: 'STAFF' }), false)
})
test('history maps the backend amendment payment amounts', () => {
  const payment = {
    ...request,
    kind: 'AMENDMENT',
    status: 'AWAITING_PAYMENT',
    paymentRequiredAmount: '300.00',
    paymentFullAmount: '700.00',
  }
  const parsed = parseGuestBookingChange(payment)
  assert.equal(parsed.requiredPayment, '300.00')
  assert.equal(parsed.fullPaymentAmount, '700.00')
  assert.throws(() => parseGuestBookingChange({ ...payment, paymentRequiredAmount: 300 }))
})
test('cancellation previews require the backend null proposal and complete decimal quote', () => {
  const value = {
    kind: 'CANCELLATION',
    previewToken: 'a'.repeat(64),
    expiresAt: new Date(Date.now() + 60000).toISOString(),
    bookingVersion: 3,
    proposal: null,
    balanceDue: '0.00',
    maximumRefund: '3000.12',
    paymentOption: null,
    acceptedPaymentAmounts: [],
    requiredPayment: null,
    paymentShortfall: null,
    fullPaymentAmount: null,
    refundTimingOptions: [],
    refundTiming: null,
    submissionEligibility: {
      canSubmit: true,
      reason: null,
      cutoffAt: null,
      serverNow: new Date().toISOString(),
    },
    feeQuote: Object.fromEntries(
      [
        'configuredFee',
        'appliedFee',
        'refundableBeforeFee',
        'revisedCharges',
        'revisedPayable',
        'netRefund',
        'balanceDue',
        'availablePayments',
      ].map((key) => [key, '123.45']),
    ),
  }
  value.feeQuote.version = 2
  assert.equal(isBookingChangePreview(value, 'CANCELLATION'), true)
  assert.equal(isBookingChangePreview({ ...value, proposal: {} }, 'CANCELLATION'), false)
  assert.equal(
    isBookingChangePreview({ ...value, maximumRefund: undefined }, 'CANCELLATION'),
    false,
  )
  assert.equal(isBookingChangePreview(value, 'AMENDMENT'), false)
})

test('amendment previews require payment choices and server eligibility', () => {
  const value = {
    kind: 'AMENDMENT',
    previewToken: 'b'.repeat(64),
    expiresAt: new Date(Date.now() + 60000).toISOString(),
    bookingVersion: 3,
    paymentOption: 'DOWNPAYMENT',
    acceptedPaymentAmounts: ['500.00'],
    requiredPayment: '500.00',
    paymentShortfall: '500.00',
    fullPaymentAmount: '1200.00',
    refundTimingOptions: ['NOW', 'CHECK_IN_DAY'],
    refundTiming: 'CHECK_IN_DAY',
    submissionEligibility: {
      canSubmit: true,
      reason: null,
      cutoffAt: '2030-01-10T00:00:00Z',
      serverNow: new Date().toISOString(),
    },
    proposal: {
      package: { name: 'Garden overnight' },
      stay: { startDate: '2030-01-15', guestCount: 2 },
      contact: { firstName: 'Guest', lastName: 'Person' },
      pricing: { totalAmount: '1200.00' },
    },
    balanceDue: '500.00',
    maximumRefund: '0.00',
    feeQuote: {
      version: 2,
      configuredFee: '100.00',
      appliedFee: '100.00',
      refundableBeforeFee: '0.00',
      revisedCharges: '1200.00',
      revisedPayable: '1300.00',
      netRefund: '0.00',
      balanceDue: '500.00',
      availablePayments: '800.00',
    },
  }
  assert.equal(isBookingChangePreview(value), true)
  assert.equal(isBookingChangePreview({ ...value, submissionEligibility: undefined }), false)
  assert.equal(isBookingChangePreview({ ...value, acceptedPaymentAmounts: ['500'] }), false)
})
