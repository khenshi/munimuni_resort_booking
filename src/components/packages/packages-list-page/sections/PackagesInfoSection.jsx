import { useEffect, useRef, useState } from 'react'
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
      block: 'start',
    })
  }, [isExpanded])

  return (
    <section
      ref={sectionRef}
      className="scroll-mt-[104px] overflow-hidden rounded-[18px] border border-ink/10 bg-[rgba(255,255,255,.56)]"
      aria-labelledby="packages-info-heading"
    >
      <div className="flex items-center justify-between gap-5 px-5 py-4 max-[620px]:items-start max-[620px]:gap-3 max-[620px]:px-4">
        <div className="min-w-0">
          <p className="ui-eyebrow">Before You Book</p>
          <h2
            className="mt-1.5 mb-0 font-display text-[21px] leading-[1.25] text-ink"
            id="packages-info-heading"
          >
            {content.heading}
          </h2>
          <p className="mt-1 text-[13px] leading-[1.5] text-ink/60">
            Review resort reminders, inclusions, and practical details when you’re ready.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-[10px] border border-ink/15 bg-white px-3.5 py-2 font-body text-[12px] font-semibold text-ink/75 transition-colors hover:border-cyan/35 hover:bg-cyan/[.07] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/70 max-[620px]:px-2.5"
          aria-expanded={isExpanded}
          aria-controls={contentId}
          onClick={() => setIsExpanded((prev) => !prev)}
        >
          <span>{isExpanded ? 'Hide notes' : 'View notes'}</span>
          <span
            className={`text-base leading-none text-cyan transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            aria-hidden="true"
          >
            ↓
          </span>
        </button>
      </div>

      {isExpanded ? (
        <div
          id={contentId}
          className="grid grid-cols-2 gap-px border-t border-ink/10 bg-ink/10 max-[760px]:grid-cols-1"
        >
          <article className="bg-[#f9fcfd] p-5 max-[620px]:p-4">
            <p className="ui-eyebrow text-[11px] text-cyan">Good to Know</p>
            <h3 className="mt-1.5 mb-3 font-display text-lg text-ink">Resort reminders</h3>
            <ul className="m-0 list-disc space-y-2.5 pl-[18px] text-sm leading-[1.6] text-ink/72 marker:text-cyan">
              {content.reminders.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>

          <article className="bg-white p-5 max-[620px]:p-4">
            <p className="ui-eyebrow text-[11px] text-cyan">What to Expect</p>
            <h3 className="mt-1.5 mb-3 font-display text-lg text-ink">General details</h3>
            <ul className="m-0 list-disc space-y-2.5 pl-[18px] text-sm leading-[1.6] text-ink/72 marker:text-cyan">
              {content.details.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        </div>
      ) : null}
    </section>
  )
}
