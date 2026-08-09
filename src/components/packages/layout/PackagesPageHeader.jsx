import { Link } from 'react-router-dom'

export default function PackagesPageHeader({ activeTab, onTabChange }) {
  const toggleClass = (tab) =>
    `cursor-pointer whitespace-nowrap rounded-lg border-0 px-3.5 py-2 font-body text-[13px] tracking-[.2px] transition-all duration-200 max-[860px]:px-3 max-[860px]:py-1.5 max-[860px]:text-xs ${
      activeTab === tab
        ? 'bg-cyan text-white shadow-[0_4px_12px_rgba(0,169,216,.3)]'
        : 'bg-transparent text-ink/80 hover:bg-cyan/15 hover:text-ink'
    }`

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-5 py-[18px]">
      <div className="relative mx-auto flex max-w-[1160px] items-center justify-center gap-4 rounded-[20px] border border-white/15 px-[18px] py-3.5 shadow-[0_18px_60px_rgba(0,0,0,.25)] backdrop-blur-[14px] max-[860px]:static max-[860px]:flex-col">
        <Link
          to="/"
          className="absolute left-[15px] whitespace-nowrap font-display text-xl font-bold tracking-[.3px] text-ink no-underline transition-colors hover:text-cyan max-[860px]:static"
        >
          MuniMuni
        </Link>

        <div className="flex items-center gap-3 rounded-xl border border-cyan/25 bg-cyan/10 p-1.5 max-[860px]:w-full max-[860px]:justify-center">
          <button
            type="button"
            className={toggleClass('overnight')}
            onClick={() => onTabChange('overnight')}
          >
            Overnight Packages
          </button>
          <button
            type="button"
            className={toggleClass('daytour')}
            onClick={() => onTabChange('daytour')}
          >
            Day Tour Packages
          </button>
          <button
            type="button"
            className={toggleClass('addons')}
            onClick={() => onTabChange('addons')}
          >
            Add Ons
          </button>
        </div>
      </div>
    </header>
  )
}
