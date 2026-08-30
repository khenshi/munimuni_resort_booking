function parseInclusion(rawItem) {
  const colonIndex = rawItem.indexOf(':')
  const dashIndex = rawItem.indexOf('—')
  const separatorIndex = colonIndex > -1 ? colonIndex : dashIndex

  if (separatorIndex < 0) {
    return { label: '', value: rawItem.trim() }
  }

  const label = rawItem.slice(0, separatorIndex).trim()
  const value = rawItem.slice(separatorIndex + 1).trim()

  return {
    label: label.toLowerCase() === 'inclusions' ? '' : label,
    value,
  }
}

function CheckIcon() {
  return (
    <span
      className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-cyan/10 text-sm font-bold text-cyan"
      aria-hidden="true"
    >
      ✓
    </span>
  )
}

export default function PackageOfferDetailsList({ details = [] }) {
  if (!details.length) return null

  const inclusions = details.map(parseInclusion)

  return (
    <section
      className="mt-12 border-t border-ink/10 pt-9"
      aria-labelledby="package-inclusions-heading"
    >
      <header className="max-w-[680px]">
        <p className="ui-eyebrow">What’s included</p>
        <h3
          className="mt-1.5 font-display text-[clamp(26px,3vw,32px)] font-semibold leading-tight text-ink"
          id="package-inclusions-heading"
        >
          Inclusions
        </h3>
        <p className="mt-2 text-sm leading-[1.65] text-ink/60">
          Everything listed below is provided as part of this package.
        </p>
      </header>

      <ul className="mt-6 grid list-none grid-cols-2 gap-x-6 gap-y-0 p-0 max-[700px]:grid-cols-1">
        {inclusions.map((item, index) => (
          <li
            className="flex min-h-[96px] items-start gap-3.5 border-b border-ink/10 py-4.5"
            key={`${item.label}-${item.value}-${index}`}
          >
            <CheckIcon />
            <div className="min-w-0 pt-0.5">
              {item.label ? (
                <p className="text-[11px] font-semibold tracking-[.08em] text-ink/50 uppercase">
                  {item.label}
                </p>
              ) : null}
              <p
                className={`font-body leading-[1.6] text-ink/78 ${
                  item.label ? 'mt-1 text-[13px]' : 'text-sm font-medium'
                }`}
              >
                {item.value}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
