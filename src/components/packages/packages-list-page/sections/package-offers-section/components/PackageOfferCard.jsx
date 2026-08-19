import { Link } from 'react-router-dom'

export default function PackageOfferCard({
  offer,
  to,
  isUnavailable = false,
  bookingTo,
  bookingState,
  onBookNowClick,
  featured = false,
}) {
  const title = offer.title

  const handleBookNowClick = (event) => {
    const canProceed = onBookNowClick ? onBookNowClick() : true
    if (!canProceed) event.preventDefault()
  }

  const imageAlt = offer.imageAlt || offer.alt || `${title} resort offer`

  return (
    <article
      className={`group h-full overflow-hidden rounded-[18px] border border-ink/10 bg-white shadow-[0_14px_34px_rgba(22,32,51,.08)] transition-[transform,box-shadow,border-color] duration-300 hover:border-cyan/25 hover:shadow-[0_22px_48px_rgba(22,32,51,.13)] ${
        featured
          ? 'col-span-full grid min-h-[320px] grid-cols-[minmax(280px,.9fr)_minmax(0,1.1fr)] max-[820px]:flex max-[820px]:flex-col'
          : 'flex flex-col'
      }`}
      role="listitem"
      key={offer.id ?? title}
    >
      <div
        className={`relative overflow-hidden bg-[#dce7ef] ${
          featured ? 'min-h-full max-[820px]:aspect-[16/10] max-[820px]:min-h-0' : 'aspect-[16/10]'
        }`}
      >
        {offer.imageUrl ? (
          <img
            className={`h-full w-full object-cover transition-transform duration-500 ${isUnavailable ? 'grayscale-[.35] opacity-70' : ''}`}
            src={offer.imageUrl}
            alt={imageAlt}
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,rgba(0,169,216,.18)_0%,rgba(22,32,51,.1)_100%)] p-5 text-center font-display text-xl text-ink/55">
            {title}
          </div>
        )}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/35 to-transparent"
          aria-hidden="true"
        />

        {isUnavailable ? (
          <p className="absolute top-3 left-3 inline-flex w-fit rounded-full border border-white/20 bg-ink/85 px-2.5 py-1.5 text-[11px] font-semibold leading-none tracking-[.1px] text-white shadow-sm backdrop-blur-sm">
            Unavailable for selected date
          </p>
        ) : null}
      </div>

      <div
        className={`flex flex-1 flex-col ${
          featured ? 'justify-center p-8 max-[960px]:p-6 max-[560px]:p-4' : 'p-5 max-[560px]:p-4'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <h4 className="font-display text-[24px] leading-[1.15] text-ink">{title}</h4>
          <p className="shrink-0 text-base font-semibold text-cyan">{offer.priceLabel}</p>
        </div>

        {offer.paxLabel ? (
          <p className="mt-2 inline-flex w-fit items-center rounded-full bg-ink/[.055] px-2.5 py-1 text-xs font-medium text-ink/65">
            {offer.paxLabel}
          </p>
        ) : null}

        <p
          className={`mt-3 text-sm leading-[1.65] text-ink/68 ${featured ? 'max-w-[580px]' : 'line-clamp-3'}`}
        >
          {offer.description}
        </p>

        {to || bookingTo ? (
          <div
            className={`mt-auto grid grid-cols-2 gap-2.5 pt-5 max-[420px]:grid-cols-1 ${featured ? 'max-w-[420px]' : ''}`}
          >
            {to ? (
              <Link to={to} className="ui-button ui-button-secondary w-full">
                View details
              </Link>
            ) : null}
            {bookingTo ? (
              <Link
                to={bookingTo}
                state={bookingState}
                className={`ui-button ui-button-primary w-full ${isUnavailable ? 'grayscale-[.35]' : ''}`}
                onClick={handleBookNowClick}
                aria-label={`Book ${title}`}
              >
                Book now
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  )
}
