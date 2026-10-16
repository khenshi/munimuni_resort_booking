import { useEffect, useState } from 'react'
import PackagesCatalogueIntro from '../PackagesCatalogueIntro'
import { checkPackageAvailability } from '../../../../../api/packages'
import { useOffers } from '../../../../../features/offers/hooks/useOffers'
import {
  addDaysToISODate,
  getStayNightsByTab,
  getTodayISODate,
} from '../../../../../features/offers/utils/availability'
import BookingGuardPopup from '../../feedback/BookingGuardPopup'
import { OffersLoadingSkeleton } from '../../../../shared/loading/LoadingSkeletons'
import usePackagesOfferFilters from '../../state/use-packages-offer-filters'
import OffersCardsByTab from './components/OffersCardsByTab'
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
  sortItems,
} from '../../../../../features/offers/utils/offer-list'

export default function PackagesOffersSection({ activeTab, onTabChange }) {
  const { dayTours, overnight, isLoading, error, retry } = useOffers()
  const [availabilityResult, setAvailabilityResult] = useState({ key: '', data: {} })

  const { activeFilters, updateActiveFilters, clearAllFilters } = usePackagesOfferFilters(activeTab)
  const [popupState, setPopupState] = useState({
    isOpen: false,
    title: '',
    message: '',
  })
  const { sortBy, paxValue, checkInDate, checkOutDate: storedCheckOutDate } = activeFilters
  const heading = getOffersHeading(activeTab)

  const requiresStayDates =
    activeTab === 'all' || activeTab === 'overnight' || activeTab === 'daytour'
  const todayISODate = getTodayISODate()
  const minCheckInDate = todayISODate
  const isPastOrTodaySelected = Boolean(checkInDate) && checkInDate < todayISODate
  const stayNights = getStayNightsByTab(activeTab)
  const checkOutDate =
    (activeTab === 'overnight' || activeTab === 'all') &&
    storedCheckOutDate &&
    storedCheckOutDate > checkInDate
      ? storedCheckOutDate
      : checkInDate
        ? addDaysToISODate(checkInDate, stayNights)
        : ''
  const prefillGuestCount = paxValue.trim()
  const bookingPrefillState = getBookingPrefillState(checkInDate, checkOutDate, prefillGuestCount)
  const availabilityKey = `${activeTab}|${checkInDate}|${checkOutDate}|${Number(paxValue) || 1}`
  const availabilityBySlug =
    availabilityResult.key === availabilityKey ? availabilityResult.data : {}
  const isCheckingFilters = Boolean(
    checkInDate && !isPastOrTodaySelected && availabilityResult.key !== availabilityKey,
  )

  const buildDetailsToForFilters = (basePath) =>
    buildDetailsTo(basePath, checkInDate, checkOutDate, prefillGuestCount)
  const buildBookingToForFilters = (offerType, offerId) =>
    buildBookingTo(offerType, offerId, checkInDate, checkOutDate, prefillGuestCount)

  useEffect(() => {
    if (!checkInDate || isPastOrTodaySelected) {
      return
    }
    const offers =
      activeTab === 'all'
        ? [...overnight, ...dayTours]
        : activeTab === 'overnight'
          ? overnight
          : dayTours
    if (!offers.length) return
    let active = true
    Promise.allSettled(
      offers.map(async (offer) => {
        const isOvernight = offer.offerType === 'overnight' || offer.type === 'OVERNIGHT'
        const result = await checkPackageAvailability(offer.slug, {
          startDate: checkInDate,
          endDate: isOvernight ? checkOutDate : undefined,
          guestCount: Number(paxValue) || 1,
        })
        return [offer.slug, result]
      }),
    ).then((results) => {
      if (!active) return
      setAvailabilityResult({
        key: availabilityKey,
        data: Object.fromEntries(
          results.filter((result) => result.status === 'fulfilled').map((result) => result.value),
        ),
      })
    })
    return () => {
      active = false
    }
  }, [
    activeTab,
    availabilityKey,
    checkInDate,
    checkOutDate,
    dayTours,
    overnight,
    paxValue,
    isPastOrTodaySelected,
  ])

  const applyAvailability = (offers) =>
    offers
      .map((offer) => ({
        ...offer,
        isUnavailableForSelectedDate: availabilityBySlug[offer.slug]?.available === false,
      }))
      .sort(
        (first, second) =>
          Number(first.isUnavailableForSelectedDate) - Number(second.isUnavailableForSelectedDate),
      )

  const sortedAllOffers = applyAvailability(
    sortItems(
      [
        ...filterByPax(overnight, paxValue, getPaxMax),
        ...filterByPax(dayTours, paxValue, () => Number.POSITIVE_INFINITY),
      ],
      sortBy,
      (item) => item.title,
      (item) => item.price,
    ),
  )

  const sortedOvernightOffers = applyAvailability(
    sortItems(
      filterByPax(overnight, paxValue, getPaxMax),
      sortBy,
      (item) => item.title,
      (item) => item.price,
    ),
  )

  const sortedDayTourOffers = applyAvailability(
    sortItems(
      filterByPax(dayTours, paxValue, () => Number.POSITIVE_INFINITY),
      sortBy,
      (item) => item.title,
      (item) => item.price,
    ),
  )

  const allAvailableCount = sortedAllOffers.filter(
    (item) => !item.isUnavailableForSelectedDate,
  ).length
  const overnightAvailableCount = sortedOvernightOffers.filter(
    (item) => !item.isUnavailableForSelectedDate,
  ).length
  const daytourAvailableCount = sortedDayTourOffers.filter(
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
      showBookingGuardPopup('Invalid Check-in Date', 'Check-in date cannot be in the past.')
      return false
    }

    if (isCheckingFilters) {
      showBookingGuardPopup(
        'Checking Availability',
        'Please wait while we verify the latest availability.',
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

  const handleRemoveFilter = (filterKey) => {
    if (filterKey === 'pax') updateActiveFilters({ paxValue: '' })
    if (filterKey === 'checkInDate') updateActiveFilters({ checkInDate: '' })
    if (filterKey === 'sortBy') updateActiveFilters({ sortBy: 'recommended' })
  }

  const showActiveFilters = hasActiveFilters(sortBy, paxValue, checkInDate)
  const activeFilterChips = getActiveFilterChips(sortBy, paxValue, checkInDate)
  const statusPanelClass =
    'my-3 mb-[18px] rounded-xl border border-cyan/30 bg-white/90 p-[18px] text-ink/80'
  const actionButtonClass = 'ui-button ui-button-primary mt-4'

  return (
    <section className="flex flex-col" aria-labelledby="packages-list-heading">
      <h2 className="sr-only" id="packages-list-heading">
        {heading}
      </h2>

      {isLoading ? <OffersLoadingSkeleton /> : null}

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
          isPastOrTodaySelected={isPastOrTodaySelected}
          activeTab={activeTab}
          allAvailableCount={allAvailableCount}
          overnightAvailableCount={overnightAvailableCount}
          daytourAvailableCount={daytourAvailableCount}
          activeFilterChips={activeFilterChips}
          hasActiveFilters={showActiveFilters}
          onSortChange={(value) => updateActiveFilters({ sortBy: value })}
          onPaxValueChange={(value) => updateActiveFilters({ paxValue: value })}
          onCheckInDateChange={(value) => updateActiveFilters({ checkInDate: value })}
          onCheckOutDateChange={(value) => updateActiveFilters({ checkOutDate: value })}
          onRemoveFilter={handleRemoveFilter}
          onClearAll={clearAllFilters}
        />
      ) : null}

      <PackagesCatalogueIntro activeTab={activeTab} onTabChange={onTabChange} />

      {!isLoading && !error ? (
        <div className="package-catalogue-results">
          <OffersCardsByTab
            activeTab={activeTab}
            sortedAllOffers={sortedAllOffers}
            sortedOvernightOffers={sortedOvernightOffers}
            sortedDayTourOffers={sortedDayTourOffers}
            buildDetailsTo={buildDetailsToForFilters}
            buildBookingTo={buildBookingToForFilters}
            bookingPrefillState={bookingPrefillState}
            onBookNowClick={handleBookNowClick}
          />
        </div>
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
