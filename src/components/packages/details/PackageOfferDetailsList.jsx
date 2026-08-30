function FacilityIcon({ type }) {
  const iconClass = 'size-5 text-cyan shrink-0'

  {
    /* mga icons ni, feel nako mas nindot kung magdownload na lng */
  }
  switch (type) {
    case 'bed':
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 4v16" />
          <path d="M2 8h18a2 2 0 0 1 2 2v10" />
          <path d="M2 17h20" />
          <path d="M6 8v9" />
        </svg>
      )
    case 'kitchen':
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M18 2v6a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2" />
          <path d="M15 2v18" />
          <path d="M6 2v20" />
          <path d="M9 2v4a3 3 0 0 1-6 0V2" />
        </svg>
      )
    case 'beach':
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 20a6 6 0 0 0 10 0 6 6 0 0 0 10 0" />
          <path d="M2 14a6 6 0 0 0 10 0 6 6 0 0 0 10 0" />
          <path d="M12 4v8" />
        </svg>
      )
    case 'wifi':
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12.55a11 11 0 0 1 14.08 0" />
          <path d="M1.42 9a16 16 0 0 1 21.16 0" />
          <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
          <line x1="12" y1="20" x2="12.01" y2="20" />
        </svg>
      )
    case 'parking':
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M9 17V7h4a3 3 0 0 1 0 6H9" />
        </svg>
      )
    case 'water':
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
        </svg>
      )
    case 'bathroom':
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 4h7a4 4 0 0 1 4 4v12" />
          <path d="M15 8h2a2 2 0 0 1 2 2v1" />
          <path d="M4 14h10" />
          <path d="M10 20h4" />
        </svg>
      )
    case 'fan':
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 12c-2-2.5-5-2.5-7 0 2 2.5 5 2.5 7 0Z" />
          <path d="M12 12c2.5-2 2.5-5 0-7-2.5 2-2.5 5 0 7Z" />
          <path d="M12 12c2 2.5 5 2.5 7 0-2-2.5-5-2.5-7 0Z" />
          <path d="M12 12c-2.5 2-2.5 5 0 7 2.5-2 2.5-5 0-7Z" />
          <circle cx="12" cy="12" r="1.5" />
        </svg>
      )
    case 'tables':
    default:
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 8h18" />
          <path d="M4 8v11" />
          <path d="M20 8v11" />
          <path d="M8 8v4" />
          <path d="M16 8v4" />
          <path d="M8 12h8" />
        </svg>
      )
  }
}

function parseDetailItem(rawItem) {
  let label = ''
  let value = rawItem

  const colonIndex = rawItem.indexOf(':')
  const dashIndex = rawItem.indexOf('—')

  if (colonIndex > -1) {
    label = rawItem.slice(0, colonIndex).trim()
    value = rawItem.slice(colonIndex + 1).trim()
  } else if (dashIndex > -1) {
    label = rawItem.slice(0, dashIndex).trim()
    value = rawItem.slice(dashIndex + 1).trim()
  }

  return {
    label: label && label.toLowerCase() !== 'inclusions' ? label : null,
    value,
  }
}

function extractTopHighlights(details) {
  const highlights = []
  const text = details.join(' ').toLowerCase()

  if (text.includes('bed') || text.includes('sleeping')) {
    highlights.push({ icon: 'bed', label: 'Beds & Floor Mattresses' })
  }
  if (text.includes('beach') || text.includes('swimming') || text.includes('shore')) {
    highlights.push({ icon: 'beach', label: 'Beachfront location' })
  }
  if (text.includes('kitchen') || text.includes('cooking') || text.includes('pot')) {
    highlights.push({ icon: 'kitchen', label: 'Private kitchen & stove' })
  }
  if (text.includes('wifi') || text.includes('pisonet')) {
    highlights.push({ icon: 'wifi', label: 'Resort WiFi access' })
  }
  if (text.includes('water') || text.includes('jug')) {
    highlights.push({ icon: 'water', label: '19L Purified water jug' })
  }
  if (text.includes('parking')) {
    highlights.push({ icon: 'parking', label: 'Free on-site parking' })
  }
  if (text.includes('fan')) {
    highlights.push({ icon: 'fan', label: 'Ceiling / standing fans' })
  }
  if (text.includes('shower') || text.includes('toilet') || text.includes('bathroom')) {
    highlights.push({ icon: 'bathroom', label: 'Shower & restrooms' })
  }
  if (text.includes('table') || text.includes('chair')) {
    highlights.push({ icon: 'tables', label: 'Dining tables & chairs' })
  }

  return highlights
}

export default function PackageOfferDetailsList({ details = [] }) {
  if (!details.length) return null

  const parsedItems = details.map(parseDetailItem)
  const topHighlights = extractTopHighlights(details)

  return (
    <section
      className="mt-10 border-t border-ink/10 pt-8"
      aria-labelledby="package-details-heading"
    >
      {/* 1. Top Highlights Grid (Booking.com style amenity cards) */}
      {topHighlights.length > 0 ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
          {topHighlights.map((item, index) => (
            <div
              key={`${item.label}-${index}`}
              className="flex items-center gap-2.5 rounded-[12px] border border-ink/10 bg-white px-3.5 py-3 shadow-xs transition hover:border-cyan/35"
            >
              <FacilityIcon type={item.icon} />
              <span className="font-body text-xs font-medium text-ink/85">{item.label}</span>
            </div>
          ))}
        </div>
      ) : null}

      {/* 2. "About this accommodation" (Clean open layout with subtle row dividers) */}
      <div className="mt-8">
        <h3
          className="m-0 font-display text-[22px] font-semibold text-ink md:text-2xl"
          id="package-details-heading"
        >
          Package details
        </h3>

        <div className="mt-4 divide-y divide-ink/10">
          {parsedItems.map((item, index) => (
            <div
              key={`${item.label}-${index}`}
              className={`grid grid-cols-1 gap-1 py-3.5 ${
                item.label ? 'sm:grid-cols-[180px_1fr] sm:gap-6' : ''
              }`}
            >
              {item.label ? (
                <span className="font-body text-xs font-semibold text-ink md:text-[13px]">
                  {item.label}
                </span>
              ) : null}
              <p className="m-0 font-body text-xs leading-relaxed text-ink/75 md:text-sm">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
