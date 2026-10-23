import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'

// Static local app with intercepted API reads; never changes real bookings.
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const address = server.httpServer.address()
const origin = `http://127.0.0.1:${address.port}`
const executablePath =
  process.env.CHROME_PATH ||
  [
    chromium.executablePath(),
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ].find(existsSync)
let browser
try {
  browser = await chromium.launch({ executablePath, headless: true })
  const reservation = 'MUNI-A1B2C3D4E5F60708'
  const request = 'PAYREQ-A1B2C3D4E5F60708'
  const cases = [
    { hash: `#reference=${reservation}`, expected: reservation, width: 1366 },
    { hash: `#reference=${request}`, expected: request, width: 375 },
    { hash: '#reference=%3Cscript%3E', expected: '', width: 375 },
    { hash: `#reference=${reservation}&reference=${request}`, expected: '', width: 1366 },
    { hash: '', expected: '', width: 1366 },
    { hash: '#top', expected: '', width: 375 },
  ]
  for (const scenario of cases) {
    const context = await browser.newContext({ viewport: { width: scenario.width, height: 900 } })
    const page = await context.newPage()
    const calls = []
    const errors = []
    const documents = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('request', (request) => {
      if (request.resourceType() === 'document') documents.push(request.url())
    })
    await page.route('**/*', async (route) => {
      const request = route.request()
      if (new URL(request.url()).pathname.includes('/public/')) {
        calls.push({ method: request.method(), body: request.postDataJSON() })
        return route.fulfill({
          status: 404,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Booking not found' }),
        })
      }
      if (new URL(request.url()).origin === origin) return route.continue()
      return route.abort()
    })
    await page.goto(`${origin}/manage-booking${scenario.hash}`)
    const input = page.getByRole('textbox', { name: 'Booking or payment-request reference' })
    await input.waitFor()
    await page.waitForLoadState('networkidle')
    assert.equal(await input.inputValue(), scenario.expected)
    assert.equal(new URL(page.url()).hash, scenario.hash === '#top' ? '#top' : '')
    assert.equal(calls.length, 0, 'Prefills must not automatically fetch booking details')
    assert.ok(documents.every((url) => !url.includes('reference=')))
    assert.equal(await page.evaluate(() => sessionStorage.length), 0)
    if (scenario.expected) {
      const response = page.waitForResponse((response) =>
        new URL(response.url()).pathname.includes('/public/'),
      )
      await page.getByRole('button', { name: 'View status', exact: true }).click()
      await response
      assert.ok(calls.length > 0)
      assert.ok(calls.every((call) => call.method === 'POST'))
      assert.ok(
        calls.some(
          (call) => (call.body.bookingReference || call.body.reference) === scenario.expected,
        ),
      )
    }
    assert.deepEqual(errors, [])
    await context.close()
  }
  process.stdout.write(
    'Passed 6 email-reference browser scenarios: desktop/mobile prefill, explicit lookup, invalid links, and fragment removal.\n',
  )
} finally {
  await browser?.close()
  await new Promise((resolve) => server.httpServer.close(resolve))
}
