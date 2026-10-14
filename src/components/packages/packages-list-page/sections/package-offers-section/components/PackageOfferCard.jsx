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
          <h3 className="mt-3 font-display text-[25px] leading-tight font-medium text-ink">
            {title}
          </h3>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink/75">
            {offer.description}
          </p>
          {offer.paxLabel ? (
            <p className="mt-4 flex items-center gap-2 text-xs font-medium text-ink/75">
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
        </div>
      </div>
      <div className="package-card-actions">
        <p className="package-card-price font-display text-[23px] leading-snug font-semibold text-ink">
          {offer.priceLabel}
        </p>
        <div className="package-card-buttons">
          {bookingTo ? (
            <Link
              to={bookingTo}
              state={bookingState}
              onClick={handleBookNowClick}
              className="ui-button ui-button-primary w-full text-center"
              aria-label={`Book ${title}`}
            >
              Book now
            </Link>
          ) : null}
          {to ? (
            <Link
              to={to}
              className="ui-button ui-button-secondary w-full text-center"
              aria-label={`View details for ${title}`}
            >
              View details
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  )
}
