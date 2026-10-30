import { Link } from 'react-router-dom'
import { formatMoney } from '../../../features/offers/utils/public-package'
import { useOffers } from '../../../features/offers/hooks/useOffers'

export default function Experiences() {
  const { dayTours, overnight, isLoading, error, retry } = useOffers()
  const featuredOffers = [...overnight, ...dayTours].slice(0, 3)

  return (
    <section
      className="border-t border-ink/[0.06] bg-sand-soft px-4 pt-14 pb-14 sm:px-6 sm:pt-16 sm:pb-16 lg:px-8 lg:pt-20 lg:pb-20"
      id="featured-offers"
      aria-labelledby="featured-offers-heading"
    >
      <div className="mx-auto w-full max-w-[1400px]">
        <header className="mx-auto mb-12 max-w-[720px] text-center sm:mb-14 lg:mb-16">
          <h2
            className="m-0 font-display text-[clamp(32px,3.8vw,46px)] font-medium tracking-[-.025em] text-ink"
            id="featured-offers-heading"
          >
            Featured Offers & Stays
          </h2>
          <p className="mt-4 mb-0 font-body text-[15px] leading-[1.75] text-ink/75 sm:text-[16px]">
            Discover our most loved stays, handpicked for comfort, privacy, and unforgettable views.
          </p>
        </header>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:gap-8">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="flex flex-col overflow-hidden rounded-[24px] border border-ink/[0.06] bg-white p-4 shadow-sm"
              >
                <div className="aspect-[16/10] w-full animate-pulse rounded-[18px] bg-ink/[0.07]" />
                <div className="flex-1 space-y-3 p-4 pt-6">
                  <div className="h-6 w-3/4 animate-pulse rounded-md bg-ink/[0.08]" />
                  <div className="h-4 w-full animate-pulse rounded-md bg-ink/[0.05]" />
                  <div className="h-4 w-4/5 animate-pulse rounded-md bg-ink/[0.05]" />
                </div>
              </div>
            ))}
          </div>
        ) : error && featuredOffers.length === 0 ? (
          <div className="mx-auto max-w-[560px] rounded-[24px] border border-ink/[0.08] bg-white p-8 text-center shadow-sm sm:p-10">
            <h3 className="m-0 font-display text-xl font-semibold text-ink">
              Unable to load current offers
            </h3>
            <p className="mt-2.5 mb-0 font-body text-sm leading-relaxed text-ink/70">{error}</p>
            <button
              type="button"
              onClick={retry}
              className="mt-6 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-cyan px-7 py-2.5 font-body text-xs font-semibold text-white shadow-md shadow-cyan/20 transition-all hover:bg-[#009bc7] active:scale-95"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:gap-8">
            {featuredOffers.map((offer) => (
              <article
                className="group flex min-w-0 flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_2px_4px_rgba(22,32,51,.03),0_12px_32px_rgba(22,32,51,.06)] transition-shadow duration-200 hover:shadow-[0_4px_8px_rgba(22,32,51,.04),0_16px_40px_rgba(22,32,51,.1)]"
                key={offer.slug || offer.id}
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-sand/30">
                  {offer.imageUrl ? (
                    <img
                      src={offer.imageUrl}
                      alt={offer.imageAlt || offer.title}
                      className="h-full w-full object-cover outline-1 -outline-offset-1 outline-black/10 transition-transform duration-300 ease-out motion-safe:group-hover:scale-[1.03] motion-reduce:transition-none"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-cyan/10 p-5 font-display text-lg text-ink/50">
                      {offer.title}
                    </div>
                  )}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full border border-white/60 bg-white/90 px-3 py-1 font-body text-xs font-medium text-ink shadow-sm backdrop-blur-md">
                      {offer.offerType === 'overnight' ? 'Overnight Stay' : 'Day Tour'}
                    </span>
                    {offer.paxLabel ? (
                      <span className="inline-flex items-center rounded-full bg-ink/75 px-3 py-1 font-body text-xs font-medium text-white shadow-sm backdrop-blur-md">
                        {offer.paxLabel}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div>
                    <h3 className="m-0 font-body text-xl leading-snug font-semibold text-ink">
                      {offer.title}
                    </h3>
                    <p className="mt-2 mb-0 line-clamp-2 font-body text-sm leading-relaxed text-ink/65">
                      {offer.description}
                    </p>
                  </div>

                  <div className="mt-auto pt-6">
                    <div className="mb-5 border-t border-ink/10" />
                    <div className="flex flex-col gap-5">
                      <div>
                        <p className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 font-body">
                          <span className="text-sm font-normal text-ink/65">From</span>
                          <span className="whitespace-nowrap text-xl leading-snug font-semibold text-ink">
                            {formatMoney(offer.basePrice)}
                          </span>
                          {offer.type === 'OVERNIGHT' || offer.pricingMode === 'PER_PERSON' ? (
                            <span className="whitespace-nowrap text-sm font-normal text-ink/65">
                              / {offer.type === 'OVERNIGHT' ? 'night' : 'guest'}
                            </span>
                          ) : null}
                        </p>
                        <span className="mt-1.5 block text-[13px] leading-relaxed text-ink/60">
                          Rates vary by date
                        </span>
                      </div>
                      <Link
                        className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-cyan px-5 py-3 font-body text-sm font-medium text-white shadow-[0_2px_5px_rgba(0,169,216,.12)] transition-[background-color,scale] duration-150 hover:bg-[#009bc7] active:scale-[0.96] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
                        to={`/packages/offers/${offer.offerType}/${offer.slug}`}
                      >
                        View details
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-16 text-center max-[700px]:mt-12 sm:mt-20">
          <Link
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-ink/20 bg-white px-8 py-3 font-body text-[13px] font-semibold tracking-[.02em] text-ink shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-all duration-200 hover:-translate-y-px hover:border-cyan hover:bg-cyan/10 hover:text-cyan hover:shadow-[0_8px_24px_rgba(0,169,216,0.15)]"
            to="/packages"
          >
            <span>Explore all packages</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
