import InnerPageHeader from '../../shared/layout/InnerPageHeader'

export default function PackagesPageHeader({ activeTab, onTabChange }) {
  const toggleClass = (tab) =>
    `cursor-pointer whitespace-nowrap rounded-lg border border-transparent px-3.5 py-2 font-body text-[13px] tracking-[.2px] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/80 max-[860px]:px-3 max-[860px]:py-1.5 max-[860px]:text-xs ${
      activeTab === tab
        ? 'bg-cyan text-white shadow-[0_4px_12px_rgba(0,169,216,.3)]'
        : 'bg-transparent text-white/75 hover:border-white/10 hover:bg-white/10 hover:text-white'
    }`

  return (
    <InnerPageHeader
      brandLabel="Return to MuniMuni home"
      contentClassName="relative justify-center max-[860px]:flex-col"
      brandClassName="absolute left-[18px] max-[860px]:static"
    >
      <div
        className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.07] p-1.5 max-[860px]:w-full max-[860px]:justify-center max-[560px]:gap-1 max-[560px]:overflow-x-auto"
        aria-label="Package categories"
      >
        <button
          type="button"
          className={toggleClass('overnight')}
          aria-pressed={activeTab === 'overnight'}
          onClick={() => onTabChange('overnight')}
        >
          Overnight Packages
        </button>
        <button
          type="button"
          className={toggleClass('daytour')}
          aria-pressed={activeTab === 'daytour'}
          onClick={() => onTabChange('daytour')}
        >
          Day Tour Packages
        </button>
        <button
          type="button"
          className={toggleClass('addons')}
          aria-pressed={activeTab === 'addons'}
          onClick={() => onTabChange('addons')}
        >
          Add Ons
        </button>
      </div>
    </InnerPageHeader>
  )
}
