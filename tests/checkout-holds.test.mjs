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
  canCancelCheckoutHold,
  canRestartExpiredCheckout,
  hasCheckoutSubmission,
  quoteFromCheckoutHold,
  formFromCheckoutHold,
  readCheckoutRecovery,
  writeCheckoutRecovery,
} = await server.ssrLoadModule('/src/features/booking/checkout-hold.js')
const { getCheckoutHold, startCheckoutHold, cancelCheckoutHold } = await server.ssrLoadModule(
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

test('definitive rejection recovery clears old hold and proof keys while preserving the booking form input', () => {
  const original = {
    startKey: 'old-key',
    proofKey: 'proof-key',
    reference: 'HOLD-0123456789ABCDEF',
  }
  const fresh = { startKey: 'new-key', reference: 'HOLD-1123456789ABCDEF' }
  assert.equal(hasCheckoutSubmission(original), true)
  assert.equal(hasCheckoutSubmission(fresh), false)
  assert.notEqual(fresh.startKey, original.startKey)
  assert.notEqual(fresh.reference, original.reference)
  assert.equal(
    formFromCheckoutHold({
      ...checkoutHoldFixture(),
      booking: { ...checkoutHoldFixture().booking, pricing: { voucher: { code: 'STAY10' } } },
    }).voucherCode,
    'STAY10',
  )
})

test('session recovery stores credentials and non-personal progress, expires after one day and tolerates blocked storage', (t) => {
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
    transferMade: true,
    cancelRequested: true,
    email: 'private@example.com',
    file: 'private-proof',
    externalReference: 'private-payment-reference',
    proofUrl: 'private-url',
  }
  assert.equal(writeCheckoutRecovery(record), true)
  assert.doesNotMatch(stored, /private/)
  assert.equal(readCheckoutRecovery().transferMade, undefined)
  stored = JSON.stringify({ ...JSON.parse(stored), transferMade: true })
  assert.equal(readCheckoutRecovery().transferMade, undefined)
  assert.equal(readCheckoutRecovery().cancelRequested, true)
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

test('an active hold immediately allows receipt entry, while expiry preserves uncertain proof retries', () => {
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
    checkout: {
      ...checkout,
      active: false,
      recovery: { proofKey: 'same-key' },
    },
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

test('cancellation and expired restart preserve submitted-proof and hold identity guards', () => {
  const hold = checkoutHoldFixture()
  const record = { reference: hold.reference, startKey: '00000000-0000-4000-8000-000000000001' }
  assert.equal(canCancelCheckoutHold(hold, record), true)
  assert.equal(canCancelCheckoutHold(hold, { ...record, transferMade: true }), true)
  assert.equal(
    canCancelCheckoutHold(null, { ...record, reference: undefined, cancelRequested: true }),
    false,
  )
  for (const patch of [{ proofKey: 'proof' }, { requestReference: 'request' }]) {
    assert.equal(hasCheckoutSubmission({ ...record, ...patch }), true)
    assert.equal(canCancelCheckoutHold(hold, { ...record, ...patch }), false)
  }
  assert.equal(canCancelCheckoutHold(hold, { ...record, startKey: '' }), false)
  assert.equal(canCancelCheckoutHold(hold, { ...record, reference: 'other' }), false)
  const expired = { ...hold, status: 'EXPIRED', inventoryHeld: false }
  assert.equal(canCancelCheckoutHold(expired, record), false)
  assert.equal(canRestartExpiredCheckout(expired, { ...record, transferMade: true }), true)
  for (const patch of [
    { proofKey: 'uncertain' },
    { requestReference: 'submitted' },
    { reference: 'other' },
  ])
    assert.equal(canRestartExpiredCheckout(expired, { ...record, ...patch }), false)
  assert.equal(canRestartExpiredCheckout(hold, record), false)
  assert.equal(canRestartExpiredCheckout({ ...expired, inventoryHeld: true }, record), false)
  assert.equal(canRestartExpiredCheckout({ ...expired, status: 'CONVERTED' }, record), false)
  assert.equal(canCancelCheckoutHold(expired, { ...record, cancelRequested: true }), true)
  assert.equal(
    canCancelCheckoutHold({ ...hold, status: 'CONVERTED' }, { ...record, cancelRequested: true }),
    false,
  )
})

test('cancel sends only the original creation key in the body and propagates API errors', async (t) => {
  const previousWindow = globalThis.window
  globalThis.window = { setTimeout, clearTimeout }
  t.after(() => {
    globalThis.window = previousWindow
  })
  const key = '00000000-0000-4000-8000-000000000001'
  let status = 200
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.match(url, /\/public\/checkout-holds\/HOLD-0123456789ABCDEF\/cancel$/)
    assert.ok(!url.includes(key))
    assert.equal(options.method, 'POST')
    assert.deepEqual(JSON.parse(options.body), { idempotencyKey: key })
    return Response.json(
      status === 200
        ? { ...checkoutHoldFixture(), status: 'EXPIRED', inventoryHeld: false }
        : { message: 'Fixture error' },
      { status },
    )
  })
  assert.equal((await cancelCheckoutHold('HOLD-0123456789ABCDEF', key)).status, 'EXPIRED')
  for (status of [400, 404, 409, 429])
    await assert.rejects(
      cancelCheckoutHold('HOLD-0123456789ABCDEF', key),
      (error) => error.status === status,
    )
})
