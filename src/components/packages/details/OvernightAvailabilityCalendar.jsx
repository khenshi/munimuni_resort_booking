import { useCallback, useEffect, useMemo, useState } from 'react'
import { checkPackageAvailability } from '../../../api/packages'
import { addDaysToISODate, getTodayISODate } from '../../../features/offers/utils/availability'

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function toISODate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function buildMonthDays(viewDate) {
  const first = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1)
  const count = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate()
  const total = Math.ceil((first.getDay() + count) / 7) * 7

  return Array.from({ length: total }, (_, index) => {
    const date = new Date(viewDate.getFullYear(), viewDate.getMonth(), index - first.getDay() + 1)
    return {
      date,
      isoDate: toISODate(date),
      isCurrentMonth: date.getMonth() === viewDate.getMonth(),
    }
  })
}

export default function OvernightAvailabilityCalendar({
  packageSlug,
  checkInDate,
  checkOutDate,
  guestCount,
  onRangeChange,
}) {
  const today = getTodayISODate()
  const initial = checkInDate ? new Date(`${checkInDate}T00:00:00`) : new Date()
  const [viewDate, setViewDate] = useState(Number.isNaN(initial.getTime()) ? new Date() : initial)
  const [draftStart, setDraftStart] = useState('')
  const [availabilityCache, setAvailabilityCache] = useState({})
  const [loadError, setLoadError] = useState('')

  const days = useMemo(() => buildMonthDays(viewDate), [viewDate])
  const monthDates = useMemo(
    () => days.filter(({ isCurrentMonth, isoDate }) => isCurrentMonth && isoDate >= today),
    [days, today],
  )
  const nights = useMemo(() => {
    if (!checkInDate || !checkOutDate) return 1
    const value = Math.round(
      (new Date(`${checkOutDate}T00:00:00`) - new Date(`${checkInDate}T00:00:00`)) / 86400000,
    )
    return Number.isInteger(value) && value > 0 ? value : 1
  }, [checkInDate, checkOutDate])
  const cacheKey = useCallback(
    (date) => `${packageSlug}|${Number(guestCount) || 1}|${nights}|${date}`,
    [guestCount, nights, packageSlug],
  )
  const missingDates = monthDates.filter(
    ({ isoDate }) => availabilityCache[cacheKey(isoDate)] === undefined,
  )
  const isLoading = missingDates.length > 0

  useEffect(() => {
    if (!packageSlug || !missingDates.length) return undefined
    let active = true
    Promise.allSettled(
      missingDates.map(async ({ isoDate }) => [
        cacheKey(isoDate),
        await checkPackageAvailability(packageSlug, {
          startDate: isoDate,
          endDate: addDaysToISODate(isoDate, nights),
          guestCount: Number(guestCount) || 1,
        }),
      ]),
    ).then((results) => {
      if (!active) return
      const successful = results
        .filter((result) => result.status === 'fulfilled')
        .map((result) => result.value)
      const failed = results.length - successful.length
      setAvailabilityCache((current) => ({
        ...current,
        ...Object.fromEntries([
          ...successful,
          ...results
            .map((result, index) =>
              result.status === 'rejected' ? [cacheKey(missingDates[index].isoDate), null] : null,
            )
            .filter(Boolean),
        ]),
      }))
      setLoadError(
        failed ? 'Some dates could not be checked. Confirm availability before booking.' : '',
      )
    })
    return () => {
      active = false
    }
  }, [cacheKey, guestCount, missingDates, nights, packageSlug])

  const selectDate = (isoDate) => {
    if (!draftStart) {
      setDraftStart(isoDate)
      onRangeChange(isoDate, '')
      return
    }
    if (isoDate <= draftStart) {
      setDraftStart(isoDate)
      onRangeChange(isoDate, '')
      return
    }
    setDraftStart('')
    onRangeChange(draftStart, isoDate)
  }

  const previousMonthDisabled =
    viewDate.getFullYear() === Number(today.slice(0, 4)) &&
    viewDate.getMonth() === Number(today.slice(5, 7)) - 1

  return (
    <div
      className="rounded-[14px] border border-ink/10 bg-white p-3"
      aria-label="Choose check-in and check-out dates"
    >
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          className="size-9 rounded-lg border border-ink/15 text-lg disabled:opacity-35"
          onClick={() =>
            setViewDate((date) => new Date(date.getFullYear(), date.getMonth() - 1, 1))
          }
          disabled={previousMonthDisabled}
          aria-label="Previous month"
        >
          ‹
        </button>
        <p className="font-semibold text-ink" aria-live="polite">
          {new Intl.DateTimeFormat('en-PH', { month: 'long', year: 'numeric' }).format(viewDate)}
        </p>
        <button
          type="button"
          className="size-9 rounded-lg border border-ink/15 text-lg"
          onClick={() =>
            setViewDate((date) => new Date(date.getFullYear(), date.getMonth() + 1, 1))
          }
          aria-label="Next month"
        >
          ›
        </button>
      </div>
      <p className="mt-2 text-center text-[11px] text-ink/55">
        {draftStart ? 'Now choose your check-out date.' : 'Choose check-in first, then check-out.'}
      </p>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-ink/50">
        {weekdays.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1" role="grid">
        {days.map(({ date, isoDate, isCurrentMonth }) => {
          const result = availabilityCache[cacheKey(isoDate)]
          const unavailable = result?.available === false
          const past = isoDate < today
          const selectedStart = isoDate === checkInDate || isoDate === draftStart
          const selectedEnd = isoDate === checkOutDate && !draftStart
          const inRange =
            !draftStart &&
            checkInDate &&
            checkOutDate &&
            isoDate > checkInDate &&
            isoDate < checkOutDate
          const disabled = !isCurrentMonth || past || (!draftStart && unavailable) || isLoading
          return (
            <button
              type="button"
              key={isoDate}
              className={`min-h-10 rounded-lg border text-xs font-semibold ${
                !isCurrentMonth
                  ? 'border-transparent text-ink/15'
                  : unavailable
                    ? 'border-transparent bg-ink/10 text-ink/35 line-through'
                    : selectedStart || selectedEnd
                      ? 'border-cyan bg-cyan text-white'
                      : inRange
                        ? 'border-cyan/10 bg-cyan/15 text-ink'
                        : 'border-transparent text-ink hover:border-cyan/40'
              }`}
              onClick={() => !disabled && selectDate(isoDate)}
              disabled={disabled}
              aria-label={`${isoDate}${unavailable ? ', unavailable' : ''}`}
              aria-selected={Boolean(selectedStart || selectedEnd || inRange)}
            >
              {date.getDate()}
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-ink/55">
        <span>
          <span className="mr-1 inline-block size-2.5 rounded-full bg-cyan" />
          Selected
        </span>
        <span>
          <span className="mr-1 inline-block size-2.5 rounded-full bg-cyan/20" />
          Stay range
        </span>
        <span>
          <span className="mr-1 inline-block size-2.5 rounded-full bg-ink/20" />
          Unavailable as check-in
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
