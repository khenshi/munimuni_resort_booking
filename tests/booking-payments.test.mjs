import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

const cacheDir = mkdtempSync(join(tmpdir(), 'munimuni-payments-test-'))
const server = await createServer({
  cacheDir,
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
})
after(async () => {
  await server.close()
  rmSync(cacheDir, { recursive: true, force: true })
})
const {
  buildBookingPaymentPayload,
  buildCheckoutHoldPayload,
  getInitialPayment,
  getBalancePaymentState,
  getPaymentReferenceError,
  getPaymentProofError,
  getImmediatePaymentRejection,
} = await server.ssrLoadModule('/src/features/booking/payment.js')
const { startCheckoutHold } = await server.ssrLoadModule('/src/api/checkout-holds.js')
const { quoteReservation } = await server.ssrLoadModule('/src/api/reservations.js')
const { submitBookingPaymentRequest } = await server.ssrLoadModule(
  '/src/api/booking-payment-requests.js',
)
const { default: BookingStepPayment } = await server.ssrLoadModule(
  '/src/components/booking/sections/BookingStepPayment.jsx',
)
const { default: BookingReservationSummary } = await server.ssrLoadModule(
  '/src/components/booking/layout/BookingReservationSummary.jsx',
)
const { PaymentProofPanel, OccupantsPanel } = await server.ssrLoadModule(
  '/src/pages/booking/ManageBookingPage.jsx',
)
const { default: PaymentRequestSummary } = await server.ssrLoadModule(
  '/src/features/booking/PaymentRequestSummary.jsx',
)
const { default: ReservationSummary } = await server.ssrLoadModule(
  '/src/features/booking/ReservationSummary.jsx',
)
const { SavedBookingExtras, SavedBookingSchedule } = await server.ssrLoadModule(
  '/src/features/booking/SavedBookingDetails.jsx',
)
const { formatBookingDate } = await server.ssrLoadModule('/src/features/booking/format.js')

const quote = {
  availability: { available: true },
  pricing: { totalAmount: '1234.57' },
  stay: { numberOfNights: 1 },
  payment: {
    fullPaymentRequired: false,
    downpaymentPercentage: 37,
    fullAmount: '1234.57',
    requiredAmount: '456.79',
  },
}
const form = {
  firstName: ' Test ',
  lastName: ' Guest ',
  email: 'GUEST@EXAMPLE.COM',
  phone: '+639171234567',
  specialRequest: '',
  paymentMethod: 'E_WALLET',
  paymentOption: 'FULL',
  externalReference: ' TEST-REFERENCE ',
  paymentProof: new File(['proof'], 'proof.png', { type: 'image/png' }),
  termsAccepted: false,
}
const reservation = {
  bookingReference: 'MUNI-TEST',
  status: 'CONFIRMED',
  deposit: { satisfied: true, paymentDeadline: null },
  paymentSummary: { balanceDue: '777.78', state: 'PARTIALLY_PAID' },
}

test('payment choices preserve exact server strings and configured percentage', () => {
  assert.equal(getInitialPayment(quote, 'FULL').amount, '1234.57')
  assert.equal(getInitialPayment(quote, 'DOWNPAYMENT').amount, '456.79')
  assert.equal(getInitialPayment(quote).options[1].label, '37% downpayment')
  const fullOnly = { ...quote, payment: { ...quote.payment, fullPaymentRequired: true } }
  assert.equal(getInitialPayment(fullOnly, 'DOWNPAYMENT').option, 'FULL')
  assert.equal(getInitialPayment(fullOnly).options.length, 1)
  const missingPercentage = {
    ...quote,
    payment: { ...quote.payment, downpaymentPercentage: undefined },
  }
  assert.equal(getInitialPayment(missingPercentage).options.length, 1)
  assert.equal(getInitialPayment(null).amount, null)
  for (const amount of ['0.00', '12.5', 1234.57, '-1.00']) {
    assert.equal(getInitialPayment({ pricing: { totalAmount: amount } }).amount, null)
  }
})

