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
    <header className="border-b border-ink/10 pb-6 sm:pb-8">
      <h1
        className="m-0 max-w-[920px] font-display text-[clamp(30px,3.8vw,44px)] leading-[1.15] font-medium tracking-[-.025em] text-ink"
        id={headingId}
      >
        {detail.title}
      </h1>
      {detail.subtitle ? (
        <p className="mt-3 max-w-[720px] text-sm leading-7 text-ink/65">{detail.subtitle}</p>
      ) : null}
      <dl className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-ink/70">
        <div>
          <dt className="sr-only">Package type</dt>
          <dd className="m-0 rounded-full bg-ocean/[.08] px-3 py-1.5 font-medium text-ocean">
            {detail.type === 'OVERNIGHT' ? 'Overnight stay' : 'Day tour'}
          </dd>
        </div>
        {detail.maxGuests ? (
          <div>
            <dt className="sr-only">Maximum guests</dt>
            <dd className="m-0">Up to {detail.maxGuests} guests</dd>
          </div>
        ) : null}
        {detail.includedGuests ? (
          <div>
            <dt className="sr-only">Guests included in package rate</dt>
            <dd className="m-0">Rate includes {detail.includedGuests} guests</dd>
          </div>
        ) : null}
        {detail.requirements?.length ? (
          <div>
            <dt className="sr-only">Accommodation</dt>
            <dd className="m-0 leading-6">
              {detail.requirements
                .map(
                  (requirement) =>
                    `${requirement.quantity} × ${requirement.accommodationType.name}`,
                )
                .join(', ')}
            </dd>
          </div>
        ) : null}
      </dl>
    </header>
  )
}
