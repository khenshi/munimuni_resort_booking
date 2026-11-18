import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { paymentRequestFixture } from '../fixtures/payment-request.mjs'

// Every public API is intercepted. No real emails, bookings, or change requests.
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
const reference = 'MUNI-A1B2C3D4E5F60708'
const packageId = '00000000-0000-4000-8000-000000000001'
const alternateId = '00000000-0000-4000-8000-000000000002'
const dayId = '00000000-0000-4000-8000-000000000003'
const extraId = '00000000-0000-4000-8000-000000000004'
const flatId = '00000000-0000-4000-8000-000000000005'
const reservation = {
  ...paymentRequestFixture.booking,
  bookingReference: reference,
  bookingType: 'ADVANCE_RESERVATION',
  bookingVersion: 7,
  changeStatus: 'NONE',
  status: 'CONFIRMED',
  package: { ...paymentRequestFixture.booking.package, id: packageId },
  stay: { startDate: '2030-12-01', endDate: '2030-12-02', guestCount: 2, numberOfNights: 1 },
  extras: [{ ...paymentRequestFixture.booking.extras[0], id: extraId }],
  paymentSummary: { state: 'PAID', balanceDue: '0.00', netPaidAmount: '3200.00' },
}
const photoAsset = readdirSync('dist/assets').find(
  (name) => name.startsWith('cliffside-') && name.endsWith('.webp'),
)
const packages = [
  {
    ...reservation.package,
    images: [
      { url: `${origin}/assets/${photoAsset}`, altText: 'Test cottage view', isCover: true },
    ],
  },
  { ...reservation.package, id: alternateId, name: 'Garden overnight' },
  { ...reservation.package, id: dayId, name: 'Beach day', type: 'DAY_TOUR' },
]
const executablePath =
  process.env.CHROME_PATH || [chromium.executablePath(), '/usr/bin/google-chrome'].find(existsSync)
