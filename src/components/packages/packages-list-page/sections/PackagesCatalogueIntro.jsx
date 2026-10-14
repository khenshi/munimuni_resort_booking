const packageCategories = [
  {
    id: 'all',
    label: 'All',
    hint: 'Every package',
  },
  {
    id: 'overnight',
    label: 'Overnight Stays',
    hint: 'Stay by the shore',
  },
  {
    id: 'daytour',
    label: 'Day Tours',
    hint: 'Visit for the day',
  },
]

export default function PackagesCatalogueIntro({ activeTab, onTabChange }) {
  const activeIndex = Math.max(
    0,
    packageCategories.findIndex((category) => category.id === activeTab),
  )
  return (
    <section
      className="grid items-end gap-6 pt-2 min-[900px]:grid-cols-[minmax(260px,.7fr)_minmax(500px,1.3fr)] min-[900px]:gap-10 min-[900px]:pt-5"
      aria-labelledby="packages-catalogue-heading"
    >
      <div>
        <h1
          className="m-0 font-display text-[clamp(36px,4vw,46px)] font-medium leading-none tracking-[-.025em] text-ink"
          id="packages-catalogue-heading"
        >
          Resort packages
        </h1>
        <p className="mt-2.5 max-w-[430px] font-body text-sm leading-[1.65] text-ink/65">
          Choose an overnight stay or spend the day by the water.
        </p>
      </div>

      <nav
        className="relative isolate grid grid-cols-3 gap-1 rounded-[14px] border border-ocean/25 bg-ocean/[.08] p-1.5"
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
              className={`group relative z-10 min-h-[58px] cursor-pointer rounded-[10px] border-0 px-3 py-2.5 text-left transition-[background-color,color,box-shadow] duration-200 motion-reduce:transition-none focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean max-[700px]:min-h-[58px] max-[700px]:px-2 max-[700px]:text-center ${
                isActive
                  ? 'bg-transparent text-white'
                  : 'bg-transparent text-ink/62 hover:bg-white/70 hover:text-ink'
              }`}
              aria-pressed={isActive}
              onClick={() => onTabChange(category.id)}
              key={category.id}
            >
              <span className="block font-body text-[13px] font-semibold leading-[1.25] max-[440px]:text-xs">
                {category.label}
              </span>
              <span
                className={`mt-1 block font-body text-[10px] leading-[1.3] max-[620px]:hidden ${
                  isActive ? 'text-white/90' : 'text-ink/70'
                }`}
              >
                {category.hint}
              </span>
            </button>
          )
        })}
      </nav>
    </section>
  )
}
