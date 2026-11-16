function coverFirst(images = []) {
  return [...images.filter((image) => image?.isCover), ...images.filter((image) => !image?.isCover)]
}

// Package promotional photos take precedence; otherwise inherit the first linked room's cover.
// Read only linked accommodations. Never copy images between their owners.
export function getPackageGallery(offer) {
  const photos = [
    ...coverFirst(offer.images).filter((image) => image?.isCover),
    ...(offer.imageUrl ? [{ url: offer.imageUrl, altText: offer.imageAlt || offer.title }] : []),
    ...coverFirst(offer.images).filter((image) => !image?.isCover),
    ...(offer.requirements ?? []).flatMap(({ accommodationType }) =>
      coverFirst(accommodationType?.images).map((image) => ({
        ...image,
        altText: image.altText || `${accommodationType.name} accommodation photo`,
      })),
    ),
  ]
  const seenUrls = new Set()
  const seenIds = new Set()
  return photos
    .filter((photo) => {
      if (!photo?.url || seenUrls.has(photo.url) || (photo.id && seenIds.has(photo.id)))
        return false
      seenUrls.add(photo.url)
      if (photo.id) seenIds.add(photo.id)
      return true
    })
    .map((photo) => ({ ...photo, altText: photo.altText || `${offer.title} package photo` }))
}
