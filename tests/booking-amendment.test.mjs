import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  amendmentDraft,
  amendmentDetails,
  amendmentErrors,
  amendmentFieldErrors,
  isAmendmentPreview,
} from '../src/features/booking/amendment.js'
import { paymentRequestFixture } from './fixtures/payment-request.mjs'

const booking = {
  ...paymentRequestFixture.booking,
  package: { ...paymentRequestFixture.booking.package, id: 'saved-package' },
}

test('amendment payload preserves saved selections, types quantities, and omits day-tour endDate', () => {
  const draft = amendmentDraft(booking)
  assert.deepEqual(draft.selectedExtras, [{ extraId: 'extra', quantity: '2' }])
  draft.guestCount = '3'
  draft.email = ' New@Example.com '
  draft.specialRequests = '  '
  const overnight = amendmentDetails(draft, 'OVERNIGHT')
  assert.equal(overnight.endDate, booking.stay.endDate)
  assert.equal(overnight.email, 'new@example.com')
  assert.equal(overnight.guestCount, 3)
  assert.equal(overnight.specialRequests, null)
  assert.equal(overnight.voucherCode, booking.pricing.voucher?.code ?? null)
  assert.deepEqual(overnight.selectedExtras, [{ extraId: 'extra', quantity: 2 }])
  assert.equal(Object.hasOwn(amendmentDetails(draft, 'DAY_TOUR'), 'endDate'), false)
  assert.ok(!Object.hasOwn(overnight, 'totalAmount'))
  draft.voucherCode = ' stay10 '
  assert.equal(amendmentDetails(draft, 'OVERNIGHT').voucherCode, 'STAY10')
})

test('changed dates reject past, rolled-over and reversed stays without blocking an unchanged saved arrival', () => {
  const draft = amendmentDraft(booking)
  assert.equal(amendmentErrors(draft, 'OVERNIGHT', booking, '2027-01-01').startDate, undefined)
  assert.ok(
    amendmentErrors({ ...draft, startDate: '2026-11-30' }, 'OVERNIGHT', booking, '2027-01-01')
      .startDate,
  )
  assert.ok(amendmentErrors({ ...draft, startDate: '2028-02-30' }, 'OVERNIGHT', booking).startDate)
  assert.ok(amendmentErrors({ ...draft, endDate: draft.startDate }, 'OVERNIGHT', booking).endDate)
  assert.ok(amendmentErrors({ ...draft, guestCount: '2.5' }, 'OVERNIGHT', booking).guestCount)
  assert.ok(
    amendmentErrors(
      { ...draft, selectedExtras: [{ extraId: 'extra', quantity: '0' }] },
      'OVERNIGHT',
      booking,
    )['selectedExtras.0.quantity'],
  )
})

test('preview validation refuses incomplete financial values instead of turning missing amounts into zero', () => {
  const preview = {
    kind: 'AMENDMENT',
    bookingVersion: 7,
    previewToken: 'a'.repeat(64),
    expiresAt: new Date(Date.now() + 60000).toISOString(),
    proposal: booking,
    balanceDue: '123.45',
    maximumRefund: '0.00',
    paymentOption: 'FULL',
    acceptedPaymentAmounts: [],
    requiredPayment: '123.45',
    paymentShortfall: '0.00',
    fullPaymentAmount: '123.45',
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
  preview.feeQuote.version = 2
  assert.equal(isAmendmentPreview(preview), true)
  assert.equal(
    isAmendmentPreview({
      ...preview,
      feeQuote: { ...preview.feeQuote, revisedPayable: undefined },
    }),
    false,
  )
  assert.equal(isAmendmentPreview({ ...preview, balanceDue: 123.45 }), false)
  assert.equal(isAmendmentPreview({ ...preview, kind: 'CANCELLATION' }), false)
  assert.equal(isAmendmentPreview({ ...preview, expiresAt: '2020-01-01T00:00:00Z' }), false)
  assert.deepEqual(
    amendmentFieldErrors({
      fieldErrors: {
        'details.phone': 'Invalid phone',
        'details.selectedExtras.0.quantity': 'Invalid quantity',
        reason: 'Required',
      },
    }),
    { phone: 'Invalid phone', 'selectedExtras.0.quantity': 'Invalid quantity', reason: 'Required' },
  )
})
