import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { paymentRequestFixture } from '../fixtures/payment-request.mjs'

// All API calls are intercepted. No email is sent and no real records are read or changed.
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
const reference = 'MUNI-A1B2C3D4E5F60708'
const token = 'a'.repeat(64)
const executablePath =
  process.env.CHROME_PATH || [chromium.executablePath(), '/usr/bin/google-chrome'].find(existsSync)
let browser
try {
  browser = await chromium.launch({ executablePath, headless: true })
  for (const width of [1366, 375]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } })
    const page = await context.newPage()
    await page.clock.install()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    const calls = []
    let contactEmail = 'guest@example.com'
    let requestStatus = 202
    let verifyStatus = 400
    let policyStatus = 200
    let holdVerification = false
    let releaseVerification
    const verificationGate = new Promise((resolve) => {
      releaseVerification = resolve
    })
    await page.route('**/*', async (route) => {
      const request = route.request()
      const url = new URL(request.url())
      if (!url.pathname.includes('/public/')) {
        return url.origin === origin ? route.continue() : route.abort()
      }
      const body = request.postData() ? request.postDataJSON() : null
      calls.push({ path: url.pathname, body, authorization: request.headers().authorization })
      let status = 200
      let payload
      if (url.pathname.endsWith('/otp/verify')) {
        if (holdVerification) await verificationGate
        status = verifyStatus
        payload =
          status === 200
            ? {
                managementToken: token,
                expiresAt: new Date((await page.evaluate(() => Date.now())) + 900000).toISOString(),
              }
            : { message: 'Invalid or expired code' }
      } else if (url.pathname.endsWith('/otp')) {
        status = requestStatus
        if (status === 0) return route.abort()
        payload = { message: 'Generic response' }
      } else if (url.pathname.endsWith('/fee-policy')) {
        status = policyStatus
        payload = {
          currency: 'PHP',
          bookingChangeFee: '200.00',
          bookingCancellationFee: '500.00',
          approvalRequired: true,
        }
      } else if (url.pathname.endsWith('/booking-management/requests')) {
        payload = { data: [], total: 0, page: 1, limit: 100 }
      } else if (url.pathname.endsWith('/occupants/lookup')) {
        payload = { occupants: [], registeredCount: 0, expectedCount: 2 }
      } else if (url.pathname.endsWith('/payment-submissions/lookup')) {
        payload = { submissions: [] }
      } else if (url.pathname.endsWith('/reservations/lookup')) {
        payload = {
          ...paymentRequestFixture.booking,
          contact: { ...paymentRequestFixture.booking.contact, email: contactEmail },
          bookingReference: body.bookingReference,
          status: 'CONFIRMED',
          paymentSummary: { state: 'PAID', balanceDue: '0.00' },
        }
      } else {
        throw new Error(`Unexpected API call ${url.pathname}`)
      }
      await route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(payload),
      })
    })
    const panel = page.getByRole('region', { name: 'Booking management' })
    const lookup = async () => {
      await page
        .getByRole('textbox', { name: 'Booking or payment-request reference' })
        .fill(reference)
      await page.getByRole('button', { name: 'View status', exact: true }).click()
      await panel.waitFor()
    }
    const requestCode = async () => {
      await panel.getByRole('button', { name: 'Request email code', exact: true }).click()
      await panel.getByLabel('Six-digit email code').waitFor()
    }
    const verify = async () => {
      await panel.getByLabel('Six-digit email code').fill('012345')
      await panel.getByRole('button', { name: 'Verify code', exact: true }).click()
    }
    await page.goto(`${origin}/manage-booking`)
    await lookup()
    const summary = page.getByRole('region', { name: reference, exact: true })
    const toggle = summary.getByRole('button', { name: 'Expand booking details' })
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
    assert.equal(await summary.getByText('Payment details', { exact: true }).isVisible(), false)
    await summary.getByText('Balance due', { exact: true }).first().waitFor()
    await toggle.click()
    await summary.getByText('Payment details', { exact: true }).waitFor()
    await summary.getByRole('button', { name: 'Collapse booking details' }).click()
    assert.equal(await summary.getByText('Payment details', { exact: true }).isVisible(), false)
    assert.equal(await panel.locator('input[type="email"]').count(), 0)
    await panel.getByText('g***@example.com', { exact: true }).waitFor()
    assert.ok(!(await panel.innerText()).includes('guest@example.com'))
    await requestCode()
    assert.match(await panel.innerText(), /If the booking is eligible/)
    assert.equal(await panel.getByRole('button', { name: /Resend in/ }).isDisabled(), true)
    assert.deepEqual(calls.find((call) => call.path.endsWith('/otp')).body, {
      bookingReference: reference,
      email: 'guest@example.com',
    })
    await panel.getByLabel('Six-digit email code').fill('123')
    await panel.getByRole('button', { name: 'Verify code', exact: true }).click()
    assert.equal(calls.filter((call) => call.path.endsWith('/otp/verify')).length, 0)
    await verify()
    await panel.getByRole('alert').filter({ hasText: 'could not be verified' }).waitFor()
    assert.equal(calls.find((call) => call.path.endsWith('/otp/verify')).body.otp, '012345')
    verifyStatus = 429
    await verify()
    await panel.getByRole('alert').filter({ hasText: 'Too many attempts' }).waitFor()
    assert.equal(calls.filter((call) => call.path.endsWith('/fee-policy')).length, 0)
    await page.clock.fastForward(61000)
    await panel.getByRole('button', { name: 'Resend code', exact: true }).click()
    await panel.getByRole('button', { name: 'Verify code', exact: true }).waitFor()
    assert.equal(await panel.getByLabel('Six-digit email code').inputValue(), '')
    verifyStatus = 200
    policyStatus = 503
    await verify()
    await panel.getByRole('button', { name: 'Retry loading fees' }).waitFor()
    policyStatus = 200
    await panel.getByRole('button', { name: 'Retry loading fees' }).click()
    await panel.getByText('Change & cancellation fees', { exact: true }).waitFor()
    await panel.getByText('Booking change', { exact: true }).waitFor()
    assert.match(await panel.innerText(), /200\.00/)
    assert.match(await panel.innerText(), /500\.00/)
    assert.equal(await panel.getByRole('status').filter({ hasText: 'Email verified' }).count(), 1)
    assert.equal(
      calls.find((call) => call.path.endsWith('/fee-policy')).authorization,
      `Bearer ${token}`,
    )
    assert.equal(
      await page.evaluate(() =>
        JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage } }),
      ),
      '{"local":{},"session":{}}',
    )
    assert.ok(!page.url().includes(token))
    assert.ok(!(await page.locator('body').innerText()).includes(token))
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    // Server expiry wins, including when a tab resumes after a long suspension.
    await page.clock.fastForward(901000)
    await panel.getByText(/Please verify your email again to continue/).waitFor()
    await panel.getByRole('button', { name: 'Request email code', exact: true }).waitFor()
    await requestCode()
    policyStatus = 401
    await verify()
    await panel.getByText(/Please verify your email again to continue/).waitFor()
    await page.clock.fastForward(61000)
    // Explicit unavailable and rate-limit states do not pretend a code was delivered.
    requestStatus = 0
    await panel.getByRole('button', { name: 'Request email code', exact: true }).click()
    await panel.getByRole('alert').filter({ hasText: 'Unable to reach' }).waitFor()
    assert.equal(await panel.getByRole('button', { name: /Request code in/ }).isDisabled(), true)
    await page.clock.fastForward(61000)
    requestStatus = 503
    await panel.getByRole('button', { name: 'Request email code', exact: true }).click()
    await panel.getByRole('alert').filter({ hasText: 'currently unavailable' }).waitFor()
    await page.clock.fastForward(61000)
    requestStatus = 429
    await panel.getByRole('button', { name: 'Request email code', exact: true }).click()
    await panel.getByRole('alert').filter({ hasText: 'Too many attempts' }).waitFor()
    await page.clock.fastForward(61000)
    requestStatus = 202
    policyStatus = 200
    await requestCode()
    await verify()
    await panel.getByText('Change & cancellation fees', { exact: true }).waitFor()
    await page.reload()
    await lookup()
    assert.equal(await panel.getByRole('status').filter({ hasText: 'Email verified' }).count(), 0)
    // A late verification response must not restore access after another lookup.
    await requestCode()
    holdVerification = true
    await verify()
    await page
      .getByRole('textbox', { name: 'Booking or payment-request reference' })
      .fill('MUNI-1111111111111111')
    await page.getByRole('button', { name: 'View status', exact: true }).click()
    await panel.getByText('Booking reference: MUNI-1111111111111111', { exact: true }).waitFor()
    const policyCalls = calls.filter((call) => call.path.endsWith('/fee-policy')).length
    releaseVerification()
    await page.waitForLoadState('networkidle')
    assert.equal(calls.filter((call) => call.path.endsWith('/fee-policy')).length, policyCalls)
    assert.equal(await panel.getByRole('status').filter({ hasText: 'Email verified' }).count(), 0)
    contactEmail = null
    await lookup()
    await panel.getByText('No contact email available', { exact: true }).waitFor()
    assert.equal(
      await panel.getByRole('button', { name: 'Request email code', exact: true }).isDisabled(),
      true,
    )
    assert.deepEqual(errors, [])
    await context.close()
  }
  process.stdout.write(
    'Passed desktop/mobile OTP flows: generic requests, resend cooldown, invalid codes, authenticated fees/retry, expiry/401, disabled/rate-limited service, reload privacy and stale verification.\n',
  )
} finally {
  await browser?.close()
  await new Promise((resolve) => server.httpServer.close(resolve))
}
