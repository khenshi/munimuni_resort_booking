import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { checkoutHoldFixture } from './fixtures/checkout-hold.mjs'

const cacheDir = mkdtempSync(join(tmpdir(), 'munimuni-holds-test-'))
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
  isActiveCheckoutHold,
  quoteFromCheckoutHold,
  formFromCheckoutHold,
  readCheckoutRecovery,
  writeCheckoutRecovery,
} = await server.ssrLoadModule('/src/features/booking/checkout-hold.js')
const { getCheckoutHold, startCheckoutHold } = await server.ssrLoadModule(
  '/src/api/checkout-holds.js',
)
const { default: Payment } = await server.ssrLoadModule(
  '/src/components/booking/sections/BookingStepPayment.jsx',
)
const { default: Summary } = await server.ssrLoadModule(
  '/src/features/booking/PaymentRequestSummary.jsx',
)
const { default: Receipt } = await server.ssrLoadModule(
  '/src/features/booking/PaymentRequestReceipt.jsx',
)
const render = (Component, props) =>
  renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Component, props)))

test('only active, inventory-held, unexpired holds with exact positive money authorize payment', () => {
  const hold = checkoutHoldFixture()
  assert.equal(isActiveCheckoutHold(hold), true)
  for (const patch of [
    { status: 'EXPIRED' },
    { status: 'CONVERTED' },
    { inventoryHeld: false },
    { expiresAt: new Date(Date.now()).toISOString() },
    { expiresAt: 'invalid' },
    { requiredInitialAmount: '0.00' },
  ])
    assert.equal(isActiveCheckoutHold({ ...hold, ...patch }), false)
  assert.equal(isActiveCheckoutHold(hold, Date.parse(hold.expiresAt)), false)
})

test('restored booking uses frozen snapshot amounts, contact, extras, dates and schedule', () => {
  const hold = checkoutHoldFixture()
  const form = formFromCheckoutHold(hold)
  assert.equal(form.guests, '2')
  assert.equal(form.paymentOption, 'DOWNPAYMENT')
  assert.equal(form.termsAccepted, false)
  assert.equal(form.email, hold.booking.contact.email)
  assert.equal(form.checkOutDate, hold.booking.stay.endDate)
  assert.equal(
    formFromCheckoutHold({
      ...hold,
      booking: { ...hold.booking, package: { ...hold.booking.package, type: 'DAY_TOUR' } },
    }).checkOutDate,
    '',
  )
  const quote = quoteFromCheckoutHold(hold)
  assert.equal(quote.pricing.totalAmount, '3200.00')
  assert.equal(quote.payment.requiredAmount, '1600.00')
  assert.deepEqual(quote.schedule, hold.booking.schedule)
  assert.deepEqual(quote.extras, hold.booking.extras)
})

test('session recovery stores identifiers only, expires after one day and tolerates blocked storage', (t) => {
  const previousWindow = globalThis.window
  t.after(() => {
    globalThis.window = previousWindow
  })
  let stored = null
  globalThis.window = {
    sessionStorage: {
      getItem: () => stored,
      setItem: (_key, value) => {
        stored = value
      },
      removeItem: () => {
        stored = null
      },
    },
  }
  const record = {
    reference: 'HOLD-0123456789ABCDEF',
    offerId: 'family-stay',
    offerType: 'overnight',
    startKey: '00000000-0000-4000-8000-000000000001',
    savedAt: Date.now(),
    email: 'private@example.com',
    file: 'private-proof',
    externalReference: 'private-payment-reference',
    proofUrl: 'private-url',
  }
  assert.equal(writeCheckoutRecovery(record), true)
  assert.doesNotMatch(stored, /private/)
  assert.equal(readCheckoutRecovery().reference, record.reference)
  assert.equal(writeCheckoutRecovery({ ...record, savedAt: Date.now() - 86400000 }), true)
  assert.equal(readCheckoutRecovery(), null)
  assert.equal(stored, null)
  stored = '{broken'
  assert.equal(readCheckoutRecovery(), null)
  globalThis.window.sessionStorage.setItem = () => {
    throw new Error('Blocked')
  }
  assert.equal(writeCheckoutRecovery(record), false)
})

test('hold creation and refresh use public routes, refresh never starts or extends a hold', async (t) => {
  const previousWindow = globalThis.window
  globalThis.window = { setTimeout, clearTimeout }
  t.after(() => {
    globalThis.window = previousWindow
  })
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, options })
    return Response.json(checkoutHoldFixture())
  })
  await startCheckoutHold({ packageId: 'package', idempotencyKey: 'start-key' })
  await getCheckoutHold('HOLD-0123456789ABCDEF')
  assert.match(calls[0].url, /\/public\/checkout-holds$/)
  assert.equal(calls[0].options.method, 'POST')
  assert.equal(JSON.parse(calls[0].options.body).idempotencyKey, 'start-key')
  assert.match(calls[1].url, /\/public\/checkout-holds\/HOLD-0123456789ABCDEF$/)
  assert.equal(calls[1].options.body, undefined)
})

test('payment details appear only after a hold, expire without a normal upload, and retain explicit uncertain retry', () => {
  const hold = checkoutHoldFixture()
  const props = {
    formData: { ...formFromCheckoutHold(hold), externalReference: '' },
    selectedOffer: { type: 'OVERNIGHT', title: 'Stay' },
    quote: quoteFromCheckoutHold(hold),
    onChange: () => {},
  }
  assert.doesNotMatch(render(Payment, props), /id="paymentProof"|Official payment accounts/)
  const checkout = { hold, active: true, storageAvailable: true, now: Date.now() }
  const active = render(Payment, { ...props, checkout })
  assert.match(active, /role="timer"/)
  assert.match(active, /id="paymentProof"/)
  assert.doesNotMatch(active, /name="paymentOption"/)
  const expired = render(Payment, {
    ...props,
    checkout: { ...checkout, active: false, hold: { ...hold, status: 'EXPIRED' } },
  })
  assert.match(expired, /Payment window ended/)
  assert.match(expired, /Review booking &amp; start again/)
  assert.doesNotMatch(expired, /id="paymentProof"|role="timer"/)
  const retry = render(Payment, {
    ...props,
    checkout: { ...checkout, active: false, recovery: { proofKey: 'same-key' } },
  })
  assert.match(retry, /original transaction reference and the same receipt/)
  assert.match(retry, /id="paymentProof"/)
})

test('automatic rejection codes are explained in both lookup and printable acknowledgment', () => {
  for (const [rejectionCode, text] of [
    ['PAYMENT_WINDOW_EXPIRED', /after the payment window ended/],
    ['AMOUNT_MISMATCH', /did not match/],
    ['PAYMENT_PROOF_INVALID', /could not be accepted/],
  ]) {
    const request = { status: 'REJECTED', rejectionCode, booking: checkoutHoldFixture().booking }
    assert.match(render(Summary, { request }), text)
    assert.match(render(Receipt, { request }), text)
    assert.match(render(Summary, { request }), /Contact the resort/)
  }
})