test('checkout hold payload carries only the server-approved voucher code with booking inputs', () => {
  const input = {
    packageId: 'package-id',
    startDate: '2026-12-01',
    guestCount: 2,
    selectedExtras: [],
    voucherCode: 'STAY10',
  }
  const payload = buildCheckoutHoldPayload(input, { ...form, paymentOption: 'FULL' }, quote)
  assert.equal(payload.voucherCode, 'STAY10')
  assert.equal(payload.discountAmount, undefined)
  assert.equal(payload.quotedTotalAmount, undefined)
})

test('public quote sends voucherCode and never sends a client-calculated discount', async (t) => {
  const previousWindow = globalThis.window
  globalThis.window = { setTimeout, clearTimeout }
  t.after(() => {
    globalThis.window = previousWindow
  })
  let body
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    body = JSON.parse(options.body)
    return Response.json({ ...quote, pricing: { ...quote.pricing, discountAmount: '25.00' } })
  })
  await quoteReservation({
    packageId: 'pkg',
    startDate: '2026-12-01',
    guestCount: 2,
    voucherCode: 'STAY10',
  })
  assert.equal(body.voucherCode, 'STAY10')
  assert.equal(body.discountAmount, undefined)
})

test('proof response status distinguishes pending review from immediate rejection and requires released inventory', () => {
  assert.equal(
    getImmediatePaymentRejection({ status: 'PENDING_REVIEW', inventoryHeld: true }),
    null,
  )
  assert.equal(
    getImmediatePaymentRejection({
      status: 'REJECTED',
      rejectionCode: 'AMOUNT_MISMATCH',
      inventoryHeld: true,
    }),
    null,
  )
  assert.equal(
    getImmediatePaymentRejection({ status: 'AMOUNT_MISMATCH', inventoryHeld: false }),
    'AMOUNT_MISMATCH',
  )
  assert.equal(
    getImmediatePaymentRejection({
      status: 'REJECTED',
      rejectionCode: 'PAYMENT_WINDOW_EXPIRED',
      inventoryHeld: false,
    }),
    'PAYMENT_WINDOW_EXPIRED',
  )
})

test('quote and hold review accept server totals without local discount arithmetic', () => {
  const pricing = {
    packageSubtotal: '37500.00',
    entranceSubtotal: '0.00',
    extrasSubtotal: '500.00',
    voucher: { code: 'STAY10', applicationBasis: 'SUBTOTAL', chargeScope: 'PACKAGE_AND_EXTRAS' },
    discountAmount: '3800.00',
    totalAmount: '34200.00',
    discountAllocations: [
      {
        type: 'PACKAGE',
        lineId: 'line-1',
        date: '2026-12-01',
        eligibleAmount: '12500.00',
        discountAmount: '1250.00',
      },
      { eligibleAmount: '500.00', discountAmount: '50.00', date: null },
    ],
  }
  const html = renderToStaticMarkup(
    createElement(
      MemoryRouter,
      null,
      createElement(BookingReservationSummary, {
        formData: { ...form, checkInDate: '2026-12-01', checkOutDate: '2026-12-02', guests: '2' },
        selectedOffer: { title: 'Test stay', type: 'OVERNIGHT' },
        detailsTo: '/packages',
        quote: { ...quote, pricing },
      }),
    ),
  )
  assert.match(html, /STAY10/)
  assert.match(html, /₱3,800\.00/)
  assert.match(html, /Aggregate discount/)
  assert.match(html, /line-1/)
  assert.match(html, /₱34,200\.00/)
})

