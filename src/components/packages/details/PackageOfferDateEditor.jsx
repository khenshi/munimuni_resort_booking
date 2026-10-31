import SeasonalRateNotice from '../../../features/booking/SeasonalRateNotice'
import GuestCounter from '../../shared/inputs/GuestCounter'
import useTodayISODate from '../../../features/offers/hooks/useTodayISODate'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { quoteReservation } from '../../../api/reservations'
import { getNightlyPricing } from '../../../features/booking/nightly-pricing'
import { formatMoney } from '../../../features/offers/utils/public-package'
import { publicErrorMessage } from '../../../api/client'
import { getStayDateError, isValidISODate } from '../../../features/offers/utils/availability'
import OvernightAvailabilityCalendar from './OvernightAvailabilityCalendar'

export default function PackageOfferDateEditor({
  offerType,
  offerId,
  offerTitle,
  offerSubtitle,
  offerPriceInfo,
  offerPriceCaption,
  regularPackage,
  packageId,
  packageType,
  maxGuests,
  includedGuests,
  initialCheckInDate = '',
  initialCheckOutDate = '',
  initialGuests = '',
}) {
  const navigate = useNavigate()
  const [checkInDate, setCheckInDate] = useState(initialCheckInDate)
  const [checkOutDate, setCheckOutDate] = useState(
    packageType === 'OVERNIGHT' ? initialCheckOutDate : '',
  )
  const [guestCount, setGuestCount] = useState(initialGuests || '1')
  const [requestState, setRequestState] = useState({
    key: '',
    status: 'idle',
    data: null,
    error: '',
  })
  const [retryVersion, setRetryVersion] = useState(0)
  const todayISODate = useTodayISODate()
  const minCheckInDate = todayISODate

  const isDateSelected = Boolean(checkInDate)
  const isPastOrTodaySelected = isDateSelected && checkInDate < todayISODate
  const parsedGuestCount = Number(guestCount)
  const hasGuestCount =
    Number.isInteger(parsedGuestCount) && parsedGuestCount > 0 && parsedGuestCount <= 1000
  const exceedsPackageLimit = Boolean(maxGuests && parsedGuestCount > maxGuests)
  const hitsPackageLimit = Boolean(maxGuests && parsedGuestCount === maxGuests)
  const isOvernight = packageType === 'OVERNIGHT'
  const hasCompleteRange =
    !isOvernight || (isValidISODate(checkOutDate) && checkOutDate > checkInDate)
  const canCheck = Boolean(
    packageId &&
    isValidISODate(checkInDate) &&
    hasGuestCount &&
    !isPastOrTodaySelected &&
    !exceedsPackageLimit &&
    hasCompleteRange,
  )
  const requestKey = JSON.stringify([
    packageId,
    packageType,
    checkInDate,
    checkOutDate,
    guestCount,
    retryVersion,
  ])
  const currentRequest = requestState.key === requestKey ? requestState : null
  const quote = canCheck ? currentRequest?.data : null
  const availability = quote?.availability
  const nightly = getNightlyPricing(quote?.pricing)
  const guestRate = quote?.pricing?.breakdown?.find(
    (entry) => entry.sourcePackageId === packageId && entry.unit === 'PER_GUEST',
  )
  const hasDateInput = Boolean(checkInDate || checkOutDate)
  const isChecking = canCheck && (!currentRequest || currentRequest.status === 'pending')
  const error = currentRequest?.error || ''
  const canBook = Boolean(
    canCheck &&
    availability?.available === true &&
    !isChecking &&
    !error &&
    quote?.pricing?.totalAmount,
  )
  const isUnavailableForSelectedDate = availability?.available === false
  const remainingDayTourCapacity = availability?.dayTourCapacity?.remaining
  const unavailableReasonMessages = {
    GUEST_LIMIT_EXCEEDED: maxGuests
      ? `This package allows a maximum of ${maxGuests} guests.`
      : 'The guest count exceeds the package limit.',
    DAY_TOUR_CAPACITY_EXCEEDED: 'There are not enough day-tour spaces for this group size.',
    ACCOMMODATION_UNAVAILABLE: 'The required accommodation is unavailable for these dates.',
  }
  const availabilityReason = availability?.unavailableReasons
    ?.map((reason) => unavailableReasonMessages[reason])
    .filter(Boolean)
    .join(' ')

  const statusMessage = !hasGuestCount
    ? 'Enter a valid guest count.'
    : exceedsPackageLimit
      ? `This package allows a maximum of ${maxGuests} guests.`
      : checkInDate && !isValidISODate(checkInDate)
        ? 'Choose a valid date.'
        : !isDateSelected
          ? isOvernight
            ? 'Select your stay dates.'
            : 'Select a visit date.'
          : isPastOrTodaySelected
            ? 'Check-in date cannot be in the past.'
            : !hasCompleteRange
              ? 'Choose a check-out date after check-in.'
              : error
                ? 'Price and availability not confirmed.'
                : isChecking
                  ? 'Updating price and availability…'
                  : isUnavailableForSelectedDate
                    ? availabilityReason || `This offer is unavailable on ${checkInDate}.`
                    : availability?.available
                      ? 'Available for your selected dates.'
                      : 'Select dates to continue.'

  useEffect(() => {
    if (!canCheck) return
    let active = true
    const timer = setTimeout(async () => {
      setRequestState({ key: requestKey, status: 'pending', data: null, error: '' })
      try {
        const data = await quoteReservation({
          packageId,
          startDate: checkInDate,
          ...(isOvernight ? { endDate: checkOutDate } : {}),
          guestCount: parsedGuestCount,
          selectedExtras: [],
        })
        if (active) setRequestState({ key: requestKey, status: 'done', data, error: '' })
      } catch (requestError) {
        if (active)
          setRequestState({
            key: requestKey,
            status: 'error',
            data: null,
            error:
              requestError?.status === 500
                ? 'The resort could not confirm price and availability. Please try again.'
                : publicErrorMessage(requestError, 'Price and availability could not be checked.'),
          })
      }
    }, 350)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [canCheck, requestKey, packageId, isOvernight, checkInDate, checkOutDate, parsedGuestCount])

  const handleBookNow = () => {
    if (!canBook || getStayDateError({ checkInDate, checkOutDate, isOvernight })) return

    const params = new URLSearchParams({
      offerType,
      offerId,
      checkInDate,
    })

    if (checkOutDate) {
      params.set('checkOutDate', checkOutDate)
    }

    params.set('guests', guestCount)

    navigate(`/booking?${params.toString()}`, {
      state: {
        selectedOffer: {
          offerType,
          offerId,
          title: offerTitle,
          subtitle: offerSubtitle,
          priceInfo: offerPriceInfo ?? 'Price available upon confirmation',
        },
        prefillStayDates: {
          checkInDate,
          checkOutDate,
        },
        prefillGuestCount: guestCount,
      },
    })
  }

  return (
    <section
      className="overflow-hidden rounded-[20px] border border-ink/10 bg-white shadow-[0_6px_24px_rgba(22,32,51,.04)]"
      aria-labelledby="offer-booking-panel-heading"
    >
      <header className="border-b border-ink/10 px-5 py-5 sm:px-6">
        <h2
          className={
            offerPriceInfo
              ? 'sr-only'
              : 'm-0 font-display text-2xl font-medium leading-tight text-ink'
          }
          id="offer-booking-panel-heading"
        >
          Plan your visit
        </h2>
        <div aria-live="polite" aria-atomic="true">
          <p className="mb-1 text-xs text-ink/60">
            {hasDateInput ? 'Your selected dates' : offerPriceCaption || 'Regular rate'}
          </p>
          {isChecking ? (
            <p className="text-lg font-semibold text-ink">Updating price…</p>
          ) : quote?.pricing ? (
            <>
              <p className="text-[22px] leading-snug font-semibold text-ink">
                {nightly
                  ? `${formatMoney(nightly.average)} ${nightly.mixed ? 'average / night' : '/ night'}`
                  : guestRate
                    ? `${formatMoney(guestRate.unitPrice)} / guest`
                    : formatMoney(quote.pricing.packageSubtotal)}
              </p>
              <p className="mt-2 text-sm font-medium text-ink">
                {formatMoney(quote.pricing.totalAmount)} total
                {nightly
                  ? ` for ${nightly.nights} ${nightly.nights === 1 ? 'night' : 'nights'}`
                  : ''}
                {` · ${parsedGuestCount} ${parsedGuestCount === 1 ? 'guest' : 'guests'}`}
              </p>
              <SeasonalRateNotice pricing={quote.pricing} regularPackage={regularPackage} />
            </>
          ) : hasDateInput ? (
            <p className="text-sm text-ink/65">
              {error
                ? 'Price unavailable. Please retry.'
                : 'Select valid dates and guests to see your price.'}
            </p>
          ) : (
            <>
              <p className="text-[22px] leading-snug font-semibold text-ink">{offerPriceInfo}</p>
              <p className="mt-2 text-xs text-ink/60">
                Varies by date. Select dates for exact pricing.
              </p>
            </>
          )}
        </div>
      </header>

      <div className="grid gap-5 p-5 sm:p-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 flex min-w-0 flex-col gap-2">
            <label
              htmlFor={isOvernight ? undefined : 'offer-details-checkin'}
              className={isOvernight ? 'sr-only' : 'ui-label'}
            >
              {isOvernight ? 'Stay dates' : 'Visit date'}
            </label>
            {packageType === 'OVERNIGHT' ? (
              <OvernightAvailabilityCalendar
                checkInDate={checkInDate}
                checkOutDate={checkOutDate}
                onChange={(range) => {
                  setCheckInDate(range.checkInDate)
                  setCheckOutDate(range.checkOutDate)
                }}
              />
            ) : (
              <input
                id="offer-details-checkin"
                type="date"
                min={minCheckInDate}
                className="ui-field text-[13px]"
                value={checkInDate}
                onChange={(event) => {
                  const value = event.target.value
                  setCheckInDate(value)
                }}
              />
            )}
          </div>

          <div className="col-span-2 flex min-w-0 flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="offer-details-guests" className="ui-label">
                Guests
              </label>
              {maxGuests ? <span className="text-[11px] text-ink/50">Max. {maxGuests}</span> : null}
            </div>
            <GuestCounter
              id="offer-details-guests"
              max={maxGuests || 1000}
              value={guestCount}
              onChange={setGuestCount}
              aria-invalid={!hasGuestCount || exceedsPackageLimit}
              aria-describedby="offer-details-guests-hint"
            />
            <p
              className={`text-[11px] leading-[1.45] ${
                exceedsPackageLimit
                  ? 'text-red-700'
                  : hitsPackageLimit
                    ? 'text-amber-700'
                    : 'sr-only'
              }`}
              id="offer-details-guests-hint"
              role={exceedsPackageLimit ? 'alert' : undefined}
            >
              {exceedsPackageLimit
                ? `Reduce the group to ${maxGuests} guests or fewer.`
                : hitsPackageLimit
                  ? `You have reached this package’s maximum of ${maxGuests} guests.`
                  : maxGuests
                    ? `Maximum ${maxGuests} guests for this package.`
                    : includedGuests
                      ? `Package rate includes ${includedGuests} guests.`
                      : 'Availability is checked for the complete group.'}
            </p>
            {availability?.available && Number.isFinite(remainingDayTourCapacity) ? (
              <p className="text-[11px] leading-[1.45] text-cyan">
                {remainingDayTourCapacity} spaces left for this date.
              </p>
            ) : null}
          </div>
        </div>
        {!isOvernight ? <span className="sr-only">Day visit only</span> : null}
        {error ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
            <p className="ui-field-error" role="alert">
              {error}
            </p>
            <button
              type="button"
              className="mt-2 min-h-11 cursor-pointer rounded-sm text-xs font-semibold text-ocean underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
              onClick={() => setRetryVersion((version) => version + 1)}
              disabled={isChecking}
            >
              Retry price and availability
            </button>
          </div>
        ) : null}

        <div
          className={`flex items-start gap-2 text-xs leading-6 ${error || isChecking ? 'sr-only' : isUnavailableForSelectedDate || isPastOrTodaySelected || exceedsPackageLimit ? 'rounded-xl bg-amber-50 px-3 py-2 text-amber-900' : 'text-ink/65'}`}
          role="status"
          aria-live="polite"
        >
          <span
            className={`mt-2 size-1.5 shrink-0 rounded-full ${
              availability?.available
                ? 'bg-cyan'
                : isChecking
                  ? 'animate-pulse bg-amber-500'
                  : 'bg-ink/25'
            }`}
            aria-hidden="true"
          />
          <span>{statusMessage}</span>
        </div>

        <button
          type="button"
          className="ui-button ui-button-primary min-h-12 w-full text-sm"
          onClick={handleBookNow}
          disabled={!canBook}
        >
          {isChecking ? 'Updating price and availability…' : 'Book now'}
        </button>
      </div>
    </section>
  )
}
