import { Link } from 'react-router-dom'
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
    <div className="inner-page-shell">
      <InnerPageHeader brandLabel="Return to MuniMuni home" contentClassName="justify-between">
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="inline-flex min-h-9 items-center justify-center gap-2 rounded-full border border-ink/15 bg-white/50 px-4 py-2 font-body text-[12px] font-medium tracking-[.08em] text-ink/70 uppercase no-underline transition hover:border-cyan/40 hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/80"
          >
            <span aria-hidden="true">←</span> Resort home
          </Link>
          <Link
            to="/packages"
            className="inline-flex min-h-9 items-center justify-center rounded-full bg-cyan px-4 py-2 font-body text-[12px] font-medium tracking-[.04em] text-white no-underline transition hover:bg-cyan/90"
          >
            Book Here
          </Link>
        </div>
      </InnerPageHeader>

      <main className="inner-page-container pt-28 pb-12 max-[860px]:pt-[96px]">
        <section className="grid gap-5 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_64px_rgba(15,23,42,.08)]">
          <header className="grid gap-4 border-b border-slate-200 bg-[radial-gradient(circle_at_top_right,rgba(14,165,233,.08),transparent_36%),#f8fafc] p-8 max-[760px]:p-[1.35rem]">
            <div>
              <p className="text-[.82rem] tracking-[.12em] text-slate-700 uppercase">
                Guest Guidelines
              </p>
              <h1 className="m-0 text-[clamp(2rem,3vw,2.8rem)] leading-[1.08] text-slate-900">
                Policies & Agreements
              </h1>
              <p className="max-w-[760px] leading-[1.75] text-slate-600">
                Review the resort&apos;s booking rules, refund conditions, terms, and privacy
                expectations in one consistent reference page.
              </p>
            </div>
            <div className="flex flex-wrap gap-[.7rem]" aria-label="Policy sections">
              {POLICY_GROUPS.map((group) => (
                <span
                  key={group.label}
                  className="inline-flex items-center rounded-full border border-slate-300 bg-white px-3 py-[.45rem] text-[.9rem] font-semibold text-slate-900"
                >
                  {group.label}
                </span>
              ))}
            </div>
          </header>

          <div className="grid gap-4 px-8 pb-8 max-[760px]:px-4 max-[760px]:pb-4">
            <div className="grid grid-cols-2 gap-4 max-[760px]:grid-cols-1">
              {POLICY_GROUPS.slice(0, 2).map((group) => (
                <article
                  key={group.label}
                  className="rounded-[18px] border border-slate-200 bg-white px-[1.15rem] py-[1.1rem]"
                >
                  <h3 className="mb-[.65rem] text-[1.05rem] text-slate-900">{group.title}</h3>
                  <ul className="m-0 list-disc space-y-[.45rem] pl-[1.1rem] leading-[1.7] text-slate-600">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4 max-[760px]:grid-cols-1">
              {POLICY_GROUPS.slice(2).map((group) => (
                <article
                  key={group.label}
                  className="rounded-[18px] border border-slate-200 bg-white px-[1.15rem] py-[1.1rem]"
                >
                  <h3 className="mb-[.65rem] text-[1.05rem] text-slate-900">{group.title}</h3>
                  <ul className="m-0 list-disc space-y-[.45rem] pl-[1.1rem] leading-[1.7] text-slate-600">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
