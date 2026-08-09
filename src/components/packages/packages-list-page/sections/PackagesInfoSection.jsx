import { useState } from 'react'
import { getOfferInfoContent } from '../../../../features/offers/utils/offer-catalog'

export default function PackagesInfoSection({ activeTab }) {
  const content = getOfferInfoContent(activeTab)
  const [isExpanded, setIsExpanded] = useState(false)
  const contentId = 'packages-info-content'

  return (
    <section
      className="rounded-[20px] border border-border-soft bg-white p-6 shadow-[0_18px_50px_rgba(22,32,51,.12)]"
      aria-labelledby="packages-info-heading"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-body text-xs tracking-[.2em] text-ink/60 uppercase">Before You Book</p>
          <h2 className="mt-2 mb-[18px] text-ink" id="packages-info-heading">
            {content.heading}
          </h2>
        </div>
        <button
          type="button"
          className="cursor-pointer rounded-full border border-cyan/35 bg-cyan/10 px-3.5 py-2 font-body text-[13px] font-semibold text-ink transition-colors hover:border-cyan/50 hover:bg-cyan/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/70"
          aria-expanded={isExpanded}
          aria-controls={contentId}
          onClick={() => setIsExpanded((prev) => !prev)}
        >
          {isExpanded ? 'Hide Details' : 'Show Details'}
        </button>
      </div>

      {isExpanded ? (
        <div id={contentId} className="grid grid-cols-2 gap-3.5 max-[860px]:grid-cols-1">
          <article className="rounded-[14px] border border-cyan/30 bg-cyan/5 p-4">
            <h3 className="mb-2.5 text-ink">Reminders</h3>
            <ul className="m-0 list-disc space-y-2 pl-[18px] text-ink/85">
              {content.reminders.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>

          <article className="rounded-[14px] border border-cyan/30 bg-cyan/5 p-4">
            <h3 className="mb-2.5 text-ink">General Details</h3>
            <ul className="m-0 list-disc space-y-2 pl-[18px] text-ink/85">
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
