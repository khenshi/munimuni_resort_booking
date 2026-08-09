export type OfferCategory = 'daytour' | 'overnight' | 'cottage' | 'addon'

export interface OfferAvailability {
  unavailableCheckInDates: string[]
  dailySlotCapacity?: number
  reservedGuestsByDate?: Record<string, number>
}

export interface Offer {
  id: string
  category: OfferCategory
  title: string
  description: string
  price: number
  priceLabel: string
  paxMin: number | null
  paxMax: number | null
  paxLabel: string
  imageUrl?: string
  imageAlt?: string
  availability: OfferAvailability
  galleryImages: string[]
  details: string[]
  isActive: boolean
}

export interface GroupedOffers {
  dayTours: Offer[]
  overnight: Offer[]
  cottages: Offer[]
  addOns: Offer[]
}
