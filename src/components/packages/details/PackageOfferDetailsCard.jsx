export default function PackageOfferDetailsCard({ detail, headingId }) {
  if (!detail) {
    return (
      <div
        className="rounded-[14px] border border-cyan/30 bg-cyan/5 p-[18px]"
        role="status"
        aria-live="polite"
      >
        <h2 className="text-ink" id={headingId}>
          Offer Not Found
        </h2>
        <p className="mt-2 mb-3.5 text-ink/75">
          The selected offer does not exist or may have been removed.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-[820px] pt-2 pb-1" role="article" aria-label="Selected offer details">
      <h2
        className="font-display text-[clamp(34px,4vw,52px)] leading-[1.08] text-ink"
        id={headingId}
      >
        {detail.title}
      </h2>
      <p className="mt-3 max-w-[720px] text-base leading-[1.7] text-ink/70">{detail.subtitle}</p>
      {detail.priceInfo ? (
        <p className="mt-3 text-lg font-semibold text-cyan">{detail.priceInfo}</p>
      ) : null}
      <ul className="mt-5 grid list-none grid-cols-2 gap-x-6 gap-y-2.5 border-t border-ink/10 pt-5 text-sm leading-[1.55] text-ink/75 max-[760px]:grid-cols-1">
        {detail.details.map((item) => (
          <li
            className="relative pl-4 before:absolute before:top-[.55em] before:left-0 before:size-1.5 before:rounded-full before:bg-cyan"
            key={item}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
