import { Link } from 'react-router-dom'
import logo from '../../../assets/logo.png'

const currentYear = new Date().getFullYear()

export default function LandingFooter() {
  return (
    <footer
      className="border-t border-ocean/20 bg-ocean text-white"
      id="footer"
      aria-labelledby="footer-brand-heading"
    >
      <div className="mx-auto w-full max-w-[1400px] px-4 pt-16 pb-12 sm:px-6 sm:pt-20 sm:pb-14 lg:px-8">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-4">
            <a
              href="#top"
              className="group inline-flex items-center gap-3 no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              aria-label="MuniMuni Beach Resort - Back to top"
            >
              <img
                src={logo}
                alt=""
                width="48"
                height="48"
                className="size-12 object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.15)] transition-transform duration-300 group-hover:scale-105"
                aria-hidden="true"
              />
              <span
                id="footer-brand-heading"
                className="font-display text-2xl font-medium tracking-[-0.025em] text-white"
              >
                MuniMuni <span className="font-light text-sand-soft">Resort</span>
              </span>
            </a>

            <p className="mt-4 max-w-sm font-body text-[14.5px] leading-relaxed text-white/85">
              A tranquil cliffside sanctuary along the clear coastal waters of Samal Island. Crafted
              for quiet reflection, gentle waves, and authentic island connection.
            </p>

            {/* Social & Maps Links */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {/* Facebook */}
              <a
                href="https://www.facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Visit MuniMuni on Facebook"
                className="inline-flex size-9 items-center justify-center rounded-full border border-white/20 bg-white/15 text-white shadow-[0_2px_8px_rgba(0,0,0,.08)] backdrop-blur-xs transition-all duration-200 hover:border-white hover:bg-white hover:text-ocean hover:scale-105 focus-visible:outline-2 focus-visible:outline-white"
              >
                <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Visit MuniMuni on Instagram"
                className="inline-flex size-9 items-center justify-center rounded-full border border-white/20 bg-white/15 text-white shadow-[0_2px_8px_rgba(0,0,0,.08)] backdrop-blur-xs transition-all duration-200 hover:border-white hover:bg-white hover:text-ocean hover:scale-105 focus-visible:outline-2 focus-visible:outline-white"
              >
                <svg
                  className="size-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>

              {/* Google Maps Link Pill */}
              <a
                href="https://maps.app.goo.gl/Ukzys2Q58NGMzrad7"
                target="_blank"
                rel="noreferrer"
                aria-label="Open MuniMuni Beach Resort on Google Maps"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3.5 py-1.5 font-body text-xs font-semibold text-white shadow-[0_2px_8px_rgba(0,0,0,.08)] backdrop-blur-xs transition-all duration-200 hover:border-white hover:bg-white hover:text-ocean focus-visible:outline-2 focus-visible:outline-white"
              >
                <svg
                  className="size-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>Google Maps</span>
                <span className="text-white/60" aria-hidden="true">
                  ↗
                </span>
              </a>
            </div>
          </div>

          {/* Quick Navigation Column */}
          <div className="lg:col-span-3">
            <h3 className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 p-0 list-none font-body text-[14px]">
              <li>
                <a
                  href="/#resort-highlights"
                  className="text-white/85 no-underline transition-colors hover:text-sand-soft hover:underline"
                >
                  Welcome & Highlights
                </a>
              </li>
              <li>
                <a
                  href="/#featured-offers"
                  className="text-white/85 no-underline transition-colors hover:text-sand-soft hover:underline"
                >
                  Featured Stays
                </a>
              </li>
              <li>
                <a
                  href="/#resort-contact"
                  className="text-white/85 no-underline transition-colors hover:text-sand-soft hover:underline"
                >
                  Location & Contact
                </a>
              </li>
              <li>
                <a
                  href="/#resort-gallery"
                  className="text-white/85 no-underline transition-colors hover:text-sand-soft hover:underline"
                >
                  Resort Gallery
                </a>
              </li>
              <li>
                <Link
                  to="/packages"
                  className="text-white/85 no-underline transition-colors hover:text-sand-soft hover:underline"
                >
                  All Packages & Rates
                </Link>
              </li>
            </ul>
          </div>

          {/* Guest Information Column */}
          <div className="lg:col-span-2">
            <h3 className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
              Information
            </h3>
            <ul className="mt-4 space-y-2.5 p-0 list-none font-body text-[14px]">
              <li>
                <Link
                  to="/faq"
                  className="text-white/85 no-underline transition-colors hover:text-sand-soft hover:underline"
                >
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  to="/policies"
                  className="text-white/85 no-underline transition-colors hover:text-sand-soft hover:underline"
                >
                  Policies & Rules
                </Link>
              </li>
              <li>
                <Link
                  to="/packages?tab=daytour"
                  className="text-white/85 no-underline transition-colors hover:text-sand-soft hover:underline"
                >
                  Day Tour Passes
                </Link>
              </li>
              <li>
                <Link
                  to="/packages?tab=overnight"
                  className="text-white/85 no-underline transition-colors hover:text-sand-soft hover:underline"
                >
                  Overnight Cottages
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Contact Column */}
          <div className="lg:col-span-3">
            <h3 className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
              Connect
            </h3>
            <ul className="mt-4 space-y-3 p-0 list-none font-body text-[14px]">
              <li>
                <a
                  href="tel:+639171234567"
                  className="inline-flex items-center gap-2.5 text-white/85 no-underline transition-colors hover:text-sand-soft hover:underline"
                >
                  <svg
                    className="size-4 shrink-0 text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <path d="M6.7 4h3.1l1.4 3.3-1.8 1.7a14 14 0 0 0 5.8 5.8l1.7-1.8 3.3 1.4v3.1a2 2 0 0 1-2.2 2 15.8 15.8 0 0 1-14.5-14.5A2 2 0 0 1 6.7 4Z" />
                  </svg>
                  <span>+63 917 123 4567</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:munimunibeachresort@gmail.com"
                  className="inline-flex max-w-full items-center gap-2.5 text-white/85 no-underline transition-colors hover:text-sand-soft hover:underline"
                >
                  <svg
                    className="size-4 shrink-0 text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <rect x="3.5" y="5" width="17" height="14" rx="2" />
                    <path d="m4 7 8 6 8-6" />
                  </svg>
                  <span className="truncate">munimunibeachresort@gmail.com</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-[13.5px] leading-snug text-white/85">
                <svg
                  className="mt-0.5 size-4 shrink-0 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>Brgy. Tagbay, Samal Island, 8119 Davao del Norte</span>
              </li>
            </ul>

            {/* Advance booking badge */}
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/15 px-3.5 py-1.5 text-xs font-medium text-white/90 shadow-inner">
              <span className="size-1.5 rounded-full bg-sand-soft" aria-hidden="true" />
              <span>Advance booking required • No walk-ins</span>
            </div>
          </div>
        </div>

        {/* Bottom copyright & attribution */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-8 font-body text-xs text-white/70 sm:flex-row">
          <p className="m-0 text-center sm:text-left">
            © {currentYear} MuniMuni Beach Resort. All rights reserved.
          </p>
          <p className="m-0 text-center sm:text-right text-white/60">
            Island Garden City of Samal, Davao del Norte
          </p>
        </div>
      </div>
    </footer>
  )
}
