export function formatMoney(value) {
  if (value === null || value === undefined) return ''
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
  }).format(Number(value))
}

export function packagePriceLabel(item) {
  if (item.pricingMode === 'PER_PERSON') {
    return `${formatMoney(item.weekdayPricePerGuest)}–${formatMoney(item.weekendPricePerGuest)} / guest`
  }
  if (item.type === 'OVERNIGHT') {
    return `${formatMoney(item.basePrice)} / night`
  }
  return formatMoney(item.basePrice)
}

export function toOffer(item) {
  const cover = item.images?.find((image) => image.isCover) ?? item.images?.[0]
  const capacity = item.maxGuests ?? item.includedGuests
  return {
    ...item,
    apiId: item.id,
    id: item.slug,
    title: item.name,
    description: item.shortDescription || item.description || '',
    price: Number(item.basePrice ?? item.weekdayPricePerGuest ?? 0),
    priceLabel: packagePriceLabel(item),
    paxMin: 1,
    paxMax: capacity,
    paxLabel: capacity ? `Up to ${capacity} guests` : 'Per guest',
    imageUrl: cover?.url,
    imageAlt: cover?.altText || item.name,
    galleryImages: item.images?.map((image) => image.url) ?? [],
    details: item.inclusions ?? [],
    offerType: item.type === 'OVERNIGHT' ? 'overnight' : 'daytour',
  }
}
