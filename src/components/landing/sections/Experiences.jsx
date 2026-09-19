import { Link } from 'react-router-dom'
import { useOffers } from '../../../features/offers/hooks/useOffers'

export default function Experiences() {
  const { dayTours, overnight, isLoading } = useOffers()
  const featuredOffers = [...dayTours, ...overnight].slice(0, 3)
  return (
    <section
      className="relative overflow-hidden bg-[#edf8fb] px-5 py-24 max-[700px]:px-4 max-[700px]:py-16"
      id="featured-offers"
    >
      <div className="mx-auto w-full max-w-[1120px]">
        <header className="mb-8 flex items-end justify-between gap-6 max-[700px]:block">
          <div>
            <p className="ui-eyebrow text-cyan">Plan your escape</p>
            <h2 className="mt-3 text-[clamp(30px,3vw,44px)] text-ink">Featured offers & stays</h2>
          </div>
          <p className="leading-[1.7] text-[rgba(22,32,51,.72)]">
            Flexible ways to enjoy the coast, from a sun-filled day trip to a quiet overnight stay.
          </p>
        </header>

        <div className="grid grid-cols-3 gap-4 max-[980px]:grid-cols-2 max-[700px]:flex max-[700px]:snap-x max-[700px]:gap-3 max-[700px]:overflow-x-auto max-[700px]:px-1 max-[700px]:pt-0.5 max-[700px]:pb-2.5 max-[700px]:[scrollbar-width:none] max-[700px]:[&::-webkit-scrollbar]:hidden">
          {isLoading
            ? // Skeleton loader while fetching live offers
              Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-[360px] animate-pulse rounded-[20px] bg-
            slate-200"
                />
              ))
            : featuredOffers.map((offer) => (
                <article
                  className="group overflow-hidden rounded-[22px] border border-ink/10 bg-white shadow-[0_18px_48px_rgba(22,32,51,.1)] transition-transform duration-300 hover:-translate-y-1 max-[700px]:w-[min(84vw,330px)] max-[700px]:flex-none max-[700px]:snap-start"
                  key={offer.slug}
                >
                  {offer.imageUrl ? (
                    <img
                      src={offer.imageUrl}
                      alt={offer.imageAlt || offer.title}
                      className="block h-[210px] w-full object-cover transition duration-500 group-hover:scale-105 max-[700px]:h-[220px]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-[210px] w-full items-center justify-center bg-cyan/10 font-display text-lg text-ink/50">
                      {offer.title}
                    </div>
                  )}

                  <div className="p-4">
                    <h3 className="m-0 text-[22px] leading-tight text-ink">{offer.title}</h3>
                    <p className="mt-2 mb-3.5 line-clamp-2 text-sm text-ink/70">
                      {offer.description}
                    </p>

                    <div className="flex items-center justify-between gap-2.5 text-sm text-ink/75">
                      <div className="flex flex-col">
                        <span>
                          <strong className="text-ink">{offer.priceLabel}</strong>
                        </span>
                        <span>{offer.paxLabel ? offer.paxLabel : ''}</span>
                      </div>
                      <Link
                        className="font-semibold text-cyan no-underline transition hover:underline"
                        to={`/packages/offers/${offer.offerType}/${offer.slug}`}
                      >
                        View Offer
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
        </div>

        <div className="mt-6 flex justify-center">
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-cyan px-6 py-2.5 font-semibold tracking-[.2px] text-white no-underline transition hover:-translate-y-px hover:shadow-[0_18px_40px_rgba(0,169,216,.32)] max-[700px]:w-full max-[700px]:max-w-[300px]"
            to="/packages"
          >
            View All Offers
          </Link>
        </div>
      </div>
    </section>
  )
}