test('checkout freezes booking details in a hold, then submits only the held amount and proof', async (t) => {
  const previousWindow = globalThis.window
  globalThis.window = { setTimeout, clearTimeout }
  t.after(() => {
    globalThis.window = previousWindow
  })
  const fetchMock = t.mock.method(globalThis, 'fetch')
  const input = {
    packageId: 'package',
    startDate: '2026-12-01',
    guestCount: 2,
    selectedExtras: [{ extraId: 'extra', quantity: 2 }],
  }
  for (const [paymentOption, amount] of [
    ['FULL', '1234.57'],
    ['DOWNPAYMENT', '456.79'],
  ]) {
    const holdPayload = buildCheckoutHoldPayload(input, { ...form, paymentOption }, quote)
    fetchMock.mock.mockImplementation(async (_url, options) => {
      const body = JSON.parse(options.body)
      assert.equal(body.paymentOption, paymentOption)
      assert.equal(body.email, 'guest@example.com')
      assert.deepEqual(body.selectedExtras, input.selectedExtras)
      assert.equal(body.quotedTotalAmount, undefined)
      return Response.json({ reference: 'HOLD-0123456789ABCDEF', requiredInitialAmount: amount })
    })
    const hold = await startCheckoutHold({ ...holdPayload, idempotencyKey: 'hold-key' })
    const payload = buildBookingPaymentPayload(hold, form)
    fetchMock.mock.mockImplementation(async (_url, options) => {
      assert.equal(options.body.get('holdReference'), 'HOLD-0123456789ABCDEF')
      assert.equal(options.body.get('paymentOption'), null)
      assert.equal(options.body.get('amount'), amount)
      assert.equal(options.body.get('quotedTotalAmount'), null)
      assert.equal(options.body.get('email'), null)
      assert.equal(options.body.get('externalReference'), 'TEST-REFERENCE')
      assert.equal(options.body.get('selectedExtras'), null)
      assert.deepEqual([...options.body.keys()].sort(), [
        'amount',
        'externalReference',
        'file',
        'holdReference',
        'idempotencyKey',
      ])
      assert.equal(options.headers['Content-Type'], undefined)
      return Response.json({ status: 'PENDING_REVIEW' })
    })
    await submitBookingPaymentRequest({ ...payload, idempotencyKey: 'test-key' })
  }
  assert.throws(() => buildCheckoutHoldPayload(input, form, null), /Refresh the quote/)
  assert.throws(() => buildBookingPaymentPayload(null, form), /Load the checkout hold/)
})

test('verified downpayments allow exact balance settlement and rejected proofs can be replaced', () => {
  assert.equal(getBalancePaymentState(reservation).disabled, false)
  assert.equal(getBalancePaymentState(reservation).amount, '777.78')
  assert.equal(getBalancePaymentState(reservation, [{ status: 'PENDING' }]).disabled, true)
  for (const status of ['REJECTED', 'SUPERSEDED', 'APPROVED'])
    assert.equal(getBalancePaymentState(reservation, [{ status }]).disabled, false)
  assert.equal(
    getBalancePaymentState({ ...reservation, paymentSummary: { balanceDue: '0.00' } }).disabled,
    true,
  )
  for (const status of ['CANCELLED', 'REJECTED', 'EXPIRED', 'CHECKED_IN', 'CHECKED_OUT'])
    assert.equal(getBalancePaymentState({ ...reservation, status }).disabled, true)
  assert.equal(getBalancePaymentState({ ...reservation, paymentSummary: {} }).disabled, true)
  assert.equal(getBalancePaymentState({ ...reservation, status: 'PENDING' }).disabled, true)
  // A legacy deadline must never reopen uploads for a removed reservation status.
  assert.equal(
    getBalancePaymentState({
      ...reservation,
      status: 'PENDING',
      deposit: { paymentDeadline: '2099-12-01T00:00:00Z' },
    }).disabled,
    true,
  )
})

test('online methods require a nonblank reference and proof constraints remain enforced', () => {
  assert.match(getPaymentReferenceError('  '), /transaction reference/)
  assert.equal(getPaymentReferenceError(' TEST '), '')
  assert.match(getPaymentProofError(null), /Choose/)
  assert.match(getPaymentProofError(new File([], 'empty.png', { type: 'image/png' })), /empty/)
  assert.match(getPaymentProofError({ type: 'application/pdf', size: 10 }), /JPEG/)
  assert.equal(getPaymentProofError({ type: 'image/png', size: 5 * 1024 * 1024 }), '')
  assert.match(getPaymentProofError({ type: 'image/png', size: 5 * 1024 * 1024 + 1 }), /5 MB/)
})

