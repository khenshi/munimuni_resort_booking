import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkoutHoldFixture } from '../fixtures/checkout-hold.mjs'
import { paymentRequestFixture } from '../fixtures/payment-request.mjs'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  headless: true,
  args: ['--no-sandbox'],
})
const packageId = '00000000-0000-4000-8000-000000000001'
const bookingURL = `${process.env.CHECKOUT_APP_URL || 'http://localhost:5173'}/booking?offerType=overnight&offerId=family-overnight-escape&checkInDate=2026-12-01&checkOutDate=2026-12-02&guests=2`
const proof = {
  name: 'receipt.png',
  mimeType: 'image/png',
  buffer: Buffer.from('synthetic receipt fixture'),
}
async function scenario({
  daytour = false,
  loseProof = false,
  loseStart = false,
  rejectCode = null,
  storageBlocked = false,
  paymentOption = 'DOWNPAYMENT',
  expiryTest = false,
  missingHoldTest = false,
} = {}) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 } })
  const page = await context.newPage()
  const checkPaymentAccounts =
    !daytour &&
    !loseProof &&
    !loseStart &&
    !storageBlocked &&
    !expiryTest &&
    !missingHoldTest &&
    paymentOption === 'DOWNPAYMENT'
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  const state = {
    hold: null,
    starts: [],
    proofs: [],
    reads: 0,
    failRead: false,
    loseProof,
    loseStart,
    request: null,
    failAccounts: checkPaymentAccounts,
    qrReads: 0,
  }
  if (storageBlocked)
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new Error('Storage blocked')
      }
    })
  await page.route('**/*', async (route) => {
    const request = route.request(),
      path = new URL(request.url()).pathname,
      method = request.method()
    if (path.endsWith('/fixture-broken-qr.png')) {
      state.qrReads++
      return state.qrReads === 1
        ? route.fulfill({
            status: 404,
            body: 'Missing QR',
            headers: { 'Cache-Control': 'no-store' },
          })
        : route.fulfill({
            contentType: 'image/png',
            body: Buffer.from(
              'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jp1sAAAAASUVORK5CYII=',
              'base64',
            ),
          })
    }
    if (!path.includes('/public/')) return route.continue()
    const json = (body, status = 200) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })
    if (method === 'OPTIONS') return route.fulfill({ status: 204 })
    if (path.endsWith('/public/packages/family-overnight-escape'))
      return json({
        id: packageId,
        slug: 'family-overnight-escape',
        name: 'Family Overnight Escape',
        type: daytour ? 'DAY_TOUR' : 'OVERNIGHT',
        pricingMode: 'FIXED',
        basePrice: '3200.00',
        maxGuests: 8,
        includedGuests: 2,
        images: [],
        requirements: [],
        inclusions: [],
      })
    if (path.endsWith('/public/booking-extras')) return json({ data: [] })
    if (path.endsWith('/public/payment-accounts')) {
      if (state.failAccounts) {
        state.failAccounts = false
        return json({ message: 'Fixture account loading failure' }, 503)
      }
      return json({
        data: [
          {
            id: 'test-account',
            method: 'BANK_TRANSFER',
            institution: 'Fixture Bank',
            accountName: 'Test resort',
            accountNumber: 'TEST ONLY',
            instructions: 'Synthetic test account; do not pay.',
          },
          {
            id: 'test-wallet',
            method: 'E_WALLET',
            institution: 'Fixture Wallet',
            accountName: 'Test wallet recipient',
            accountNumber: 'WALLET TEST ONLY',
            instructions: 'Synthetic wallet account; do not pay.',
            qr: { url: `${new URL(bookingURL).origin}/fixture-broken-qr.png` },
          },
        ],
      })
    }
    if (path.endsWith('/public/reservations/quote')) {
      const input = request.postDataJSON()
      return json({
        ...checkoutHoldFixture().booking,
        stay: {
          startDate: input.startDate,
          endDate: input.endDate,
          guestCount: input.guestCount,
          numberOfNights: daytour ? 0 : 1,
        },
        availability: { available: true },
        payment: {
          fullAmount: '3200.00',
          requiredAmount: '1600.00',
          fullPaymentRequired: false,
          downpaymentPercentage: 50,
        },
      })
    }
    if (path.endsWith('/public/checkout-holds')) {
      const input = request.postDataJSON()
      state.starts.push(input)
      assert.equal(input.quotedTotalAmount, undefined)
      assert.equal(input.externalReference, undefined)
      if (state.hold?.status === 'EXPIRED') state.hold = null
      if (!state.hold)
        state.hold = checkoutHoldFixture({
          paymentOption: input.paymentOption,
          requiredInitialAmount: input.paymentOption === 'FULL' ? '3200.00' : '1600.00',
          booking: {
            ...checkoutHoldFixture().booking,
            package: {
              ...checkoutHoldFixture().booking.package,
              type: daytour ? 'DAY_TOUR' : 'OVERNIGHT',
            },
            contact: {
              firstName: input.firstName,
              lastName: input.lastName,
              email: input.email,
              phone: input.phone,
            },
            stay: {
              startDate: input.startDate,
              endDate: input.endDate || input.startDate,
              guestCount: input.guestCount,
              numberOfNights: daytour ? 0 : 1,
            },
            extras: [],
          },
        })
      if (state.loseStart) {
        state.loseStart = false
        return route.abort()
      }
      return json(state.hold, 201)
    }
    if (path.includes('/public/checkout-holds/')) {
      state.reads++
      if (state.missing) return json({ message: 'Checkout hold not found' }, 404)
      if (state.failRead) {
        state.failRead = false
        return json({ message: 'Fixture read failure' }, 503)
      }
      return json(state.hold)
    }
    if (path.endsWith('/public/booking-payment-requests/lookup')) return json(state.request)
    if (path.endsWith('/public/booking-payment-requests')) {
      if (state.invalidRetry) {
        state.invalidRetry = false
        return json(
          {
            message: 'Retry receipt could not be read',
            errors: [{ path: ['file'], message: 'Choose the original receipt' }],
          },
          400,
        )
      }
      state.proofs.push(request.postDataBuffer().toString())
      assert.match(state.proofs.at(-1), /name="holdReference"/)
      assert.doesNotMatch(
        state.proofs.at(-1),
        /name="(?:selectedExtras|packageId|quotedTotalAmount|paymentOption|email)"/,
      )
      state.request = {
        ...paymentRequestFixture,
        booking: state.hold.booking,
        paymentOption: state.hold.paymentOption,
        requiredInitialAmount: state.hold.requiredInitialAmount,
        amount: state.hold.requiredInitialAmount,
        status: rejectCode ? 'REJECTED' : 'PENDING_REVIEW',
        rejectionCode: rejectCode,
      }
      state.hold = { ...state.hold, status: 'CONVERTED', inventoryHeld: false }
      if (state.loseProof) {
        state.loseProof = false
        return route.abort()
      }
      return json(state.request, 201)
    }
    if (method !== 'GET') throw new Error('Unexpected mutation blocked: ' + path)
    return json({ data: [] })
  })
  await page.goto(
    daytour
      ? bookingURL
          .replace('offerType=overnight', 'offerType=daytour')
          .replace('&checkOutDate=2026-12-02', '')
      : bookingURL,
  )
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await page.getByRole('button', { name: 'Skip to guest details' }).click()
  for (const [id, value] of [
    ['firstName', 'Test'],
    ['lastName', 'Guest'],
    ['email', 'test@example.com'],
    ['phone', '+639171234567'],
  ])
    await page.locator('#' + id).fill(value)
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  assert.equal(state.starts.length, 0)
  assert.equal(await page.locator('#paymentProof').count(), 0)
  assert.equal(await page.getByText('Fixture Bank', { exact: true }).count(), 0)
  await page.locator('[name=paymentOption][value=' + paymentOption + ']').check()
  await page.getByRole('button', { name: 'Proceed to payment' }).evaluate((button) => {
    button.click()
    button.click()
  })
  if (loseStart) {
    await page.getByText('Unable to reach the resort.', { exact: false }).waitFor()
    await page.getByRole('button', { name: 'Proceed to payment' }).click()
    assert.equal(state.starts[0].idempotencyKey, state.starts[1].idempotencyKey)
  }
  await page.locator('[role=timer]').waitFor()
  if (checkPaymentAccounts) {
    await page.getByRole('button', { name: 'Retry payment instructions' }).click()
    await page.getByRole('radio', { name: 'Fixture Bank', exact: true }).waitFor()
    assert.equal(await page.getByText('WALLET TEST ONLY', { exact: true }).count(), 0)
    await page.getByText('Fixture Wallet', { exact: true }).click()
    await page.getByText('WALLET TEST ONLY', { exact: true }).waitFor()
    await page.getByText('WALLET TEST ONLY', { exact: true }).scrollIntoViewIfNeeded()
    await page.getByText('QR unavailable. Use the account details.', { exact: true }).waitFor()
    await page.getByRole('button', { name: 'Retry QR code' }).click()
    await page.getByRole('img', { name: 'Fixture Wallet payment QR code' }).waitFor()
    await page.waitForFunction(() => {
      const image = document.querySelector('img[alt="Fixture Wallet payment QR code"]')
      return image?.complete && image.naturalWidth > 0
    })
    assert.ok(state.qrReads >= 2)
    await page.getByRole('radio', { name: 'Fixture Wallet', exact: true }).focus()
    await page.keyboard.press('ArrowLeft')
    await page.getByText('TEST ONLY', { exact: true }).waitFor()
    assert.equal(
      await page.getByRole('radio', { name: 'Fixture Bank', exact: true }).isChecked(),
      true,
    )
    assert.equal(await page.getByText('WALLET TEST ONLY', { exact: true }).count(), 0)
  }
  assert.equal(state.starts.length, loseStart ? 2 : 1)
  assert.equal(await page.getByRole('button', { name: 'Previous', exact: true }).isDisabled(), true)
  assert.equal(await page.locator('[name=paymentOption]').count(), 0)
  if (daytour) assert.equal(state.starts[0].endDate, undefined)
  if (storageBlocked) {
    await page
      .getByText('Your browser blocked checkout recovery storage.', { exact: false })
      .waitFor()
  } else {
    await page.reload()
    await page.locator('[role=timer]').waitFor()
    assert.equal(state.starts.length, loseStart ? 2 : 1)
    assert.equal(await page.locator('#paymentProof').inputValue(), '')
    const stored = await page.evaluate(() => sessionStorage.getItem('resortCheckoutRecoveryV1'))
    assert.doesNotMatch(stored, /test@example|Test|receipt|externalReference/)
  }
  if (missingHoldTest) {
    state.missing = true
    await page.reload()
    await page.getByRole('button', { name: 'Review booking again', exact: true }).waitFor()
    assert.equal(state.starts.length, 1)
    await page.getByRole('button', { name: 'Review booking again', exact: true }).click()
    await page.getByRole('heading', { name: 'Dates & guests' }).waitFor()
    assert.equal(
      await page.evaluate(() => sessionStorage.getItem('resortCheckoutRecoveryV1')),
      null,
    )
    console.log('PASS missing hold recovery requires explicit review and clears stale recovery')
    await context.close()
    return
  }
  if (!daytour && !loseProof && !loseStart && !storageBlocked && !expiryTest) {
    await page.locator('form').screenshot({ path: join(tmpdir(), 'munimuni-hold-desktop.png') })
    await page.setViewportSize({ width: 375, height: 812 })
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
    )
    await page.locator('form').screenshot({ path: join(tmpdir(), 'munimuni-hold-mobile.png') })
    await page.setViewportSize({ width: 1366, height: 900 })
  }
  if (expiryTest) {
    state.hold = {
      ...state.hold,
      status: 'EXPIRED',
      inventoryHeld: false,
      expiresAt: new Date(Date.now() - 1000).toISOString(),
    }
    await page.getByRole('button', { name: 'Refresh payment window' }).click()
    await page.getByText('Payment window ended', { exact: true }).waitFor()
    assert.equal(await page.locator('#paymentProof').count(), 0)
    assert.equal(
      await page.getByRole('button', { name: 'Submit payment for review' }).isDisabled(),
      true,
    )
    assert.equal(state.starts.length, 1)
    await page.getByRole('button', { name: 'Review booking & start again' }).click()
    await page.getByRole('heading', { name: 'Dates & guests' }).waitFor()
    assert.equal(
      await page.evaluate(() => sessionStorage.getItem('resortCheckoutRecoveryV1')),
      null,
    )
    await page.getByRole('button', { name: 'Continue', exact: true }).click()
    await page.getByRole('button', { name: 'Skip to guest details' }).click()
    await page.getByRole('button', { name: 'Continue', exact: true }).click()
    await page.getByRole('button', { name: 'Proceed to payment' }).click()
    await page.locator('[role=timer]').waitFor()
    assert.equal(state.starts.length, 2)
    assert.notEqual(state.starts[0].idempotencyKey, state.starts[1].idempotencyKey)
    assert.equal(state.proofs.length, 0)
    console.log(
      'PASS expiry blocks proof, retains review fields and requires explicit new checkout',
    )
    await context.close()
    return
  }
  await page.locator('#externalReference').fill('TEST-TRANSFER')
  await page.locator('#paymentProof').setInputFiles(proof)
  await page.locator('#termsAccepted').check()
  state.failRead = true
  await page.getByRole('button', { name: 'Submit payment for review' }).click()
  await page.getByText('The resort service is temporarily unavailable.', { exact: false }).waitFor()
  assert.equal(state.proofs.length, 0)
  await page.getByRole('button', { name: 'Refresh payment window' }).click()
  await page.getByRole('button', { name: 'Submit payment for review' }).evaluate((button) => {
    button.click()
    button.click()
  })
  if (loseProof) {
    await page.getByRole('button', { name: 'Retry previous submission' }).waitFor()
    const previousKey = await page.evaluate(
      () => JSON.parse(sessionStorage.getItem('resortCheckoutRecoveryV1')).proofKey,
    )
    await page.reload()
    await page.getByText('Payment submission recorded', { exact: true }).waitFor()
    await page.locator('#externalReference').fill('TEST-TRANSFER')
    await page.locator('#paymentProof').setInputFiles(proof)
    await page.locator('#termsAccepted').check()
    state.invalidRetry = true
    await page.getByRole('button', { name: 'Retry previous submission' }).click()
    await page.getByText('Choose the original receipt', { exact: true }).waitFor()
    assert.equal(
      await page.evaluate(
        () => JSON.parse(sessionStorage.getItem('resortCheckoutRecoveryV1')).proofKey,
      ),
      previousKey,
    )
    await page.locator('#paymentProof').setInputFiles(proof)
    await page.getByRole('button', { name: 'Retry previous submission' }).click()
    assert.ok(state.proofs[0].includes(previousKey))
  }
  await page.waitForURL('**/booking-confirmation')
  assert.equal(state.proofs.length, loseProof ? 2 : 1)
  if (loseProof) {
    const keys = state.proofs.map((body) => /name="idempotencyKey"\r\n\r\n([^\r]+)/.exec(body)[1])
    assert.equal(keys[0], keys[1])
  }
  if (rejectCode)
    await page
      .getByRole('main')
      .getByText('Your receipt reached the resort after the payment window ended.', { exact: true })
      .waitFor()
  else await page.getByRole('heading', { name: 'Booking request received', exact: true }).waitFor()
  assert.equal(await page.evaluate(() => sessionStorage.getItem('resortCheckoutRecoveryV1')), null)
  assert.deepEqual(errors, [])
  console.log(
    'PASS',
    JSON.stringify({
      daytour,
      paymentOption,
      loseProof,
      loseStart,
      rejectCode,
      storageBlocked,
      starts: state.starts.length,
      proofCalls: state.proofs.length,
    }),
  )
  await context.close()
}
try {
  await scenario()
  await scenario({ loseStart: true, loseProof: true })
  await scenario({ daytour: true, rejectCode: 'PAYMENT_WINDOW_EXPIRED' })
  await scenario({ storageBlocked: true })
  await scenario({ paymentOption: 'FULL' })
  await scenario({ expiryTest: true })
  await scenario({ missingHoldTest: true })
} finally {
  await browser.close()
}
