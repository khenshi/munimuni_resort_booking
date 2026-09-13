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

  const fieldGroupClass = 'flex min-w-0 flex-col gap-1.5'
  const fieldClass =
    'box-border min-h-[46px] w-full rounded-[10px] border border-ink/20 bg-white px-3.5 py-2.5 font-body text-sm text-ink transition-[border-color,box-shadow,background-color] placeholder:text-ink/40 focus-visible:border-cyan focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-cyan/15 disabled:cursor-not-allowed disabled:bg-ink/5 read-only:bg-ink/[.03] read-only:text-ink/75'

  const noticeMessage = (() => {
    if (requiresStayDates && isPastOrTodaySelected) {
      return {
        text: 'Check-in date must be a future date (starting tomorrow).',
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
      className="mb-6 overflow-hidden rounded-[20px] border border-ink/10 bg-white p-5 shadow-[0_12px_32px_rgba(22,32,51,.05)] md:p-6"
      aria-labelledby="availability-filters-heading"
    >
      <div>
        <h2
          className="m-0 font-display text-[22px] font-semibold leading-tight text-ink md:text-2xl"
          id="availability-filters-heading"
        >
          {requiresStayDates ? 'Check availability' : 'Browse add-ons'}
        </h2>
        <p className="mt-1 text-xs text-ink/65 md:text-sm">
          {requiresStayDates
            ? 'Choose your visit date and group size to bring available stays forward.'
            : 'Filter and browse available rental items and resort add-ons.'}
        </p>
      </div>

      {requiresStayDates ? (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          <div className={fieldGroupClass}>
            <label htmlFor="offers-checkin" className="ui-label text-xs font-semibold text-ink/80">
              Check-in / visit date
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
            <label htmlFor="offers-checkout" className="ui-label text-xs font-semibold text-ink/80">
              Check-out
            </label>
            <input
              id="offers-checkout"
              type="date"
              className={fieldClass}
              value={checkOutDate}
              min={addDaysToISODate(checkInDate, 1)}
              disabled={(activeTab !== 'overnight' && activeTab !== 'all') || !checkInDate}
              onChange={(event) => onCheckOutDateChange?.(event.target.value)}
            />
          </div>

          <div className={`${fieldGroupClass} sm:col-span-2 md:col-span-1`}>
            <label htmlFor="offers-guests" className="ui-label text-xs font-semibold text-ink/80">
              Guests
            </label>
            <input
              id="offers-guests"
              type="number"
              min="1"
              className={fieldClass}
              placeholder="e.g. 2"
              value={paxValue}
              onChange={(event) => onPaxValueChange(event.target.value)}
            />
          </div>
        </div>
      ) : null}

      {/* Controls / Filter Chips & Sort Row */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 ${
          requiresStayDates ? 'mt-5 border-t border-ink/5 pt-4' : 'mt-4'
        }`}
      >
        {hasActiveFilters ? (
          <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
            <span className="text-xs font-semibold text-ink/55">Selected</span>
            {activeFilterChips.map((chip) => (
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-[#a8dec9] bg-[#e8f6f3] px-3 py-1 font-body text-xs font-medium text-[#115e4f]"
                key={chip.key}
              >
                <span>{chip.label}</span>
                <button
                  type="button"
                  className="inline-flex size-3.5 cursor-pointer items-center justify-center rounded-full text-[#115e4f]/60 transition hover:bg-black/10 hover:text-[#115e4f]"
                  aria-label={`Remove filter: ${chip.label}`}
                  onClick={() => onRemoveFilter?.(chip.key)}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3.5">
            {noticeMessage ? (
              <p
                className={`m-0 text-xs ${
                  noticeMessage.isWarning ? 'font-medium text-amber-800' : 'text-ink/65'
                }`}
              >
                {noticeMessage.text}
              </p>
            ) : null}

            <button
              type="button"
              className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 font-body text-xs font-semibold shadow-xs transition-all hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/70 ${
                showReminders
                  ? 'border-cyan bg-cyan text-white shadow-[0_4px_12px_rgba(0,169,216,.25)]'
                  : 'border-cyan/35 bg-cyan/[.09] text-[#0e6f94] hover:border-cyan hover:bg-cyan/[.16] hover:text-[#0b536e]'
              }`}
              aria-expanded={showReminders}
              onClick={() => setShowReminders((prev) => !prev)}
            >
              <svg
                className={`size-3.5 shrink-0 ${showReminders ? 'text-white' : 'text-cyan'}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
              </svg>
              <span>
                {showReminders
                  ? 'Hide resort reminders & details'
                  : 'Review resort reminders & details'}
              </span>
              <span
                className={`text-[10px] leading-none transition-transform duration-200 ${
                  showReminders ? 'rotate-180 text-white' : 'text-cyan'
                }`}
                aria-hidden="true"
              >
                ▾
              </span>
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          <label htmlFor="offers-sort" className="text-xs font-medium text-ink/60">
            Sort by
          </label>
          <select
            id="offers-sort"
            className="min-h-9 cursor-pointer rounded-[10px] border border-ink/20 bg-white px-3 py-1.5 font-body text-xs font-medium text-ink transition focus-visible:border-cyan/80 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-cyan/15"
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

      {/* Sub-row when hasActiveFilters: Notices, Reminders Toggle & Clear all */}
      {hasActiveFilters && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-ink/5 pt-3">
          <div className="flex flex-wrap items-center gap-3.5">
            {noticeMessage ? (
              <p
                className={`m-0 text-xs ${
                  noticeMessage.isWarning ? 'font-medium text-amber-800' : 'text-ink/65'
                }`}
              >
                {noticeMessage.text}
              </p>
            ) : null}

            <button
              type="button"
              className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 font-body text-xs font-semibold shadow-xs transition-all hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/70 ${
                showReminders
                  ? 'border-cyan bg-cyan text-white shadow-[0_4px_12px_rgba(0,169,216,.25)]'
                  : 'border-cyan/35 bg-cyan/[.09] text-[#0e6f94] hover:border-cyan hover:bg-cyan/[.16] hover:text-[#0b536e]'
              }`}
              aria-expanded={showReminders}
              onClick={() => setShowReminders((prev) => !prev)}
            >
              <svg
                className={`size-3.5 shrink-0 ${showReminders ? 'text-white' : 'text-cyan'}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
              </svg>
              <span>
                {showReminders
                  ? 'Hide resort reminders & details'
                  : 'Review resort reminders & details'}
              </span>
              <span
                className={`text-[10px] leading-none transition-transform duration-200 ${
                  showReminders ? 'rotate-180 text-white' : 'text-cyan'
                }`}
                aria-hidden="true"
              >
                ▾
              </span>
            </button>
          </div>

          <button
            type="button"
            className="cursor-pointer border-0 bg-transparent p-0 font-body text-xs font-semibold text-ink/65 transition hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/70"
            onClick={onClearAll}
          >
            Clear all
          </button>
        </div>
      )}

      {/* Expandable Resort Reminders Panel inside Search Card */}
      {showReminders && (
        <div className="mt-4 border-t border-ink/5 pt-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <article className="rounded-[14px] border border-amber-200/60 bg-[#fffdf9] p-4">
              <p className="ui-eyebrow text-[11px] font-semibold tracking-wider text-amber-800">
                Good to Know
              </p>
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
              <p className="ui-eyebrow text-[11px] font-semibold tracking-wider text-cyan">
                What to Expect
              </p>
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
