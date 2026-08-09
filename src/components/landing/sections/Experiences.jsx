import { Link } from 'react-router-dom'
import { getFeaturedCottages } from '../../../features/offers/utils/offer-catalog'

// Select the first 3 cottages to feature as highlighted offers on the landing page, adding a 'to' property for linking to their details page
const featuredOffers = getFeaturedCottages(3).map((cottage) => ({
  ...cottage,
  to: `/packages/offers/daytour/cottage-${cottage.id}`,
}))

export default function Experiences() {
  return (
    <section
      className="relative bg-[radial-gradient(circle_at_15%_10%,rgba(0,169,216,.12),transparent_38%),linear-gradient(180deg,#f7fbfe_0%,#fff_100%)] px-5 py-20 max-[700px]:px-4 max-[700px]:py-14"
      id="featured-offers"
    >
      <div className="mx-auto w-full max-w-[1120px]">
        <header className="mx-auto mb-7 max-w-[760px] text-center">
          <p className="text-xs tracking-[.2em] text-[rgba(22,32,51,.56)] uppercase">
            Stay Selection
          </p>
          <h2 className="my-2.5 text-[clamp(28px,3vw,40px)] text-ink">
            Featured Offers & Cottages
          </h2>
          <p className="leading-[1.7] text-[rgba(22,32,51,.72)]">
            Discover our most loved stays, handpicked for comfort, privacy, and unforgettable views.
          </p>
        </header>

        <div className="grid grid-cols-3 gap-4 max-[980px]:grid-cols-2 max-[700px]:flex max-[700px]:snap-x max-[700px]:gap-3 max-[700px]:overflow-x-auto max-[700px]:px-1 max-[700px]:pt-0.5 max-[700px]:pb-2.5 max-[700px]:[scrollbar-width:none] max-[700px]:[&::-webkit-scrollbar]:hidden">
          {featuredOffers.map((offer) => (
            <article
              className="overflow-hidden rounded-[20px] border border-[rgba(22,32,51,.12)] shadow-[0_20px_48px_rgba(0,0,0,.1)] backdrop-blur-[14px] max-[700px]:w-[min(84vw,330px)] max-[700px]:flex-none max-[700px]:snap-start"
              key={offer.title}
            >
              <img
                src={offer.imageUrl}
                alt={offer.alt}
                className="block h-[200px] w-full object-cover max-[700px]:h-[220px]"
              />

              <div className="p-4">
                <h3 className="m-0 text-[22px] leading-tight text-ink">{offer.name}</h3>
                <p className="mt-2 mb-3.5 text-sm text-[rgba(22,32,51,.72)]">{offer.description}</p>

                <div className="flex items-center justify-between gap-2.5 text-sm text-[rgba(22,32,51,.78)]">
                  <span>
                    <strong className="text-ink">{offer.priceLabel}</strong> · {offer.paxLabel}
                  </span>
                  <a className="font-semibold text-cyan no-underline" href={offer.to}>
                    View Offer
                  </a>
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
