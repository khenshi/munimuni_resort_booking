import { useState } from 'react'
import { getPackageGallery } from '../../../../../../features/offers/utils/package-gallery'

export default function PackageCardGallery({ offer, imageLoading, isUnavailable }) {
  const [index, setIndex] = useState(0)
  const [failedPhotos, setFailedPhotos] = useState([])
  const photos = getPackageGallery(offer).filter(({ url }) => !failedPhotos.includes(url))
  const activeIndex = photos.length ? index % photos.length : 0
  const photo = photos[activeIndex]
  const changePhoto = (direction) =>
    setIndex((activeIndex + direction + photos.length) % photos.length)
  const multiple = photos.length > 1

  return (
    <div
      className="package-card-photo"
      role={multiple ? 'group' : undefined}
      aria-label={multiple ? `${offer.title} photos` : undefined}
      tabIndex={multiple ? 0 : undefined}
      onKeyDown={(event) => {
        if (multiple && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
          event.preventDefault()
          changePhoto(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
    >
      {photo ? (
        <img
          key={photo.url}
          src={photo.url}
          alt={photo.altText}
          width="780"
          height="585"
          loading={activeIndex === 0 ? imageLoading : 'eager'}
          decoding="async"
          className={`package-gallery-photo ${isUnavailable ? 'grayscale-[.35]' : ''}`}
          onError={() => setFailedPhotos((current) => [...current, photo.url])}
        />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 bg-sand-soft px-6 text-center">
          <img
            src="/logo.svg"
            alt="Muni-Muni Resort"
            width="112"
            height="80"
            className="!h-20 !w-28 !object-contain"
          />
          <span className="text-xs font-medium text-ocean">Package photo coming soon</span>
        </div>
      )}
      {multiple ? (
        <>
          <button
            type="button"
            className="package-gallery-arrow is-previous"
            aria-label={`Previous photo of ${offer.title}`}
            onClick={() => changePhoto(-1)}
          >
            <img
              src="/icons/lucide/chevron-left.svg"
              width="18"
              height="18"
              alt=""
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            className="package-gallery-arrow is-next"
            aria-label={`Next photo of ${offer.title}`}
            onClick={() => changePhoto(1)}
          >
            <img
              src="/icons/lucide/chevron-right.svg"
              width="18"
              height="18"
              alt=""
              aria-hidden="true"
            />
          </button>
          <span className="package-gallery-counter" aria-live="polite" aria-atomic="true">
            <span className="sr-only">Photo </span>
            {activeIndex + 1} / {photos.length}
          </span>
        </>
      ) : null}
      {isUnavailable ? (
        <p className="package-gallery-unavailable">Unavailable for selected date</p>
      ) : null}
    </div>
  )
}
