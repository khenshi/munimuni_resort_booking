/** Public request and reservation references identify different backend records. */
export function getBookingReferenceKind(reference) {
  if (/^PAYREQ-[A-F0-9]{16}$/.test(reference)) return 'request'
  if (/^MUNI-[A-F0-9]{16}$/.test(reference)) return 'reservation'
  return null
}
