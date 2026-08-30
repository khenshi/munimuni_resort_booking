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
      <dl className="mt-5 flex flex-wrap gap-2.5 text-xs">
        <div className="rounded-full border border-ink/10 bg-white px-3 py-1.5">
          <dt className="sr-only">Package type</dt>
          <dd className="m-0 font-medium text-ink/70">
            {detail.type === 'OVERNIGHT' ? 'Overnight stay' : 'Day tour'}
          </dd>
        </div>
        {detail.maxGuests ? (
          <div className="rounded-full border border-ink/10 bg-white px-3 py-1.5">
            <dt className="sr-only">Maximum guests</dt>
            <dd className="m-0 font-medium text-ink/70">Up to {detail.maxGuests} guests</dd>
          </div>
        ) : null}
        {detail.includedGuests ? (
          <div className="rounded-full border border-ink/10 bg-white px-3 py-1.5">
            <dt className="sr-only">Guests included in package rate</dt>
            <dd className="m-0 font-medium text-ink/70">
              Rate includes {detail.includedGuests} guests
            </dd>
          </div>
        ) : null}
      </dl>
      {detail.requirements?.length ? (
        <p className="mt-3 text-sm text-ink/60">
          Accommodation:{' '}
          {detail.requirements
            .map((requirement) => `${requirement.quantity} × ${requirement.accommodationType.name}`)
            .join(', ')}
        </p>
      ) : null}
    </div>
  )
}
