import { Link } from 'react-router-dom'
import { LandingFooter } from '../../components/landing'
import InnerPageHeader from '../../components/shared/layout/InnerPageHeader'

const POLICY_GROUPS = [
  {
    label: 'Booking policies',
    title: 'Booking policies',
    items: [
      'Bookings are subject to availability and the selected package terms.',
      'Guest details, dates, and room selections should be reviewed before final confirmation.',
      'Special requests are noted when possible but are not guaranteed unless confirmed by the resort.',
    ],
  },
  {
    label: 'Cancellation and refund policy',
    title: 'Cancellation & refund policy',
    items: [
      'Cancellation eligibility depends on the package type and timing of the request.',
      'Refunds are processed only for qualifying reservations and follow the original payment channel where possible.',
      'Late cancellations, no-shows, and non-refundable packages may not receive a refund.',
    ],
  },
  {
    label: 'Terms and conditions',
    title: 'Terms and conditions',
    items: [
      'Guests agree to comply with resort rules, check-in requirements, and property policies during their stay.',
      'The resort may update package details, service availability, or operating hours when needed for safety or service quality.',
      'Misuse of booking or payment features may lead to cancellation or restricted access to guest services.',
    ],
  },
  {
    label: 'Privacy policy',
    title: 'Privacy policy',
    items: [
      'Guest information is used to manage bookings, billing, communication, and support requests.',
      'Personal data is handled with care and shared only for operational needs, payment processing, or legal compliance.',
      'Guests can expect booking and payment details to remain protected within the resort system.',
    ],
  },
]

export default function PoliciesAgreementsPage() {
  return (
    <div className="inner-page-shell" id="top">
      <InnerPageHeader brandLabel="Return to MuniMuni home" contentClassName="justify-between">
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="inline-flex min-h-9 items-center justify-center gap-2 rounded-full border border-ink/15 bg-white/50 px-4 py-2 font-body text-[12px] font-medium tracking-[.04em] text-ink/70 no-underline transition-colors duration-150 hover:border-cyan/40 hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/80"
          >
            <span aria-hidden="true">←</span> Resort home
          </Link>
          <Link
            to="/packages"
            className="inline-flex min-h-9 items-center justify-center rounded-full bg-cyan px-4 py-2 font-body text-[12px] font-medium tracking-[.04em] text-white no-underline transition-colors duration-150 hover:bg-cyan/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
          >
            Book here
          </Link>
        </div>
      </InnerPageHeader>

      <main className="inner-page-container pt-28 pb-16 sm:pb-20 max-[860px]:pt-24">
        <div className="mx-auto max-w-[1040px]">
          <header className="mx-auto mb-10 text-center sm:mb-12">
            <h1 className="m-0 font-display text-[clamp(32px,3.8vw,46px)] leading-[1.18] font-medium tracking-[-.025em] text-ink">
              Policies & <span className="text-cyan">agreements</span>
            </h1>
          </header>

          <div className="grid items-start gap-5 sm:gap-6 md:grid-cols-2">
            {POLICY_GROUPS.map((group, index) => (
              <section
                key={group.label}
                aria-labelledby={`policy-${index}-title`}
                className="min-w-0 overflow-hidden rounded-[24px] border border-ink/[0.08] bg-white px-6 pt-6 pb-2 shadow-[0_12px_36px_rgba(22,32,51,.06)] sm:px-7 sm:pt-7 sm:pb-3"
              >
                <h2
                  id={`policy-${index}-title`}
                  className="m-0 pb-4 font-display text-[23px] font-medium tracking-[-.025em] text-ink sm:text-[25px]"
                >
                  {group.title}
                </h2>
                <ul className="m-0 list-none p-0">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="flex gap-3 border-t border-ink/[0.07] py-4 font-body text-[13px] leading-[1.75] text-ink/70"
                    >
                      <span
                        className="mt-2 size-1 shrink-0 rounded-full bg-cyan"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </main>
      <LandingFooter />
    </div>
  )
}
