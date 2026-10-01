import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

// Vite loads the actual browser modules, including import.meta.env in the shared client.
const cacheDir = mkdtempSync(join(tmpdir(), 'munimuni-extras-test-'))
const server = await createServer({
  cacheDir,
  server: { middlewareMode: true, ws: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
})
const { listBookingExtras } = await server.ssrLoadModule('/src/api/booking-extras.js')
const { submitBookingPaymentRequest } = await server.ssrLoadModule(
  '/src/api/booking-payment-requests.js',
)
const { quoteReservation } = await server.ssrLoadModule('/src/api/reservations.js')
const { canonicalSelectedExtras, currentQuote, getSubmissionAttempt } = await server.ssrLoadModule(
  '/src/components/booking/utils/booking-request-utils.js',
)
const { areSelectedExtraQuantitiesValid, getExtraQuantityError, reconcileSelectedExtras } =
  await server.ssrLoadModule('/src/components/booking/utils/booking-extras-utils.js')
after(async () => {
  await server.close()
  rmSync(cacheDir, { recursive: true, force: true })
})

test('Extras and Payment receive the authoritative quote through the booking flow', async () => {
  const { default: BookingPageFlow } = await server.ssrLoadModule(
    '/src/components/booking/sections/BookingPageFlow.jsx',
  )
  const props = {
    selectedOffer: { title: 'Test package', type: 'DAY_TOUR' },
    formData: {
      firstName: 'Test',
      lastName: 'Guest',
      phone: '',
      email: '',
      guests: '2',
      checkInDate: '2026-12-01',
      termsAccepted: false,
      selectedExtras: [],
      paymentMethod: 'E_WALLET',
      externalReference: '',
      paymentProof: null,
    },
    quote: {
      stay: { numberOfNights: 0 },
      availability: { available: true },
      pricing: { totalAmount: '1500.00' },
      payment: { requiredAmount: '1500.00' },
    },
    guestInfoErrors: {},
  }
  for (const step of [2, 4]) {
    const html = renderToStaticMarkup(
      createElement(MemoryRouter, null, createElement(BookingPageFlow, { ...props, step })),
    )
    const form = html.slice(html.indexOf('<form'), html.indexOf('</form>'))
    if (step === 4) {
      assert.doesNotMatch(form, /Review your reservation/)
      assert.match(form, /Payment details/)
      assert.match(form, /₱1,500\.00/)
      assert.doesNotMatch(form, /0917 123 4567|0012 3456 7890|BDO Unibank/)
    }
    if (step === 2) assert.match(form, /Enhance your stay/)
  }
})

test('extras discovery preserves server data and shared client error handling', async (t) => {
  const previousWindow = globalThis.window
  globalThis.window = { setTimeout, clearTimeout }
  t.after(() => {
    if (previousWindow === undefined) delete globalThis.window
    else globalThis.window = previousWindow
  })

  const fetchMock = t.mock.method(globalThis, 'fetch')
  for (const packageType of ['DAY_TOUR', 'OVERNIGHT']) {
    const payload = {
      data: [{ id: 'server-id', price: '500.00', applicablePackageTypes: [packageType] }],
    }
    fetchMock.mock.mockImplementation(async (url, options) => {
      assert.equal(
        new URL(url, 'http://localhost').pathname.endsWith('/public/booking-extras'),
        true,
      )
      assert.equal(new URL(url, 'http://localhost').searchParams.get('packageType'), packageType)
      assert.equal(options.body, undefined)
      return Response.json(payload)
    })
    assert.deepEqual(await listBookingExtras(packageType), payload)
  }

  fetchMock.mock.mockImplementation(async () => Response.json({ data: [] }))
  assert.deepEqual(await listBookingExtras('DAY_TOUR'), { data: [] })

  fetchMock.mock.mockImplementation(async () =>
    Response.json({ message: 'Too many attempts' }, { status: 429 }),
  )
  await assert.rejects(listBookingExtras('OVERNIGHT'), {
    status: 429,
    message: 'Too many attempts',
  })
  fetchMock.mock.mockImplementation(async () => {
    throw new TypeError('Network unavailable')
  })
  await assert.rejects(listBookingExtras('DAY_TOUR'), /Network unavailable/)

  const selectedExtras = canonicalSelectedExtras([
    { extraId: 'quantity', quantity: 2 },
    { extraId: 'flat' },
  ])
  const input = { packageId: 'package', startDate: '2026-12-01', guestCount: 2, selectedExtras }
  let quotedSelections
  fetchMock.mock.mockImplementation(async (_url, options) => {
    quotedSelections = JSON.parse(options.body).selectedExtras
    return Response.json({ pricing: { totalAmount: '1500.00' } })
  })
  await quoteReservation(input)
  fetchMock.mock.mockImplementation(async (_url, options) => {
    assert.ok(options.body instanceof FormData)
    assert.deepEqual(JSON.parse(options.body.get('selectedExtras')), quotedSelections)
    assert.equal(options.headers['Content-Type'], undefined)
    assert.equal(options.body.get('quotedTotalAmount'), '1500.00')
    return Response.json({ status: 'PENDING_REVIEW' })
  })
  await submitBookingPaymentRequest({
    ...input,
    quotedTotalAmount: '1500.00',
    file: new Blob(['proof']),
  })
  fetchMock.mock.mockImplementation(async (_url, options) => {
    assert.equal(options.body.get('selectedExtras'), '[]')
    return Response.json({ status: 'PENDING_REVIEW' })
  })
  await submitBookingPaymentRequest({ file: new Blob(['proof']) })
})

test('selection changes and conflict refreshes cannot reuse an old quote', () => {
  const response = { pricing: { totalAmount: '100.00' } }
  const record = { inputKey: 'selection-a', revision: 0, response }
  assert.equal(currentQuote(record, 'selection-a', 0), response)
  assert.equal(currentQuote(record, 'selection-b', 0), null)
  assert.equal(currentQuote(record, 'selection-a', 1), null)
  assert.equal(currentQuote(null, 'selection-a', 0), null)
})

test('identical retries keep keys; extras, quantity, amount, and file changes replace keys', () => {
  const payload = {
    selectedExtras: [{ extraId: 'extra', quantity: 1 }],
    amount: '100.00',
    file: new Blob(['proof']),
  }
  const attempt = getSubmissionAttempt(null, payload)
  assert.equal(getSubmissionAttempt(attempt, { ...payload }), attempt)
  for (const changed of [
    { ...payload, selectedExtras: [] },
    { ...payload, selectedExtras: [{ extraId: 'extra', quantity: 2 }] },
    { ...payload, amount: '200.00' },
    { ...payload, file: new Blob(['different proof']) },
  ])
    assert.notEqual(getSubmissionAttempt(attempt, changed).key, attempt.key)
})

test('selection serialization excludes catalog fields and rejects duplicates and bad quantities', () => {
  assert.deepEqual(canonicalSelectedExtras([{ extraId: 'extra', price: '500.00' }]), [
    { extraId: 'extra' },
  ])
  assert.throws(() => canonicalSelectedExtras([{ extraId: 'a' }, { extraId: 'a' }]))
  for (const quantity of [0, -1, 1.5, 101, '2'])
    assert.throws(() => canonicalSelectedExtras([{ extraId: 'a', quantity }]))
})

test('catalog reconciliation preserves compatible selections and removes stale or invalid ones', () => {
  const catalog = [
    { id: 'flat', pricingMode: 'FLAT', maxQuantity: null },
    { id: 'quantity', pricingMode: 'PER_QUANTITY', maxQuantity: 3 },
  ]
  assert.deepEqual(
    reconcileSelectedExtras(
      [
        { extraId: 'flat', quantity: 2 },
        { extraId: 'quantity', quantity: 3 },
        { extraId: 'retired' },
      ],
      catalog,
    ),
    [{ extraId: 'flat' }, { extraId: 'quantity', quantity: 3 }],
  )
  assert.deepEqual(reconcileSelectedExtras([{ extraId: 'quantity', quantity: 4 }], catalog), [])
})

test('quantity validation requires every selected quantity extra to be valid', () => {
  assert.equal(getExtraQuantityError('1', 3), '')
  assert.equal(getExtraQuantityError('3', 3), '')
  for (const value of ['', '0', '-1', '1.5', 'four'])
    assert.match(getExtraQuantityError(value, 3), /whole quantity/)
  assert.equal(getExtraQuantityError('4', 3), 'Choose no more than 3.')

  const selections = [
    { extraId: 'first', quantity: 1 },
    { extraId: 'second', quantity: 2 },
  ]
  const extras = [
    { id: 'first', pricingMode: 'PER_QUANTITY', maxQuantity: 3 },
    { id: 'second', pricingMode: 'PER_QUANTITY', maxQuantity: 3 },
  ]
  assert.equal(areSelectedExtraQuantitiesValid(selections, extras), true)
  assert.equal(areSelectedExtraQuantitiesValid(selections, extras, { first: '4' }), false)
  assert.equal(
    areSelectedExtraQuantitiesValid(selections, extras, { first: '4', second: '3' }),
    false,
  )
})
