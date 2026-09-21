export type BookingPackageType = 'DAY_TOUR' | 'OVERNIGHT'
export type BookingExtraPricingMode = 'FLAT' | 'PER_GUEST' | 'PER_NIGHT' | 'PER_QUANTITY'
export type BookingExtraEffect = 'NONE' | 'EARLY_CHECK_IN'

/** Decimal strings stay unchanged until UI formatting. */
export interface BookingExtra {
  id: string
  name: string
  slug: string
  description: string | null
  applicablePackageTypes: BookingPackageType[]
  pricingMode: BookingExtraPricingMode
  price: string
  maxQuantity: number | null
  effect: BookingExtraEffect
  earlyCheckInTime: string | null
}

export interface BookingExtraListResponse {
  data: BookingExtra[]
}

/** Supply quantity only for PER_QUANTITY; the catalog determines that mode. */
export interface BookingExtraSelection {
  extraId: string
  quantity?: number
}

/** Saved quote/booking lines must never be reconstructed from the live catalog. */
export interface BookingExtraSnapshot {
  id: string
  name: string
  pricingMode: BookingExtraPricingMode
  unitPrice: string
  quantity: number
  subtotal: string
  effect: BookingExtraEffect
  earlyCheckInTime: string | null
}
