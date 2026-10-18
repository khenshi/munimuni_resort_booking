import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

const cacheDir = mkdtempSync(join(tmpdir(), 'munimuni-calendar-test-'))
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
const { getTodayISODate, getStayDateError, addDaysToISODate } = await server.ssrLoadModule(
  '/src/features/offers/utils/availability.js',
)
const { default: Calendar } = await server.ssrLoadModule(
  '/src/components/packages/details/OvernightAvailabilityCalendar.jsx',
)
const { default: GuestCounter } = await server.ssrLoadModule(
  '/src/components/shared/inputs/GuestCounter.jsx',
)
const { default: Editor } = await server.ssrLoadModule(
  '/src/components/packages/details/PackageOfferDateEditor.jsx',
)
const { OccupantsPanel } = await server.ssrLoadModule('/src/pages/booking/ManageBookingPage.jsx')
const { readStoredFilters, refreshExpiredSearchDates } = await server.ssrLoadModule(
  '/src/components/packages/packages-list-page/state/use-packages-offer-filters.js',
)
const render = (Component, props) =>
  renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Component, props)))

test('today changes at Manila midnight rather than browser-local midnight', () => {
  assert.equal(getTodayISODate(new Date('2026-10-16T15:59:59Z')), '2026-10-16')
  assert.equal(getTodayISODate(new Date('2026-10-16T16:00:00Z')), '2026-10-17')
})

test('returning visitors get current dates for expired saved searches, preserving other preferences', () => {
  const preferences = { sortBy: 'price-asc', paxValue: '4' }
  const saved = Object.fromEntries(
    ['all', 'overnight', 'daytour'].map((tab) => [
      tab,
      { ...preferences, checkInDate: '2026-10-17', checkOutDate: '2026-10-21' },
    ]),
  )
  const refreshed = refreshExpiredSearchDates(saved, '2026-10-18')
  for (const tab of ['all', 'overnight', 'daytour']) {
    assert.deepEqual(refreshed[tab], {
      ...preferences,
      checkInDate: '2026-10-18',
      checkOutDate: tab === 'daytour' ? '2026-10-18' : '2026-10-19',
    })
  }
  assert.equal(saved.overnight.checkInDate, '2026-10-17')
  const future = {
    overnight: { ...preferences, checkInDate: '2026-11-01', checkOutDate: '2026-11-05' },
  }
  assert.deepEqual(refreshExpiredSearchDates(future, '2026-10-18'), future)
  assert.equal(refreshExpiredSearchDates({ all: {} }, '2026-10-18').all.checkInDate, '')
})

test('stored malformed or non-increasing ranges reset, while today and valid day tours remain', () => {
  for (const [checkInDate, checkOutDate] of [
    ['invalid', '2026-11-01'],
    ['2026-10-20', '2026-10-19'],
    ['2026-10-20', '2026-10-20'],
    ['2026-10-20', '2026-02-30'],
  ]) {
    const result = refreshExpiredSearchDates(
      { overnight: { checkInDate, checkOutDate } },
      '2026-10-18',
    )
    assert.equal(result.overnight.checkInDate, '2026-10-18')
    assert.equal(result.overnight.checkOutDate, '2026-10-19')
  }
  const sameDay = { checkInDate: '2026-10-18', checkOutDate: '2026-10-18' }
  assert.equal(
    refreshExpiredSearchDates({ daytour: sameDay }, '2026-10-18').daytour.checkOutDate,
    '2026-10-18',
  )
  assert.equal(
    refreshExpiredSearchDates(
      { overnight: { ...sameDay, checkOutDate: '2026-10-19' } },
      '2026-10-18',
    ).overnight.checkInDate,
    '2026-10-18',
  )
})

test('storage restoration refreshes dates before use and keeps explicit URL dates subject to validation', () => {
  const originalWindow = globalThis.window
  try {
    globalThis.window = {
      localStorage: {
        getItem: () =>
          JSON.stringify({
            overnight: { checkInDate: '2026-10-17', checkOutDate: '2026-10-18', paxValue: '3' },
          }),
      },
      location: { search: '' },
    }
    assert.equal(readStoredFilters('2026-10-18').overnight.checkInDate, '2026-10-18')
    globalThis.window.location.search = '?checkIn=2026-10-16&checkOut=2026-10-17&guests=2'
    assert.equal(readStoredFilters('2026-10-18').overnight.checkInDate, '2026-10-16')
    globalThis.window.localStorage.getItem = () => {
      throw new Error('Storage blocked')
    }
    globalThis.window.location.search = ''
    assert.deepEqual(readStoredFilters('2026-10-18'), {})
  } finally {
    if (originalWindow === undefined) delete globalThis.window
    else globalThis.window = originalWindow
  }
})

test('date-only arithmetic handles leap days, year changes, invalid dates and timezone transitions', () => {
  assert.equal(addDaysToISODate('2028-02-28', 1), '2028-02-29')
  assert.equal(addDaysToISODate('2027-02-28', 1), '2027-03-01')
  assert.equal(addDaysToISODate('2026-12-31', 1), '2027-01-01')
  assert.equal(addDaysToISODate('2026-11-01', -1), '2026-10-31')
  assert.equal(addDaysToISODate('2027-02-29', 1), '')
  assert.equal(addDaysToISODate('invalid', 1), '')
  assert.equal(addDaysToISODate('9999-12-31', 1), '')
  assert.equal(addDaysToISODate('2026-01-01', Number.MAX_SAFE_INTEGER), '')
  const previous = process.env.TZ
  try {
    for (const timezone of ['America/New_York', 'Pacific/Apia', 'Asia/Manila']) {
      process.env.TZ = timezone
      assert.equal(addDaysToISODate('2011-12-29', 1), '2011-12-30')
      assert.equal(addDaysToISODate('2027-03-13', 2), '2027-03-15')
    }
  } finally {
    if (previous === undefined) delete process.env.TZ
    else process.env.TZ = previous
  }
})

