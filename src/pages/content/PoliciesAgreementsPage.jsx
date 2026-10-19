import { Link } from 'react-router-dom'
import { LandingFooter } from '../../components/landing'
import InnerPageHeader from '../../components/shared/layout/InnerPageHeader'

const POLICY_GROUPS = [
  {
    label: 'Booking policies',
    title: 'Booking policies',
    items: [
      'Availability checks and quotes do not reserve a stay. Proceeding to payment starts a timed inventory hold with a fixed booking and payment amount. Refreshing does not extend it.',
      'Transfer the displayed full payment or downpayment and submit your receipt before the countdown ends. A timely matching request keeps inventory held during staff review. Approval confirms your booking; any remaining balance must be settled before check-in.',
      'Review your dates, guests, and contact details before submitting. Special requests are subject to resort confirmation.',
    ],
  },
  {
    label: 'Cancellation and refund policy',
    title: 'Changes, cancellations & refunds',
    items: [
      'Contact the resort before check-in to request a change or cancellation. Eligibility, availability, applicable fees, and any refund require review and staff approval.',
      'A request alone does not change or cancel a confirmed booking. Ask the resort to confirm the fees and financial outcome before proceeding.',
      'An agreed refund is separate from a completed payout. Rejection or cancellation does not automatically issue a refund; contact the resort for settlement updates.',
    ],
  },
  {
    label: 'Terms and conditions',
    title: 'Terms and conditions',
    items: [
      'Guests agree to comply with resort rules, check-in requirements, and property policies during their stay.',
      'Prices and availability are rechecked when the checkout hold starts. Expired or mismatched payment submissions do not confirm a booking or automatically refund a transfer; contact the resort before paying again.',
      'Payment receipts require staff verification. Uploading a receipt or sending a request does not by itself confirm a payment or booking.',
    ],
  },
  {
    label: 'Privacy policy',
    title: 'Privacy policy',
    items: [
      'Guest information is used to manage bookings, billing, communication, and support requests.',
      'Personal data is handled with care and shared only for operational needs, payment processing, or legal compliance.',
      'Keep your booking and payment-request references private. Anyone with a reference can view its guest-service record; payment-proof links expire.',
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
