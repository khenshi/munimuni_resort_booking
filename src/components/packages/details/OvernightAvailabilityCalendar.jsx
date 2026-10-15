import { useEffect, useMemo, useState } from 'react'
import { checkPackageAvailability } from '../../../api/packages'
import { addDaysToISODate, getTodayISODate } from '../../../features/offers/utils/availability'

const weekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function toISODate(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

function monthLabel(date) {
  return new Intl.DateTimeFormat('en-PH', { month: 'long', year: 'numeric' }).format(date)
}

function buildMonthDays(viewDate) {
  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const firstDay = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const leadingDays = firstDay.getDay()
  const totalCells = Math.ceil((leadingDays + daysInMonth) / 7) * 7

  return Array.from({ length: totalCells }, (_, index) => {
    const day = index - leadingDays + 1
    const date = new Date(year, month, day)
    return {
      date,
      isoDate: toISODate(date),
      isCurrentMonth: date.getMonth() === month,
    }
  })
}

export default function OvernightAvailabilityCalendar({
  packageSlug,
  checkInDate,
  checkOutDate,
  guestCount,
  onChange,
}) {
  const todayISODate = getTodayISODate()
  const initialDate = checkInDate ? new Date(`${checkInDate}T00:00:00`) : new Date()
  const [viewDate, setViewDate] = useState(
    Number.isNaN(initialDate.getTime()) ? new Date() : initialDate,
  )
  const [availabilityCache, setAvailabilityCache] = useState({})
  const [loadError, setLoadError] = useState('')

  const monthDays = useMemo(() => buildMonthDays(viewDate), [viewDate])
  const monthDates = useMemo(
    () => monthDays.filter((item) => item.isCurrentMonth && item.isoDate >= todayISODate),
    [monthDays, todayISODate],
  )
  const stayNights = useMemo(() => {
    if (!checkInDate || !checkOutDate) return 1
    const nights = Math.round(
      (new Date(`${checkOutDate}T00:00:00`) - new Date(`${checkInDate}T00:00:00`)) / 86400000,
    )
    return Number.isInteger(nights) && nights > 0 ? nights : 1
  }, [checkInDate, checkOutDate])
  const missingDates = useMemo(
    () =>
      monthDates.filter(
        ({ isoDate }) =>
          availabilityCache[
            `${packageSlug}|${Number(guestCount) || 1}|${stayNights}|${isoDate}`
          ] === undefined,
      ),
    [availabilityCache, guestCount, monthDates, packageSlug, stayNights],
  )
  const isLoading = missingDates.length > 0

  useEffect(() => {
    if (!packageSlug || !monthDates.length) return undefined
    if (!missingDates.length) return undefined

    let active = true
    Promise.allSettled(
      missingDates.map(async ({ isoDate }) => {
        const result = await checkPackageAvailability(packageSlug, {
          startDate: isoDate,
          endDate: addDaysToISODate(isoDate, stayNights),
          guestCount: Number(guestCount) || 1,
        })
        return [`${packageSlug}|${Number(guestCount) || 1}|${stayNights}|${isoDate}`, result]
      }),
    ).then((results) => {
      if (!active) return
      const successful = results
        .filter((result) => result.status === 'fulfilled')
        .map((result) => result.value)
      const failedCount = results.length - successful.length
      if (failedCount === results.length) setLoadError('Calendar availability could not be loaded.')
      else if (failedCount)
        setLoadError('Some dates could not be checked. Try again before booking.')
      const failedDates = results
        .map((result, index) =>
          result.status === 'rejected'
            ? `${packageSlug}|${Number(guestCount) || 1}|${stayNights}|${missingDates[index].isoDate}`
            : null,
        )
        .filter(Boolean)
        .map((isoDate) => [isoDate, null])
      setAvailabilityCache((current) => ({
        ...current,
        ...Object.fromEntries([...successful, ...failedDates]),
      }))
    })

    return () => {
      active = false
    }
  }, [guestCount, missingDates, monthDates.length, packageSlug, stayNights])

  const changeMonth = (offset) => {
    setLoadError('')
    setViewDate((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1))
  }

  const isPreviousMonthDisabled =
    viewDate.getFullYear() === Number(todayISODate.slice(0, 4)) &&
    viewDate.getMonth() === Number(todayISODate.slice(5, 7)) - 1

  return (
    <div
      className="rounded-[14px] border border-ink/10 bg-white p-3"
      aria-label="Choose overnight check-in date"
    >
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          className="inline-flex size-9 items-center justify-center rounded-lg border border-ink/15 text-lg text-ink transition hover:border-cyan hover:text-cyan disabled:cursor-not-allowed disabled:opacity-35"
          onClick={() => changeMonth(-1)}
          disabled={isPreviousMonthDisabled}
          aria-label="Previous month"
        >
          ‹
        </button>
        <p className="font-semibold text-ink" aria-live="polite">
          {monthLabel(viewDate)}
        </p>
        <button
          type="button"
          className="inline-flex size-9 items-center justify-center rounded-lg border border-ink/15 text-lg text-ink transition hover:border-cyan hover:text-cyan"
          onClick={() => changeMonth(1)}
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-ink/50">
        {weekdayLabels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1" role="grid" aria-label={monthLabel(viewDate)}>
        {monthDays.map(({ date, isoDate, isCurrentMonth }) => {
          const isPast = isoDate < todayISODate
          const result =
            availabilityCache[`${packageSlug}|${Number(guestCount) || 1}|${stayNights}|${isoDate}`]
          const isUnavailable = result?.available === false
          const isSelected = isoDate === checkInDate
          const isDisabled = !isCurrentMonth || isPast || isUnavailable || isLoading
          return (
            <button
              type="button"
              key={isoDate}
              className={`relative min-h-10 rounded-lg border text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan ${
                !isCurrentMonth
                  ? 'cursor-default border-transparent text-ink/15'
                  : isUnavailable
                    ? 'cursor-not-allowed border-transparent bg-ink/10 text-ink/35 line-through'
                    : isSelected
                      ? 'border-cyan bg-cyan text-white'
                      : 'border-transparent text-ink hover:border-cyan/40 hover:bg-cyan/[.07]'
              }`}
              onClick={() => {
                if (!isDisabled) {
                  onChange(isoDate)
                  setViewDate(new Date(date.getFullYear(), date.getMonth(), 1))
                }
              }}
              disabled={isDisabled}
              aria-disabled={isDisabled}
              aria-selected={isSelected}
              aria-label={`${isoDate}${isUnavailable ? ', unavailable' : ''}`}
            >
              {date.getDate()}
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-ink/55">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-cyan" aria-hidden="true" /> Selected
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-ink/20" aria-hidden="true" /> Unavailable
        </span>
        {isLoading ? <span role="status">Checking dates…</span> : null}
      </div>
      {loadError ? (
        <p className="ui-field-error mt-2" role="alert">
          {loadError}
        </p>
      ) : null}
    </div>
  )
}
