import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { paymentRequestFixture } from '../fixtures/payment-request.mjs'

// Only synthetic reads. Any unexpected API operation fails instead of reaching a backend.
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = `http://127.0.0.1:${server.httpServer.address().port}`
const reference = 'MUNI-A1B2C3D4E5F60708'
let browser
try {
  const executablePath =
    process.env.CHROME_PATH ||
    [chromium.executablePath(), '/usr/bin/google-chrome'].find(existsSync)
  browser = await chromium.launch({ executablePath, headless: true })
  for (const width of [1366, 375]) {
    const context = await browser.newContext({ viewport: { width, height: 950 } })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.route('**/*', async (route) => {
      const request = route.request()
      const url = new URL(request.url())
      if (!url.pathname.includes('/public/'))
        return url.origin === origin ? route.continue() : route.abort()
      let data
      if (url.pathname.endsWith('/reservations/lookup'))
        data = {
          ...paymentRequestFixture.booking,
          bookingReference: reference,
          status: 'CONFIRMED',
          paymentSummary: { state: 'PARTIALLY_PAID', balanceDue: '2900.00' },
        }
      else if (url.pathname.endsWith('/occupants/lookup'))
        data = { occupants: [], registeredCount: 0, expectedCount: 2 }
      else if (url.pathname.endsWith('/payment-submissions/lookup')) data = { submissions: [] }
      else if (url.pathname.endsWith('/payment-accounts'))
        data = {
          data: [
            {
              id: 'bank',
              institution: 'Test Bank',
              method: 'BANK_TRANSFER',
              accountName: 'Resort account',
              accountNumber: 'BANK-ONLY-001',
              qr: null,
            },
            {
              id: 'wallet',
              institution: 'Test Wallet',
              method: 'E_WALLET',
              accountName: 'Resort account',
              accountNumber: 'WALLET-ONLY-002',
              qr: null,
            },
          ],
        }
      else throw new Error(`Unexpected API ${request.method()} ${url.pathname}`)
      await route.fulfill({ contentType: 'application/json', body: JSON.stringify(data) })
    })
    await page.goto(`${origin}/manage-booking`)
    await page
      .getByRole('textbox', { name: 'Booking or payment-request reference' })
      .fill(reference)
    await page.getByRole('button', { name: 'View status', exact: true }).click()
    const form = page.getByLabel('Transaction reference (required)').locator('xpath=ancestor::form')
    const accounts = form.getByRole('group', { name: 'Choose a payment account' })
    await accounts.getByRole('radio', { name: 'Test Bank' }).waitFor({ state: 'attached' })
    await form.getByText('BANK-ONLY-001', { exact: true }).waitFor()
    assert.equal(await form.getByText('WALLET-ONLY-002', { exact: true }).count(), 0)
    await accounts.getByText('Test Wallet', { exact: true }).click()
    await form.getByText('WALLET-ONLY-002', { exact: true }).waitFor()
    assert.equal(await form.getByText('BANK-ONLY-001', { exact: true }).count(), 0)
    const payment = await form.locator('xpath=..').boundingBox()
    const columns = await form.locator(':scope > section, :scope > fieldset').all()
    const destination = await columns[0].boundingBox()
    const receipt = await columns[1].boundingBox()
    if (width > 768) {
      assert.ok(
        Math.abs(destination.y - receipt.y) < 8,
        'Instructions and receipt start side by side',
      )
      assert.ok(receipt.x >= destination.x + destination.width)
      assert.ok(payment.width > 900, 'Payment card uses the main content width')
    } else {
      assert.ok(
        receipt.y >= destination.y + destination.height,
        'Mobile receipt follows instructions',
      )
    }
    const guests = await page
      .getByRole('heading', { name: 'Guest information', exact: true })
      .boundingBox()
    assert.ok(
      guests.y > payment.y + payment.height,
      'Guest details are below the complete payment card',
    )
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.equal(
      await form.getByRole('button', { name: 'Submit for review', exact: true }).isVisible(),
      true,
    )
    assert.deepEqual(errors, [])
    await context.close()
  }
  process.stdout.write(
    'Passed desktop/mobile balance-payment layout and compact account switching.\n',
  )
} finally {
  await browser?.close()
  await new Promise((resolve) => server.httpServer.close(resolve))
}
