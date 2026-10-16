import PackageOfferCard from './PackageOfferCard'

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
  const activeOffers =
    activeTab === 'all'
      ? sortedAllOffers
      : activeTab === 'overnight'
        ? sortedOvernightOffers
        : sortedDayTourOffers

  if (!activeOffers.length) {
    return (
      <div
        className="package-results-empty rounded-2xl border border-ocean/20 bg-white p-8 text-center"
        role="status"
        key={activeTab}
      >
        <h3 className="font-display text-xl text-ink">No offers found</h3>
        <p className="mt-2 text-sm text-ink/75">
          There are no active offers matching this selection. Try clearing your filters or check
          again later.
        </p>
      </div>
    )
  }

  return (
    <div
      className="package-results grid gap-4"
      role="list"
      aria-label="Available resort offers"
      key={activeTab}
    >
      {activeOffers.map((offer, index) => {
        const offerType = offer.offerType ?? (offer.type === 'OVERNIGHT' ? 'overnight' : 'daytour')
        return (
          <PackageOfferCard
            key={`${offerType}-${offer.id}`}
            offer={offer}
            to={buildDetailsTo(`/packages/offers/${offerType}/${offer.id}`)}
            bookingTo={buildBookingTo(offerType, offer.id)}
            bookingState={bookingPrefillState}
            isUnavailable={offer.isUnavailableForSelectedDate}
            imageLoading={index === 0 ? 'eager' : 'lazy'}
            onBookNowClick={() =>
              onBookNowClick
                ? onBookNowClick(offer.title, offer.isUnavailableForSelectedDate, offer.slug)
                : true
            }
          />
        )
      })}
    </div>
  )
}