test('booking dates reject past, malformed, same-day and reversed overnight ranges but permit today and day tours', () => {
  const base = {
    checkInDate: '2026-10-16',
    checkOutDate: '2026-10-17',
    today: '2026-10-16',
    isOvernight: true,
  }
  assert.equal(getStayDateError(base), '')
  assert.match(getStayDateError({ ...base, checkInDate: '2026-10-15' }), /past/)
  for (const date of ['', 'not-a-date', '2026-02-30'])
    assert.ok(getStayDateError({ ...base, checkInDate: date }))
  for (const date of ['', '2026-10-16', '2026-10-15', 'invalid'])
    assert.match(getStayDateError({ ...base, checkOutDate: date }), /check-out/)
  assert.equal(
    getStayDateError({ ...base, isOvernight: false, checkOutDate: base.checkInDate }),
    '',
  )
})

test('past and malformed deep-link dates cannot enable the offer booking action', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-10-16T04:00:00Z') })
  for (const packageType of ['DAY_TOUR', 'OVERNIGHT'])
    for (const initialCheckInDate of ['2026-10-15', '2026-02-30', 'invalid']) {
      const html = render(Editor, {
        packageType,
        packageSlug: 'family-stay',
        initialCheckInDate,
        initialCheckOutDate: '2026-10-20',
        initialGuests: '2',
      })
      assert.match(html, /<button[^>]*disabled=""[^>]*>Book now<\/button>/)
      assert.doesNotMatch(html, /Checking availability\.\.\./)
    }
})

test('calendar opens the current month for old links and disables every past date', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-10-16T04:00:00Z') })
  const html = render(Calendar, {
    checkInDate: '2025-01-01',
    checkOutDate: '2025-01-02',
    onChange: () => {},
  })
  assert.match(html, /October 2026/)
  assert.match(html, /<button[^>]*disabled=""[^>]*aria-label="Previous month"/)
  const dates = [...html.matchAll(/<button([^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*)>/g)]
  assert.ok(dates.length >= 28)
  for (const [, attrs, date] of dates) if (date < '2026-10-16') assert.match(attrs, /disabled=""/)
  assert.doesNotMatch(dates.find(([, , date]) => date === '2026-10-16')[1], /disabled=""/)
})

test('guest counter keeps typing editable and clamps step buttons at allowed limits', () => {
  const changes = []
  const component = GuestCounter({
    id: 'guests',
    value: '2',
    min: 1,
    max: 8,
    onChange: (v) => changes.push(v),
  })
  const [minus, input, plus] = component.props.children
  minus.props.onClick()
  plus.props.onClick()
  input.props.onChange({ target: { value: '' } })
  input.props.onChange({ target: { value: '9' } })
  assert.deepEqual(changes, ['1', '3', '', '9'])
  assert.equal(
    GuestCounter({ value: '1', onChange: () => {} }).props.children[0].props.disabled,
    true,
  )
  assert.equal(
    GuestCounter({ value: '8', max: 8, onChange: () => {} }).props.children[2].props.disabled,
    true,
  )
  const invalid = GuestCounter({ value: '9', max: 8, onChange: (v) => changes.push(v) })
  assert.equal(invalid.props.children[1].props['aria-invalid'], true)
  invalid.props.children[0].props.onClick()
  assert.equal(changes.at(-1), '8')
  const empty = GuestCounter({ value: '', onChange: (v) => changes.push(v) })
  empty.props.children[2].props.onClick()
  assert.equal(changes.at(-1), '1')
})

test('birth-date calendar allows historical dates but has a current-day upper bound', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-10-16T04:00:00Z') })
  const html = render(OccupantsPanel, {
    credentials: { email: 'guest@example.com' },
    reservation: { status: 'CONFIRMED', stay: { guestCount: 1 } },
    registration: {
      registeredCount: 1,
      expectedCount: 1,
      occupants: [
        { firstName: 'Sample', lastName: 'Guest', category: 'ADULT', dateOfBirth: '1990-01-01' },
      ],
    },
  })
  assert.match(html, /type="date"[^>]*max="2026-10-16"/)
  assert.match(html, /value="1990-01-01"/)
})

test('direct booking defaults to one guest without silently replacing an explicit invalid count', async () => {
  const { createInitialBookingFormData } = await server.ssrLoadModule(
    '/src/components/booking/utils/booking-form-utils.js',
  )
  assert.equal(
    createInitialBookingFormData({ prefilledGuests: '', stayTab: 'daytour' }).guests,
    '1',
  )
  assert.equal(
    createInitialBookingFormData({ prefilledGuests: '0', stayTab: 'daytour' }).guests,
    '0',
  )
})

test('quote errors offer a retry without changing dates, guests or extras', async () => {
  const { default: Flow } = await server.ssrLoadModule(
    '/src/components/booking/sections/BookingPageFlow.jsx',
  )
  const html = render(Flow, {
    pageHeading: 'Book Your Stay',
    step: 1,
    selectedOffer: { title: 'Test stay', type: 'DAY_TOUR' },
    formData: { checkInDate: '2027-11-20', guests: '2' },
    quoteError: 'Temporary quote error',
    guestInfoErrors: {},
    bookingExtras: [],
    isLoadingOffer: false,
  })
  assert.match(html, /Retry availability &amp; price/)
  assert.match(html, /value="2027-11-20"/)
  assert.match(html, /value="2"/)
})