test('checkout and sidebar distinguish total from initial downpayment', () => {
  const props = {
    formData: { ...form, paymentOption: 'DOWNPAYMENT' },
    quote,
    paymentErrors: {},
    onChange: () => {},
  }
  const html = renderToStaticMarkup(
    createElement(MemoryRouter, null, createElement(BookingStepPayment, props)),
  )
  assert.match(html, /37% downpayment/)
  assert.match(html, /₱456\.79/)
  const selectedRadio = html.match(/<input[^>]*value="DOWNPAYMENT"[^>]*>/)?.[0]
  assert.match(selectedRadio, /checked=""/)
  assert.doesNotMatch(html, /Full payment required/)
  assert.doesNotMatch(html, /id="externalReference"/)
  assert.match(html, /Proceed to payment/)
  const summary = renderToStaticMarkup(
    createElement(
      MemoryRouter,
      null,
      createElement(BookingReservationSummary, {
        ...props,
        selectedOffer: { title: 'Test stay' },
        detailsTo: '/packages',
      }),
    ),
  )
  assert.match(summary, /Booking total/)
  assert.match(summary, /₱1,234\.57/)
  assert.match(summary, /Downpayment due now/)
  assert.match(summary, /₱456\.79/)
})

test('booking summary distinguishes overnight endpoints from a single day-tour visit date', () => {
  const render = (type, checkInDate = '2026-11-20', checkOutDate = '2026-11-22') =>
    renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(BookingReservationSummary, {
          formData: { ...form, checkInDate, checkOutDate, guests: '2' },
          selectedOffer: { title: 'Test stay', type },
          detailsTo: '/packages',
        }),
      ),
    )
  const overnight = render('OVERNIGHT')
  assert.match(overnight, /Check-in/)
  assert.match(overnight, /Check-out/)
  assert.match(overnight, /dateTime="2026-11-20"/)
  assert.match(overnight, /dateTime="2026-11-22"/)
  assert.match(overnight, /Nov 20, 2026/)
  const dayTour = render('DAY_TOUR')
  assert.match(dayTour, /Visit date/)
  assert.equal((dayTour.match(/<time /g) || []).length, 1)
  assert.doesNotMatch(dayTour, /Check-out/)
  assert.match(render('OVERNIGHT', 'bad-date', ''), /Select date/)
})

test('balance panel shows exact amount with no editable amount and preserves proof status history', () => {
  const props = {
    reservation,
    credentials: { bookingReference: 'MUNI-TEST', email: 'guest@example.com' },
    submissions: [],
    refresh: async () => {},
  }
  const html = renderToStaticMarkup(createElement(PaymentProofPanel, props))
  assert.match(html, /₱777\.78/)
  assert.match(html, /Online proof must cover this exact amount/)
  assert.doesNotMatch(html, /inputMode="decimal"/)
  assert.match(html, /Submit for review/)
  const pending = renderToStaticMarkup(
    createElement(PaymentProofPanel, {
      ...props,
      submissions: [
        { id: 'proof', status: 'PENDING', amount: '777.78', submittedAt: '2026-10-01T00:00:00Z' },
      ],
    }),
  )
  assert.doesNotMatch(pending, /Submit for review/)
  assert.match(pending, /awaiting staff review/)
  const request = renderToStaticMarkup(
    createElement(PaymentRequestSummary, {
      request: { status: 'APPROVED', paymentOption: 'DOWNPAYMENT', amount: '456.79' },
    }),
  )
  assert.match(request, /Submitted downpayment/)
  assert.doesNotMatch(request, /approved the full payment/)
})

const savedBooking = {
  package: { type: 'OVERNIGHT', name: 'Saved overnight package', basePrice: '1000.00' },
  stay: { startDate: '2026-12-01', endDate: '2026-12-02', guestCount: 2, numberOfNights: 1 },
  schedule: {
    checkInTime: '10:00',
    checkOutTime: '12:00',
    timezone: 'Asia/Manila',
    scheduledCheckInAt: '2026-12-01T02:00:00.000Z',
    scheduledCheckOutAt: '2026-12-02T04:00:00.000Z',
  },
  extras: [
    {
      id: 'early',
      name: 'Saved Early Check-in',
      pricingMode: 'FLAT',
      unitPrice: '500.00',
      quantity: 1,
      subtotal: '123.45',
      effect: 'EARLY_CHECK_IN',
      earlyCheckInTime: '05:30',
    },
    {
      id: 'corkage',
      name: 'Saved Corkage',
      pricingMode: 'PER_QUANTITY',
      unitPrice: '100.00',
      quantity: 2,
      subtotal: '234.56',
      effect: 'NONE',
    },
  ],
  pricing: { packageSubtotal: '1000.00', extrasSubtotal: '543.21', totalAmount: '1543.21' },
}

