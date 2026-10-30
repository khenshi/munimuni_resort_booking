/** Display-only average; payable amounts always come from the backend. */
export function getNightlyPricing(pricing) {
  const entries = pricing?.breakdown?.filter((entry) => entry.unit === 'PER_NIGHT') ?? []
  if (!entries.length) return null
  if (
    entries.some(
      (entry) =>
        !/^\d+\.\d{2}$/.test(entry.unitPrice) ||
        !/^\d+\.\d{2}$/.test(entry.subtotal) ||
        entry.quantity !== 1,
    )
  )
    return null
  const total = entries.reduce((sum, entry) => sum + BigInt(entry.subtotal.replace('.', '')), 0n)
  const count = BigInt(entries.length)
  const average = (total + count / 2n) / count
  return {
    entries,
    nights: entries.length,
    mixed: entries.some((entry) => entry.unitPrice !== entries[0].unitPrice),
    average: `${average / 100n}.${String(average % 100n).padStart(2, '0')}`,
  }
}
