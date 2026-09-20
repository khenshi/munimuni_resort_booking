import { Link } from 'react-router-dom'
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
                className="group flex flex-col overflow-hidden rounded-[24px] border border-ink/[0.08] bg-white shadow-[0_12px_36px_rgba(22,32,51,.06)] transition-all duration-300 hover:-translate-y-1.5 hover:border-cyan/35 hover:shadow-[0_22px_50px_rgba(22,32,51,.13)]"
                key={offer.slug || offer.id}
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-sand/30">
                  {offer.imageUrl ? (
                    <img
                      src={offer.imageUrl}
                      alt={offer.imageAlt || offer.title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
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
                    <span className="inline-flex items-center rounded-full border border-white/60 bg-white/90 px-3 py-1 font-body text-[11px] font-semibold text-ink shadow-sm backdrop-blur-md">
                      {offer.offerType === 'overnight' ? 'Overnight Stay' : 'Day Tour'}
                    </span>
                    {offer.paxLabel ? (
                      <span className="inline-flex items-center rounded-full bg-ink/75 px-3 py-1 font-body text-[11px] font-medium text-white shadow-sm backdrop-blur-md">
                        {offer.paxLabel}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                  <div>
                    <h3 className="m-0 font-display text-[23px] font-bold leading-snug text-ink transition-colors duration-200 group-hover:text-cyan sm:text-[25px]">
                      {offer.title}
                    </h3>
                    <p className="mt-2.5 mb-0 line-clamp-2 font-body text-[13.5px] leading-relaxed text-ink/70 sm:text-[14px]">
                      {offer.description}
                    </p>
                  </div>

                  <div className="pt-6">
                    <div className="mb-4 border-t border-ink/[0.07]" />
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex flex-col">
                        <span className="font-body text-[10px] font-bold tracking-[.1em] text-ink/45 uppercase">
                          Rates from
                        </span>
                        <span className="font-body text-[17px] font-bold text-ink sm:text-[19px]">
                          {offer.priceLabel}
                        </span>
                      </div>
                      <Link
                        className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[12px] bg-cyan px-5 py-2 font-body text-[12.5px] font-semibold text-white shadow-[0_8px_20px_rgba(0,169,216,.2)] transition-all duration-200 hover:-translate-y-px hover:bg-[#009bc7] hover:shadow-[0_12px_26px_rgba(0,169,216,.28)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan sm:text-[13px]"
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
