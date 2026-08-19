const packageCategories = [
  { id: 'overnight', label: 'Overnight Stays' },
  { id: 'daytour', label: 'Day Tours' },
  { id: 'addons', label: 'Add-ons' },
]

export default function PackagesCatalogueIntro({ activeTab, onTabChange }) {
  return (
    <section
      className="relative overflow-hidden rounded-[24px] bg-[radial-gradient(circle_at_90%_15%,rgba(0,169,216,.2),transparent_36%),linear-gradient(135deg,#132033_0%,#0d1826_100%)] px-6 pt-8 pb-6 text-white shadow-[0_22px_60px_rgba(22,32,51,.2)] max-[700px]:px-5 max-[700px]:pt-7 max-[700px]:pb-5"
      aria-labelledby="packages-catalogue-heading"
    >
      <div className="relative z-10 max-w-[720px]">
        <p className="font-body text-xs tracking-[.2em] text-cyan/90 uppercase">Plan Your Escape</p>
        <h1
          className="mt-2 mb-3 text-[clamp(34px,4.4vw,54px)] leading-[1.06] tracking-[-.02em] text-white"
          id="packages-catalogue-heading"
        >
          Find your kind of escape
        </h1>
        <p className="max-w-[650px] text-[15px] leading-[1.7] text-white/70">
          Settle in overnight, spend an easy day by the shore, or complete your visit with a little
          something extra.
        </p>
      </div>

      <div
        className="relative z-10 mt-7 flex w-fit max-w-full items-center gap-1.5 overflow-x-auto rounded-[14px] border border-white/10 bg-white/[.07] p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
