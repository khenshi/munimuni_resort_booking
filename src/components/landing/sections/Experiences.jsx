import { Link } from 'react-router-dom'
import { useOffers } from '../../../features/offers/hooks/useOffers'

export default function Experiences() {
  const { dayTours, overnight, isLoading } = useOffers()
  const featuredOffers = [...dayTours, ...overnight].slice(0, 3)
  return (
    <section
      className="relative bg-[radial-gradient(circle_at_15%_10%,rgba(0,169,216,.12),transparent_38%),linear-gradient(180deg,#f7fbfe_0%,#fff_100%)] px-5 py-20 max-[700px]:px-4 max-[700px]:py-14"
      id="featured-offers"
    >
      <div className="mx-auto w-full max-w-[1120px]">
        <header className="mx-auto mb-7 max-w-[760px] text-center">
          <h2 className="my-2.5 text-[clamp(28px,3vw,40px)] text-ink">
            Featured Offers & Cottages
          </h2>
          <p className="leading-[1.7] text-[rgba(22,32,51,.72)]">
            Discover our most loved stays, handpicked for comfort, privacy, and unforgettable views.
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
                  className="overflow-hidden rounded-[20px] border
            border-[rgba(22,32,51,.12)] shadow-[0_20px_48px_rgba(0,0,0,.1)]
            backdrop-blur-[14px] max-[700px]:w-[min(84vw,330px)] max-
            [700px]:flex-none max-[700px]:snap-start"
                  key={offer.slug}
                >
                  {offer.imageUrl ? (
                    <img
                      src={offer.imageUrl}
                      alt={offer.imageAlt || offer.title}
                      className="block h-[200px] w-full object-cover
            max-[700px]:h-[220px]"
                      loading="lazy"
                    />
                  ) : (
                    <div
                      className="flex h-[200px] w-full items-center
            justify-center bg-cyan/10 font-display text-lg text-ink/50"
                    >
                      {offer.title}
                    </div>
                  )}

                  <div className="p-4">
                    <h3
                      className="m-0 text-[22px] leading-tight text-
            ink"
                    >
                      {offer.title}
                    </h3>
                    <p
                      className="mt-2 mb-3.5 line-clamp-2 text-sm text-
            [rgba(22,32,51,.72)]"
                    >
                      {offer.description}
                    </p>

                    <div
                      className="flex items-center justify-between
            gap-2.5 text-sm text-[rgba(22,32,51,.78)]"
                    >
                      <div className="flex flex-col">
                        <span>
                          <strong className="text-ink">{offer.priceLabel}</strong>
                        </span>
                        <span>{offer.paxLabel ? offer.paxLabel : ''}</span>
                      </div>
                      <Link
                        className="font-semibold text-cyan no-underline
            transition hover:underline"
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
            className="inline-flex min-h-[35px] items-center justify-center rounded-[10px] bg-cyan px-5 py-2 font-semibold tracking-[.2px] text-white no-underline transition hover:-translate-y-px hover:shadow-[0_18px_40px_rgba(0,169,216,.32)] max-[700px]:w-full max-[700px]:max-w-[300px]"
            to="/packages"
          >
            View All Offers
          </Link>
        </div>
      </div>
    </section>
  )
}