test('saved extras preserve snapshot names, quantities, prices and subtotals without catalog lookup or arithmetic', () => {
  const html = renderToStaticMarkup(
    createElement(SavedBookingExtras, {
      booking: savedBooking,
      catalog: [{ id: 'early', name: 'Renamed catalog extra', price: '9999.00' }],
    }),
  )
  assert.match(html, /Saved Early Check-in/)
  assert.match(html, /Saved Corkage/)
  assert.match(html, /2 × ₱100\.00/)
  assert.match(html, /₱123\.45/)
  assert.match(html, /₱234\.56/)
  assert.match(html, /₱543\.21/)
  assert.doesNotMatch(html, /Renamed catalog extra|₱9,999\.00|₱200\.00/)
})

test('saved schedule uses Manila timestamps rather than interpreting an extra effect', () => {
  const html = renderToStaticMarkup(
    createElement('dl', null, createElement(SavedBookingSchedule, { booking: savedBooking })),
  )
  assert.match(html, /Check-in/)
  assert.match(html, /10:00 AM/)
  assert.match(html, /Check-out/)
  assert.match(html, /12:00 PM/)
  assert.match(html, /Manila time/)
  assert.doesNotMatch(html, /05:30|2:00 AM/)
  const dayTour = {
    ...savedBooking,
    package: { type: 'DAY_TOUR' },
    schedule: {
      checkInTime: '08:00',
      checkOutTime: '17:00',
      timezone: 'Asia/Manila',
      scheduledCheckInAt: '2026-12-01T00:00:00Z',
      scheduledCheckOutAt: '2026-12-01T09:00:00Z',
    },
  }
  const dayHtml = renderToStaticMarkup(
    createElement('dl', null, createElement(SavedBookingSchedule, { booking: dayTour })),
  )
  assert.match(dayHtml, /Visit arrival/)
  assert.match(dayHtml, /Visit departure/)
  assert.match(dayHtml, /8:00 AM/)
  assert.match(dayHtml, /5:00 PM/)
  assert.doesNotMatch(dayHtml, /Dec 2/)
})

test('legacy summaries tolerate missing snapshots and fall back to calendar dates and saved clocks', () => {
  assert.equal(renderToStaticMarkup(createElement(SavedBookingExtras, { booking: {} })), '')
  const empty = renderToStaticMarkup(
    createElement(SavedBookingExtras, {
      booking: { extras: [], pricing: { extrasSubtotal: '0.00' } },
    }),
  )
  assert.match(empty, /No extras selected/)
  assert.match(empty, /₱0\.00/)
  const html = renderToStaticMarkup(
    createElement(
      'dl',
      null,
      createElement(SavedBookingSchedule, { booking: { ...savedBooking, schedule: null } }),
    ),
  )
  assert.match(html, /Dec 1, 2026/)
  assert.match(html, /Dec 2, 2026/)
  assert.doesNotMatch(html, /Manila time/)
  const clocks = renderToStaticMarkup(
    createElement(
      'dl',
      null,
      createElement(SavedBookingSchedule, {
        booking: { ...savedBooking, schedule: { checkInTime: '10:00', checkOutTime: '12:00' } },
      }),
    ),
  )
  assert.match(clocks, /10:00/)
  assert.match(clocks, /12:00/)
  assert.equal(formatBookingDate('2026-12-01'), 'Dec 1, 2026')
})

