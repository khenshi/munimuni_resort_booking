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
      <h2 className="sr-only" id={headingId}>
        Package photos
      </h2>

      <div
        className="relative"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative">
          {galleryImages.length > 1 ? (
            <>
              <button
                type="button"
                className="absolute top-1/2 left-4 z-10 inline-flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/90 text-2xl leading-none text-ink shadow-sm backdrop-blur-md transition-colors duration-150 hover:bg-white hover:text-ocean focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan max-[560px]:left-2"
                onClick={goToPrevious}
                aria-label="Show previous package image"
              >
                <span aria-hidden="true">‹</span>
              </button>
              <button
                type="button"
                className="absolute top-1/2 right-4 z-10 inline-flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/90 text-2xl leading-none text-ink shadow-sm backdrop-blur-md transition-colors duration-150 hover:bg-white hover:text-ocean focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan max-[560px]:right-2"
                onClick={goToNext}
                aria-label="Show next package image"
              >
                <span aria-hidden="true">›</span>
              </button>
            </>
          ) : null}

          <figure
            className="m-0 overflow-hidden rounded-[20px] bg-sand outline outline-black/10 -outline-offset-1 shadow-[0_6px_24px_rgba(22,32,51,.04)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan"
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
          <span
            className="absolute top-3 right-3 rounded-full border border-black/10 bg-white/90 px-2.5 py-1.5 text-[11px] font-semibold text-ink shadow-sm backdrop-blur-md"
            aria-live="polite"
            aria-atomic="true"
          >
            <span className="sr-only">Photo </span>
            {activeIndex + 1} / {galleryImages.length}
          </span>
        </div>

        {galleryImages.length > 1 ? (
          <div
            className="mt-3.5 flex snap-x gap-2.5 overflow-x-auto pb-1.5 [scrollbar-width:thin] [scrollbar-color:rgba(0,169,216,.45)_transparent]"
            role="tablist"
            aria-label="Package gallery thumbnails"
          >
            {galleryImages.map((imageSrc, index) => (
              <button
                type="button"
                className={`w-[116px] shrink-0 snap-start cursor-pointer overflow-hidden rounded-[10px] border-2 bg-transparent p-0 transition-[border-color,opacity,box-shadow] duration-150 max-[560px]:w-[92px] ${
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
      </div>
    </section>
  )
}
