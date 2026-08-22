import { Link } from 'react-router-dom'
import logo from '../../../assets/logo.png'

export default function InnerPageHeader({
  children,
  contentClassName = '',
  brandClassName = '',
  brandLabel = 'Home',
}) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-ink/10 bg-[rgba(248,246,237,.92)] backdrop-blur-xl">
      <div
        className={`mx-auto flex min-h-[68px] max-w-[1200px] items-center gap-4 px-5 py-2.5 max-[860px]:min-h-[60px] max-[860px]:px-4 ${contentClassName}`}
      >
        <Link
          to="/"
          className={`group inline-flex shrink-0 items-center text-ink no-underline focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan/80 ${brandClassName}`}
          aria-label={brandLabel}
        >
          <img
            src={logo}
            alt="MuniMuni logo"
            className="h-11 w-auto object-contain max-[860px]:h-9"
          />
        </Link>

        {children}
      </div>
    </header>
  )
}
