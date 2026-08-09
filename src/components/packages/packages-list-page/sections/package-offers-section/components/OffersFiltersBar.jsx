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
  const filterBlockClass = 'flex items-center gap-2 max-[860px]:w-full max-[860px]:justify-between'
  const labelClass = 'text-[13px] font-semibold text-ink/80'
  const inputClass =
    'rounded-[10px] border border-cyan/35 bg-white px-2.5 py-2 font-body text-[13px] text-ink focus-visible:border-cyan/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-cyan/20'

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 max-[860px]:flex-col max-[860px]:items-start">
      <div className={filterBlockClass}>
        <label htmlFor="offers-sort" className={labelClass}>
          Sort by
        </label>
        <select
          id="offers-sort"
          className={`${inputClass} appearance-none`}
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

      {requiresStayDates ? (
        <>
          <div className={filterBlockClass}>
            <span className={labelClass}>Pax Needed</span>
            <div className="flex gap-2">
              <input
                type="number"
                min="0"
                className={`${inputClass} w-[90px]`}
                placeholder="e.g. 12"
                value={paxValue}
                onChange={(event) => onPaxValueChange(event.target.value)}
              />
            </div>
          </div>
        </>
      ) : null}

      {requiresStayDates ? (
        <>
          <div className={filterBlockClass}>
            <label htmlFor="offers-checkin" className={labelClass}>
              Check-in
            </label>
            <div className="flex gap-2">
              <input
                id="offers-checkin"
                type="date"
                min={minCheckInDate}
                className={`${inputClass} w-40`}
                value={checkInDate}
                onChange={(event) => onCheckInDateChange(event.target.value)}
              />
            </div>
          </div>

          <div className={filterBlockClass}>
            <label htmlFor="offers-checkout" className={labelClass}>
              Check-out
            </label>
            <div className="flex gap-2">
              <input
                id="offers-checkout"
                type="date"
                className={`${inputClass} w-40`}
                value={checkOutDate}
                readOnly
                aria-readonly="true"
              />
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}
