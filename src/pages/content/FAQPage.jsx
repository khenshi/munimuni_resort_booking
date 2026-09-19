import { useState } from 'react'
import { Link } from 'react-router-dom'
import InnerPageHeader from '../../components/shared/layout/InnerPageHeader'

const FAQ_GROUPS = [
  {
    label: 'Bookings',
    title: 'Booking questions',
    copy: 'Common questions about reserving a stay, editing dates, and checking availability.',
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
    title: 'Payment questions',
    copy: 'Guidance on accepted payment methods, confirmations, and payment timing.',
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
          'Use your payment-request reference and email on the guest self-service page. It will show whether the request is under review, needs reconciliation, was approved, or was rejected.',
      },
    ],
  },
  {
    label: 'Cancellations',
    title: 'Cancellation questions',
    copy: 'What happens if plans change before your stay.',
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
    title: 'Refund questions',
    copy: 'Refund timing, eligibility, and how refunds are processed.',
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
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section
      className="rounded-[18px] border border-slate-200 bg-white px-[1.15rem] py-[1.1rem]"
      aria-label={group.title}
    >
      <h3 className="mb-[.65rem] text-[1.05rem] text-slate-900">{group.title}</h3>
      <p className="mt-[.45rem] leading-[1.6] text-slate-600">{group.copy}</p>
      <div className="grid">
        {group.items.map((item, index) => {
          const isOpen = openIndex === index
          const panelId = `${group.label.toLowerCase()}-faq-${index}`

          return (
            <div className="border-t border-slate-200 first:border-t-0" key={item.question}>
              <button
                type="button"
                className="flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-white px-[1.15rem] py-4 text-left text-slate-900 hover:bg-slate-50"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
              >
                <span className="text-base font-bold leading-[1.45]">{item.question}</span>
                <span
                  className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[1.1rem] font-bold ${isOpen ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-900'}`}
                  aria-hidden="true"
                >
                  {isOpen ? '−' : '+'}
                </span>
              </button>
              {isOpen ? (
                <div
                  id={panelId}
                  className="bg-white px-[1.15rem] pb-4 leading-[1.7] text-slate-600"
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
    <div className="inner-page-shell">
      <InnerPageHeader brandLabel="Return to MuniMuni home" contentClassName="justify-between">
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="inline-flex min-h-9 items-center justify-center gap-2 rounded-full border border-ink/15 bg-white/50 px-4 py-2 font-body text-[12px] font-medium tracking-[.04em] text-ink/70 no-underline transition hover:border-cyan/40 hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/80"
          >
            <span aria-hidden="true">←</span> Resort home
          </Link>
          <Link
            to="/packages"
            className="inline-flex min-h-9 items-center justify-center rounded-full bg-cyan px-4 py-2 font-body text-[12px] font-medium tracking-[.04em] text-white no-underline transition hover:bg-cyan/90"
          >
            Book here
          </Link>
        </div>
      </InnerPageHeader>

      <main className="inner-page-container pt-28 pb-12 max-[860px]:pt-[96px]">
        <section className="grid gap-5 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_64px_rgba(15,23,42,.08)]">
          <header className="grid gap-4 border-b border-slate-200 bg-[radial-gradient(circle_at_top_right,rgba(14,165,233,.08),transparent_36%),#f8fafc] p-8 max-[760px]:p-[1.35rem]">
            <div>
              <p className="text-[.82rem] tracking-[.12em] text-slate-700 uppercase">
                Guest Support
              </p>
              <h1 className="m-0 text-[clamp(2rem,3vw,2.8rem)] leading-[1.08] text-slate-900">
                Frequently Asked Questions
              </h1>
              <p className="max-w-[760px] leading-[1.75] text-slate-600">
                Find quick answers to the most common questions about bookings, payments,
                cancellations, and refunds in a clean, easy-to-scan format.
              </p>
            </div>
            <div className="flex flex-wrap gap-[.7rem]" aria-label="FAQ topics">
              {FAQ_GROUPS.map((group) => (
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
              {FAQ_GROUPS.slice(0, 2).map((group) => (
                <AccordionCard key={group.label} group={group} />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4 max-[760px]:grid-cols-1">
              {FAQ_GROUPS.slice(2).map((group) => (
                <AccordionCard key={group.label} group={group} />
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
