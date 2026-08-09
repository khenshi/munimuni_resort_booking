import { Link } from 'react-router-dom'

export default function PackageOfferCard({
  offer,
  to,
  isUnavailable = false,
  bookingTo,
  bookingState,
  onBookNowClick,
}) {
  const title = offer.title

  const handleBookNowClick = (event) => {
    const canProceed = onBookNowClick ? onBookNowClick() : true
    if (!canProceed) event.preventDefault()
  }

  const imageAlt = offer.imageAlt || offer.alt || `${title} resort offer`

  return (
    <article
      className="overflow-hidden rounded-xl border border-cyan/30 bg-white"
      role="listitem"
      key={offer.id ?? title}
    >
      <div className={`flex h-60 min-h-60 items-stretch ${isUnavailable ? 'opacity-[.58]' : ''}`}>
        <div className="flex flex-1 flex-col justify-between gap-1 p-5">
          {isUnavailable ? (
            <p className="mb-2 inline-flex w-fit rounded-full border border-ink/20 bg-ink/10 px-2.5 py-1 text-xs font-semibold leading-[1.2] tracking-[.1px] text-ink/80">
              Unavailable on selected date
            </p>
          ) : null}
          <h4 className="mb-1 line-clamp-2 overflow-hidden text-base text-ink">{title}</h4>
          <p className="line-clamp-2 overflow-hidden text-base font-semibold text-cyan">
            {offer.priceLabel}
          </p>
          <p className="line-clamp-2 overflow-hidden text-[13px] text-ink/70">{offer.paxLabel}</p>
          <p className="line-clamp-2 overflow-hidden text-sm leading-[1.5] text-ink/70">
            {offer.description}
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-3">
            {to ? (
              <Link
                to={to}
                className="mt-4 mr-2.5 inline-flex items-center justify-center rounded-[10px] border border-cyan/45 bg-white px-[13px] py-[9px] font-body text-[13px] font-semibold tracking-[.2px] text-ink no-underline transition hover:border-cyan/70 hover:bg-cyan/10 focus-visible:border-ink/50 focus-visible:outline-none"
              >
                View details
              </Link>
            ) : null}
            {bookingTo ? (
              <Link
                to={bookingTo}
                state={bookingState}
                className={`mt-4 mr-2.5 inline-flex items-center justify-center rounded-[10px] border border-transparent bg-[linear-gradient(135deg,#00a9d8_0%,#0091b8_100%)] px-[13px] py-[9px] font-body text-[13px] font-semibold tracking-[.2px] text-white no-underline transition hover:-translate-y-px hover:shadow-[0_6px_14px_rgba(0,169,216,.3)] focus-visible:border-ink/50 focus-visible:outline-none ${isUnavailable ? 'grayscale-[.35]' : ''}`}
                onClick={handleBookNowClick}
              >
                Book now
              </Link>
            ) : null}
          </div>
        </div>
        <div className="flex min-w-[200px] basis-[30%] items-center justify-center overflow-hidden bg-[#dce7ef]">
          {offer.imageUrl ? (
            <img
              className="h-full w-full object-cover"
              src={offer.imageUrl}
              alt={imageAlt}
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center border-l border-cyan/30 bg-[linear-gradient(135deg,rgba(0,169,216,.15)_0%,rgba(0,169,216,.08)_100%)] p-2.5 text-center text-sm font-semibold text-ink/50">
              {title}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
