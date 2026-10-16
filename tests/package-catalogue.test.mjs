import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

const cacheDir = mkdtempSync(join(tmpdir(), 'munimuni-selection-test-'))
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
const { default: Cards } = await server.ssrLoadModule(
  '/src/components/packages/packages-list-page/sections/package-offers-section/components/OffersCardsByTab.jsx',
)
const offer = {
  id: 'island-stay',
  offerType: 'overnight',
  title: 'Island Stay',
  priceLabel: '₱1,234.57 / night',
}
function render(Component, props) {
  return renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Component, props)))
}

test('catalogue preserves the displayed rate and direct booking and details links', () => {
  const markup = render(Cards, {
    activeTab: 'all',
    sortedAllOffers: [offer],
    buildDetailsTo: (path) => `${path}?guests=4`,
    buildBookingTo: () => '/booking?offerType=overnight&offerId=island-stay&guests=4',
  })
  assert.ok(markup.includes('aria-label="Book Island Stay"'))
  assert.ok(markup.includes('aria-label="View details for Island Stay"'))
  assert.ok(markup.includes('href="/packages/offers/overnight/island-stay?guests=4"'))
  assert.ok(markup.includes('offerId=island-stay&amp;guests=4'))
  assert.ok(markup.includes(offer.priceLabel))
  assert.ok(!markup.includes('Your selection'))
})
