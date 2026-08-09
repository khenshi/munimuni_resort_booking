export default function PackageOfferGallerySection({ headingId, galleryImages = [] }) {
  const visibleImages = galleryImages.slice(0, 4)

  return (
    <section
      className="mt-[18px] rounded-2xl border border-cyan/20 bg-white p-[18px] shadow-[0_10px_24px_rgba(22,32,51,.08)]"
      aria-labelledby={headingId}
    >
      <div className="flex items-start justify-between gap-3.5 max-[860px]:flex-col">
        <div>
          <p className="font-body text-xs tracking-[.2em] text-ink/60 uppercase">Package Gallery</p>
          <h3 className="mt-1 text-xl text-ink" id={headingId}>
            Pictures of the package
          </h3>
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3.5 max-[860px]:grid-cols-2 max-[860px]:gap-3">
        {visibleImages.map((imageSrc, index) => (
          <div key={`${imageSrc}-${index}`} role="presentation">
            <div className="flex min-h-[168px] items-center justify-center rounded-[14px] p-2 text-center text-ink/60 max-[860px]:min-h-[150px]">
              <img
                className="block h-[168px] w-full rounded-[14px] object-cover max-[860px]:h-[150px]"
                src={imageSrc}
                alt={`Package view ${index + 1}`}
                loading="lazy"
              />
            </div>
            <p className="mt-2.5 text-[13px] font-semibold text-ink/75">{`View ${index + 1}`}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
