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
const today = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Manila',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date())
const testDate = new Date(`${today}T00:00:00Z`)
testDate.setUTCDate(testDate.getUTCDate() + 45)
const checkInDate = testDate.toISOString().slice(0, 10)
testDate.setUTCDate(testDate.getUTCDate() + 1)
const checkOutDate = testDate.toISOString().slice(0, 10)
const bookingURL = `${process.env.CHECKOUT_APP_URL || 'http://localhost:5173'}/booking?offerType=overnight&offerId=family-overnight-escape&checkInDate=${checkInDate}&checkOutDate=${checkOutDate}&guests=2`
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
  paidExpiryTest = false,
  cancelTest = null,
  auditTest = null,
} = {}) {
  const context = await browser.newContext({
    viewport: { width: 1366, height: 900 },
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  const checkPaymentAccounts =
    !daytour &&
    !loseProof &&
    !loseStart &&
    !storageBlocked &&
    !expiryTest &&
    !missingHoldTest &&
    !paidExpiryTest &&
    !cancelTest &&
    !auditTest &&
    paymentOption === 'DOWNPAYMENT'
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  const state = {
    hold: null,
    starts: [],
    proofs: [],
    cancellations: [],
    cancelFailures: cancelTest === 'errors' ? [400, 404, 429, 503] : [],
    reads: 0,
    quotes: [],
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
  let releaseStart, releaseProof
  const startGate = new Promise((resolve) => {
    releaseStart = resolve
  })
  const proofGate = new Promise((resolve) => {
    releaseProof = resolve
  })
  const waitForState = async (predicate) => {
    const deadline = Date.now() + 10000
    while (!predicate()) {
      if (Date.now() >= deadline) throw new Error('Fixture condition did not complete')
      await new Promise((resolve) => setTimeout(resolve, 25))
    }
  }
  const fillContact = async () => {
    for (const [id, value] of [
      ['firstName', 'Test'],
      ['lastName', 'Guest'],
      ['email', 'test@example.com'],
      ['phone', '+639171234567'],
    ])
      await page.locator('#' + id).fill(value)
  }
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
    if (path.endsWith('/public/booking-extras')) {
      const extras =
        auditTest === 'extras-limit'
          ? Array.from({ length: 21 }, (_, index) => ({
              id: `00000000-0000-4000-8000-${String(index + 10).padStart(12, '0')}`,
              name: `Fixture extra ${index}`,
              slug: `extra-${index}`,
              price: '1.00',
              pricingMode: 'FLAT',
              applicablePackageTypes: ['OVERNIGHT'],
            }))
          : auditTest === 'quantity-validation'
            ? [
                {
                  id: '00000000-0000-4000-8000-000000000010',
                  name: 'Fixture kayak',
                  slug: 'kayak',
                  price: '100.00',
                  pricingMode: 'PER_QUANTITY',
                  maxQuantity: 3,
                  applicablePackageTypes: ['OVERNIGHT'],
                },
              ]
            : []
      return json({ data: extras })
    }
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
      state.quotes.push(input)
      return json({
        ...checkoutHoldFixture().booking,
        stay: {
          startDate: input.startDate,
          endDate: input.endDate,
          guestCount: input.guestCount,
          numberOfNights: daytour ? 0 : 1,
        },
        availability: {
          available: !(state.inventoryLost && input.guestCount === 2),
          unavailableReasons:
            state.inventoryLost && input.guestCount === 2 ? ['ACCOMMODATION_UNAVAILABLE'] : [],
        },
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
      if (auditTest === 'inventory-conflict' && state.starts.length === 1) {
        state.inventoryLost = true
        return json({ message: 'The selected accommodation units are no longer available' }, 409)
      }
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
      const snapshot = state.hold
      if (auditTest === 'late-start' && state.starts.length === 1) await startGate
      await json(snapshot, 201)
      return
    }
    if (path.endsWith('/cancel') && path.includes('/public/checkout-holds/')) {
      assert.equal(method, 'POST')
      const input = request.postDataJSON()
      assert.deepEqual(input, { idempotencyKey: state.starts[0].idempotencyKey })
      assert.ok(!request.url().includes(input.idempotencyKey))
      state.cancellations.push(input)
      await new Promise((resolve) => setTimeout(resolve, 100))
      if (cancelTest === 'race') {
        state.hold = { ...state.hold, status: 'CONVERTED', inventoryHeld: false }
        return json({ message: 'Proof already submitted' }, 409)
      }
      if (state.cancelFailures.length)
        return json({ message: 'Fixture cancellation failure' }, state.cancelFailures.shift())
      state.hold = {
        ...state.hold,
        status: 'EXPIRED',
        inventoryHeld: false,
        expiresAt: new Date(Date.now() - 1000).toISOString(),
      }
      if (cancelTest === 'lost' && state.cancellations.length === 1) return route.abort()
      return json(state.hold)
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
      if (auditTest === 'empty-proof' && !state.rejectedProof) {
        state.rejectedProof = true
        return json(
          {
            message: 'Receipt rejected',
            errors: [{ path: ['file'], message: 'Choose a readable receipt' }],
          },
          400,
        )
      }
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
      if (['late-start', 'late-proof', 'return-during-proof'].includes(auditTest)) await proofGate
      await json(state.request, 201)
      return
    }
    if (method !== 'GET') throw new Error('Unexpected mutation blocked: ' + path)
    return json({ data: [] })
  })
  const entryURL = daytour
    ? bookingURL
        .replace('offerType=overnight', 'offerType=daytour')
        .replace(`&checkOutDate=${checkOutDate}`, '')
    : bookingURL
  await page.goto(
    auditTest === 'past-date'
      ? entryURL.replace(checkInDate, '2020-01-01').replace(checkOutDate, '2020-01-02')
      : entryURL,
  )
  if (auditTest === 'past-date') {
    await page.getByText('Check-in date cannot be in the past.', { exact: true }).first().waitFor()
    assert.equal(
      await page.getByRole('button', { name: 'Continue', exact: true }).isDisabled(),
      true,
    )
    assert.equal(state.quotes.length, 0)
    assert.equal(state.starts.length, 0)
    assert.deepEqual(errors, [])
    console.log('PASS past dates block quotes and checkout creation')
    await context.close()
    return
  }
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  if (auditTest === 'extras-limit') {
    const additions = page.getByRole('button', { name: 'Add to stay', exact: false })
    for (let index = 0; index < 20; index++) await additions.first().click()
    assert.equal(await additions.count(), 1)
    assert.equal(await additions.isDisabled(), true)
    await page.getByText('You can select up to 20 extras.', { exact: false }).waitFor()
    await page.getByRole('button', { name: 'Remove Fixture extra 0', exact: true }).click()
    assert.equal(await additions.first().isEnabled(), true)
    await additions.last().click()
    await page.getByRole('button', { name: 'Continue', exact: true }).click()
  } else if (auditTest === 'quantity-validation') {
    await page.getByRole('button', { name: 'Add to stay', exact: false }).click()
    const quantity = page.getByRole('spinbutton', { name: 'Fixture kayak quantity' })
    for (const value of ['', '4', '1.5']) {
      await quantity.fill(value)
      assert.equal(
        await page.getByRole('button', { name: 'Continue', exact: true }).isDisabled(),
        true,
      )
    }
    await quantity.fill('2')
    await page.getByRole('button', { name: 'Increase Fixture kayak quantity' }).click()
    assert.equal(await quantity.inputValue(), '3')
    assert.equal(
      await page.getByRole('button', { name: 'Increase Fixture kayak quantity' }).isDisabled(),
      true,
    )
    await page.getByRole('button', { name: 'Continue', exact: true }).click()
  } else await page.getByRole('button', { name: 'Skip to guest details' }).click()
  await fillContact()
  if (auditTest === 'quantity-validation') {
    for (const [id, value] of [
      ['email', 'bad'],
      ['phone', '1'],
      ['firstName', ''],
    ]) {
      await page.locator('#' + id).fill(value)
      assert.equal(
        await page.getByRole('button', { name: 'Continue', exact: true }).isDisabled(),
        true,
      )
      await fillContact()
    }
  }
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  assert.equal(state.starts.length, 0)
  assert.equal(await page.locator('#paymentProof').count(), 0)
  assert.equal(await page.getByText('Fixture Bank', { exact: true }).count(), 0)
  await page.locator('[name=paymentOption][value=' + paymentOption + ']').check()
  await page.getByRole('button', { name: 'Proceed to payment' }).evaluate((button) => {
    button.click()
    button.click()
  })
  if (auditTest === 'inventory-conflict') {
    await page.getByRole('heading', { name: 'Dates & guests' }).waitFor()
    await page
      .getByText('The required accommodation is unavailable for these dates.', { exact: true })
      .first()
      .waitFor()
    assert.equal(
      await page.getByRole('button', { name: 'Continue', exact: true }).isDisabled(),
      true,
    )
    assert.equal(state.hold, null)
    assert.equal(state.proofs.length, 0)
    await page.locator('#guests').fill('3')
    await page.getByRole('button', { name: 'Continue', exact: true }).click()
    await page.getByRole('button', { name: 'Skip to guest details' }).click()
    await page.getByRole('button', { name: 'Continue', exact: true }).click()
    await page.getByRole('button', { name: 'Proceed to payment' }).click()
    await page.locator('[role=timer]').waitFor()
    assert.equal(state.starts.length, 2)
    assert.equal(state.starts[1].guestCount, 3)
    assert.deepEqual(errors, [])
    console.log('PASS transactional inventory conflict requires a fresh available quote')
    await context.close()
    return
  }
  if (auditTest === 'late-start') {
    await waitForState(() => state.starts.length === 1)
    await page.getByRole('link', { name: 'All packages', exact: true }).click()
    await page.locator('#booking-heading').waitFor({ state: 'detached' })
    await page.goBack()
    await page.getByRole('button', { name: 'Continue', exact: true }).click()
    await page.getByRole('button', { name: 'Skip to guest details' }).click()
    await fillContact()
    await page.getByRole('button', { name: 'Continue', exact: true }).click()
    await page.locator('[name=paymentOption][value=' + paymentOption + ']').check()
    await page.getByRole('button', { name: 'Proceed to payment' }).click()
    await page.locator('[role=timer]').waitFor()
    await page.locator('#externalReference').fill('TEST-TRANSFER')
    await page.locator('#paymentProof').setInputFiles(proof)
    await page.locator('#termsAccepted').check()
    await page
      .getByRole('button', { name: 'Submit payment for review' })
      .evaluate((button) => button.click())
    await waitForState(() => state.proofs.length === 1)
    const before = await page.evaluate(() => sessionStorage.getItem('resortCheckoutRecoveryV1'))
    const lateStartResponse = page.waitForResponse(
      (response) => response.url().endsWith('/public/checkout-holds') && response.status() === 201,
    )
    releaseStart()
    await lateStartResponse
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
    assert.equal(
      await page.evaluate(
        () => JSON.parse(sessionStorage.getItem('resortCheckoutRecoveryV1')).proofKey,
      ),
      JSON.parse(before).proofKey,
    )
    releaseProof()
    await page.waitForURL('**/booking-confirmation')
    assert.equal(JSON.parse(before).startKey, state.starts[0].idempotencyKey)
    assert.equal(state.starts[1].idempotencyKey, state.starts[0].idempotencyKey)
    assert.equal(state.cancellations.length, 0)
    assert.deepEqual(errors, [])
    console.log('PASS late hold response cannot erase a pending proof key')
    await context.close()
    return
  }
  if (auditTest === 'quantity-validation') {
    await page.locator('[role=timer]').waitFor()
    assert.deepEqual(state.starts[0].selectedExtras, [
      { extraId: '00000000-0000-4000-8000-000000000010', quantity: 3 },
    ])
    assert.deepEqual(errors, [])
    console.log('PASS quantity limits, editable counters and contact validation')
    await context.close()
    return
  }
  if (auditTest === 'extras-limit') {
    await page.locator('[role=timer]').waitFor()
    assert.equal(state.starts[0].selectedExtras.length, 20)
    assert.deepEqual(errors, [])
    console.log('PASS extras limit prevents overflow and supports replacement')
    await context.close()
    return
  }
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
  await page.getByRole('button', { name: 'Cancel checkout', exact: true }).waitFor()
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
  if (cancelTest) {
    const originalExpiry = state.hold.expiresAt
    const reminder = page.getByRole('complementary', { name: 'Checkout reminder' })
    assert.equal(await reminder.count(), 0)
    await page.getByRole('link', { name: 'All packages', exact: true }).first().click()
    await page.waitForURL('**/packages')
    await reminder
      .getByText(
        'Your checkout remains reserved until the timer ends. You can return to finish payment.',
        { exact: true },
      )
      .waitFor()
    assert.equal(state.cancellations.length, 0)
    assert.equal(state.hold.expiresAt, originalExpiry)
    if (cancelTest === 'success') {
      await page.setViewportSize({ width: 375, height: 812 })
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      )
      assert.ok(
        await reminder
          .getByRole('button', { name: 'Dismiss checkout reminder' })
          .evaluate((el) => el.getBoundingClientRect().height >= 44),
      )
      await reminder.screenshot({ path: join(tmpdir(), 'munimuni-checkout-reminder-mobile.png') })
      await page.setViewportSize({ width: 1366, height: 900 })
    }
    if (cancelTest !== 'success') {
      await reminder.getByRole('button', { name: 'Dismiss checkout reminder' }).click()
      assert.equal(await reminder.count(), 0)
    }
    await page.goBack()
    await page.locator('[role=timer]').waitFor()
    await page.evaluate(() => {
      window.dispatchEvent(new Event('focus'))
      document.dispatchEvent(new Event('visibilitychange'))
    })
    assert.equal(state.cancellations.length, 0)
    assert.equal(state.hold.expiresAt, originalExpiry)
    assert.equal(await reminder.count(), 0)
    const trigger = page.getByRole('button', { name: 'Cancel checkout', exact: true })
    await trigger.click()
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    assert.equal(
      await dialog
        .getByRole('button', { name: 'Keep checkout' })
        .evaluate((el) => el === document.activeElement),
      true,
    )
    await page.keyboard.press('Escape')
    assert.equal(await dialog.isVisible(), false)
    await trigger.click()
    await dialog.getByRole('button', { name: 'Keep checkout' }).click()
    assert.equal(state.cancellations.length, 0)
    await trigger.click()
    const confirm = dialog.getByRole('button', { name: 'Yes, cancel checkout' })
    if (cancelTest === 'errors') {
      for (const expectedCalls of [1, 2, 3, 4]) {
        await confirm.click()
        await dialog.getByRole('alert').waitFor()
        await page.waitForFunction(() => !document.querySelector('dialog button').disabled)
        assert.equal(state.cancellations.length, expectedCalls)
        assert.equal(state.hold.expiresAt, originalExpiry)
        assert.equal(
          await page.evaluate(
            () => JSON.parse(sessionStorage.getItem('resortCheckoutRecoveryV1')).cancelRequested,
          ),
          true,
        )
      }
      await page.reload()
      await page.locator('[role=timer]').waitFor()
      assert.equal(await page.getByRole('radio', { name: 'Fixture Bank', exact: true }).count(), 0)
      await trigger.click()
    }
    await dialog.getByRole('button', { name: 'Yes, cancel checkout' }).evaluate((button) => {
      button.click()
      button.click()
    })
    if (cancelTest === 'race') {
      await page.getByText('Payment submission recorded', { exact: true }).waitFor()
      assert.equal(await trigger.count(), 0)
      await page.reload()
      await page.getByText('Payment submission recorded', { exact: true }).waitFor()
      assert.equal(await trigger.count(), 0)
      assert.equal(
        await page.evaluate(
          () => JSON.parse(sessionStorage.getItem('resortCheckoutRecoveryV1')).reference,
        ),
        state.hold.reference,
      )
    } else {
      if (cancelTest === 'lost') {
        await dialog.getByRole('alert').waitFor()
        await page.reload()
        await page.getByText('Payment window ended', { exact: true }).waitFor()
        await trigger.click()
        await dialog.getByRole('button', { name: 'Yes, cancel checkout' }).click()
      }
      await page.getByText('Checkout cancelled', { exact: true }).waitFor()
      assert.equal(
        state.cancellations.length,
        cancelTest === 'errors' ? 5 : cancelTest === 'lost' ? 2 : 1,
      )
      assert.equal(
        await page.evaluate(() => sessionStorage.getItem('resortCheckoutRecoveryV1')),
        null,
      )
      assert.equal(state.hold.inventoryHeld, false)
      await page.getByRole('button', { name: 'Review booking & start again' }).click()
      await page.getByRole('heading', { name: 'Dates & guests' }).waitFor()
      await page.getByRole('button', { name: 'Continue', exact: true }).click()
      await page.getByRole('button', { name: 'Skip to guest details' }).click()
      await page.getByRole('button', { name: 'Continue', exact: true }).click()
      await page.getByRole('button', { name: 'Proceed to payment' }).click()
      await page.locator('[role=timer]').waitFor()
      assert.notEqual(state.starts[0].idempotencyKey, state.starts[1].idempotencyKey)
    }
    assert.equal(state.proofs.length, 0)
    assert.deepEqual(errors, [])
    console.log('PASS explicit cancellation:', cancelTest)
    await context.close()
    return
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
  assert.equal(
    await page.getByRole('button', { name: 'I’ve made the transfer', exact: true }).count(),
    0,
  )
  await page.locator('#externalReference').waitFor()
  assert.equal(
    await page.getByRole('button', { name: 'Submit payment for review' }).isDisabled(),
    true,
  )
  if (paidExpiryTest) {
    state.hold = {
      ...state.hold,
      status: 'EXPIRED',
      inventoryHeld: false,
      expiresAt: new Date(Date.now() - 1000).toISOString(),
    }
    await page.getByRole('button', { name: 'Refresh payment window' }).click()
    await page.evaluate(() => {
      const record = JSON.parse(sessionStorage.getItem('resortCheckoutRecoveryV1'))
      sessionStorage.setItem(
        'resortCheckoutRecoveryV1',
        JSON.stringify({ ...record, transferMade: true }),
      )
    })
    await page.reload()
    await page.getByText('Payment window ended', { exact: true }).waitFor()
    assert.equal(await page.locator('#paymentProof').count(), 0)
    assert.equal(state.starts.length, 1)
    const restart = page.getByRole('button', { name: 'Review booking & start again', exact: true })
    state.failRead = true
    await restart.click()
    await page
      .getByText('The resort service is temporarily unavailable.', { exact: false })
      .waitFor()
    assert.equal(
      await page.evaluate(
        () => JSON.parse(sessionStorage.getItem('resortCheckoutRecoveryV1')).reference,
      ),
      state.hold.reference,
    )
    assert.equal(state.starts.length, 1)
    await restart.click()
    await page.getByRole('heading', { name: 'Dates & guests', exact: true }).waitFor()
    assert.equal(
      await page.evaluate(() => sessionStorage.getItem('resortCheckoutRecoveryV1')),
      null,
    )
    assert.equal(state.starts.length, 1)
    await page.getByRole('button', { name: 'Continue', exact: true }).click()
    await page.getByRole('button', { name: 'Skip to guest details' }).click()
    await page.getByRole('button', { name: 'Continue', exact: true }).click()
    await page.getByRole('button', { name: 'Proceed to payment' }).click()
    await page.locator('[role=timer]').waitFor()
    assert.equal(state.starts.length, 2)
    assert.notEqual(state.starts[0].idempotencyKey, state.starts[1].idempotencyKey)
    assert.equal(state.proofs.length, 0)
    console.log(
      'PASS legacy transfer marker does not lock expired checkout; restart validates the server and uses a fresh key',
    )
    assert.deepEqual(errors, [])
    await context.close()
    return
  }
  await page.locator('#externalReference').fill('TEST-TRANSFER')
  await page.locator('#paymentProof').setInputFiles(proof)
  assert.equal(await page.getByRole('button', { name: 'Cancel checkout', exact: true }).count(), 0)
  await page.locator('#termsAccepted').check()
  if (auditTest === 'empty-proof') {
    await page
      .locator('#paymentProof')
      .setInputFiles({ name: 'empty.png', mimeType: 'image/png', buffer: Buffer.alloc(0) })
    await page.getByText('The image is empty. Choose another receipt.', { exact: true }).waitFor()
    assert.equal(
      await page.getByRole('button', { name: 'Submit payment for review' }).isDisabled(),
      true,
    )
    assert.equal(state.proofs.length, 0)
    await page.locator('#paymentProof').setInputFiles(proof)
  }
  if (['late-proof', 'return-during-proof'].includes(auditTest)) {
    await page
      .getByRole('button', { name: 'Submit payment for review' })
      .evaluate((button) => button.click())
    await waitForState(() => state.proofs.length === 1)
    await page.getByRole('link', { name: 'All packages', exact: true }).click()
    await page.waitForURL('**/packages')
    await page.locator('#booking-heading').waitFor({ state: 'detached' })
    if (auditTest === 'return-during-proof') {
      await page.goBack()
      await page.getByText('Payment submission recorded', { exact: true }).waitFor()
    }
    const lateProofResponse = page.waitForResponse(
      (response) =>
        response.url().endsWith('/public/booking-payment-requests') && response.status() === 201,
    )
    releaseProof()
    await lateProofResponse
    if (auditTest === 'late-proof')
      await page.waitForFunction(() =>
        Boolean(JSON.parse(sessionStorage.getItem('resortCheckoutRecoveryV1'))?.requestReference),
      )
    if (auditTest === 'late-proof') {
      assert.equal(new URL(page.url()).pathname, '/packages')
      await page.goto(bookingURL)
    }
    await page.waitForURL('**/booking-confirmation')
    assert.equal(state.proofs.length, 1)
    assert.equal(state.cancellations.length, 0)
    assert.deepEqual(errors, [])
    console.log('PASS late proof response preserves navigation and recovers confirmation')
    await context.close()
    return
  }
  state.failRead = true
  await page.getByRole('button', { name: 'Submit payment for review' }).click()
  await page.getByText('The resort service is temporarily unavailable.', { exact: false }).waitFor()
  assert.equal(state.proofs.length, 0)
  await page.getByRole('button', { name: 'Refresh payment window' }).click()
  await page.getByRole('button', { name: 'Submit payment for review' }).evaluate((button) => {
    button.click()
    button.click()
  })
  if (auditTest === 'empty-proof') {
    await page.getByText('Choose a readable receipt', { exact: true }).waitFor()
    const recovery = await page.evaluate(() =>
      JSON.parse(sessionStorage.getItem('resortCheckoutRecoveryV1')),
    )
    assert.equal(recovery.proofKey, undefined)
    assert.equal(recovery.transferMade, undefined)
    assert.equal(
      await page.getByRole('button', { name: 'Cancel checkout', exact: true }).count(),
      0,
    )
    await page.locator('#paymentProof').setInputFiles({ ...proof, name: 'replacement.png' })
    await page.getByRole('button', { name: 'Submit payment for review' }).click()
  }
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
      .getByText('Your receipt reached the resort after the payment window ended.', {
        exact: false,
      })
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
  if (process.env.CHECKOUT_SCENARIO === 'paid-expiry') {
    await scenario({ paidExpiryTest: true })
  } else if (process.env.CHECKOUT_AUDIT) {
    await scenario({ auditTest: process.env.CHECKOUT_AUDIT })
  } else if (process.env.CHECKOUT_SCENARIO) {
    await scenario({ cancelTest: process.env.CHECKOUT_SCENARIO })
  } else {
    await scenario()
    await scenario({ loseStart: true, loseProof: true })
    await scenario({ daytour: true, rejectCode: 'PAYMENT_WINDOW_EXPIRED' })
    await scenario({ storageBlocked: true, paymentOption: 'FULL' })
    await scenario({ expiryTest: true })
    await scenario({ missingHoldTest: true })
    await scenario({ paidExpiryTest: true })
    for (const cancelTest of ['success', 'errors', 'lost', 'race']) await scenario({ cancelTest })
    for (const auditTest of [
      'late-start',
      'late-proof',
      'return-during-proof',
      'extras-limit',
      'empty-proof',
      'quantity-validation',
      'past-date',
      'inventory-conflict',
    ])
      await scenario({ auditTest })
  }
} catch (error) {
  const pages = browser.contexts().flatMap((context) => context.pages())
  for (const page of pages.slice(-1)) {
    await page.screenshot({ path: join(tmpdir(), 'munimuni-audit-failure.png') }).catch(() => {})
    console.log(
      'Failure UI',
      await page
        .evaluate(() => ({
          path: location.pathname,
          headings: [...document.querySelectorAll('h1,h2,h3')].map((el) => el.textContent),
          buttons: [...document.querySelectorAll('button')]
            .filter((el) => el.getBoundingClientRect().height > 0)
            .map((el) => ({ text: el.textContent, disabled: el.disabled })),
        }))
        .catch(() => null),
    )
  }
  throw error
} finally {
  await browser.close()
}
