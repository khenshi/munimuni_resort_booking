import { Link } from 'react-router-dom'

export default function InnerPageHeader({
  children,
  contentClassName = '',
  brandClassName = '',
  brandLabel = 'Home',
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-5 py-[18px] max-[860px]:px-4">
      <div
        className={`mx-auto flex min-h-[58px] max-w-[1200px] items-center gap-4 rounded-[20px] border border-white/15 bg-[rgba(10,14,20,.76)] px-[18px] py-3 shadow-[0_18px_60px_rgba(0,0,0,.25)] backdrop-blur-[14px] ${contentClassName}`}
      >
        <Link
          to="/"
          className={`group inline-flex shrink-0 flex-col text-white no-underline focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan/80 ${brandClassName}`}
          aria-label={brandLabel}
        >
          <span className="whitespace-nowrap font-display text-xl font-bold leading-none tracking-[.3px] transition-colors group-hover:text-cyan">
            MuniMuni
          </span>
        </Link>

        {children}
      </div>
    </header>
  )
}