test('all request statuses show saved totals separately from downpayment with no invented current balance', () => {
  for (const status of ['PENDING_REVIEW', 'APPROVED', 'REJECTED']) {
    const html = renderToStaticMarkup(
      createElement(PaymentRequestSummary, {
        request: {
          status,
          paymentOption: 'DOWNPAYMENT',
          downpaymentPercentage: 37,
          amount: '456.79',
          requiredInitialAmount: '456.79',
          booking: savedBooking,
          bookingReference: status === 'APPROVED' ? 'MUNI-TEST' : null,
        },
      }),
    )
    assert.match(html, /Booking total/)
    assert.match(html, /₱1,543\.21/)
    assert.match(html, /37% downpayment/)
    assert.match(html, /Submitted downpayment/)
    assert.match(html, /₱456\.79/)
    assert.match(html, /Saved Corkage/)
    assert.match(html, /10:00 AM/)
    assert.doesNotMatch(html, /₱1,086\.42/)
    if (status === 'APPROVED') assert.match(html, /check its current balance/)
    else assert.doesNotMatch(html, /Your downpayment is verified/)
  }
  const noAmount = renderToStaticMarkup(
    createElement(PaymentRequestSummary, {
      request: { status: 'PENDING_REVIEW', paymentOption: 'DOWNPAYMENT', totalAmount: '1000.00' },
    }),
  )
  assert.match(noAmount, /Booking total/)
  assert.doesNotMatch(noAmount, /Submitted downpayment/)
})

test('reservation summary renders actual payment state and initial requirement without needing a deadline', () => {
  const savedReservation = {
    ...savedBooking,
    ...reservation,
    deposit: {
      paymentOption: 'DOWNPAYMENT',
      percentage: 37,
      requiredAmount: '456.79',
      satisfied: true,
      paymentDeadline: null,
    },
    paymentSummary: { state: 'PARTIALLY_PAID', balanceDue: '777.78', netPaidAmount: '765.43' },
  }
  const html = renderToStaticMarkup(
    createElement(ReservationSummary, { reservation: savedReservation }),
  )
  assert.match(html, /37% downpayment/)
  assert.match(html, /Required initial payment/)
  assert.match(html, /₱456\.79/)
  assert.match(html, /Partially paid/)
  assert.match(html, /₱777\.78/)
  assert.match(html, /₱765\.43/)
  assert.match(html, /Saved Early Check-in/)
  assert.match(html, /10:00 AM/)
  assert.doesNotMatch(html, /Payment deadline/)
  for (const [state, label] of [
    ['PAID', 'Paid in full'],
    ['UNPAID', 'Unpaid'],
    ['REFUNDED', 'Refunded'],
  ]) {
    const nextHtml = renderToStaticMarkup(
      createElement(ReservationSummary, {
        reservation: { ...savedReservation, paymentSummary: { state, balanceDue: '0.00' } },
      }),
    )
    assert.match(nextHtml, new RegExp(label))
    assert.doesNotMatch(nextHtml, /Settle the remaining balance online/)
  }
})

