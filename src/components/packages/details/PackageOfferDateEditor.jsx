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
      className="mt-[18px] flex flex-col gap-3.5 rounded-2xl border border-cyan/25 bg-white p-[18px] shadow-[0_10px_24px_rgba(22,32,51,.08)]"
      aria-labelledby="offer-booking-panel-heading"
    >
      <div className="flex flex-col gap-1.5">
        <p className="font-body text-xs tracking-[.2em] text-ink/60 uppercase">Book This Offer</p>
        <h3 className="text-xl text-ink" id="offer-booking-panel-heading">
          Choose your dates
        </h3>
        <p className="text-sm leading-[1.5] text-ink/70">
          Adjust the stay dates below, then continue straight to booking without returning to the
          offers list.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-x-[18px] gap-y-3 max-[860px]:grid-cols-1">
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="offer-details-checkin" className="text-[13px] font-semibold text-ink/80">
            Check-in
          </label>
          <input
            id="offer-details-checkin"
            type="date"
            min={minCheckInDate}
            className="w-4/5 rounded-[10px] border border-cyan/35 bg-white px-2.5 py-2 font-body text-[13px] text-ink focus-visible:border-cyan/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-cyan/20 max-[860px]:w-[95%]"
            value={checkInDate}
            onChange={(event) => setCheckInDate(event.target.value)}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="offer-details-checkout" className="text-[13px] font-semibold text-ink/80">
            Check-out
          </label>
          <input
            id="offer-details-checkout"
            type="date"
            className="w-4/5 rounded-[10px] border border-cyan/35 bg-white px-2.5 py-2 font-body text-[13px] text-ink focus-visible:border-cyan/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-cyan/20 max-[860px]:w-[95%]"
            value={checkOutDate}
            readOnly
            aria-readonly="true"
          />
        </div>
      </div>

      <p
        className={`text-[13px] leading-[1.5] ${isUnavailableForSelectedDate ? 'text-[rgba(154,68,0,.92)]' : 'text-ink/70'}`}
        role="status"
        aria-live="polite"
      >
        {statusMessage}
      </p>

      <div className="flex w-full justify-stretch">
        <button
          type="button"
          className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[10px] border border-transparent bg-[linear-gradient(135deg,#00a9d8_0%,#0091b8_100%)] px-[18px] py-3 font-body text-sm font-semibold tracking-[.2px] text-white transition hover:-translate-y-px hover:shadow-[0_6px_14px_rgba(0,169,216,.3)] focus-visible:border-ink/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 disabled:transform-none disabled:shadow-none"
          onClick={handleBookNow}
          disabled={!isDateSelected || isPastOrTodaySelected || isUnavailableForSelectedDate}
        >
          Book now
        </button>
      </div>
    </section>
  )
}
