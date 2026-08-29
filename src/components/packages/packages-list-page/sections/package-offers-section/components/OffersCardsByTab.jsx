import PackageOfferCard from './PackageOfferCard'

export default function OffersCardsByTab({
  activeTab,
  sortedOvernightOffers,
  sortedDayTourOffers,
  buildDetailsTo,
  buildBookingTo,
  bookingPrefillState,
  onBookNowClick,
}) {
  const gridClass = 'grid grid-cols-2 items-stretch gap-5 max-[820px]:grid-cols-1 max-[560px]:gap-4'
  const statusPanelClass =
    'my-3 mb-[18px] rounded-xl border border-cyan/30 bg-white/90 p-[18px] text-ink/80'
  const activeOffers = activeTab === 'overnight' ? sortedOvernightOffers : sortedDayTourOffers

  if (activeOffers.length === 0) {
    return (
      <div className={statusPanelClass} role="status">
        <h3 className="mb-1.5 text-[17px] text-ink">No offers found</h3>
        <p>There are no active offers in this category right now. Please check again later.</p>
      </div>
    )
  }

  return (
    <div className="min-h-0 flex-auto" aria-label="Available resort offers">
      {activeTab === 'overnight' ? (
        <div className={gridClass} role="list" aria-label="Overnight package offers">
          {sortedOvernightOffers.map((offer) => (
            <PackageOfferCard
              key={offer.id}
              offer={offer}
              to={buildDetailsTo(`/packages/offers/overnight/${offer.id}`)}
              bookingTo={buildBookingTo('overnight', offer.id)}
              bookingState={bookingPrefillState}
              isUnavailable={offer.isUnavailableForSelectedDate}
              onBookNowClick={() => onBookNowClick(offer.title, offer.isUnavailableForSelectedDate)}
            />
          ))}
        </div>
      ) : (
        <div className={gridClass} role="list" aria-label="Day tour options">
          {sortedDayTourOffers.map((offer) => (
            <PackageOfferCard
              key={offer.id}
              offer={offer}
              featured={offer.pricingMode === 'PER_PERSON'}
              to={buildDetailsTo(`/packages/offers/daytour/${offer.id}`)}
              bookingTo={buildBookingTo('daytour', offer.id)}
              bookingState={bookingPrefillState}
              isUnavailable={offer.isUnavailableForSelectedDate}
              onBookNowClick={() => onBookNowClick(offer.title, offer.isUnavailableForSelectedDate)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
