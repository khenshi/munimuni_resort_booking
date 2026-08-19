import { Link } from 'react-router-dom'

export default function InnerPageHeader({
  children,
  contentClassName = '',
  brandClassName = '',
  brandLabel = 'Home',
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-ink/10 bg-[rgba(248,246,237,.92)] backdrop-blur-xl">
      <div
        className={`mx-auto flex min-h-[76px] max-w-[1200px] items-center gap-4 px-5 py-3 max-[860px]:min-h-[68px] max-[860px]:px-4 ${contentClassName}`}
      >
        <Link
          to="/"
          className={`group inline-flex shrink-0 items-baseline text-ink no-underline focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan/80 ${brandClassName}`}
          aria-label={brandLabel}
        >
          <span className="whitespace-nowrap font-display text-[22px] font-semibold leading-none tracking-[-.2px] transition-colors group-hover:text-cyan max-[420px]:text-xl">
            MuniMuni
          </span>
          <span className="ml-1 text-lg leading-none text-cyan" aria-hidden="true">
            ·
          </span>
        </Link>

        {children}
      </div>
    </header>
  )
}
