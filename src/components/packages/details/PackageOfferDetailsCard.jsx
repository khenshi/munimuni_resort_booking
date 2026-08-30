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
    <article
      className="relative overflow-hidden rounded-[26px] bg-[#132033] px-8 py-9 text-white shadow-[0_24px_64px_rgba(22,32,51,.2)] max-[700px]:px-5 max-[700px]:py-7"
      aria-label="Selected offer details"
    >
      <div className="relative z-10 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-8 max-[760px]:grid-cols-1 max-[760px]:gap-5">
        <div>
          <p className="font-body text-[11px] font-semibold tracking-[.2em] text-cyan uppercase">
            {detail.type === 'OVERNIGHT' ? 'Overnight package' : 'Day tour package'}
          </p>
          <h1
            className="mt-2 mb-0 font-display text-[clamp(38px,5vw,58px)] font-semibold leading-[1.04] tracking-[-.025em] text-white"
            id={headingId}
          >
            {detail.title}
          </h1>
          <p className="mt-4 max-w-[720px] text-[15px] leading-[1.75] text-white/68">
            {detail.subtitle}
          </p>
        </div>
        {detail.priceInfo ? (
          <div className="shrink-0 border-l border-white/15 pl-6 max-[760px]:border-t max-[760px]:border-l-0 max-[760px]:pt-4 max-[760px]:pl-0">
            <p className="text-[10px] font-semibold tracking-[.15em] text-white/45 uppercase">
              Package rate
            </p>
            <p className="mt-1 font-display text-[clamp(24px,3vw,32px)] leading-tight text-cyan">
              {detail.priceInfo}
            </p>
          </div>
        ) : null}
      </div>

      <dl className="relative z-10 mt-7 flex flex-wrap gap-2.5 border-t border-white/10 pt-5 text-xs">
        <div className="rounded-full border border-white/12 bg-white/[.07] px-3 py-1.5 backdrop-blur-sm">
          <dt className="sr-only">Package type</dt>
          <dd className="m-0 font-medium text-white/78">
            {detail.type === 'OVERNIGHT' ? 'Overnight stay' : 'Day tour'}
          </dd>
        </div>
        {detail.maxGuests ? (
          <div className="rounded-full border border-white/12 bg-white/[.07] px-3 py-1.5 backdrop-blur-sm">
            <dt className="sr-only">Maximum guests</dt>
            <dd className="m-0 font-medium text-white/78">Up to {detail.maxGuests} guests</dd>
          </div>
        ) : null}
        {detail.includedGuests ? (
          <div className="rounded-full border border-white/12 bg-white/[.07] px-3 py-1.5 backdrop-blur-sm">
            <dt className="sr-only">Guests included in package rate</dt>
            <dd className="m-0 font-medium text-white/78">
              Rate includes {detail.includedGuests} guests
            </dd>
          </div>
        ) : null}
      </dl>
      {detail.requirements?.length ? (
        <p className="relative z-10 mt-4 text-sm text-white/55">
          Accommodation:{' '}
          {detail.requirements
            .map((requirement) => `${requirement.quantity} × ${requirement.accommodationType.name}`)
            .join(', ')}
        </p>
      ) : null}
    </article>
  )
}
