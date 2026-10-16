import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LandingFooter } from '../../components/landing'
import InnerPageHeader from '../../components/shared/layout/InnerPageHeader'

const FAQ_GROUPS = [
  {
    label: 'Bookings',
    items: [
      {
        question: 'How do I confirm a booking?',
        answer:
          'Submit your reservation details and full-payment proof together. The resort holds inventory while an eligible request is reviewed, and the booking is confirmed only after staff approval. You will then receive a booking reference.',
      },
      {
        question: 'Can I change my booking date?',
        answer:
          'Date changes depend on availability and the booking window. If your stay is still editable, update it from your booking record before the cutoff period.',
      },
      {
        question: 'What information do I need before booking?',
        answer:
          'Prepare the guest name, check-in and check-out dates, guest count, and your preferred room or package so you can finish the reservation quickly.',
      },
    ],
  },
  {
    label: 'Payments',
    items: [
      {
        question: 'What payment methods are accepted?',
        answer:
          'The resort supports common payment options used throughout the system, including cash settlement, e-wallet transfers, and bank transfer where applicable.',
      },
      {
        question: 'When is payment due?',
        answer:
          'New online bookings require the full quoted amount when the booking and payment proof are submitted for review. Historical bookings continue to follow their saved payment terms.',
      },
      {
        question: 'Where can I check my payment status?',
        answer:
          'Use your payment-request reference on the guest self-service page. It will show whether the request is under review, needs reconciliation, was approved, or was rejected.',
      },
    ],
  },
  {
    label: 'Cancellations',
    items: [
      {
        question: 'How do I cancel a booking?',
        answer:
          'Cancellation is handled through the current booking record or by following the resort support process in your reservation instructions.',
      },
      {
        question: 'Will I be charged for cancelling?',
        answer:
          'Some bookings allow free cancellation before a cutoff time, while others may charge a fee depending on the package or promotional terms.',
      },
      {
        question: 'Can I cancel the same day?',
        answer:
          'Same-day cancellations may be restricted. Review the booking terms, since late cancellations often fall under non-refundable rules.',
      },
    ],
  },
  {
    label: 'Refunds',
    items: [
      {
        question: 'When is a refund available?',
        answer:
          'Refunds depend on the package terms, cancellation timing, and the payment method used. Approved refunds follow the resort’s refund policy.',
      },
      {
        question: 'How long does a refund take?',
        answer:
          'Processing time depends on the original payment channel. Cash, card, and online transfer refunds can have different release schedules.',
      },
      {
        question: 'How are refunds confirmed?',
        answer:
          'Refunded transactions are handled through the resort support process and confirmed through the original payment channel.',
      },
    ],
  },
]

function AccordionCard({ group }) {
  const [openIndex, setOpenIndex] = useState(-1)

  return (
    <section
      id={group.label.toLowerCase()}
      className="min-w-0 self-start overflow-hidden rounded-[24px] border border-ink/[0.08] bg-white shadow-[0_12px_36px_rgba(22,32,51,.06)]"
      aria-labelledby={`${group.label.toLowerCase()}-title`}
    >
      <h2
        id={`${group.label.toLowerCase()}-title`}
        className="m-0 px-6 pt-6 pb-4 font-display text-[23px] font-medium tracking-[-.025em] text-ink sm:px-7 sm:pt-7 sm:text-[25px]"
      >
        {group.label}
      </h2>
      <div className="px-6 pb-2 sm:px-7 sm:pb-3">
        {group.items.map((item, index) => {
          const isOpen = openIndex === index
          const panelId = `${group.label.toLowerCase()}-faq-${index}`

          return (
            <div className="border-t border-ink/[0.07]" key={item.question}>
              <button
                type="button"
                id={`${panelId}-trigger`}
                className="group flex min-h-16 w-full cursor-pointer items-center justify-between gap-4 rounded-sm border-0 bg-transparent py-4 text-left text-ink transition-colors duration-150 hover:text-ocean focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
              >
                <span className="font-body text-[13px] font-medium leading-6 sm:text-sm">
                  {item.question}
                </span>
                <span
                  className={`inline-flex size-6 shrink-0 items-center justify-center text-xl font-normal ${isOpen ? 'text-ocean' : 'text-cyan'}`}
                  aria-hidden="true"
                >
                  {isOpen ? '−' : '+'}
                </span>
              </button>
              {isOpen ? (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={`${panelId}-trigger`}
                  className="pr-8 pb-5 font-body text-[13px] leading-[1.75] text-ink/70"
                >
                  <p>{item.answer}</p>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default function FAQPage() {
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
              Frequently asked <span className="text-cyan">questions</span>
            </h1>
          </header>

          <div className="grid items-start gap-5 md:grid-cols-2 sm:gap-6">
            {FAQ_GROUPS.map((group) => (
              <AccordionCard key={group.label} group={group} />
            ))}
          </div>
        </div>
      </main>
      <LandingFooter />
    </div>
  )
}
