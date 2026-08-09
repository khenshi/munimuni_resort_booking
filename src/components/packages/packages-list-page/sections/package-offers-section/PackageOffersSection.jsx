import { useState } from 'react'
import { useOffers } from '../../../../../features/offers/hooks/useOffers'
import {
  addDaysToISODate,
  getStayNightsByTab,
  getTodayISODate,
  isItemAvailableForDate,
} from '../../../../../features/offers/utils/availability'
import BookingGuardPopup from '../../feedback/BookingGuardPopup'
import usePackagesOfferFilters from '../../state/use-packages-offer-filters'
import OffersActiveFilters from './components/OffersActiveFilters'
import OffersCardsByTab from './components/OffersCardsByTab'
import OffersDateNotices from './components/OffersDateNotices'
import OffersFiltersBar from './components/OffersFiltersBar'
import {
  buildBookingTo,
  buildDetailsTo,
  filterByPax,
  getActiveFilterChips,
  getBookingPrefillState,
  getOffersHeading,
  getPaxMax,
  hasActiveFilters,
  markAndOrderByAvailability,
  sortItems,
} from '../../../../../features/offers/utils/offer-list'

export default function PackagesOffersSection({ activeTab }) {
  const { dayTours, overnight, cottages, addOns, isLoading, error, retry } = useOffers()

  const { activeFilters, updateActiveFilters, clearAllFilters } = usePackagesOfferFilters(activeTab)
  const [popupState, setPopupState] = useState({
    isOpen: false,
    title: '',
    message: '',
  })

  const { sortBy, paxValue, checkInDate } = activeFilters
  const heading = getOffersHeading(activeTab)

  const requiresStayDates = activeTab === 'overnight' || activeTab === 'daytour'
  const todayISODate = getTodayISODate()
  const minCheckInDate = addDaysToISODate(todayISODate, 1)
  const isPastOrTodaySelected = Boolean(checkInDate) && checkInDate <= todayISODate
  const stayNights = getStayNightsByTab(activeTab)
  const checkOutDate = checkInDate ? addDaysToISODate(checkInDate, stayNights) : ''
  const prefillGuestCount = paxValue.trim()
  const bookingPrefillState = getBookingPrefillState(checkInDate, checkOutDate, prefillGuestCount)

  const buildDetailsToForFilters = (basePath) =>
    buildDetailsTo(basePath, checkInDate, checkOutDate, prefillGuestCount)
  const buildBookingToForFilters = (offerType, offerId) =>
    buildBookingTo(offerType, offerId, checkInDate, checkOutDate, prefillGuestCount)

  const sortedOvernightOffers = markAndOrderByAvailability(
    sortItems(
      filterByPax(overnight, paxValue, getPaxMax),
      sortBy,
      (item) => item.title,
      (item) => item.price,
    ),
    checkInDate,
    requiresStayDates,
    isItemAvailableForDate,
  )

  const sortedAddOns = sortItems(
    filterByPax(addOns, paxValue, () => Number.POSITIVE_INFINITY),
    sortBy,
    (item) => item.title,
    (item) => item.price,
  )

  const sortedDayTourOffers = markAndOrderByAvailability(
    sortItems(
      filterByPax(dayTours, paxValue, () => Number.POSITIVE_INFINITY),
      sortBy,
      (item) => item.title,
      (item) => item.price,
    ),
    checkInDate,
    requiresStayDates,
    isItemAvailableForDate,
  )

  const sortedCottages = markAndOrderByAvailability(
    sortItems(
      filterByPax(cottages, paxValue, (item) => item.paxMax),
      sortBy,
      (item) => item.name,
      (item) => item.price,
    ),
    checkInDate,
    requiresStayDates,
    isItemAvailableForDate,
  )

  const overnightAvailableCount = sortedOvernightOffers.filter(
    (item) => !item.isUnavailableForSelectedDate,
  ).length
  const daytourAvailableCount = sortedDayTourOffers.filter(
    (item) => !item.isUnavailableForSelectedDate,
  ).length
  const cottagesAvailableCount = sortedCottages.filter(
    (item) => !item.isUnavailableForSelectedDate,
  ).length

  const showBookingGuardPopup = (title, message) => {
    setPopupState({
      isOpen: true,
      title,
      message,
    })
  }

  const closeBookingGuardPopup = () => {
    setPopupState((prev) => ({
      ...prev,
      isOpen: false,
    }))
  }

  const handleBookNowClick = (offerTitle, isUnavailableForSelectedDate) => {
    if (!checkInDate) {
      showBookingGuardPopup(
        'Select Date First',
        'Please select a check-in date first before booking this offer.',
      )
      return false
    }

    if (isPastOrTodaySelected) {
      showBookingGuardPopup(
        'Invalid Check-in Date',
        'Check-in date must be a future date (starting tomorrow).',
      )
      return false
    }

    if (isUnavailableForSelectedDate) {
      showBookingGuardPopup(
        'Offer Unavailable',
        `${offerTitle} is not available on the selected date.`,
      )
      return false
    }

    return true
  }

  const showActiveFilters = hasActiveFilters(sortBy, paxValue, checkInDate)
  const activeFilterChips = getActiveFilterChips(sortBy, paxValue, checkInDate)
  const statusPanelClass =
    'my-3 mb-[18px] rounded-xl border border-cyan/30 bg-white/90 p-[18px] text-ink/80'
  const actionButtonClass =
    'mt-4 inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-transparent bg-[linear-gradient(135deg,#00a9d8_0%,#0091b8_100%)] px-3.5 py-2.5 font-body text-[13px] font-semibold tracking-[.2px] text-white'

  return (
    <section
      className="flex flex-col rounded-[20px] border border-border-soft bg-white p-6 shadow-[0_18px_50px_rgba(22,32,51,.12)]"
      aria-labelledby="packages-list-heading"
    >
      <p className="font-body text-xs tracking-[.2em] text-ink/60 uppercase">Our Offers</p>
      <h2 className="mt-2 mb-[18px] text-ink" id="packages-list-heading">
        {heading}
      </h2>

      {isLoading ? (
        <div className={statusPanelClass} role="status" aria-live="polite">
          <h3 className="mb-1.5 text-[17px] text-ink">Loading offers</h3>
          <p>We are preparing the latest resort options.</p>
        </div>
      ) : null}

      {!isLoading && error ? (
        <div
          className={`${statusPanelClass} border-[rgba(184,55,55,.35)] bg-[#fff6f6]/95`}
          role="alert"
        >
          <h3 className="mb-1.5 text-[17px] text-ink">Offers could not be loaded</h3>
          <p>{error}</p>
          <button type="button" className={actionButtonClass} onClick={retry}>
            Try again
          </button>
        </div>
      ) : null}

      {!isLoading && !error ? (
        <OffersFiltersBar
          sortBy={sortBy}
          paxValue={paxValue}
          checkInDate={checkInDate}
          checkOutDate={checkOutDate}
          requiresStayDates={requiresStayDates}
          minCheckInDate={minCheckInDate}
          onSortChange={(value) => updateActiveFilters({ sortBy: value })}
          onPaxValueChange={(value) => updateActiveFilters({ paxValue: value })}
          onCheckInDateChange={(value) => updateActiveFilters({ checkInDate: value })}
        />
      ) : null}

      {!isLoading && !error ? (
        <OffersActiveFilters
          hasActiveFilters={showActiveFilters}
          activeFilterChips={activeFilterChips}
          onClearAll={clearAllFilters}
        />
      ) : null}

      {!isLoading && !error ? (
        <OffersDateNotices
          requiresStayDates={requiresStayDates}
          checkInDate={checkInDate}
          isPastOrTodaySelected={isPastOrTodaySelected}
          activeTab={activeTab}
          overnightAvailableCount={overnightAvailableCount}
          daytourAvailableCount={daytourAvailableCount}
          cottagesAvailableCount={cottagesAvailableCount}
        />
      ) : null}

      {!isLoading && !error ? (
        <OffersCardsByTab
          activeTab={activeTab}
          sortedOvernightOffers={sortedOvernightOffers}
          sortedAddOns={sortedAddOns}
          sortedDayTourOffers={sortedDayTourOffers}
          sortedCottages={sortedCottages}
          buildDetailsTo={buildDetailsToForFilters}
          buildBookingTo={buildBookingToForFilters}
          bookingPrefillState={bookingPrefillState}
          onBookNowClick={handleBookNowClick}
        />
      ) : null}

      <BookingGuardPopup
        isOpen={popupState.isOpen}
        title={popupState.title}
        message={popupState.message}
        onClose={closeBookingGuardPopup}
      />
    </section>
  )
}
