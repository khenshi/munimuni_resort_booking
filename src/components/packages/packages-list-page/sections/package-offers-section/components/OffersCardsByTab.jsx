import { Link } from 'react-router-dom'

export default function OffersCardsByTab({
  activeTab,
  sortedAllOffers = [],
  sortedOvernightOffers = [],
  sortedDayTourOffers = [],
  buildDetailsTo,
  buildBookingTo,
  bookingPrefillState,
  onBookNowClick,
}) {
  const statusPanelClass =
    'my-3 mb-[18px] rounded-xl border border-cyan/30 bg-white/90 p-[18px] text-ink/80'
  const activeOffers =
    activeTab === 'all'
      ? sortedAllOffers
      : activeTab === 'overnight'
        ? sortedOvernightOffers
        : sortedDayTourOffers

  if (activeOffers.length === 0) {
    return (
      <div className={statusPanelClass} role="status">
        <h3 className="mb-1.5 text-[17px] text-ink">No offers found</h3>
        <p>There are no active offers in this category right now. Please check again later.</p>
      </div>
    )
  }

  const ariaLabel =
    activeTab === 'all'
      ? 'All package offers'
      : activeTab === 'overnight'
        ? 'Overnight package offers'
        : 'Day tour options'

  return (
    <div
      className="min-h-0 flex-auto overflow-hidden rounded-[20px] border border-ink/10 bg-white shadow-[0_12px_32px_rgba(22,32,51,.06)]"
      aria-label="Available resort offers"
    >
      {/* Desktop & Tablet Table Layout */}
      <div className="hidden min-[900px]:block overflow-x-auto">
        <table className="w-full border-collapse text-left" aria-label={ariaLabel}>
          <thead>
            <tr className="border-b border-ink/10 bg-sand-soft/70 text-[11px] font-semibold tracking-wider text-ink/70 uppercase">
              <th scope="col" className="py-3.5 pr-4 pl-6">
                Package
              </th>
              <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                Type & Capacity
              </th>
              <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                Rate
              </th>
              <th scope="col" className="py-3.5 pr-6 pl-4 text-right whitespace-nowrap">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {activeOffers.map((offer) => {
              const offerType =
                offer.offerType ?? (offer.type === 'OVERNIGHT' ? 'overnight' : 'daytour')
              const detailsTo = buildDetailsTo(`/packages/offers/${offerType}/${offer.id}`)
              const bookingTo = buildBookingTo(offerType, offer.id)
              const isUnavailable = offer.isUnavailableForSelectedDate

              return (
                <tr
                  key={offer.id}
                  className={`transition-colors hover:bg-cyan/[.03] ${
                    isUnavailable ? 'bg-ink/[.02] opacity-75' : ''
                  }`}
                >
                  <td className="py-4 pr-4 pl-6 align-middle">
                    <div className="flex items-center gap-4">
                      <div className="relative size-20 shrink-0 overflow-hidden rounded-[10px] bg-[#dce7ef]">
                        {offer.imageUrl ? (
                          <img
                            src={offer.imageUrl}
                            alt={offer.imageAlt || offer.title}
                            className={`size-full object-cover transition-transform duration-300 ${
                              isUnavailable ? 'grayscale-[.35] opacity-70' : ''
                            }`}
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center bg-cyan/10 text-xs font-semibold text-cyan">
                            MuniMuni
                          </div>
                        )}
                        {isUnavailable ? (
                          <span className="absolute inset-0 flex items-center justify-center bg-ink/75 p-1 text-center text-[10px] font-bold text-white">
                            Unavailable
                          </span>
                        ) : null}
                      </div>

                      <div className="min-w-0 max-w-[420px]">
                        <h4 className="font-display text-lg font-semibold leading-snug text-ink">
                          {offer.title}
                        </h4>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink/65">
                          {offer.description}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-middle whitespace-nowrap">
                    <div className="flex flex-col items-start gap-1.5">
                      <span className="inline-flex items-center rounded-full bg-cyan/10 px-2.5 py-0.5 text-xs font-semibold text-cyan">
                        {offer.offerType === 'overnight' ? 'Overnight Stay' : 'Day Tour'}
                      </span>
                      {offer.paxLabel ? (
                        <span className="inline-flex items-center rounded-full bg-ink/[.06] px-2.5 py-0.5 text-xs font-medium text-ink/70">
                          {offer.paxLabel}
                        </span>
                      ) : null}
                    </div>
                  </td>

                  <td className="px-4 py-4 align-middle whitespace-nowrap">
                    <span className="font-display text-lg font-semibold text-ink">
                      {offer.priceLabel}
                    </span>
                  </td>

                  <td className="py-4 pr-6 pl-4 align-middle text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        to={detailsTo}
                        className="ui-button ui-button-secondary min-h-9 px-3.5 py-1.5 text-xs"
                      >
                        View details
                      </Link>
                      <Link
                        to={bookingTo}
                        state={bookingPrefillState}
                        onClick={(event) => {
                          const canProceed = onBookNowClick
                            ? onBookNowClick(offer.title, isUnavailable)
                            : true
                          if (!canProceed) event.preventDefault()
                        }}
                        className={`ui-button ui-button-primary min-h-9 px-3.5 py-1.5 text-xs ${
                          isUnavailable ? 'grayscale-[.35]' : ''
                        }`}
                        aria-label={`Book ${offer.title}`}
                      >
                        Book now
                      </Link>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Row Layout */}
      <div className="divide-y divide-ink/10 min-[900px]:hidden" role="list" aria-label={ariaLabel}>
        {activeOffers.map((offer) => {
          const offerType =
            offer.offerType ?? (offer.type === 'OVERNIGHT' ? 'overnight' : 'daytour')
          const detailsTo = buildDetailsTo(`/packages/offers/${offerType}/${offer.id}`)
          const bookingTo = buildBookingTo(offerType, offer.id)
          const isUnavailable = offer.isUnavailableForSelectedDate

          return (
            <article
              key={offer.id}
              className={`p-4 transition-colors ${isUnavailable ? 'bg-ink/[.02] opacity-80' : ''}`}
              role="listitem"
            >
              <div className="flex gap-3.5">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-[10px] bg-[#dce7ef]">
                  {offer.imageUrl ? (
                    <img
                      src={offer.imageUrl}
                      alt={offer.imageAlt || offer.title}
                      className={`size-full object-cover ${
                        isUnavailable ? 'grayscale-[.35] opacity-70' : ''
                      }`}
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center bg-cyan/10 text-xs font-semibold text-cyan">
                      MuniMuni
                    </div>
                  )}
                  {isUnavailable ? (
                    <span className="absolute inset-0 flex items-center justify-center bg-ink/75 p-1 text-center text-[10px] font-bold text-white">
                      Unavailable
                    </span>
                  ) : null}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-1.5">
                    <h4 className="font-display text-base font-semibold leading-snug text-ink">
                      {offer.title}
                    </h4>
                    <span className="font-display text-base font-semibold text-ink">
                      {offer.priceLabel}
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center rounded-full bg-cyan/10 px-2 py-0.5 text-[11px] font-semibold text-cyan">
                      {offer.offerType === 'overnight' ? 'Overnight' : 'Day Tour'}
                    </span>
                    {offer.paxLabel ? (
                      <span className="inline-flex items-center rounded-full bg-ink/[.06] px-2 py-0.5 text-[11px] font-medium text-ink/70">
                        {offer.paxLabel}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-ink/68">
                {offer.description}
              </p>

              <div className="mt-3.5 grid grid-cols-2 gap-2">
                <Link
                  to={detailsTo}
                  className="ui-button ui-button-secondary min-h-9 px-3 py-1.5 text-xs text-center"
                >
                  View details
                </Link>
                <Link
                  to={bookingTo}
                  state={bookingPrefillState}
                  onClick={(event) => {
                    const canProceed = onBookNowClick
                      ? onBookNowClick(offer.title, isUnavailable)
                      : true
                    if (!canProceed) event.preventDefault()
                  }}
                  className={`ui-button ui-button-primary min-h-9 px-3 py-1.5 text-xs text-center ${
                    isUnavailable ? 'grayscale-[.35]' : ''
                  }`}
                  aria-label={`Book ${offer.title}`}
                >
                  Book now
                </Link>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
