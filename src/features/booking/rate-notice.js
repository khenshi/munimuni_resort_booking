const cents = (value) =>
  typeof value === 'string' && /^\d+\.\d{2}$/.test(value) ? BigInt(value.replace('.', '')) : null

/** Display only: never changes quoted totals, payments or saved pricing. */
export function getRateNotice(pricing, regularPackage) {
  const entries = pricing?.breakdown ?? []
  const adjusted = entries.filter(
    (entry) => entry.ruleKind === 'DATE_RANGE' || entry.ruleKind === 'WEEKDAY',
  )
  if (!adjusted.length) return null
  const fallback = 'Seasonal rate'
  const regular = cents(regularPackage?.basePrice)
  if (regular === null || regular <= 0n) return fallback
  const packageId = regularPackage.apiId ?? regularPackage.id
  const unit =
    regularPackage.type === 'OVERNIGHT'
      ? 'PER_NIGHT'
      : regularPackage.pricingMode === 'PER_PERSON'
        ? 'PER_GUEST'
        : 'PER_PACKAGE'
  const rates = entries.filter(
    (entry) => entry.sourcePackageId === packageId && entry.unit === unit,
  )
  // A single percentage must describe every primary package rate, excluding extras/entrance.
  if (!rates.length || !rates.some((entry) => adjusted.includes(entry))) return fallback
  const applied = cents(rates[0].unitPrice)
  if (applied === null || rates.some((entry) => cents(entry.unitPrice) !== applied)) return fallback
  if (applied >= regular) return fallback
  // Round down so the badge never overstates savings (18000 -> 10000 becomes 44%).
  const percent = ((regular - applied) * 100n) / regular
  return percent > 0n ? `${percent}% off regular rate` : 'Less than 1% off regular rate'
}
