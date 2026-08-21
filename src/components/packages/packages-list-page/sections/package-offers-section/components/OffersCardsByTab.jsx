import PackageOfferCard from './PackageOfferCard'

export default function OffersCardsByTab({
  activeTab,
  sortedOvernightOffers,
  sortedAddOns,
  sortedDayTourOffers,
  sortedCottages,
  buildDetailsTo,
  buildBookingTo,
  bookingPrefillState,
  onBookNowClick,
}) {
  const gridClass = 'grid grid-cols-2 items-stretch gap-5 max-[820px]:grid-cols-1 max-[560px]:gap-4'
  const statusPanelClass =
    'my-3 mb-[18px] rounded-xl border border-cyan/30 bg-white/90 p-[18px] text-ink/80'
  const activeOffers =
    activeTab === 'overnight'
      ? sortedOvernightOffers
      : activeTab === 'addons'
        ? sortedAddOns
        : [...sortedDayTourOffers, ...sortedCottages]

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
      ) : activeTab === 'addons' ? (
        <div className={gridClass} role="list" aria-label="Available add-ons">
          {sortedAddOns.map((item) => (
            <PackageOfferCard key={item.id} offer={item} />
          ))}
        </div>
      ) : (
        <>
          <div className={`${gridClass} mb-6`} role="list" aria-label="Day tour options">
            {sortedDayTourOffers.map((offer) => (
              <PackageOfferCard
                key={offer.id}
                offer={offer}
                featured
                to={buildDetailsTo(`/packages/offers/daytour/${offer.id}`)}
                bookingTo={buildBookingTo('daytour', offer.id)}
                bookingState={bookingPrefillState}
                isUnavailable={offer.isUnavailableForSelectedDate}
                onBookNowClick={() =>
                  onBookNowClick(offer.title, offer.isUnavailableForSelectedDate)
                }
              />
            ))}
          </div>

          <div className="mt-8 border-t border-ink/10 pt-7">
            <p className="ui-eyebrow">Complete Your Day</p>
            <h3 className="mt-1.5 font-display text-[26px] text-ink">Cottage Rental Choices</h3>
            <p className="mt-1.5 max-w-[620px] text-sm leading-[1.6] text-ink/65">
              Select one cottage option to add to your day tour booking.
            </p>
          </div>

          <div className={`${gridClass} mt-3.5`} role="list" aria-label="Available cottage options">
            {sortedCottages.map((cottage) => (
              <PackageOfferCard
                key={cottage.id}
                offer={cottage}
                to={buildDetailsTo(`/packages/offers/daytour/cottage-${cottage.id}`)}
                bookingTo={buildBookingTo('daytour', `cottage-${cottage.id}`)}
                bookingState={bookingPrefillState}
                isUnavailable={cottage.isUnavailableForSelectedDate}
                onBookNowClick={() =>
                  onBookNowClick(cottage.name, cottage.isUnavailableForSelectedDate)
                }
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
