import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { checkPackageAvailability } from '../../../api/packages'
import { publicErrorMessage } from '../../../api/client'
import { addDaysToISODate, getTodayISODate } from '../../../features/offers/utils/availability'

export default function PackageOfferDateEditor({
  offerType,
  offerId,
  offerTitle,
  offerSubtitle,
  offerPriceInfo,
  packageSlug,
  packageType,
  initialCheckInDate = '',
  initialCheckOutDate = '',
  initialGuests = '',
}) {
  const navigate = useNavigate()
  const [checkInDate, setCheckInDate] = useState(initialCheckInDate)
  const [checkOutDate, setCheckOutDate] = useState(
    packageType === 'OVERNIGHT'
      ? initialCheckOutDate || addDaysToISODate(initialCheckOutDate, 1)
      : '',
  )
  const [guestCount, setGuestCount] = useState(initialGuests || '1')
  const [availability, setAvailability] = useState(null)
  const [isChecking, setIsChecking] = useState(false)
  const [error, setError] = useState('')
  const todayISODate = getTodayISODate()
  const minCheckInDate = addDaysToISODate(todayISODate, 1)

  const isDateSelected = Boolean(checkInDate)
  const isPastOrTodaySelected = isDateSelected && checkInDate <= todayISODate
  const isUnavailableForSelectedDate = availability?.available === false

  const statusMessage = !isDateSelected
    ? 'Pick a check-in date to continue booking this offer.'
    : isPastOrTodaySelected
      ? 'Check-in date must be a future date (starting tomorrow).'
      : isChecking
        ? 'Checking availability...'
        : isUnavailableForSelectedDate
          ? `This offer is unavailable on ${checkInDate}. Choose another date to continue.`
          : availability?.available
            ? 'Available now. Availability will be checked again when you reserve.'
            : 'Enter your dates and guest count, then check availability.'

  useEffect(() => {
    setError('')
    setAvailability(null)
    if (!checkInDate || !guestCount || isPastOrTodaySelected) return
    if (packageType === 'OVERNIGHT' && (!checkOutDate || checkOutDate <= checkInDate)) {
      setError('Check-out must be after check-in.')
      return
    }
    let active = true
    const timer = setTimeout(async () => {
      setIsChecking(true)
      try {
        const result = await checkPackageAvailability(packageSlug, {
          startDate: checkInDate,
          endDate: packageType === 'OVERNIGHT' ? checkOutDate : undefined,
          guestCount,
        })
        if (active) {
          setAvailability(result)
        }
      } catch (requestError) {
        if (active) {
          setError(publicErrorMessage(requestError, 'Availability could not be checked.'))
        }
      } finally {
        if (active) {
          setIsChecking(false)
        }
      }
    }, 350)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [packageSlug, packageType, checkInDate, checkOutDate, guestCount, isPastOrTodaySelected])

  const handleBookNow = () => {
    if (!availability?.available) return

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
      className="flex flex-col gap-4 rounded-[20px] border border-ink/10 bg-white p-5 shadow-[0_20px_50px_rgba(22,32,51,.12)] max-[560px]:p-4"
      aria-labelledby="offer-booking-panel-heading"
    >
      <div className="border-b border-ink/10 pb-4">
        <h3
          className="m-0 font-display text-[25px] leading-tight text-ink"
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
            onChange={(event) => {
              const value = event.target.value
              setCheckInDate(value)
              setAvailability(null)
              if (packageType === 'OVERNIGHT') setCheckOutDate(addDaysToISODate(value, 1))
            }}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="offer-details-checkout" className="ui-label">
            Check-out
          </label>
          {packageType === 'OVERNIGHT' ? (
            <input
              id="offer-details-checkout"
              type="date"
              className="ui-field text-[13px]"
              value={checkOutDate}
              min={addDaysToISODate(checkInDate, 1)}
              onChange={(event) => {
                setCheckOutDate(event.target.value)
                setAvailability(null)
              }}
            />
          ) : (
            <p className="ui-field flex items-center text-[13px] text-ink/55">Day visit only</p>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="offer-details-guests" className="ui-label">
            Guests
          </label>
          <input
            id="offer-details-guests"
            type="number"
            min="1"
            max="1000"
            className="ui-field text-[13px]"
            value={guestCount}
            onChange={(event) => {
              setGuestCount(event.target.value)
              setAvailability(null)
            }}
          />
        </div>
      </div>
      {error ? (
        <p className="ui-field-error" role="alert">
          {error}
        </p>
      ) : null}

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
          disabled={!availability?.available || isChecking}
        >
          {isChecking ? 'Checking availability...' : 'Book now'}
        </button>
      </div>

      <p className="text-center text-[11px] leading-[1.5] text-ink/50">
        You can review guest and payment details before confirmation.
      </p>
    </section>
  )
}
