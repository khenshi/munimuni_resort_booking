export default function OffersActiveFilters({ hasActiveFilters, activeFilterChips, onClearAll }) {
  if (!hasActiveFilters) return null

  return (
    <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5" aria-live="polite">
      <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
        {activeFilterChips.map((chip) => {
          const key = typeof chip === 'object' ? chip.key : chip
          const label = typeof chip === 'object' ? chip.label : chip
          return (
            <span
              className="inline-flex items-center rounded-full border border-cyan/25 bg-cyan/[.08] px-2.5 py-1.5 text-xs font-medium text-ink/75"
              key={key}
            >
              {label}
            </span>
          )
        })}
      </div>
      <button
        type="button"
        className="cursor-pointer rounded-lg border border-transparent bg-transparent px-2.5 py-1.5 font-body text-xs font-semibold text-ink/65 transition hover:border-cyan/20 hover:bg-cyan/[.08] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/70"
        onClick={onClearAll}
      >
        Clear all
      </button>
    </div>
  )
}
