import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

const cacheDir = mkdtempSync(join(tmpdir(), 'munimuni-details-test-'))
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
const { default: Header } = await server.ssrLoadModule(
  '/src/components/packages/details/PackageOfferDetailsCard.jsx',
)
const { default: Editor } = await server.ssrLoadModule(
  '/src/components/packages/details/PackageOfferDateEditor.jsx',
)
const { default: Inclusions } = await server.ssrLoadModule(
  '/src/components/packages/details/PackageOfferDetailsList.jsx',
)
const { default: Calendar } = await server.ssrLoadModule(
  '/src/components/packages/details/OvernightAvailabilityCalendar.jsx',
)
const { isValidISODate } = await server.ssrLoadModule('/src/features/offers/utils/availability.js')

function render(Component, props) {
  return renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Component, props)))
}

test('compact details header preserves package capacity, included guests, and accommodation requirements', () => {
  const markup = render(Header, {
    headingId: 'package-heading',
    detail: {
      title: 'Island stay',
      subtitle: 'Two rooms for a family visit',
      type: 'OVERNIGHT',
      maxGuests: 8,
      includedGuests: 6,
      requirements: [{ quantity: 2, accommodationType: { name: 'Family room' } }],
    },
  })
  for (const text of [
    'Island stay',
    'Two rooms for a family visit',
    'Up to 8 guests',
    'Rate includes 6 guests',
    '2 × Family room',
  ]) {
    assert.ok(markup.includes(text))
  }
  assert.match(markup, /<h1[^>]*id="package-heading"/)
})

test('day-tour booking panel retains catalog pricing, guest validation, and blocked booking before availability', () => {
  const markup = render(Editor, {
    packageType: 'DAY_TOUR',
    offerPriceInfo: '₱250.00–₱300.00 / guest',
    maxGuests: 8,
    initialCheckInDate: '2027-11-20',
    initialGuests: '9',
  })
  assert.ok(markup.includes('₱250.00–₱300.00 / guest'))
  assert.ok(markup.includes('Visit date'))
  assert.ok(markup.includes('Day visit only'))
  assert.ok(markup.includes('value="2027-11-20"'))
  assert.ok(markup.includes('aria-invalid="true"'))
  assert.ok(markup.includes('Reduce the group to 8 guests or fewer.'))
  assert.match(markup, /<button[^>]*disabled=""[^>]*>Book now<\/button>/)
})

test('inclusions retain server-provided labels and values with a single section heading', () => {
  const markup = render(Inclusions, {
    details: ['Inclusions: Pool access', 'Meals — Breakfast for six', 'Two family rooms'],
  })
  for (const text of ['Pool access', 'Meals', 'Breakfast for six', 'Two family rooms']) {
    assert.ok(markup.includes(text))
  }
  assert.equal((markup.match(/<li /g) ?? []).length, 3)
  assert.equal(render(Inclusions, { details: [] }), '')
})

test('one overnight picker displays both endpoints across a month boundary', () => {
  const markup = render(Calendar, {
    checkInDate: '2027-11-29',
    checkOutDate: '2027-12-02',
    onChange: () => {},
  })
  assert.ok(markup.includes('Choose check-in and check-out dates'))
  assert.ok(markup.includes('Check-in'))
  assert.ok(markup.includes('Check-out'))
  assert.ok(markup.includes('Dec 2, 2027'))
  assert.match(markup, /data-date="2027-11-29"[^>]*aria-pressed="true"/)
})

test('incomplete or non-increasing stays cannot start an availability check or booking', () => {
  for (const checkout of ['', '2027-11-20', '2027-11-19']) {
    const markup = render(Editor, {
      packageType: 'OVERNIGHT',
      packageSlug: 'family-stay',
      initialCheckInDate: '2027-11-20',
      initialCheckOutDate: checkout,
    })
    assert.ok(markup.includes('Choose a check-out date after check-in.'))
    assert.ok(!markup.includes('Checking availability...'))
    assert.ok(!markup.includes('id="offer-details-checkout"'))
    assert.match(markup, /<button[^>]*disabled=""[^>]*>Book now<\/button>/)
  }
})

test('date validation rejects rolled-over or malformed query dates', () => {
  assert.equal(isValidISODate('2028-02-29'), true)
  assert.equal(isValidISODate('2027-02-29'), false)
  assert.equal(isValidISODate('2027-13-01'), false)
  assert.equal(isValidISODate('not-a-date'), false)
  assert.equal(isValidISODate(''), false)
  assert.doesNotThrow(() =>
    render(Calendar, { checkInDate: 'invalid', checkOutDate: '', onChange: () => {} }),
  )
})
