import { Link } from 'react-router-dom'
import InnerPageHeader from '../../shared/layout/InnerPageHeader'

const headerLinkClass =
  'inline-flex min-h-9 items-center justify-center whitespace-nowrap rounded-lg border border-transparent px-3.5 py-2 font-body text-[13px] tracking-[.2px] text-white/75 no-underline transition-all hover:border-white/10 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/80 max-[560px]:px-2.5 max-[560px]:text-xs'

export default function BookingPageHeader({ detailsTo = '/packages' }) {
  return (
    <InnerPageHeader
      brandLabel="Return to MuniMuni home"
      contentClassName="justify-between max-[560px]:gap-2"
    >
      <nav
        className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/[.07] p-1"
        aria-label="Booking navigation"
      >
        <Link to="/packages" className={headerLinkClass}>
          All Packages
        </Link>
        <Link to={detailsTo} className={headerLinkClass}>
          <span aria-hidden="true">←</span> Back to Offer
        </Link>
      </nav>
    </InnerPageHeader>
  )
}
