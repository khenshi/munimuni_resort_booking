import { Link } from 'react-router-dom'
import InnerPageHeader from '../../shared/layout/InnerPageHeader'

const headerLinkClass =
  'inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full px-3.5 py-2 font-body text-[12px] font-medium tracking-[.04em] text-ink/65 no-underline transition-colors duration-150 hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/80 max-[560px]:px-2.5 max-[560px]:text-[11px] max-[400px]:px-2'

export default function BookingPageHeader({
  detailsTo = '/packages',
  detailsLabel = 'Back to offer',
  compactDetailsLabel = 'Offer',
}) {
  return (
    <InnerPageHeader
      brandLabel="Return to MuniMuni home"
      contentClassName="justify-between max-[560px]:gap-2"
    >
      <nav
        className="flex items-center gap-0.5 rounded-full border border-ink/10 bg-ink/[.035] p-1 max-[400px]:gap-0"
        aria-label="Booking navigation"
      >
        <Link to="/packages" className={headerLinkClass}>
          <span className="max-[440px]:hidden">All packages</span>
          <span className="hidden max-[440px]:inline">Packages</span>
        </Link>
        <Link to={detailsTo} className={headerLinkClass}>
          <span aria-hidden="true">←</span>{' '}
          <span className="max-[440px]:hidden">{detailsLabel}</span>
          <span className="hidden max-[440px]:inline">{compactDetailsLabel}</span>
        </Link>
      </nav>
    </InnerPageHeader>
  )
}
