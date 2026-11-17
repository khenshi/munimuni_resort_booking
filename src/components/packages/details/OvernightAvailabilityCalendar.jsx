import useTodayISODate from '../../../features/offers/hooks/useTodayISODate'
import { useEffect, useRef, useState } from 'react'
import {
  addDaysToISODate,
  adjustedCheckOutDate,
  getTodayISODate,
  isValidISODate,
} from '../../../features/offers/utils/availability'

const weekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function toISODate(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

function parseDate(value) {
  return isValidISODate(value) ? new Date(`${value}T12:00:00`) : new Date()
}

function displayDate(value) {
  return isValidISODate(value)
    ? new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'Asia/Manila',
      }).format(new Date(`${value}T12:00:00+08:00`))
    : 'Select date'
}

export default function OvernightAvailabilityCalendar({
  checkInDate,
  checkOutDate,
  onChange,
  autoAdjustCheckOut = false,
}) {
  const todayISODate = useTodayISODate()
  const [viewDate, setViewDate] = useState(() =>
    parseDate(
      isValidISODate(checkInDate) && checkInDate >= todayISODate ? checkInDate : todayISODate,
    ),
  )
  const [target, setTarget] = useState(checkInDate && !checkOutDate ? 'checkout' : 'checkin')
  const calendarRef = useRef(null)
  const focusDateRef = useRef(null)
  const visibleDate =
    toISODate(viewDate).slice(0, 7) < todayISODate.slice(0, 7) ? parseDate(todayISODate) : viewDate
  const year = visibleDate.getFullYear()
  const month = visibleDate.getMonth()
  const firstDay = new Date(year, month, 1)
  const totalCells = Math.ceil((firstDay.getDay() + new Date(year, month + 1, 0).getDate()) / 7) * 7
  const monthDays = Array.from({ length: totalCells }, (_, index) => {
    const date = new Date(year, month, index - firstDay.getDay() + 1)
    return { date, isoDate: toISODate(date), isCurrentMonth: date.getMonth() === month }
  })
  const monthTitle = new Intl.DateTimeFormat('en-PH', { month: 'long', year: 'numeric' }).format(
    visibleDate,
  )
  const isFirstMonth = `${year}-${String(month + 1).padStart(2, '0')}` <= todayISODate.slice(0, 7)

  useEffect(() => {
    if (focusDateRef.current) {
      calendarRef.current?.querySelector(`[data-date="${focusDateRef.current}"]`)?.focus()
      focusDateRef.current = null
    }
  }, [year, month])

  const selectDate = (value) => {
    if (!isValidISODate(value) || value < getTodayISODate()) return
    if (
      target === 'checkin' ||
      !isValidISODate(checkInDate) ||
      checkInDate < getTodayISODate() ||
      value <= checkInDate
    ) {
      onChange({
        checkInDate: value,
        checkOutDate: autoAdjustCheckOut
          ? adjustedCheckOutDate(value, checkInDate, checkOutDate)
          : '',
      })
      setTarget('checkout')
    } else {
      onChange({ checkInDate, checkOutDate: value })
      setTarget('checkin')
    }
  }

  const handleDayKeyDown = (event, value) => {
    const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key]
    if (!offset) return
    event.preventDefault()
    const next = addDaysToISODate(value, offset)
    if (next < todayISODate) return
    const button = calendarRef.current?.querySelector(`[data-date="${next}"]:not([disabled])`)
    if (button) button.focus()
    else {
      focusDateRef.current = next
      setViewDate(parseDate(next))
    }
  }

  return (
    <div
      ref={calendarRef}
      className="min-w-0"
      role="group"
      aria-label="Choose check-in and check-out dates"
    >
      <div className="mb-3 grid grid-cols-2 overflow-hidden rounded-xl border border-ink/10 bg-sand-soft/40">
        {[
          ['checkin', 'Check-in', checkInDate],
          ['checkout', 'Check-out', checkOutDate],
        ].map(([key, label, value]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setTarget(key)
              setViewDate(
                parseDate(isValidISODate(value) && value >= todayISODate ? value : todayISODate),
              )
            }}
            disabled={
              key === 'checkout' && (!isValidISODate(checkInDate) || checkInDate < todayISODate)
            }
            aria-pressed={target === key}
            className={`min-h-16 min-w-0 cursor-pointer border-0 border-b-2 px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan disabled:cursor-not-allowed disabled:opacity-50 ${target === key ? 'border-b-ocean bg-white' : 'border-b-transparent bg-transparent'}`}
          >
            <span className="block text-[11px] text-ink/60">{label}</span>
            <span className="mt-1 block text-xs leading-5 font-semibold text-ink">
              {displayDate(value)}
            </span>
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-lg text-ink transition-colors duration-150 hover:bg-sand-soft hover:text-ocean disabled:cursor-not-allowed disabled:opacity-35"
          onClick={() => setViewDate(new Date(year, month - 1, 1))}
          disabled={isFirstMonth}
          aria-label="Previous month"
        >
          ‹
        </button>
        <p className="text-sm font-semibold text-ink" aria-live="polite">
          {monthTitle}
        </p>
        <button
          type="button"
          className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-lg text-ink transition-colors duration-150 hover:bg-sand-soft hover:text-ocean"
          onClick={() => setViewDate(new Date(year, month + 1, 1))}
          disabled={year >= 9999 && month === 11}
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
      <div className="mt-1 grid grid-cols-7 gap-1" role="group" aria-label={monthTitle}>
        {monthDays.map(({ date, isoDate, isCurrentMonth }) => {
          const isStart = isoDate === checkInDate
          const isEnd = isoDate === checkOutDate
          const inRange =
            checkInDate && checkOutDate && isoDate > checkInDate && isoDate < checkOutDate
          const disabled = !isCurrentMonth || isoDate < todayISODate
          return (
            <button
              key={isoDate}
              type="button"
              data-date={isoDate}
              disabled={disabled}
              aria-pressed={isStart || isEnd}
              aria-label={`${isoDate}${isStart ? ', check-in' : isEnd ? ', check-out' : ''}`}
              onClick={() => selectDate(isoDate)}
              onKeyDown={(event) => handleDayKeyDown(event, isoDate)}
              className={`min-h-10 rounded-lg border text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan disabled:cursor-not-allowed disabled:opacity-25 ${isStart || isEnd ? 'border-cyan bg-cyan text-white' : inRange && isCurrentMonth ? 'border-transparent bg-cyan/10 text-ocean' : 'border-transparent text-ink hover:border-cyan/40 hover:bg-cyan/[.07]'}`}
            >
              {date.getDate()}
            </button>
          )
        })}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {target === 'checkout'
          ? 'Choose your check-out date.'
          : checkInDate && checkOutDate
            ? 'Dates selected. Choose a new check-in to change them.'
            : 'Choose check-in, then check-out.'}
      </p>
    </div>
  )
}