test('print acknowledgment includes the complete public request details without leaking proof URLs', async () => {
  const { paymentRequestFixture } = await import('./fixtures/payment-request.mjs')
  const { default: Receipt } = await server.ssrLoadModule(
    '/src/features/booking/PaymentRequestReceipt.jsx',
  )
  const html = renderToStaticMarkup(createElement(Receipt, { request: paymentRequestFixture }))
  for (const text of [
    'Sample Guest',
    'guest@example.com',
    '+639171234567',
    'quiet room',
    'Overnight Getaway',
    'Breakfast for two',
    'Garden Room',
    'Picnic basket',
    'Package subtotal',
    'Entrance subtotal',
    'Guests charged entrance',
    'Extras subtotal',
    'Quoted total at submission',
    'Required initial payment',
    'Submitted payment amount',
    '50% downpayment',
    'Proof record',
    'Current proof link expires',
    'PAYREQ-A1B2C3D4E5F60708',
    'not a confirmed booking',
    'not an official tax receipt',
  ])
    assert.ok(html.includes(text), text)
  assert.doesNotMatch(html, /token=PRIVATE|href="https:\/\/example.com/)
  for (const status of ['APPROVED', 'REJECTED']) {
    const result = renderToStaticMarkup(
      createElement(Receipt, {
        request: {
          ...paymentRequestFixture,
          status,
          bookingReference: status === 'APPROVED' ? 'MUNI-ABCD1234EF567890' : null,
          reviewedAt: '2026-10-03T03:00:00.000Z',
          rejectionReason: status === 'REJECTED' ? 'Unreadable proof' : null,
        },
      }),
    )
    if (status === 'APPROVED') assert.match(result, /MUNI-ABCD1234EF567890/)
    if (status === 'REJECTED') assert.match(result, /Unreadable proof/)
  }
  assert.doesNotThrow(() =>
    renderToStaticMarkup(createElement(Receipt, { request: { status: 'PENDING_REVIEW' } })),
  )
})

test('booking print record includes current finances, guest registration, and proof review history', async () => {
  const { paymentRequestFixture } = await import('./fixtures/payment-request.mjs')
  const { default: BookingReceipt } = await server.ssrLoadModule(
    '/src/features/booking/BookingReceipt.jsx',
  )
  const booking = {
    ...paymentRequestFixture.booking,
    bookingReference: 'MUNI-A1B2C3D4E5F60708',
    status: 'CONFIRMED',
    createdAt: paymentRequestFixture.submittedAt,
    deposit: { requiredAmount: '1600.00', paymentOption: 'DOWNPAYMENT', percentage: 50 },
    paymentSummary: {
      state: 'PARTIALLY_PAID',
      netPaidAmount: '1600.00',
      paidAmount: '1600.00',
      refundedAmount: '0.00',
      balanceDue: '1600.00',
    },
  }
  const registration = {
    expectedCount: 2,
    registeredCount: 1,
    complete: false,
    occupants: [
      {
        id: 'guest',
        firstName: 'Sample',
        lastName: 'Occupant',
        category: 'ADULT',
        dateOfBirth: '1990-01-01',
        email: 'occupant@example.com',
      },
    ],
  }
  const submissions = [
    {
      id: 'proof',
      amount: '1600.00',
      status: 'REJECTED',
      method: 'E_WALLET',
      submittedAt: paymentRequestFixture.submittedAt,
      rejectionReason: 'Unreadable proof',
      externalReference: 'SAMPLE-TRANSACTION',
      proof: paymentRequestFixture.proof,
    },
  ]
  const html = renderToStaticMarkup(
    createElement(BookingReceipt, { reservation: booking, registration, submissions }),
  )
  for (const text of [
    'MUNI-A1B2C3D4E5F60708',
    'Partially paid',
    'Balance due',
    'Sample Occupant',
    'occupant@example.com',
    '1 of 2 registered',
    'Incomplete',
    'SAMPLE-TRANSACTION',
    'Unreadable proof',
    'not an official tax receipt',
  ])
    assert.ok(html.includes(text), text)
  assert.doesNotMatch(html, /token=PRIVATE/)
})

test('public occupants are editable only before check-in with a contact email', () => {
  for (const status of [
    'CONFIRMED',
    'CHECKED_IN',
    'CHECKED_OUT',
    'CANCELLED',
    'PENDING',
    'REJECTED',
  ]) {
    const html = renderToStaticMarkup(
      createElement(OccupantsPanel, {
        credentials: { email: 'guest@example.com' },
        reservation: { status, stay: { guestCount: 2 } },
        registration: { occupants: [], registeredCount: 0, expectedCount: 2 },
      }),
    )
    if (status === 'CONFIRMED') {
      assert.match(html, /Add guest/)
      assert.doesNotMatch(html, /Save complete guest list/)
    } else {
      assert.doesNotMatch(html, /Save complete guest list|Add guest/)
      assert.match(html, /read-only/)
    }
  }
})

test('missing contact email never offers payment or occupant mutations', () => {
  const html = renderToStaticMarkup(
    createElement(PaymentProofPanel, {
      reservation,
      credentials: { email: null },
      submissions: [],
      refresh: async () => {},
    }),
  )
  assert.doesNotMatch(html, /Submit for review|type="file"/)
  assert.match(html, /requires a contact email/)
})

test('returning to payment retains a receipt without requiring a second native file selection', () => {
  const render = (paymentProof) =>
    renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(BookingStepPayment, {
          formData: { ...form, paymentProof },
          quote,
          checkout: {
            hold: { expiresAt: '2027-01-01T00:00:00Z', requiredInitialAmount: '1234.57' },
            active: true,
            now: Date.now(),
            storageAvailable: true,
          },
        }),
      ),
    )
  const retained = render(form.paymentProof).match(/<input[^>]*id="paymentProof"[^>]*>/)[0]
  assert.doesNotMatch(retained, /required/)
  assert.match(render(null).match(/<input[^>]*id="paymentProof"[^>]*>/)[0], /required/)
})

