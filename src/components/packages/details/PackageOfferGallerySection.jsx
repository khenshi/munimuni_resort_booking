import { useRef, useState } from 'react'

export default function PackageOfferGallerySection({ headingId, galleryImages = [] }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const touchStartX = useRef(0)
  const touchCurrentX = useRef(0)

  if (!galleryImages.length) return null

  const goToPrevious = () => {
    setActiveIndex((index) => (index === 0 ? galleryImages.length - 1 : index - 1))
  }

  const goToNext = () => {
    setActiveIndex((index) => (index + 1) % galleryImages.length)
  }

  const handleTouchStart = (event) => {
    touchStartX.current = event.changedTouches[0].clientX
    touchCurrentX.current = event.changedTouches[0].clientX
  }

  const handleTouchMove = (event) => {
    touchCurrentX.current = event.changedTouches[0].clientX
  }

  const handleTouchEnd = () => {
    const distance = touchStartX.current - touchCurrentX.current
    if (Math.abs(distance) < 40) return
    if (distance > 0) goToNext()
    else goToPrevious()
  }

  const handleGalleryKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goToPrevious()
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      goToNext()
    }
  }

  return (
    <section aria-labelledby={headingId}>
      <div className="flex items-end justify-between gap-5">
        <div>
          <p className="ui-eyebrow">Gallery</p>
          <h2 className="mt-1.5 font-display text-[30px] font-semibold text-ink" id={headingId}>
            Explore the experience
          </h2>
        </div>
        <p className="mb-1 shrink-0 text-xs font-medium text-ink/50">
          {galleryImages.length} {galleryImages.length === 1 ? 'photo' : 'photos'}
        </p>
      </div>

      <div
        className="relative mt-4"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {galleryImages.length > 1 ? (
          <>
            <button
              type="button"
              className="absolute top-1/2 left-4 z-10 inline-flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-ink/55 text-2xl leading-none text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-cyan/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan max-[560px]:left-2"
              onClick={goToPrevious}
              aria-label="Show previous package image"
            >
              <span aria-hidden="true">‹</span>
            </button>
            <button
              type="button"
              className="absolute top-1/2 right-4 z-10 inline-flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-ink/55 text-2xl leading-none text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-cyan/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan max-[560px]:right-2"
              onClick={goToNext}
              aria-label="Show next package image"
            >
              <span aria-hidden="true">›</span>
            </button>
          </>
        ) : null}

        <figure
          className="m-0 overflow-hidden rounded-[24px] border border-ink/10 bg-ink shadow-[0_20px_50px_rgba(22,32,51,.14)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan"
          tabIndex={galleryImages.length > 1 ? 0 : undefined}
          onKeyDown={handleGalleryKeyDown}
          aria-label={
            galleryImages.length > 1
              ? 'Package image gallery. Use the left and right arrow keys to change images.'
              : 'Package image'
          }
        >
          <img
            className="block aspect-[16/10] w-full object-cover max-[560px]:aspect-[4/3]"
            src={galleryImages[activeIndex]}
            alt={`Package view ${activeIndex + 1} of ${galleryImages.length}`}
          />
        </figure>

        {galleryImages.length > 1 ? (
          <div
            className="mt-3.5 flex snap-x gap-2.5 overflow-x-auto pb-1.5 [scrollbar-width:thin] [scrollbar-color:rgba(0,169,216,.45)_transparent]"
            role="tablist"
            aria-label="Package gallery thumbnails"
          >
            {galleryImages.map((imageSrc, index) => (
              <button
                type="button"
                className={`w-[116px] shrink-0 snap-start cursor-pointer overflow-hidden rounded-[12px] border-2 bg-transparent p-0 transition max-[560px]:w-[92px] ${
                  activeIndex === index
                    ? 'border-cyan shadow-[0_4px_12px_rgba(0,169,216,.18)]'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
                onClick={() => setActiveIndex(index)}
                aria-label={`Show package image ${index + 1}`}
                aria-selected={activeIndex === index}
                role="tab"
                key={`${imageSrc}-${index}`}
              >
                <img
                  className="block aspect-[4/3] w-full object-cover"
                  src={imageSrc}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        ) : null}

        <div
          className="mt-2 flex items-center justify-between gap-3 text-[11px] text-ink/50"
          aria-live="polite"
        >
          <span className="font-semibold text-ink/75">
            {activeIndex + 1} / {galleryImages.length}
          </span>
          <span>
            {galleryImages.length > 1
              ? 'Swipe, use arrows, or choose a thumbnail'
              : 'Package photo'}
          </span>
        </div>
      </div>
    </section>
  )
}
