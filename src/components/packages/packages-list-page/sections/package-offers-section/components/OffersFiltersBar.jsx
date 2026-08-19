export default function OffersFiltersBar({
  sortBy,
  paxValue,
  checkInDate,
  checkOutDate,
  requiresStayDates,
  minCheckInDate,
  onSortChange,
  onPaxValueChange,
  onCheckInDateChange,
}) {
  const fieldGroupClass = 'flex min-w-0 flex-col gap-1.5'
  const fieldClass = 'ui-field text-[13px]'

  return (
    <div className="mb-5">
      {requiresStayDates ? (
        <section
          className="overflow-hidden rounded-[18px] border border-cyan/20 bg-[linear-gradient(135deg,rgba(243,251,255,.95)_0%,rgba(255,255,255,.98)_72%)] p-4 shadow-[0_12px_30px_rgba(22,32,51,.06)] max-[700px]:p-3.5"
          aria-labelledby="availability-filters-heading"
        >
          <div className="mb-4 flex items-start justify-between gap-4 max-[700px]:flex-col max-[700px]:gap-1.5">
            <div>
              <h3
                className="font-display text-[19px] leading-tight text-ink"
                id="availability-filters-heading"
              >
                Check availability
              </h3>
              <p className="mt-1 text-[13px] leading-[1.5] text-ink/60">
                Choose your visit date and group size to bring available stays forward.
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-cyan/10 px-2.5 py-1 text-[11px] font-semibold tracking-[.1px] text-[#116787]">
              Updates instantly
            </span>
          </div>

          <div className="grid grid-cols-[minmax(150px,1fr)_minmax(150px,1fr)_minmax(120px,.72fr)] gap-3 max-[760px]:grid-cols-2 max-[520px]:grid-cols-1">
            <div className={fieldGroupClass}>
              <label htmlFor="offers-checkin" className="ui-label">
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
              <label htmlFor="offers-checkout" className="ui-label">
                Check-out
              </label>
              <input
                id="offers-checkout"
                type="date"
                className={fieldClass}
                value={checkOutDate}
                readOnly
                aria-readonly="true"
              />
              <p className="text-[11px] leading-[1.35] text-ink/50">Calculated from your package</p>
            </div>

            <div className={`${fieldGroupClass} max-[760px]:col-span-2 max-[520px]:col-span-1`}>
              <label htmlFor="offers-guests" className="ui-label">
                Guests
              </label>
              <input
                id="offers-guests"
                type="number"
                min="1"
                className={fieldClass}
                placeholder="e.g. 12"
                value={paxValue}
                onChange={(event) => onPaxValueChange(event.target.value)}
              />
            </div>
          </div>
        </section>
      ) : (
        <p className="text-[13px] leading-[1.5] text-ink/60">
          Browse optional extras to make your resort visit more comfortable.
        </p>
      )}

      <div className="mt-3.5 flex items-center justify-between gap-3 border-b border-ink/10 pb-3.5 max-[560px]:items-end">
        <p className="text-[13px] font-medium text-ink/65">Available options</p>
        <div className="flex items-center gap-2 max-[560px]:flex-col max-[560px]:items-start max-[560px]:gap-1">
          <label htmlFor="offers-sort" className="text-xs font-medium text-ink/60">
            Sort by
          </label>
          <select
            id="offers-sort"
            className="min-h-9 rounded-[9px] border border-ink/15 bg-white px-2.5 py-1.5 font-body text-xs text-ink focus-visible:border-cyan/80 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-cyan/15"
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
    </div>
  )
}
