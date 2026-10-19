import GuestCounter from '../../../../../shared/inputs/GuestCounter'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getOfferInfoContent } from '../../../../../../features/offers/utils/offer-catalog'
import { addDaysToISODate } from '../../../../../../features/offers/utils/availability'

export default function OffersFiltersBar({
  sortBy,
  paxValue,
  checkInDate,
  checkOutDate,
  requiresStayDates,
  minCheckInDate,
  isPastOrTodaySelected,
  selectionError,
  activeTab,
  allAvailableCount,
  overnightAvailableCount,
  daytourAvailableCount,
  cottagesAvailableCount,
  activeFilterChips = [],
  hasActiveFilters = false,
  onSortChange,
  onPaxValueChange,
  onCheckInDateChange,
  onCheckOutDateChange,
  onRemoveFilter,
  onClearAll,
}) {
  const [showReminders, setShowReminders] = useState(false)
  const infoContent = getOfferInfoContent(activeTab)

  const fieldGroupClass = 'flex min-w-0 flex-col justify-center gap-1'
  const fieldClass =
    'box-border min-h-8 min-w-0 w-full rounded-sm border-0 bg-transparent p-0 font-body text-base font-semibold text-ink placeholder:text-ink/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan disabled:cursor-not-allowed disabled:text-ink/40'

  const noticeMessage = (() => {
    if (requiresStayDates && isPastOrTodaySelected) {
      return {
        text: 'Check-in date cannot be in the past.',
        isWarning: true,
      }
    }
    if (requiresStayDates && checkInDate && activeTab === 'all' && allAvailableCount === 0) {
      return {
        text: 'No packages are available for the selected date. Unavailable packages are listed below.',
        isWarning: false,
      }
    }
    if (
      requiresStayDates &&
      checkInDate &&
      activeTab === 'overnight' &&
      overnightAvailableCount === 0
    ) {
      return {
        text: 'No overnight offers are available for the selected date. Unavailable offers are listed below.',
        isWarning: false,
      }
    }
    if (
      requiresStayDates &&
      checkInDate &&
      activeTab === 'daytour' &&
      daytourAvailableCount === 0
    ) {
      return {
        text: 'No day tour offers are available for the selected date. Unavailable offers are listed below.',
        isWarning: false,
      }
    }
    if (
      requiresStayDates &&
      checkInDate &&
      activeTab === 'daytour' &&
      cottagesAvailableCount === 0
    ) {
      return {
        text: 'No cottages are available for the selected date. Unavailable cottages are listed below.',
        isWarning: false,
      }
    }
    return null
  })()

  return (
    <section
      className="package-search mb-6 overflow-hidden rounded-[22px] border border-white/60 bg-white/90 shadow-[0_24px_70px_rgba(7,28,34,.28),0_4px_16px_rgba(0,0,0,.06)] backdrop-blur-xl max-[700px]:rounded-[18px]"
      aria-labelledby="availability-filters-heading"
    >
      <h2 className="sr-only" id="availability-filters-heading">
        {requiresStayDates ? 'Check availability' : 'Browse add-ons'}
      </h2>

      {requiresStayDates ? (
        <div className="package-search-fields grid">
          <div className={fieldGroupClass}>
            <label htmlFor="offers-checkin" className="font-body text-xs font-medium text-ink/60">
              {activeTab === 'daytour' ? 'Visit date' : 'Check-in'}
            </label>
            <input
              id="offers-checkin"
              type="date"
              min={minCheckInDate}
              className={fieldClass}
              value={checkInDate}
              onChange={(event) => onCheckInDateChange(event.target.value)}
            />
          </div>

          <div className={fieldGroupClass}>
            <label htmlFor="offers-checkout" className="font-body text-xs font-medium text-ink/60">
              Check-out
            </label>
            <input
              id="offers-checkout"
              type="date"
              className={fieldClass}
              value={checkOutDate}
              min={
                checkInDate && checkInDate >= minCheckInDate
                  ? addDaysToISODate(checkInDate, 1)
                  : addDaysToISODate(minCheckInDate, 1)
              }
              disabled={(activeTab !== 'overnight' && activeTab !== 'all') || !checkInDate}
              onChange={(event) => onCheckOutDateChange?.(event.target.value)}
            />
          </div>

          <div className={`${fieldGroupClass} package-search-guests`}>
            <label htmlFor="offers-guests" className="font-body text-xs font-medium text-ink/60">
              Guests
            </label>
            <GuestCounter
              id="offers-guests"
              value={paxValue}
              required={false}
              placeholder="Any"
              onChange={onPaxValueChange}
            />
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-ink/8 bg-sand-soft/40 px-6 py-1 max-[700px]:gap-x-3 max-[700px]:px-4">
        <button
          type="button"
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm bg-transparent text-xs font-medium text-ink/65 transition-colors duration-150 hover:text-ocean focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
          aria-expanded={showReminders}
          aria-controls="resort-reminders"
          onClick={() => setShowReminders((previous) => !previous)}
        >
          Resort details
          <span aria-hidden="true" className="text-base text-cyan">
            {showReminders ? '−' : '+'}
          </span>
        </button>

        <div className="ml-auto flex min-w-0 items-center gap-2">
          <label htmlFor="offers-sort" className="text-[11px] text-ink/55 max-[400px]:sr-only">
            Sort by
          </label>
          <select
            id="offers-sort"
            className="min-h-11 min-w-0 max-w-[160px] cursor-pointer rounded-sm border-0 bg-transparent py-1 pr-1 font-body text-xs font-medium text-ink/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
            value={sortBy}
            onChange={(event) => onSortChange(event.target.value)}
          >
            <option value="recommended">Recommended</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
            <option value="name-desc">Name: Z to A</option>
          </select>
        </div>
      </div>
      {hasActiveFilters ? (
        <div
          className="flex flex-wrap gap-2 px-6 pt-2 pb-4 max-[700px]:px-4"
          aria-label="Active filters"
        >
          {activeFilterChips.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex items-center gap-1 rounded-full bg-sand-soft py-1 pr-1 pl-3 text-xs text-ink/70"
            >
              {chip.label}
              <button
                type="button"
                onClick={() => onRemoveFilter?.(chip.key)}
                aria-label={`Remove filter: ${chip.label}`}
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-base hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-cyan"
              >
                ×
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={onClearAll}
            className="ml-auto min-h-10 cursor-pointer rounded-sm text-xs font-medium text-ink/60 underline decoration-ink/20 underline-offset-4 hover:text-ocean focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
          >
            Reset filters
          </button>
        </div>
      ) : null}
      {selectionError ? (
        <p role="alert" className="px-6 py-3 text-xs text-red-700">
          {selectionError}
        </p>
      ) : null}
      {!selectionError && noticeMessage ? (
        <p
          role="status"
          className={`px-6 pt-2 pb-4 text-xs leading-relaxed max-[700px]:px-4 ${noticeMessage.isWarning ? 'text-amber-800' : 'text-ink/65'}`}
        >
          {noticeMessage.text}
        </p>
      ) : null}

      {/* Expandable Resort Reminders Panel inside Search Card */}
      {showReminders && (
        <div id="resort-reminders" className="border-t border-ink/5 p-6 max-[700px]:p-4">
          <div className="grid grid-cols-1 gap-4 min-[900px]:grid-cols-2">
            <article className="rounded-[14px] border border-amber-200/60 bg-[#fffdf9] p-4">
              <h3 className="mt-1 mb-2.5 font-display text-base font-semibold text-ink">
                Resort reminders
              </h3>
              <ul className="m-0 space-y-2 p-0 list-none">
                {infoContent.reminders.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span
                      className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-600/80"
                      aria-hidden="true"
                    />
                    <span className="font-body text-xs leading-[1.6] text-ink/80">{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="rounded-[14px] border border-cyan/20 bg-[#f4fafc] p-4">
              <h3 className="mt-1 mb-2.5 font-display text-base font-semibold text-ink">
                General details
              </h3>
              <ul className="m-0 space-y-2 p-0 list-none">
                {infoContent.details.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span
                      className="mt-1.5 size-1.5 shrink-0 rounded-full bg-cyan"
                      aria-hidden="true"
                    />
                    <span className="font-body text-xs leading-[1.6] text-ink/80">{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-ink/10 bg-sand-soft/60 px-3.5 py-2 text-xs text-ink/70">
            <span>Have questions about policies, corkage, or schedules?</span>
            <Link
              to="/faq"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-cyan hover:underline"
            >
              View FAQ →
            </Link>
          </div>
        </div>
      )}
    </section>
  )
}
