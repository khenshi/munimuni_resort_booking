import { Link } from 'react-router-dom'
import { LandingFooter } from '../../components/landing'
import InnerPageHeader from '../../components/shared/layout/InnerPageHeader'

export default function NotFoundPage() {
  return (
    <div className="inner-page-shell flex flex-col bg-[#fafbfc]" id="top">
      <InnerPageHeader brandLabel="Return to MuniMuni home" contentClassName="justify-between">
        <Link to="/manage-booking" className="ui-button ui-button-secondary text-xs">
          Find your booking
        </Link>
      </InnerPageHeader>
      <main className="inner-page-container flex-1 flex min-h-[72svh] items-center justify-center pt-28 pb-16 max-[860px]:pt-24">
        <section
          className="w-full max-w-[640px] rounded-[20px] border border-ink/10 bg-white px-6 py-10 text-center sm:px-12 sm:py-14"
          aria-labelledby="not-found-heading"
        >
          <svg
            className="mx-auto mb-6 size-12 text-ocean/70"
            viewBox="0 0 48 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <circle cx="24" cy="24" r="19" />
            <path d="m31 17-4 10-10 4 4-10 10-4Z" strokeLinejoin="round" />
          </svg>
          <h1
            id="not-found-heading"
            className="m-0 font-body text-[clamp(28px,4vw,38px)] leading-tight font-medium tracking-tight text-ink"
          >
            Page not found
          </h1>
          <p className="mx-auto mt-4 max-w-[360px] text-sm leading-relaxed text-ink/65">
            The page may have moved, or the address may be incorrect. Let’s get you back to the
            resort.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3 max-[440px]:flex-col">
            <Link to="/" className="ui-button ui-button-primary">
              Return home
            </Link>
            <Link to="/packages" className="ui-button ui-button-secondary">
              Browse packages
            </Link>
          </div>
        </section>
      </main>
      <LandingFooter />
    </div>
  )
}
