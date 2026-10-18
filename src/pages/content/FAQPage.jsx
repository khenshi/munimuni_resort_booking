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
          'Review your booking and choose full payment or downpayment, then proceed to payment to start a timed inventory hold. Transfer the displayed amount and submit your receipt before the window ends. Staff approval confirms your booking and issues a booking reference.',
      },
      {
        question: 'Can I change my booking date?',
        answer:
          'Contact the resort before check-in to request a date change. Changes depend on availability, any applicable fees, and staff approval.',
      },
      {
        question: 'What information do I need before booking?',
        answer:
          'Prepare your dates, guest count, contact details, and preferred package. You will also need your payment reference and receipt image.',
      },
    ],
  },
  {
    label: 'Payments',
    items: [
      {
        question: 'What payment methods are accepted?',
        answer:
          'Use the bank or e-wallet accounts displayed at checkout. Upload your transaction reference and receipt for staff review. Remaining balances can also be settled at the front desk before check-in.',
      },
      {
        question: 'When is payment due?',
        answer:
          'Transfer the displayed full payment or downpayment and submit your receipt before the checkout countdown ends. Refreshing does not extend the window. If it expires after you paid, contact the resort before paying again. Any remaining booking balance must be settled before check-in.',
      },
      {
        question: 'Where can I check my payment status?',
        answer:
          'Use your payment-request reference on the guest self-service page. It will show whether the request is under review, was approved, or was rejected, with any reason provided.',
      },
    ],
  },
  {
    label: 'Cancellations',
    items: [
      {
        question: 'How do I cancel a booking?',
        answer:
          'Contact the resort before check-in with your booking reference. Staff will review eligibility, fees, and any refund before approving a cancellation.',
      },
      {
        question: 'Will I be charged for cancelling?',
        answer:
          'A cancellation fee may apply. Ask the resort to confirm the applicable fee and any remaining refund before proceeding.',
      },
      {
        question: 'Does a cancellation request cancel my booking?',
        answer:
          'No. Your booking changes only after staff approves the cancellation. Sending a request alone does not cancel it or issue a refund.',
      },
    ],
  },
  {
    label: 'Refunds',
    items: [
      {
        question: 'When is a refund available?',
        answer:
          'The resort reviews verified payments, applicable fees, and the approved change or cancellation to determine any refund. A rejected payment request does not automatically issue a refund.',
      },
      {
        question: 'How long does a refund take?',
        answer:
          'Contact the resort for the status of an agreed refund. A refund approval is separate from the actual payout; this site does not guarantee a processing time.',
      },
      {
        question: 'Does approval mean my refund has been paid?',
        answer:
          'No. An agreed refund remains outstanding until the resort records the payout. Ask the resort to confirm the amount paid and any amount still due.',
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