test('lookup references route to their own public record type', async () => {
  const { getBookingReferenceKind } = await server.ssrLoadModule(
    '/src/features/booking/reference.js',
  )
  assert.equal(getBookingReferenceKind('PAYREQ-A1B2C3D4E5F60708'), 'request')
  assert.equal(getBookingReferenceKind('MUNI-A1B2C3D4E5F60708'), 'reservation')
  for (const value of ['', 'MUNI-', 'PAYREQ-XYZ', 'STAFF-A1B2C3D4E5F60708'])
    assert.equal(getBookingReferenceKind(value), null)
})

test('checkout normalizes Philippine phone numbers and enforces contact limits', async () => {
  const {
    getGuestInfoErrors,
    sanitizePhoneInput,
    getGuestValidationMessage,
    sanitizeGuestCountInput,
  } = await server.ssrLoadModule('/src/components/booking/utils/booking-form-utils.js')
  const guest = {
    firstName: '李',
    lastName: 'Dela Peña',
    phone: '+639171234567',
    email: 'guest@example.com',
  }
  assert.ok(Object.values(getGuestInfoErrors(guest)).every((value) => !value))
  assert.equal(sanitizePhoneInput('0'), '')
  assert.equal(sanitizePhoneInput('000'), '')
  assert.equal(sanitizePhoneInput('0917 123 4567'), '+639171234567')
  assert.equal(sanitizePhoneInput('+63 917 123 4567'), '+639171234567')
  assert.equal(sanitizePhoneInput('917123456789'), '+639171234567')
  assert.equal(sanitizePhoneInput('9a17-123-4567'), '+639171234567')
  assert.ok(getGuestInfoErrors({ ...guest, phone: '+630171234567' }).phone)
  assert.ok(getGuestInfoErrors({ ...guest, phone: '+63917123456' }).phone)
  assert.ok(getGuestInfoErrors({ ...guest, firstName: 'x'.repeat(101) }).firstName)
  assert.ok(getGuestInfoErrors({ ...guest, phone: '+123' }).phone)
  assert.equal(sanitizeGuestCountInput('1000', 1000), '1000')
  assert.ok(getGuestValidationMessage('1.5', 1000))
})

test('malformed checkout dates are blocked before requesting a quote', async () => {
  const { getCheckInValidationMessage } = await server.ssrLoadModule(
    '/src/components/booking/utils/booking-validation-utils.js',
  )
  for (const date of ['2026-02-30', 'not-a-date', '2026-1-2'])
    assert.match(getCheckInValidationMessage(date, '2026-01-01'), /valid/)
  assert.equal(getCheckInValidationMessage('2026-11-20', '2026-10-16'), '')
})

test('voucher summaries hide empty zero discounts but preserve requested and historical evidence', async () => {
  const { default: VoucherPricingEvidence } = await server.ssrLoadModule(
    '/src/features/booking/VoucherPricingEvidence.jsx',
  )
  const render = (pricing, requestedCode = '') =>
    renderToStaticMarkup(createElement(VoucherPricingEvidence, { pricing, requestedCode }))
  assert.equal(render({ discountAmount: '0.00' }), '')
  assert.match(render({ discountAmount: '0.00' }, 'STAY10'), /has not been applied/)
  assert.match(render({ discountAmount: '25.00' }), /₱25.00/)
  assert.match(render({ discountAmount: '25.00' }), /<details/)
})
