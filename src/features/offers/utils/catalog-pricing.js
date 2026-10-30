import { getNightlyPricing } from '../../booking/nightly-pricing'
import { formatMoney } from './public-package'

/** Only matching server quotes supply selected-date display prices. */
export function quotePriceLabel(quote) {
  const nightly = getNightlyPricing(quote?.pricing)
  if (nightly)
    return `${formatMoney(nightly.average)} ${nightly.mixed ? 'average / night' : '/ night'}`
  const guestRate = quote?.pricing?.breakdown?.find(
    (entry) => entry.sourcePackageId === quote.package?.id && entry.unit === 'PER_GUEST',
  )
  if (guestRate) return `${formatMoney(guestRate.unitPrice)} / guest`
  return quote?.pricing?.packageSubtotal != null
    ? formatMoney(quote.pricing.packageSubtotal)
    : 'Price unavailable'
}
