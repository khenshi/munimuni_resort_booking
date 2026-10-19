const packageCategories = [
  {
    id: 'all',
    label: 'All',
  },
  {
    id: 'overnight',
    label: 'Overnight Stays',
  },
  {
    id: 'daytour',
    label: 'Day Tours',
  },
]

export default function PackagesCatalogueIntro({ activeTab, onTabChange }) {
  const activeIndex = Math.max(
    0,
    packageCategories.findIndex((category) => category.id === activeTab),
  )
  return (
    <div className="mb-6 flex justify-center">
      <nav
        className="relative isolate grid grid-cols-3 gap-1 rounded-[16px] border border-ink/[.06] bg-ink/[.035] w-full max-w-[420px] p-1.5"
        aria-label="Package categories"
      >
        <div className="package-category-track" aria-hidden="true">
          <span
            className="package-category-highlight"
            style={{ '--category-index': activeIndex }}
          />
        </div>
        {packageCategories.map((category) => {
          const isActive = activeTab === category.id

          return (
            <button
              type="button"
              className={`relative z-10 min-h-11 cursor-pointer rounded-[10px] border-0 bg-transparent px-3 py-2 text-center font-body text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean ${isActive ? 'text-ocean' : 'text-ink/65 hover:text-ink'}`}
              aria-pressed={isActive}
              onClick={() => onTabChange(category.id)}
              key={category.id}
            >
              {category.label}
            </button>
          )
        })}
      </nav>
    </div>
  )
}
