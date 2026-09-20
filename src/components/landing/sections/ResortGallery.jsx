import { useEffect, useState } from 'react'
import gallery1 from '../../../assets/1.png'
import gallery2 from '../../../assets/2.png'
import gallery3 from '../../../assets/3.png'
import gallery4 from '../../../assets/4.png'
import gallery5 from '../../../assets/5.png'
import gallery6 from '../../../assets/6.png'
import gallery7 from '../../../assets/7.png'

const bentoItems = [
  {
    src: gallery7,
    title: 'Cliffside Cabana',
    caption: 'Thatched sanctuary suspended above the turquoise reef',
    className: 'sm:col-span-2 sm:row-span-2 min-h-[340px] sm:min-h-[460px] lg:min-h-0',
  },
  {
    src: gallery1,
    title: 'Natural Rock Cove',
    caption: 'Crystal-clear coastal rock pool',
    className: 'min-h-[220px] sm:min-h-[240px]',
  },
  {
    src: gallery2,
    title: 'Shoreline Path',
    caption: 'Tree-canopy walkway overlooking the sea',
    className: 'min-h-[220px] sm:min-h-[240px]',
  },
  {
    src: gallery4,
    title: 'Sun Lounge Deck',
    caption: 'Daybeds with panoramic views of the water',
    className: 'sm:col-span-2 min-h-[220px] sm:min-h-[240px]',
  },
  {
    src: gallery5,
    title: 'Native Hillside Villa',
    caption: 'Cottages nestled into natural stone terraces',
    className: 'sm:col-span-2 min-h-[220px] sm:min-h-[260px]',
  },
  {
    src: gallery3,
    title: 'Open-Air Veranda',
    caption: 'Breezy stays facing the tide',
    className: 'min-h-[220px] sm:min-h-[260px]',
  },
  {
    src: gallery6,
    title: 'Sunset Point',
    caption: 'Stone terrace for golden hour reflections',
    className: 'min-h-[220px] sm:min-h-[260px]',
  },
]

export default function ResortGallery() {
  const [lightboxIndex, setLightboxIndex] = useState(null)

  const openLightbox = (index) => setLightboxIndex(index)
  const closeLightbox = () => setLightboxIndex(null)

  const showPrev = (e) => {
    e?.stopPropagation()
    setLightboxIndex((curr) => (curr === 0 ? bentoItems.length - 1 : curr - 1))
  }

  const showNext = (e) => {
    e?.stopPropagation()
    setLightboxIndex((curr) => (curr === bentoItems.length - 1 ? 0 : curr + 1))
  }

  // Keyboard controls for lightbox
  useEffect(() => {
    if (lightboxIndex === null) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeLightbox()
      if (event.key === 'ArrowLeft') showPrev()
      if (event.key === 'ArrowRight') showNext()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [lightboxIndex])

  return (
    <section
      className="border-t border-ink/[0.06] bg-sand-soft px-4 py-24 max-[760px]:py-16 sm:px-6 sm:py-28 lg:px-8 lg:py-32"
      id="resort-gallery"
      aria-labelledby="gallery-heading"
    >
      <div className="mx-auto w-full max-w-[1400px]">
        <header className="mx-auto mb-12 max-w-[720px] text-center max-[700px]:mb-8 sm:mb-14">
          <h2
            className="m-0 font-display text-[clamp(32px,3.8vw,46px)] font-medium tracking-[-.025em] text-ink"
            id="gallery-heading"
          >
            Resort Gallery
          </h2>
          <p className="mt-4 mb-0 font-body text-[15px] leading-[1.75] text-ink/75 sm:text-[16px]">
            A glimpse of quiet shores, cliffside retreats, and peaceful island moments.
          </p>
        </header>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[250px] xl:auto-rows-[270px]">
          {bentoItems.map((item, index) => (
            <div
              key={item.title}
              onClick={() => openLightbox(index)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  openLightbox(index)
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`View photo: ${item.title}`}
              className={`group relative cursor-pointer overflow-hidden rounded-[22px] bg-ink/10 shadow-[0_8px_24px_rgba(22,32,51,.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(22,32,51,.12)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan ${item.className}`}
            >
              <img
                src={item.src}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />

              {/* Gradient overlay on hover */}
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent opacity-75 transition-opacity duration-300 sm:opacity-0 sm:group-hover:opacity-100"
                aria-hidden="true"
              />

              {/* Title & Caption */}
              <div className="absolute inset-x-0 bottom-0 p-5 text-white transition-all duration-300 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
                <h3 className="m-0 font-display text-[19px] font-bold drop-shadow-[0_2px_8px_rgba(0,0,0,.4)] sm:text-[21px]">
                  {item.title}
                </h3>
                {item.caption && (
                  <p className="mt-1 mb-0 font-body text-[12.5px] text-white/85 drop-shadow-[0_1px_4px_rgba(0,0,0,.5)]">
                    {item.caption}
                  </p>
                )}
              </div>

              {/* Zoom hint icon */}
              <div
                className="absolute top-3.5 right-3.5 flex size-8 items-center justify-center rounded-full bg-black/40 text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100"
                aria-hidden="true"
              >
                <svg
                  className="size-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m21 21-4.35-4.35" />
                  <path d="M11 8v6M8 11h6" />
                </svg>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Gallery lightbox"
          onClick={closeLightbox}
        >
          {/* Close button */}
          <button
            type="button"
            className="absolute top-5 right-5 z-20 flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-cyan"
            onClick={closeLightbox}
            aria-label="Close photo preview"
          >
            <svg
              className="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>

          {/* Prev button */}
          <button
            type="button"
            className="absolute left-4 z-20 flex size-12 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-cyan max-[640px]:left-2"
            onClick={showPrev}
            aria-label="Previous photo"
          >
            <svg
              className="size-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          {/* Image & details */}
          <div
            className="relative flex max-h-[85vh] max-w-[90vw] flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={bentoItems[lightboxIndex].src}
              alt={bentoItems[lightboxIndex].title}
              className="max-h-[75vh] w-auto max-w-full rounded-[18px] object-contain shadow-2xl"
            />
            <div className="mt-4 flex w-full items-center justify-between px-2 text-white">
              <div>
                <p className="m-0 font-display text-[18px] font-bold">
                  {bentoItems[lightboxIndex].title}
                </p>
                {bentoItems[lightboxIndex].caption && (
                  <p className="mt-0.5 mb-0 font-body text-xs text-white/70">
                    {bentoItems[lightboxIndex].caption}
                  </p>
                )}
              </div>
              <span className="font-body text-xs font-semibold text-white/60">
                {lightboxIndex + 1} of {bentoItems.length}
              </span>
            </div>
          </div>

          {/* Next button */}
          <button
            type="button"
            className="absolute right-4 z-20 flex size-12 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-cyan max-[640px]:right-2"
            onClick={showNext}
            aria-label="Next photo"
          >
            <svg
              className="size-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      )}
    </section>
  )
}
