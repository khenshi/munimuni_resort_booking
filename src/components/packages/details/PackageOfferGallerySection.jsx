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
    <section className="mt-7" aria-labelledby={headingId}>
      <div>
        <p className="ui-eyebrow">A Closer Look</p>
        <h3 className="mt-1.5 font-display text-[28px] text-ink" id={headingId}>
          Explore the space
        </h3>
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
              className="absolute top-[42%] left-3 z-10 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-ink/60 text-2xl leading-none text-white shadow-lg backdrop-blur-sm transition hover:scale-105 hover:bg-cyan/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan max-[560px]:left-2 max-[560px]:size-11"
              onClick={goToPrevious}
              aria-label="Show previous package image"
            >
              <span aria-hidden="true">‹</span>
            </button>
            <button
              type="button"
              className="absolute top-[42%] right-3 z-10 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-ink/60 text-2xl leading-none text-white shadow-lg backdrop-blur-sm transition hover:scale-105 hover:bg-cyan/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan max-[560px]:right-2 max-[560px]:size-11"
              onClick={goToNext}
              aria-label="Show next package image"
            >
              <span aria-hidden="true">›</span>
            </button>
          </>
        ) : null}

        <figure
          className="m-0 overflow-hidden rounded-[20px] border border-ink/10 bg-white p-2 shadow-[0_18px_44px_rgba(22,32,51,.12)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan"
          tabIndex={galleryImages.length > 1 ? 0 : undefined}
          onKeyDown={handleGalleryKeyDown}
          aria-label={
            galleryImages.length > 1
              ? 'Package image gallery. Use the left and right arrow keys to change images.'
              : 'Package image'
          }
        >
          <img
            className="block aspect-[16/10] w-full rounded-[15px] object-cover max-[560px]:aspect-[4/3]"
            src={galleryImages[activeIndex]}
            alt={`Package view ${activeIndex + 1} of ${galleryImages.length}`}
          />
        </figure>

        {galleryImages.length > 1 ? (
          <div
            className="mt-3 flex snap-x gap-2.5 overflow-x-auto pb-1 [scrollbar-width:thin] [scrollbar-color:rgba(0,169,216,.45)_transparent]"
            role="tablist"
            aria-label="Package gallery thumbnails"
          >
            {galleryImages.map((imageSrc, index) => (
              <button
                type="button"
                className={`w-[112px] shrink-0 snap-start cursor-pointer overflow-hidden rounded-[11px] border-2 bg-transparent p-0 transition max-[560px]:w-[92px] ${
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
          className="mt-2.5 flex items-center justify-between gap-3 text-xs text-ink/55"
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
