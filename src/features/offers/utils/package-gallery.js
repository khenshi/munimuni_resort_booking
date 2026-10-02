// Only follow relationships included in this package's public response.
export function getPackageGallery(offer) {
  const photos = [
    ...(offer.imageUrl ? [{ url: offer.imageUrl, altText: offer.imageAlt || offer.title }] : []),
    ...(offer.images ?? []),
    ...(offer.requirements ?? []).flatMap(({ accommodationType }) =>
      (accommodationType?.images ?? []).map((image) => ({
        ...image,
        altText: image.altText || `${accommodationType.name} accommodation photo`,
      })),
    ),
  ]
  const seen = new Set()
  return photos
    .filter((photo) => {
      if (!photo?.url || seen.has(photo.url)) return false
      seen.add(photo.url)
      return true
    })
    .map((photo) => ({ ...photo, altText: photo.altText || `${offer.title} package photo` }))
}
