import SeasonalRateNotice from '../../../../../../features/booking/SeasonalRateNotice'
import { formatMoney } from '../../../../../../features/offers/utils/public-package'
import PackageCardGallery from './PackageCardGallery'
import { Link } from 'react-router-dom'

export default function PackageOfferCard({
  offer,
  to,
  isUnavailable = false,
  bookingTo,
  bookingState,
  onBookNowClick,
  imageLoading = 'lazy',
}) {
  const title = offer.title
  const offerType = offer.offerType ?? (offer.type === 'OVERNIGHT' ? 'overnight' : 'daytour')
  const handleBookNowClick = (event) => {
    if (onBookNowClick && !onBookNowClick()) event.preventDefault()
  }

  return (
    <article className="package-card" role="listitem">
      <div className="package-card-left">
        <PackageCardGallery
          offer={offer}
          imageLoading={imageLoading}
          isUnavailable={isUnavailable}
        />
        <div className="package-card-details">
          <span className="inline-flex w-fit rounded-full bg-ocean/[.08] px-3 py-1 text-xs font-semibold text-ocean">
            {offerType === 'overnight' ? 'Overnight Stay' : 'Day Tour'}
          </span>
          <h3 className="mt-3 font-display text-[25px] leading-tight font-medium text-ink max-[1099px]:text-[23px]">
            {title}
          </h3>
          <p className="mt-3 line-clamp-3 max-w-[52ch] text-[13px] leading-6 text-ink/65">
            {offer.description}
          </p>
          {offer.paxLabel ? (
            <p className="mt-3 mb-2 flex items-center gap-2 text-xs font-medium text-ink/70">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <circle cx="9" cy="7" r="3" />
                <path d="M3 21v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6M21 21v-3a6 6 0 0 0-4-5.65" />
              </svg>
              {offer.paxLabel}
            </p>
          ) : null}
          {to ? (
            <Link
              to={to}
              className="mt-4 inline-flex min-h-11 items-center rounded-sm text-xs font-medium text-ocean underline decoration-ocean/30 underline-offset-4 hover:decoration-ocean focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
              aria-label={`View details for ${title}`}
            >
              View details{' '}
              <span aria-hidden="true" className="ml-2">
                ↗
              </span>
            </Link>
          ) : null}
        </div>
      </div>
      <div className="package-card-actions">
        <div className="package-card-price">
          <p className="mb-1 text-xs text-ink/60">{offer.priceCaption || 'Regular rate'}</p>
          <p className="whitespace-nowrap font-body text-[18px] leading-snug font-semibold text-ink">
            {offer.priceLabel}
          </p>
          {offer.pricingQuote ? (
            <>
              <p className="mt-1 text-xs text-ink/65">
                {formatMoney(offer.pricingQuote.pricing.totalAmount)} total for selected dates
              </p>
              <SeasonalRateNotice pricing={offer.pricingQuote.pricing} regularPackage={offer} />
            </>
          ) : !offer.hasSelectedDates ? (
            <p className="mt-1 text-[11px] text-ink/60">Varies by date</p>
          ) : (
            <p className="mt-1 text-[11px] text-ink/60">Confirm dates and guests to see pricing</p>
          )}
        </div>
        <div className="package-card-buttons">
          {bookingTo ? (
            <Link
              to={bookingTo}
              state={bookingState}
              onClick={handleBookNowClick}
              className="ui-button ui-button-primary w-full text-center"
              aria-label={`Book ${title}`}
            >
              Book now{' '}
              <span aria-hidden="true" className="ml-2">
                →
              </span>
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  )
}
