export default function OffersActiveFilters({ hasActiveFilters, activeFilterChips, onClearAll }) {
  if (!hasActiveFilters) return null

  return (
    <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5" aria-live="polite">
      <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
        {activeFilterChips.map((chip) => (
          <span
            className="inline-flex items-center rounded-full border border-cyan/30 bg-cyan/10 px-2.5 py-1.5 text-xs font-semibold text-ink/80"
            key={chip}
          >
            {chip}
          </span>
        ))}
      </div>
      <button
        type="button"
        className="cursor-pointer rounded-[10px] border border-cyan/35 bg-white px-[11px] py-[7px] font-body text-xs font-semibold text-ink hover:bg-cyan/10"
        onClick={onClearAll}
      >
        Clear all
      </button>
    </div>
  )
}
