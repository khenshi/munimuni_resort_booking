import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getEmailBookingReference } from '../src/features/booking/email-reference.js'

test('email prefills accept the existing booking and request reference formats', () => {
  for (const prefix of ['MUNI', 'PAYREQ']) {
    const reference = `${prefix}-A1B2C3D4E5F60708`
    assert.equal(getEmailBookingReference(`#reference=${reference}`), reference)
    assert.equal(getEmailBookingReference(`#reference=${reference.toLowerCase()}`), reference)
  }
})

test('email prefills ignore missing, duplicate, malformed, and unrelated references', () => {
  for (const hash of [
    '',
    '#top',
    '#reference=',
    '#reference=MUNI-TEST',
    '#reference=RENT-A1B2C3D4E5F60708',
    '#reference=%3Cscript%3E',
    '#reference=MUNI-A1B2C3D4E5F60708&reference=PAYREQ-A1B2C3D4E5F60708',
  ]) {
    assert.equal(getEmailBookingReference(hash), '')
  }
})
