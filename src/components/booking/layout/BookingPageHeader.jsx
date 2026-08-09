import { Link } from 'react-router-dom'

export default function BookingPageHeader({ detailsTo = '/packages' }) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-cyan/35 bg-white px-5 py-[18px]">
      <div className="relative mx-auto flex max-w-[1200px] items-center justify-between gap-10">
        <Link
          to="/"
          className="whitespace-nowrap font-display text-xl font-bold tracking-[.3px] text-ink no-underline transition-colors hover:text-cyan"
        >
          MuniMuni
        </Link>

        <nav className="flex items-center gap-3 rounded-xl border border-cyan/25 bg-cyan/10 p-1.5 max-[860px]:gap-2 max-[860px]:p-1">
          <Link
            to="/packages"
            className="inline-block cursor-pointer whitespace-nowrap rounded-lg bg-transparent px-3.5 py-2 font-body text-[13px] tracking-[.2px] text-ink/80 no-underline transition-all hover:bg-cyan/15 hover:text-ink max-[860px]:px-3 max-[860px]:py-1.5 max-[860px]:text-xs"
          >
            View More Packages
          </Link>
          <Link
            to={detailsTo}
            className="inline-block cursor-pointer whitespace-nowrap rounded-lg bg-transparent px-3.5 py-2 font-body text-[13px] tracking-[.2px] text-ink/80 no-underline transition-all hover:bg-cyan/15 hover:text-ink max-[860px]:px-3 max-[860px]:py-1.5 max-[860px]:text-xs"
          >
            ← Back to Details
          </Link>
        </nav>
      </div>
    </header>
  )
}
