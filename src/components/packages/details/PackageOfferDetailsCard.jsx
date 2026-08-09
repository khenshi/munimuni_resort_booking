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
    <div
      className="rounded-[14px] border border-cyan/30 bg-cyan/5 p-[18px]"
      role="article"
      aria-label="Selected offer details"
    >
      <h2 className="text-ink" id={headingId}>
        {detail.title}
      </h2>
      <p className="mt-2 mb-3.5 text-ink/75">{detail.subtitle}</p>
      {detail.priceInfo ? (
        <p className="mb-3 text-base font-semibold text-cyan">{detail.priceInfo}</p>
      ) : null}
      <ul className="m-0 list-disc space-y-2 pl-[18px] text-ink/90">
        {detail.details.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}
