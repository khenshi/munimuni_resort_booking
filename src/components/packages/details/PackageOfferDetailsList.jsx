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
      className="min-w-0 rounded-[20px] border border-ink/10 bg-white p-6 shadow-[0_6px_24px_rgba(22,32,51,.04)] sm:p-7"
      aria-labelledby="package-inclusions-heading"
    >
      <header className="max-w-[680px]">
        <h2
          className="m-0 font-display text-2xl font-medium leading-tight text-ink"
          id="package-inclusions-heading"
        >
          Inclusions
        </h2>
      </header>

      <ul className="mt-5 grid list-none grid-cols-2 gap-x-6 gap-y-0 p-0 max-[700px]:grid-cols-1">
        {inclusions.map((item, index) => (
          <li
            className="flex min-h-16 items-start gap-3 border-t border-ink/10 py-4"
            key={`${item.label}-${item.value}-${index}`}
          >
            <CheckIcon />
            <div className="min-w-0 pt-0.5">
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
