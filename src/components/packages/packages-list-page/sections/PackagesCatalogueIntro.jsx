const packageCategories = [
  {
    id: 'overnight',
    label: 'Overnight Stays',
    subtitle: 'Find the right stay for your visit.',
  },
  {
    id: 'daytour',
    label: 'Day Tours',
    subtitle: 'Find the right package for your daytime visit.',
  },
  {
    id: 'addons',
    label: 'Add-ons',
    subtitle: 'Enhance your stay with equipment rentals, extra comforts, and activities.',
  },
]

export default function PackagesCatalogueIntro({ activeTab, onTabChange }) {
  const currentCategory =
    packageCategories.find((category) => category.id === activeTab) ?? packageCategories[0]

  return (
    <section
      className="relative overflow-hidden rounded-[24px] bg-[radial-gradient(circle_at_90%_15%,rgba(0,169,216,.18),transparent_36%),linear-gradient(135deg,#132033_0%,#0d1826_100%)] px-6 py-7 text-white shadow-[0_22px_60px_rgba(22,32,51,.2)] max-[700px]:px-5 max-[700px]:py-6"
      aria-labelledby="packages-catalogue-heading"
    >
      <div className="relative z-10">
        <h1
          className="m-0 font-display text-[clamp(28px,3.5vw,38px)] font-semibold leading-[1.1] tracking-[-.02em] text-white"
          id="packages-catalogue-heading"
        >
          {currentCategory.label}
        </h1>
        <p className="mt-1 max-w-[650px] font-body text-[14px] leading-[1.6] text-white/70">
          {currentCategory.subtitle}
        </p>
      </div>

      <div
        className="relative z-10 mt-6 flex w-fit max-w-full items-center gap-1.5 overflow-x-auto rounded-[14px] border border-white/10 bg-white/[.07] p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Package categories"
      >
        {packageCategories.map((category) => {
          const isActive = activeTab === category.id

          return (
            <button
              type="button"
              className={`min-h-10 cursor-pointer whitespace-nowrap rounded-[10px] border px-4 py-2 font-body text-[13px] font-semibold tracking-[.15px] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/80 ${
                isActive
                  ? 'border-cyan bg-cyan text-white shadow-[0_6px_18px_rgba(0,169,216,.28)]'
                  : 'border-transparent bg-transparent text-white/70 hover:border-white/10 hover:bg-white/10 hover:text-white'
              }`}
              aria-pressed={isActive}
              onClick={() => onTabChange(category.id)}
              key={category.id}
            >
              {category.label}
            </button>
          )
        })}
      </div>
    </section>
  )
}
