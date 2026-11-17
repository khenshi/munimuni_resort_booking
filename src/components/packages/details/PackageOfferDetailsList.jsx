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

export default function PackageOfferDetailsList({ details = [] }) {
  if (!details.length) return null

  const inclusions = details.map(parseInclusion)

  return (
    <section
      className="min-w-0 border-t border-ink/10 pt-6"
      aria-labelledby="package-inclusions-heading"
    >
      <header className="max-w-[680px]">
        <h2
          className="m-0 font-display text-xl leading-tight text-ink sm:text-2xl"
          id="package-inclusions-heading"
        >
          Package inclusions
        </h2>
      </header>

      <ul className="mt-4 grid list-none gap-x-6 gap-y-4 p-0 sm:grid-cols-2">
        {inclusions.map((item, index) => (
          <li
            className="flex min-w-0 items-start gap-2.5"
            key={`${item.label}-${item.value}-${index}`}
          >
            <svg
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mt-0.5 size-4 shrink-0 text-ocean"
            >
              <path d="m5 12 4 4L19 6" />
            </svg>
            <div className="min-w-0">
              {item.label ? <p className="text-xs font-medium text-ink/55">{item.label}</p> : null}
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
