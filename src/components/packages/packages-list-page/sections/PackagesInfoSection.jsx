import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getOfferInfoContent } from '../../../../features/offers/utils/offer-catalog'

export default function PackagesInfoSection({ activeTab }) {
  const content = getOfferInfoContent(activeTab)
  const [isExpanded, setIsExpanded] = useState(false)
  const sectionRef = useRef(null)
  const contentId = 'packages-info-content'

  useEffect(() => {
    if (!isExpanded) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    sectionRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
    })
  }, [isExpanded])

  return (
    <section
      ref={sectionRef}
      className="mb-5 overflow-hidden rounded-[18px] border border-ink/10 bg-white shadow-[0_6px_20px_rgba(22,32,51,.04)] transition-all"
      aria-labelledby="packages-info-heading"
    >
      <div className="flex items-center justify-between gap-4 p-4 md:px-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="ui-eyebrow text-[11px] font-semibold tracking-[.15em] text-cyan">
              Before You Book
            </span>
            <span className="hidden text-ink/30 sm:inline" aria-hidden="true">
              •
            </span>
            <h2
              className="m-0 font-display text-base font-semibold text-ink md:text-[17px]"
              id="packages-info-heading"
            >
              {content.heading}
            </h2>
          </div>
          <p className="mt-0.5 hidden text-xs text-ink/65 sm:block">
            Review resort reminders, inclusions, and practical details before selecting your stay.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-ink/15 bg-sand-soft/50 px-3.5 py-1.5 font-body text-xs font-semibold text-ink/80 transition-all hover:border-cyan/40 hover:bg-cyan/[.08] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/70"
          aria-expanded={isExpanded}
          aria-controls={contentId}
          onClick={() => setIsExpanded((prev) => !prev)}
        >
          <span>{isExpanded ? 'Hide details' : 'Review details'}</span>
          <span
            className={`text-xs leading-none text-cyan transition-transform duration-200 ${
              isExpanded ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          >
            ▾
          </span>
        </button>
      </div>

      {isExpanded ? (
        <div id={contentId} className="border-t border-ink/5 bg-sand-soft/[.25] p-4 md:p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Card 1: Resort Reminders */}
            <article className="flex flex-col justify-between rounded-[14px] border border-amber-200/60 bg-[#fffdf9] p-4 md:p-5">
              <div>
                <p className="ui-eyebrow text-[11px] font-semibold tracking-wider text-amber-800">
                  Good to Know
                </p>
                <h3 className="mt-1 mb-3 font-display text-base font-semibold text-ink">
                  Resort reminders
                </h3>
                <ul className="m-0 space-y-2.5 p-0 list-none">
                  {content.reminders.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-600/80"
                        aria-hidden="true"
                      />
                      <span className="font-body text-xs leading-[1.6] text-ink/80">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>

            {/* Card 2: General Details */}
            <article className="flex flex-col justify-between rounded-[14px] border border-cyan/20 bg-[#f4fafc] p-4 md:p-5">
              <div>
                <p className="ui-eyebrow text-[11px] font-semibold tracking-wider text-cyan">
                  What to Expect
                </p>
                <h3 className="mt-1 mb-3 font-display text-base font-semibold text-ink">
                  General details
                </h3>
                <ul className="m-0 space-y-2.5 p-0 list-none">
                  {content.details.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        className="mt-1.5 size-1.5 shrink-0 rounded-full bg-cyan"
                        aria-hidden="true"
                      />
                      <span className="font-body text-xs leading-[1.6] text-ink/80">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </div>

          {/* Quick Help Footer */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-ink/10 bg-white px-4 py-2.5 text-xs text-ink/75">
            <span>Have more questions about resort policies or amenities?</span>
            <Link
              to="/faq"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-cyan hover:underline"
            >
              <span>View FAQ & Policies</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      ) : null}
    </section>
  )
}
