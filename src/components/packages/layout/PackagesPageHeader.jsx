import { Link } from 'react-router-dom'
import InnerPageHeader from '../../shared/layout/InnerPageHeader'

export default function PackagesPageHeader() {
  return (
    <InnerPageHeader brandLabel="Return to MuniMuni home" contentClassName="justify-between">
      <Link
        to="/"
        className="inline-flex min-h-9 items-center justify-center rounded-lg border border-white/10 bg-white/[.07] px-3.5 py-2 font-body text-[13px] tracking-[.2px] text-white/75 no-underline transition hover:bg-white/12 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/80"
      >
        Back to Resort
      </Link>
    </InnerPageHeader>
  )
}
