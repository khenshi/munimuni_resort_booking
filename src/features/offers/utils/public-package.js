import { getPackageGallery } from './package-gallery'

export function formatMoney(value) {
  if (value === null || value === undefined) return ''
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
  }).format(Number(value))
}

export function packagePriceLabel(item) {
  const price = formatMoney(item.basePrice)
  if (!price) return 'Select dates for pricing'
  if (item.pricingMode === 'PER_PERSON') return `${price} / guest`
  if (item.type === 'OVERNIGHT') return `${price} / night`
  return price
}

export function toOffer(item) {
  const gallery = getPackageGallery({ ...item, title: item.name })
  const cover = gallery[0]
  const capacity = item.maxGuests ?? item.includedGuests
  return {
    ...item,
    apiId: item.id,
    id: item.slug,
    title: item.name,
    description: item.shortDescription || item.description || '',
    price: Number(item.basePrice ?? item.weekdayPricePerGuest ?? 0),
    priceLabel: packagePriceLabel(item),
    priceCaption: 'Regular rate',
    paxMin: 1,
    paxMax: capacity,
    paxLabel: capacity ? `Up to ${capacity} guests` : 'Per guest',
    imageUrl: cover?.url,
    imageAlt: cover?.altText || item.name,
    galleryImages: gallery.map((image) => image.url),
    details: item.inclusions ?? [],
    offerType: item.type === 'OVERNIGHT' ? 'overnight' : 'daytour',
  }
}
