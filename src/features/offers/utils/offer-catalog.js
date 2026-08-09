import { addOns, cottages, dayTourOffers, overnightOffers } from '../data/offers'
import { offerInfoByTab } from '../data/offer-content'

export function findOffer(offerType, offerId) {
  if (offerType === 'daytour' && offerId === 'basic') {
    return dayTourOffers.find((item) => item.id === 'basic') ?? null
  }

  if (offerType === 'daytour' && offerId?.startsWith('cottage-')) {
    const cottageId = offerId.replace('cottage-', '')
    return cottages.find((item) => item.id === cottageId) ?? null
  }

  if (offerType === 'overnight') {
    return overnightOffers.find((item) => item.id === offerId) ?? null
  }

  return null
}

export function findOfferByTitle(title) {
  if (!title) return null
  return (
    [...cottages, ...overnightOffers, ...dayTourOffers, ...addOns].find(
      (item) => item.name === title || item.title === title,
    ) ?? null
  )
}

export function getFeaturedCottages(limit = 3) {
  return cottages.slice(0, Math.max(0, limit))
}

export function getOfferInfoContent(activeTab) {
  return offerInfoByTab[activeTab] ?? offerInfoByTab.daytour
}