let browser
let scenarios = 0
try {
  browser = await chromium.launch({ executablePath, headless: true })
  async function setup(width = 1366, bookingStatus = 'CONFIRMED') {
    const context = await browser.newContext({ viewport: { width, height: 900 } })
    const page = await context.newPage()
    await page.clock.install({ time: new Date('2026-10-24T04:00:00Z') })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    const state = {
      previews: [],
      submissions: [],
      reads: 0,
      packagePages: [],
      version: 7,
      pending: null,
      modes: [],
      previewModes: [],
      previewTtl: 600000,
      extrasFail: false,
      tokenCount: 0,
      failRefresh: false,
      history: [],
      withdrawals: [],
      historyFail: false,
      withdrawFail: false,
      paymentProofs: [],
    }
    await page.route('**/*', async (route) => {
      const request = route.request()
      const url = new URL(request.url())
      const path = url.pathname
      if (!path.includes('/public/'))
        return url.origin === origin ? route.continue() : route.abort()
      let data
      let status = 200
      const contentType = request.headers()['content-type'] ?? ''
      const body =
        request.postData() && contentType.includes('application/json')
          ? request.postDataJSON()
          : null
      if (
        path.includes('/booking-management/') &&
        !path.endsWith('/otp') &&
        !path.endsWith('/otp/verify')
      )
        assert.match(request.headers().authorization ?? '', /^Bearer [ab]{64}$/)
      if (path.endsWith('/otp/verify')) {
        state.tokenCount++
        data = {
          managementToken: (state.tokenCount === 1 ? 'a' : 'b').repeat(64),
          expiresAt: new Date((await page.evaluate(() => Date.now())) + 900000).toISOString(),
        }
      } else if (path.endsWith('/otp')) data = { message: 'Generic response' }
      else if (path.endsWith('/fee-policy'))
        data = {
          currency: 'PHP',
          bookingChangeFee: '123.45',
          bookingCancellationFee: '500.00',
          approvalRequired: true,
        }
      else if (path.endsWith('/reservations/lookup')) {
        state.reads++
        if (state.failRefresh && state.reads > 1) {
          status = 503
          data = { message: 'Unavailable' }
        } else
          data = {
            ...reservation,
            status: bookingStatus,
            bookingVersion: state.version,
            changeStatus: state.pending ? 'PENDING_REVIEW' : 'NONE',
          }
      } else if (path.endsWith('/occupants/lookup'))
        data = { occupants: [], registeredCount: 0, expectedCount: 2 }
      else if (path.endsWith('/payment-submissions/lookup')) data = { submissions: [] }
      else if (path.endsWith('/packages')) {
        const pageNumber = Number(url.searchParams.get('page'))
        state.packagePages.push(pageNumber)
        data = {
          data: pageNumber === 1 ? packages.slice(0, 2) : packages.slice(2),
          pagination: { page: pageNumber, totalPages: 2 },
        }
      } else if (path.endsWith('/booking-extras')) {
        if (state.extrasFail) {
          state.extrasFail = false
          return route.abort()
        }
        data = {
          data: [
            { ...reservation.extras[0], price: '300.00', maxQuantity: 5 },
            {
              id: flatId,
              name: 'Sun shade',
              pricingMode: 'FLAT',
              price: '50.00',
              maxQuantity: null,
            },
          ],
        }
      } else if (path.endsWith('/preview')) {
        state.previews.push(body)
        const mode = state.previewModes.shift()
        if (mode === 'fields') {
          status = 400
          data = {
            message: 'Check your details',
            errors: [{ path: ['details', 'phone'], message: 'Use a valid contact phone' }],
          }
        } else if (mode === 'unavailable') {
          status = 409
          data = { message: 'No matching units are available' }
        } else if (mode === 'unauthorized') {
          status = 401
          data = { message: 'Expired' }
        } else {
          const details = body.details ?? {}
          const choice = packages.find((item) => item.id === details.packageId)
          const proposal = {
            ...reservation,
            package: choice,
            contact: {
              firstName: details.firstName,
              lastName: details.lastName,
              email: details.email,
              phone: details.phone,
            },
            specialRequests: details.specialRequests,
            stay: {
              startDate: details.startDate,
              endDate: details.endDate ?? details.startDate,
              guestCount: details.guestCount,
            },
            schedule: { checkInTime: '09:00', checkOutTime: '17:00' },
            extras: (details.selectedExtras ?? []).map((extra) => ({
              id: extra.extraId,
              name: extra.extraId === extraId ? 'Picnic basket' : 'Sun shade',
              pricingMode: extra.extraId === extraId ? 'PER_QUANTITY' : 'FLAT',
              quantity: extra.quantity ?? 1,
              unitPrice: '300.00',
              subtotal: '900.00',
            })),
            pricing: { totalAmount: '4812.34', extrasSubtotal: '900.00' },
          }
          data = {
            kind: body.kind,
            previewToken: String(state.previews.length % 10).repeat(64),
            expiresAt: new Date(
              (await page.evaluate(() => Date.now())) + state.previewTtl,
            ).toISOString(),
            bookingVersion: state.version,
            proposal: body.kind === 'CANCELLATION' ? null : proposal,
            feeQuote: {
              version: 2,
              configuredFee: '123.45',
              appliedFee: '123.45',
              refundableBeforeFee: '0.00',
              revisedCharges: '4812.34',
              revisedPayable: '4935.79',
              netRefund: '0.00',
              balanceDue: '1735.79',
              availablePayments: '3200.00',
            },
            balanceDue: '1735.79',
            maximumRefund: body.kind === 'CANCELLATION' ? '3076.55' : '0.00',
            paymentOption: body.kind === 'AMENDMENT' ? body.paymentOption : null,
            acceptedPaymentAmounts: body.kind === 'AMENDMENT' ? [] : null,
            requiredPayment: body.kind === 'AMENDMENT' ? '1735.79' : null,
            paymentShortfall: body.kind === 'AMENDMENT' ? '0.00' : null,
            fullPaymentAmount: body.kind === 'AMENDMENT' ? '1735.79' : null,
            refundTimingOptions: [],
            refundTiming: body.refundTiming ?? null,
            submissionEligibility: {
              canSubmit: true,
              reason: null,
              cutoffAt: null,
              serverNow: new Date(await page.evaluate(() => Date.now())).toISOString(),
            },
          }
        }
      } else if (path.endsWith('/payment-submissions')) {
        assert.match(request.headers().authorization ?? '', /^Bearer [ab]{64}$/)
        state.paymentProofs.push({
          body: request.postData(),
          token: request.headers().authorization,
        })
        data = {
          id: 'payment-proof-1',
          bookingChangeId: path.split('/').at(-2),
          status: 'PENDING',
        }
      } else if (path.endsWith('/withdraw')) {
        state.withdrawals.push(path)
        const item = state.pending
        if (state.withdrawFail) {
          status = 409
          data = { message: 'Already approved' }
        } else {
          item.status = 'WITHDRAWN'
          data = item
          state.history.unshift(item)
          state.pending = null
        }
      } else if (path.endsWith('/requests')) {
        if (request.method() === 'GET') {
          const filter = url.searchParams.get('status')
          const rows = [...(state.pending ? [state.pending] : []), ...state.history]
          const selected = filter ? rows.filter((item) => item.status === filter) : rows
          const number = Number(url.searchParams.get('page') ?? 1)
          const limit = Number(url.searchParams.get('limit') ?? 20)
          if (state.historyFail && !filter) {
            status = 503
            data = { message: 'Unavailable' }
          } else
            data = {
              data: selected.slice((number - 1) * limit, number * limit),
              total: selected.length,
              page: number,
              limit,
            }
        } else {
          state.submissions.push({ body, token: request.headers().authorization })
          const mode = state.modes.shift()
          if (mode === 'stale') {
            state.version++
            status = 409
            data = { message: 'Preview is stale or invalid' }
          } else if (mode === 'unauthorized') {
            status = 401
            data = { message: 'Expired' }
          } else {
            state.pending = {
              id: '00000000-0000-4000-8000-000000000099',
              kind: state.previews.at(-1).kind,
              status: 'PENDING',
              source: 'GUEST',
              bookingVersion: state.version,
              proposal: null,
              feeQuote: { appliedFee: '123.45', netRefund: '3076.55' },
              settlement: null,
              guestReason: body.reason,
              createdAt: '2026-10-24T04:00:00Z',
              decidedAt: null,
              guestMessage: 'We will review your request.',
            }
            if (mode === 'lost') return route.abort()
            status = 201
            data = state.pending
          }
        }
      } else throw new Error(`Unexpected public API ${request.method()} ${path}`)
      await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(data) })
    })
    await page.goto(`${origin}/manage-booking`)
    await page
      .getByRole('textbox', { name: 'Booking or payment-request reference' })
      .fill(reference)
    await page.getByRole('button', { name: 'View status', exact: true }).click()
    const access = page.getByRole('region', {
      name:
        bookingStatus === 'CANCELLED'
          ? 'Verify email for request history'
          : 'Changes & cancellations',
      exact: true,
    })
    const verify = async () => {
      await access.getByRole('button', { name: 'Request email code', exact: true }).click()
      await access.getByLabel('Six-digit email code').fill('012345')
      await access.getByRole('button', { name: 'Verify code', exact: true }).click()
      await access.getByText('Email verified', { exact: true }).waitFor()
    }
    if (bookingStatus === 'CONFIRMED') {
      await verify()
      if (width > 1024) {
        const payments = await page
          .getByRole('heading', { name: 'Payments', exact: true })
          .locator('xpath=ancestor::section[1]')
          .boundingBox()
        const guests = await page
          .getByRole('heading', { name: 'Guest information', exact: true })
          .locator('xpath=ancestor::section[1]')
          .boundingBox()
        assert.ok(
          Math.abs(guests.y - payments.y - payments.height - 16) < 2,
          'A tall management card must not spread payments and guests apart',
        )
      }
    }
    const modal = page.getByRole('region', { name: 'Change your booking', exact: true })
    const open = async () => {
      await access.getByRole('button', { name: 'Request a booking change', exact: true }).click()
      await modal.waitFor()
    }
    const edit = async () => {
      const stay = modal.locator('summary').filter({ hasText: /^Stay/ }).locator('..')
      if ((await stay.getAttribute('open')) === null) await stay.locator('summary').click()
      await modal.getByLabel('Package', { exact: true }).waitFor()
      for (const title of ['Extras', 'Contact']) {
        const section = modal
          .locator('summary')
          .filter({ hasText: new RegExp(`^${title}`) })
          .locator('..')
        if (!((await section.getAttribute('open')) !== null))
          await section.locator('summary').click()
      }
      await modal.getByLabel('Reason for the change').fill('We need a different stay.')
    }
    const review = async () => {
      await modal.getByRole('button', { name: 'Review changes and fees', exact: true }).click()
      await modal.getByRole('heading', { name: 'Review your changes', exact: true }).waitFor()
    }
    const acknowledge = () => modal.getByRole('checkbox', { name: /I have reviewed/ }).check()
    const done = async () => {
      assert.deepEqual(errors, [])
      await context.close()
      scenarios++
    }
    return { page, state, access, modal, verify, open, edit, review, acknowledge, done }
  }

  for (const width of [1366, 375]) {
    const flow = await setup(width)
    const { page, state, modal } = flow
    await flow.open()
    await modal.locator('summary').filter({ hasText: /^Stay/ }).waitFor()
    assert.equal(await modal.getByLabel('Phone', { exact: true }).isVisible(), false)
    await modal.getByRole('img', { name: 'Test cottage view', exact: true }).waitFor()
    await page.waitForFunction(() => {
      const image = document.querySelector('dialog[open] img[alt="Test cottage view"]')
      return image?.complete && image.naturalWidth > 0
    })
    await modal
      .getByRole('img', { name: 'Test cottage view', exact: true })
      .evaluate((image) => image.decode())
    if (process.env.BOOKING_UI_SCREENSHOTS)
      await page.screenshot({ path: `/tmp/customer-amendment-${width}.png` })
    await flow.edit()
    await modal.getByLabel('Phone', { exact: true }).fill('')
    const contactSection = modal
      .getByLabel('Phone', { exact: true })
      .locator('xpath=ancestor::details')
    await contactSection.locator('summary').click()
    await modal.getByRole('button', { name: 'Review changes and fees' }).click()
    await modal.getByLabel('Phone', { exact: true }).waitFor({ state: 'visible' })
    await modal.getByLabel('Phone', { exact: true }).fill('+639181234567')
    assert.deepEqual(state.packagePages, [1, 2])
    assert.match(
      await modal
        .getByRole('checkbox', { name: 'Picnic basket', exact: true })
        .locator('..')
        .innerText(),
      /300\.00[\s\S]*each/,
    )
    assert.match(
      await modal
        .getByRole('checkbox', { name: 'Sun shade', exact: true })
        .locator('..')
        .innerText(),
      /50\.00[\s\S]*one-time/,
    )
    assert.equal(
      await modal.getByRole('checkbox', { name: 'Picnic basket', exact: true }).isChecked(),
      true,
    )
    assert.equal(await modal.getByLabel('Quantity for Picnic basket').inputValue(), '2')
    await modal.getByLabel('Package', { exact: true }).selectOption(alternateId)
    await modal.getByLabel('Check-in date', { exact: true }).fill('2030-12-03')
    await modal.getByLabel('Check-out date', { exact: true }).fill('2030-12-05')
    await modal.getByLabel('Guests', { exact: true }).fill('3')
    await modal.getByLabel('Quantity for Picnic basket').fill('3')
    await modal.getByRole('checkbox', { name: 'Sun shade', exact: true }).check()
    await modal.getByLabel('First name', { exact: true }).fill('Updated')
    await modal.getByLabel('Last name', { exact: true }).fill('Contact')
    await modal.getByLabel('Email', { exact: true }).fill('new@example.com')
    await modal.getByLabel('Phone', { exact: true }).fill('+639181234567')
    await modal
      .getByLabel('Special requests (optional)', { exact: true })
      .fill('A quiet room, please.')
    await flow.review()
    assert.deepEqual(state.previews[0], {
      kind: 'AMENDMENT',
      paymentOption: 'FULL',
      details: {
        packageId: alternateId,
        startDate: '2030-12-03',
        endDate: '2030-12-05',
        guestCount: 3,
        firstName: 'Updated',
        lastName: 'Contact',
        email: 'new@example.com',
        phone: '+639181234567',
        specialRequests: 'A quiet room, please.',
        voucherCode: null,
        selectedExtras: [{ extraId, quantity: 3 }, { extraId: flatId }],
      },
    })
    assert.match(await modal.innerText(), /4,935\.79/)
    assert.match(await modal.innerText(), /1,735\.79/)
    assert.match(await modal.innerText(), /123\.45/)
    assert.equal(
      await modal.getByRole('button', { name: 'Submit for staff approval' }).isDisabled(),
      true,
    )
    assert.ok(
      await page.evaluate(
        () =>
          document.querySelector('dialog').scrollWidth <=
          document.querySelector('dialog').clientWidth,
      ),
    )
    await flow.acknowledge()
    state.modes = ['lost', 'unauthorized', 'success']
    await modal.getByRole('button', { name: 'Submit for staff approval' }).click()
    await modal.getByRole('button', { name: 'Retry same request' }).waitFor()
    await modal.getByRole('button', { name: 'Retry same request' }).click()
    await modal.getByText(/Close this window and verify your email again/).waitFor()
    await modal.getByRole('button', { name: 'Close booking change' }).click()
    await page.clock.fastForward(901000)
    await flow.verify()
    await flow.open()
    await modal.getByRole('button', { name: 'Retry same request' }).click()
    await modal.getByRole('heading', { name: 'Request sent for staff review' }).waitFor()
    assert.equal(state.submissions.length, 3)
    assert.deepEqual(state.submissions[0].body, state.submissions[1].body)
    assert.deepEqual(state.submissions[0].body, state.submissions[2].body)
    assert.match(state.submissions[0].body.idempotencyKey, /^[a-f0-9-]{36}$/)
    assert.equal(state.submissions[2].token, `Bearer ${'b'.repeat(64)}`)
    assert.ok(state.reads > 1, 'Successful mutation refreshes the reservation')
    const storage = await page.evaluate(() =>
      JSON.stringify([{ ...localStorage }, { ...sessionStorage }]),
    )
    assert.equal(storage, '[{},{}]')
    await flow.done()
  }

  {
    const flow = await setup()
    const { state, modal, page } = flow
    state.extrasFail = true
    await flow.open()
    await flow.edit()
    await modal.getByRole('button', { name: 'Retry extras', exact: true }).click()
    await modal.getByLabel('Package', { exact: true }).selectOption(dayId)
    await modal.getByLabel('Visit date', { exact: true }).fill('2030-12-03')
    assert.equal(await modal.getByLabel('Check-out date', { exact: true }).count(), 0)
    state.previewModes = ['fields', 'unavailable']
    await modal.getByRole('button', { name: 'Review changes and fees' }).click()
    await modal.getByText('Use a valid contact phone', { exact: true }).waitFor()
    assert.equal(
      await modal.getByLabel('Phone', { exact: true }).getAttribute('aria-invalid'),
      'true',
    )
    await modal.getByLabel('Phone', { exact: true }).fill('+639181234567')
    await modal.getByRole('button', { name: 'Review changes and fees' }).click()
    await modal.getByRole('alert').filter({ hasText: 'No matching units' }).waitFor()
    state.previewTtl = 2000
    await flow.review()
    assert.equal(Object.hasOwn(state.previews.at(-1).details, 'endDate'), false)
    await flow.acknowledge()
    await page.clock.fastForward(3000)
    assert.equal(
      await modal.getByRole('button', { name: 'Submit for staff approval' }).isDisabled(),
      true,
    )
    await modal.getByRole('button', { name: 'Edit changes' }).click()
    state.previewTtl = 600000
    await flow.review()
    assert.equal(await modal.getByRole('checkbox', { name: /I have reviewed/ }).isChecked(), false)
    await flow.acknowledge()
    state.modes = ['stale']
    await modal.getByRole('button', { name: 'Submit for staff approval' }).click()
    await modal.getByRole('button', { name: 'Reload booking options' }).waitFor()
    await modal.getByRole('button', { name: 'Reload booking options' }).click()
    await flow.edit()
    await flow.review()
    assert.equal(state.version, 8)
    assert.equal(await modal.getByRole('checkbox', { name: /I have reviewed/ }).isChecked(), false)
    await flow.acknowledge()
    state.failRefresh = true
    await modal.getByRole('button', { name: 'Submit for staff approval' }).click()
    await modal.getByRole('heading', { name: 'Request sent for staff review' }).waitFor()
    await modal.getByRole('button', { name: 'Refresh booking', exact: true }).waitFor()
    assert.notEqual(
      state.submissions[0].body.idempotencyKey,
      state.submissions[1].body.idempotencyKey,
    )
    state.failRefresh = false
    await modal.getByRole('button', { name: 'Refresh booking', exact: true }).click()
    await flow.done()
  }

  {
    const flow = await setup(375)
    flow.state.pending = { id: 'pending', status: 'AWAITING_CONTACT', kind: 'REVISION_HOLD' }
    await flow.open()
    await flow.modal.getByText(/A booking request is already in progress/).waitFor()
    assert.equal(
      await flow.modal.getByRole('button', { name: 'Review changes and fees' }).count(),
      0,
    )
    await flow.done()
  }
  {
    const flow = await setup(375)
    const paymentRequest = {
      id: 'change-payment',
      kind: 'AMENDMENT',
      status: 'AWAITING_PAYMENT',
      source: 'GUEST',
      bookingVersion: 7,
      guestReason: 'We need to move our stay.',
      guestMessage: 'Your change was approved. Please complete payment.',
      createdAt: '2026-10-24T04:00:00Z',
      decidedAt: '2026-10-24T05:00:00Z',
      feeQuote: null,
      settlement: null,
      paymentDueAt: '2030-01-10T04:00:00Z',
      paymentRequiredAmount: '1735.79',
      paymentFullAmount: '1735.79',
      paymentOption: 'FULL',
      depositPercentage: null,
    }
    flow.state.history = [paymentRequest]
    const history = flow.page.getByRole('region', { name: 'Requests & refunds' })
    await history.getByRole('button', { name: 'Refresh history' }).click()
    await history
      .getByRole('heading', { name: 'Payment needed for approved change', exact: true })
      .waitFor()
    await history.getByText('Payment deadline:', { exact: false }).waitFor()
    await history.getByLabel('Payment reference', { exact: true }).fill('CHANGE-173579')
    await history.getByLabel('Payment proof image', { exact: true }).setInputFiles({
      name: 'proof.png',
      mimeType: 'image/png',
      buffer: Buffer.from('payment proof'),
    })
    await history.getByRole('button', { name: 'Submit payment proof', exact: true }).click()
    await history.getByText(/Payment proof submitted for staff review/).waitFor()
    await history.getByRole('button', { name: 'Refresh history' }).click()
    await history.getByText(/Payment proof submitted for staff review/).waitFor()
    assert.equal(await history.getByRole('button', { name: 'Submit payment proof' }).count(), 0)
    assert.equal(flow.state.paymentProofs.length, 1)
    assert.match(flow.state.paymentProofs[0].body, /name="amount"[\s\S]*1735\.79/)
    assert.match(flow.state.paymentProofs[0].body, /name="externalReference"[\s\S]*CHANGE-173579/)
    assert.match(flow.state.paymentProofs[0].body, /name="idempotencyKey"/)
    assert.equal(flow.state.paymentProofs[0].token, `Bearer ${'a'.repeat(64)}`)
    await flow.done()
  }
  for (const width of [1366, 375]) {
    const flow = await setup(width)
    const { page, state, access } = flow
    const history = page.getByRole('region', { name: 'Requests & refunds' })
    const modal = page.getByRole('dialog', { name: 'Request cancellation', exact: true })
    await access.getByRole('button', { name: 'Request cancellation', exact: true }).click()
    await modal.getByLabel('Reason for cancellation').fill('Our travel plans changed.')
    await modal.getByRole('button', { name: 'Review cancellation and refund' }).click()
    await modal.getByRole('heading', { name: 'Review cancellation fees and refund' }).waitFor()
    assert.deepEqual(state.previews.at(-1), { kind: 'CANCELLATION' })
    assert.match(await modal.innerText(), /3,076.55/)
    assert.match(await modal.innerText(), /123.45/)
    assert.equal(
      await modal.getByRole('button', { name: 'Submit for staff approval' }).isDisabled(),
      true,
    )
    await modal.getByRole('checkbox', { name: /I have reviewed/ }).check()
    state.modes = ['lost', 'success']
    await modal.getByRole('button', { name: 'Submit for staff approval' }).click()
    await modal.getByRole('button', { name: 'Close cancellation request' }).click()
    assert.equal(
      await access
        .getByRole('button', { name: 'Request a booking change', exact: true })
        .isDisabled(),
      true,
    )
    await access.getByRole('button', { name: 'Request cancellation', exact: true }).click()
    await modal.getByRole('button', { name: 'Retry same request' }).click()
    await modal.getByRole('heading', { name: 'Request sent for staff review' }).waitFor()
    assert.deepEqual(state.submissions[0].body, state.submissions[1].body)
    await modal.getByRole('button', { name: 'Close cancellation request' }).click()
    await history.getByText('Awaiting staff review', { exact: true }).waitFor()
    assert.equal(await page.getByText('CONFIRMED', { exact: true }).first().isVisible(), true)
    await history.getByRole('button', { name: 'Withdraw request', exact: true }).click()
    state.withdrawFail = true
    await history.getByRole('button', { name: 'Confirm withdrawal', exact: true }).click()
    await history.getByRole('alert').waitFor()
    state.withdrawFail = false
    await history.getByRole('button', { name: 'Refresh history' }).click()
    await history.getByText('Awaiting staff review', { exact: true }).waitFor()
    await history.getByRole('button', { name: 'Confirm withdrawal', exact: true }).click()
    await history.getByText('Withdrawn', { exact: true }).waitFor()
    assert.equal(state.withdrawals.length, 2)
    assert.equal(state.pending, null)
    // Known success must not trap the dialog after withdrawal.
    await access.getByRole('button', { name: 'Request cancellation', exact: true }).click()
    await modal.getByLabel('Reason for cancellation').waitFor()
    await modal.getByRole('button', { name: 'Close cancellation request' }).click()
    state.history = Array.from({ length: 101 }, (_, index) => ({
      id: `history-${index}`,
      kind: index % 2 ? 'CANCELLATION' : 'AMENDMENT',
      status: index === 0 ? 'AWAITING_CONTACT' : 'APPROVED',
      source: 'STAFF',
      bookingVersion: 6,
      guestReason: null,
      guestMessage: 'Customer-safe update',
      createdAt: '2026-10-23T04:00:00Z',
      decidedAt: '2026-10-24T04:00:00Z',
      proposal: null,
      feeQuote: null,
      internalReason: 'PRIVATE STAFF NOTE',
      actorUserId: 'PRIVATE ACTOR',
      waiverReason: 'PRIVATE WAIVER',
      settlement: {
        agreedAmount: '3000.12',
        retainedFee: '123.45',
        refundedAmount: '2000.01',
        remainingAmount: '1000.11',
      },
    }))
    await history.getByRole('button', { name: 'Refresh history' }).click()
    await history.getByText('Page 1 of 11', { exact: true }).waitFor()
    assert.equal(
      await history.getByRole('button', { name: 'Withdraw request', exact: true }).count(),
      0,
    )
    assert.match(await history.innerText(), /3,000.12/)
    assert.match(await history.innerText(), /1,000.11/)
    assert.equal((await page.locator('body').innerText()).includes('PRIVATE STAFF'), false)
    const receipt = page.getByRole('article', {
      name: 'Printable booking record',
      includeHidden: true,
    })
    assert.equal(
      await receipt
        .locator('h3')
        .filter({ hasText: /Approved|contact the resort/ })
        .count(),
      101,
    )
    assert.match(await receipt.innerText(), /Still to refund/)
    await history.getByRole('button', { name: 'Next', exact: true }).click()
    await history.getByText('Page 2 of 11', { exact: true }).waitFor()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    state.historyFail = true
    await history.getByRole('button', { name: 'Refresh history' }).click()
    await history.getByRole('alert').waitFor()
    assert.match(await receipt.innerText(), /Refund agreement details are unavailable/)
    await page.clock.fastForward(901000)
    await access.getByRole('button', { name: 'Request email code', exact: true }).waitFor()
    await history.getByText(/Verify your email in the booking management panel/).waitFor()
    await flow.done()
  }
  {
    const flow = await setup(375, 'CANCELLED')
    const history = flow.page.getByRole('region', { name: 'Requests & refunds' })
    await history.getByText(/Verify your email in the booking management panel/).waitFor()
    assert.match(
      await flow.page
        .getByRole('article', { name: 'Printable booking record', includeHidden: true })
        .innerText(),
      /Refund agreement details are unavailable/,
    )
    flow.state.history = [
      {
        id: 'approved-cancellation',
        kind: 'CANCELLATION',
        status: 'APPROVED',
        source: 'GUEST',
        bookingVersion: 7,
        guestReason: null,
        guestMessage: 'Your cancellation was approved.',
        createdAt: '2026-10-24T04:00:00Z',
        decidedAt: '2026-10-24T05:00:00Z',
        settlement: {
          agreedAmount: '3000.00',
          retainedFee: '100.00',
          refundedAmount: '2000.00',
          remainingAmount: '1000.00',
        },
      },
    ]
    await flow.verify()
    await history.getByText('Your cancellation was approved.').waitFor()
    await history.getByText('Still to refund', { exact: true }).waitFor()
    assert.equal(
      await flow.access.getByRole('button', { name: 'Request cancellation', exact: true }).count(),
      0,
    )
    await flow.done()
  }
  process.stdout.write(
    `Passed ${scenarios} booking-management browser scenarios: full editor, exact backend money, acknowledgement, uncertain retries through re-verification/expiry, day tours, extras retry, field errors, availability, stale previews/conflicts, refresh recovery pending-request blocking, cancellation-only previews, withdrawal conflicts, 101-record history, guest-safe messages, settlement amounts, print, failed-history clearing and closed-booking limitations.\n`,
  )
} finally {
  await browser?.close()
  await new Promise((resolve) => server.httpServer.close(resolve))
}
