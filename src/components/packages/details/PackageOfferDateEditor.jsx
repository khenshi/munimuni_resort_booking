import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  addDaysToISODate,
  getStayNightsByTab,
  getTodayISODate,
  isItemAvailableForDate,
} from '../../../features/offers/utils/availability'

export default function PackageOfferDateEditor({
  offerType,
  offerId,
  offerTitle,
  offerSubtitle,
  offerPriceInfo,
  selectedAvailabilityItem,
  initialCheckInDate = '',
  initialGuests = '',
}) {
  const navigate = useNavigate()
  const [checkInDate, setCheckInDate] = useState(initialCheckInDate)
  const todayISODate = getTodayISODate()
  const minCheckInDate = addDaysToISODate(todayISODate, 1)

  const stayNights = getStayNightsByTab(offerType)
  const checkOutDate = useMemo(
    () => addDaysToISODate(checkInDate, stayNights),
    [checkInDate, stayNights],
  )

  const isDateSelected = Boolean(checkInDate)
  const isPastOrTodaySelected = isDateSelected && checkInDate <= todayISODate
  const isUnavailableForSelectedDate = Boolean(
    isDateSelected &&
    !isPastOrTodaySelected &&
    selectedAvailabilityItem &&
    !isItemAvailableForDate(selectedAvailabilityItem, checkInDate),
  )

  const statusMessage = !isDateSelected
    ? 'Pick a check-in date to continue booking this offer.'
    : isPastOrTodaySelected
      ? 'Check-in date must be a future date (starting tomorrow).'
      : isUnavailableForSelectedDate
        ? `This offer is unavailable on ${checkInDate}. Choose another date to continue.`
        : 'Your booking will continue with the selected date.'

  const handleBookNow = () => {
    if (!isDateSelected || isPastOrTodaySelected || isUnavailableForSelectedDate) return

    const params = new URLSearchParams({
      offerType,
      offerId,
      checkInDate,
    })

    if (checkOutDate) {
      params.set('checkOutDate', checkOutDate)
    }

    if (initialGuests) {
      params.set('guests', initialGuests)
    }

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
        prefillGuestCount: initialGuests || undefined,
      },
    })
  }

  return (
    <section
      className="flex flex-col gap-4 rounded-[20px] border border-ink/10 bg-white p-5 shadow-[0_20px_50px_rgba(22,32,51,.12)] max-[560px]:p-4"
      aria-labelledby="offer-booking-panel-heading"
    >
      <div className="border-b border-ink/10 pb-4">
        <p className="ui-eyebrow">Reserve Your Escape</p>
        <h3
          className="mt-1.5 font-display text-[25px] leading-tight text-ink"
          id="offer-booking-panel-heading"
        >
          {offerTitle}
        </h3>
        <p className="mt-2 text-lg font-semibold text-cyan">
          {offerPriceInfo ?? 'Price available upon confirmation'}
        </p>
      </div>

      <div className="grid gap-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="offer-details-checkin" className="ui-label">
            Check-in / visit date
          </label>
          <input
            id="offer-details-checkin"
            type="date"
            min={minCheckInDate}
            className="ui-field text-[13px]"
            value={checkInDate}
            onChange={(event) => setCheckInDate(event.target.value)}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="offer-details-checkout" className="ui-label">
            Check-out
          </label>
          <input
            id="offer-details-checkout"
            type="date"
            className="ui-field text-[13px]"
            value={checkOutDate}
            readOnly
            aria-readonly="true"
          />
        </div>
      </div>

      <p
        className={`rounded-[10px] border px-3 py-2.5 text-[12px] leading-[1.5] ${
          isUnavailableForSelectedDate || isPastOrTodaySelected
            ? 'border-[rgba(179,66,0,.2)] bg-[rgba(255,179,71,.1)] text-[rgba(117,53,7,.92)]'
            : isDateSelected
              ? 'border-cyan/20 bg-cyan/[.07] text-ink/70'
              : 'border-ink/10 bg-ink/[.025] text-ink/60'
        }`}
        role="status"
        aria-live="polite"
      >
        {statusMessage}
      </p>

      <div className="flex w-full justify-stretch">
        <button
          type="button"
          className="ui-button ui-button-primary min-h-12 w-full text-sm"
          onClick={handleBookNow}
          disabled={!isDateSelected || isPastOrTodaySelected || isUnavailableForSelectedDate}
        >
          Book now
        </button>
      </div>

      <p className="text-center text-[11px] leading-[1.5] text-ink/50">
        You can review guest and payment details before confirmation.
      </p>
    </section>
  )
}
