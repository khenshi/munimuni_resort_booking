import { useRef, useState } from 'react'
import { resortImages } from '../../../data/landing'

export default function ResortGallery() {
  const [activeIndex, setActiveIndex] = useState(0) // State to track the currently active image index in the gallery
  const touchStartX = useRef(0) // Ref to store the starting X coordinate of a touch event for swipe detection
  const touchCurrentX = useRef(0) // Ref to store the current X coordinate during a touch move event for swipe detection

  // Handlers for navigating to the previous and next images in the gallery, with wrap-around logic
  const goToPrev = () => {
    setActiveIndex((index) => (index === 0 ? resortImages.length - 1 : index - 1))
  }

  const goToNext = () => {
    setActiveIndex((index) => (index + 1) % resortImages.length)
  }

  // Handlers for touch events to enable swipe navigation on mobile devices
  const onTouchStart = (event) => {
    touchStartX.current = event.changedTouches[0].clientX
    touchCurrentX.current = event.changedTouches[0].clientX
  }

  const onTouchMove = (event) => {
    touchCurrentX.current = event.changedTouches[0].clientX
  }

  const onTouchEnd = () => {
    const distance = touchStartX.current - touchCurrentX.current

    if (Math.abs(distance) < 40) return

    if (distance > 0) goToNext()
    else goToPrev()
  }

  return (
    <section
      className="relative flex flex-col items-center overflow-hidden bg-white px-5 py-24 max-[768px]:px-4 max-[768px]:py-16"
      id="resort-gallery"
    >
      <header className="mx-auto mb-[22px] w-full max-w-[1120px] text-center max-[768px]:mb-4">
        <div className="text-left">
          <p className="ui-eyebrow text-cyan">See the feeling</p>
          <h2 className="mt-3 text-[clamp(30px,3vw,44px)] text-ink max-[768px]:mt-2">
            Resort gallery
          </h2>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1120px] grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-center gap-[clamp(24px,4vw,48px)] max-[768px]:grid-cols-1 max-[768px]:gap-[18px]">
        <div
          className="relative"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <button
            type="button"
            className="absolute top-[42%] left-3 z-[2] inline-flex size-[38px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[rgba(9,16,25,.52)] text-white transition hover:scale-105 hover:bg-cyan/70 max-[768px]:top-[41%] max-[768px]:left-2 max-[768px]:size-11 max-[768px]:border-0 max-[768px]:bg-[rgba(9,16,25,.62)]"
            onClick={goToPrev}
            aria-label="Previous image"
          >
            <span className="text-[22px] leading-none" aria-hidden="true">
              ‹
            </span>
          </button>

          {/* Main image display area, showing the currently active image in the gallery with appropriate alt text for accessibility */}
          <figure className="m-0 overflow-hidden rounded-[22px] border border-[rgba(22,32,51,.14)] shadow-[0_22px_60px_rgba(0,0,0,.22)] max-[768px]:rounded-2xl">
            <div key={activeIndex} className="landing-gallery-image">
              <img
                src={resortImages[activeIndex].src}
                alt={resortImages[activeIndex].alt}
                className="block h-[clamp(280px,34vw,430px)] w-full object-cover max-[768px]:h-[clamp(220px,58vw,320px)]"
              />
            </div>
          </figure>

          <button
            type="button"
            className="absolute top-[42%] right-3 z-[2] inline-flex size-[38px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[rgba(9,16,25,.52)] text-white transition hover:scale-105 hover:bg-cyan/70 max-[768px]:top-[41%] max-[768px]:right-2 max-[768px]:size-11 max-[768px]:border-0 max-[768px]:bg-[rgba(9,16,25,.62)]"
            onClick={goToNext}
            aria-label="Next image"
          >
            <span className="text-[22px] leading-none" aria-hidden="true">
              ›
            </span>
          </button>

          {/* Thumbnail navigation row, allowing users to click on thumbnails to navigate directly to a specific image in the gallery, with ARIA attributes for accessibility */}
          <div
            className="mt-3 grid grid-cols-5 gap-2.5 max-[768px]:hidden"
            role="tablist"
            aria-label="Resort gallery thumbnails"
          >
            {resortImages.map((image, index) => (
              <button
                key={image.alt}
                type="button"
                className={`cursor-pointer overflow-hidden rounded-xl border-2 bg-transparent p-0 ${activeIndex === index ? 'border-cyan' : 'border-transparent'}`}
                onClick={() => setActiveIndex(index)}
                aria-label={`Show image ${index + 1}`}
                aria-selected={activeIndex === index}
                role="tab"
              >
                <img
                  className="block h-[88px] w-full object-cover saturate-90"
                  src={image.src}
                  alt=""
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>

          {/* Meta information about the gallery, including the current image index and a hint for users to swipe or tap thumbnails for navigation, with ARIA live region for announcing changes to assistive technologies */}
          <div
            className="mt-2.5 flex items-center justify-between gap-2.5 max-[768px]:hidden"
            aria-live="polite"
          >
            <span className="text-[13px] font-semibold text-[rgba(22,32,51,.82)]">
              {activeIndex + 1} / {resortImages.length}
            </span>
            <span className="text-[13px] text-[rgba(22,32,51,.62)]">Swipe or tap thumbnails</span>
          </div>
        </div>

        <div className="max-[768px]:text-center">
          <h2 className="mb-3 text-[clamp(30px,3.2vw,44px)] text-ink max-[768px]:text-[clamp(26px,7vw,34px)]">
            Experience Inner Peace
          </h2>
          <p className="text-base leading-[1.65] text-[rgba(22,32,51,.78)] max-[768px]:text-[15px]">
            Discover a sanctuary where the rhythm of the waves meets the stillness of the cliffs.
            Immerse yourself in crystal-clear waters and vibrant coral gardens designed by nature.
          </p>
          <p className="mt-3 text-base leading-[1.65] text-[rgba(22,32,51,.78)] max-[768px]:text-[15px]">
            <strong>Explore Our Oasis</strong>
          </p>
        </div>
      </div>
    </section>
  )
}
