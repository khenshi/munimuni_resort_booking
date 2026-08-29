import { Link } from 'react-router-dom'
import InnerPageHeader from '../../shared/layout/InnerPageHeader'

export default function PackagesPageHeader({ isOfferDetailsPage = false }) {
  return (
    <InnerPageHeader brandLabel="Return to MuniMuni home" contentClassName="justify-between">
      <nav className="flex items-center gap-2" aria-label="Booking navigation">
        <Link
          to="/manage-booking"
          className="px-2 py-2 text-xs font-medium text-ink/65 no-underline hover:text-cyan max-[520px]:hidden"
        >
          Find booking
        </Link>
        <Link
          to={isOfferDetailsPage ? '/packages' : '/'}
          className="inline-flex min-h-9 items-center justify-center gap-2 rounded-full border border-ink/15 bg-white/50 px-4 py-2 font-body text-[12px] font-medium tracking-[.08em] text-ink/70 uppercase no-underline transition hover:border-cyan/40 hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/80"
        >
          <span aria-hidden="true">←</span> {isOfferDetailsPage ? 'All packages' : 'Resort home'}
        </Link>
      </nav>
    </InnerPageHeader>
  )
}
