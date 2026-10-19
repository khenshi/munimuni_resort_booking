export const maxBookingExtras = 20

/** Canonical API selections: no prices, duplicate IDs, or display-only fields. */
export function canonicalSelectedExtras(selections = []) {
  if (!Array.isArray(selections) || selections.length > maxBookingExtras)
    throw new Error('Select at most 20 booking extras.')
  const ids = new Set()
  return selections
    .map(({ extraId, quantity }) => {
      if (!extraId || ids.has(extraId)) throw new Error('Each extra must be selected only once.')
      ids.add(extraId)
      if (quantity !== undefined && (!Number.isInteger(quantity) || quantity < 1 || quantity > 100))
        throw new Error('Extra quantity must be a whole number from 1 to 100.')
      return { extraId, ...(quantity === undefined ? {} : { quantity }) }
    })
    .sort((a, b) => a.extraId.localeCompare(b.extraId))
}

/** Keep the key and file identity in memory only, for retries of this exact payload. */
export function getSubmissionAttempt(previous, payload) {
  const { file, ...fields } = payload
  const identity = JSON.stringify(fields)
  if (previous?.identity === identity && previous.file === file) return previous
  return { identity, file, key: crypto.randomUUID() }
}

export function currentQuote(record, inputKey, revision) {
  return record?.inputKey === inputKey && record.revision === revision ? record.response : null
}
