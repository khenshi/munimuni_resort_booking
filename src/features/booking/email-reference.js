import { getBookingReferenceKind } from './reference.js'

/** Email links prefill only; lookup still requires the guest's explicit action. */
export function getEmailBookingReference(hash) {
  const references = new URLSearchParams(hash.replace(/^#/, '')).getAll('reference')
  if (references.length !== 1) return ''
  const reference = references[0].trim().toUpperCase()
  return getBookingReferenceKind(reference) ? reference : ''
}
