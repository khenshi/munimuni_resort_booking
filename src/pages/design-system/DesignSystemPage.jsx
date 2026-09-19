import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import NotFoundPage from '../content/NotFoundPage'
import InnerPageHeader from '../../components/shared/layout/InnerPageHeader'
import { StatusBadge } from '../../components/ui'

const colors = [
  { name: 'Sand Soft', className: 'bg-sand-soft', value: '#f8f6ed', role: 'Canvas background' },
  { name: 'Sand', className: 'bg-sand', value: '#e8d7b7', role: 'Warm natural accent' },
  { name: 'Surface', className: 'bg-white', value: '#ffffff', role: 'Card & modal surfaces' },
  {
    name: 'Surface Muted',
    className: 'bg-[rgba(246,251,255,0.82)]',
    value: 'rgba(246,251,255,.82)',
    role: 'Nested sub-surfaces',
  },
  { name: 'Ink', className: 'bg-ink', value: '#162033', role: 'Headings & strong text' },
  {
    name: 'Ink Soft',
    className: 'bg-[rgba(22,32,51,0.78)]',
    value: 'rgba(22,32,51,.78)',
    role: 'Body text',
  },
  {
    name: 'Border Soft',
    className: 'bg-[rgba(22,32,51,0.16)]',
    value: 'rgba(22,32,51,.16)',
    role: 'Subtle borders',
  },
  {
    name: 'Cyan',
    className: 'bg-cyan',
    value: '#00a9d8',
    role: 'Primary brand accent & focus',
  },
  { name: 'Ocean', className: 'bg-ocean', value: '#1470af', role: 'Resort ocean tone' },
  {
    name: 'Code / Tag',
    className: 'bg-[#f1e8d7]',
    value: '#f1e8d7',
    role: 'Pill / code container',
  },
]

const statuses = [
  { label: 'Confirmed', tone: 'success' },
  { label: 'Approved', tone: 'success' },
  { label: 'Paid', tone: 'success' },
  { label: 'Available', tone: 'success' },
  { label: 'Pending', tone: 'warning' },
  { label: 'Submitted', tone: 'warning' },
  { label: 'Processing', tone: 'info' },
  { label: 'Assigned', tone: 'info' },
  { label: 'Expired', tone: 'expired' },
  { label: 'Rejected', tone: 'danger' },
  { label: 'Cancelled', tone: 'neutral' },
]

/**
 * @param {{
 *   title: string,
 *   description?: string,
 *   children: React.ReactNode,
 *   className?: string
 * }} props
 */
function SectionCard({ title, description, children, className = '' }) {
  return (
    <section className={`ui-surface p-6 sm:p-7 ${className}`}>
      <header className="mb-5 border-b border-ink/10 pb-4">
        <h2 className="m-0 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
          {title}
        </h2>
        {description ? <p className="mt-1 text-sm text-ink/70">{description}</p> : null}
      </header>
      {children}
    </section>
  )
}

export default function DesignSystemPage() {
  const [clickCount, setClickCount] = useState(0)

  useEffect(() => {
    const prev = document.title
    document.title = 'Design system · Muni-Muni Resort'
    return () => {
      document.title = prev
    }
  }, [])

  // In production builds, this route immediately resolves to the standard 404 page.
  if (!import.meta.env.DEV) {
    return <NotFoundPage />
  }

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
          <span className="inline-flex items-center rounded-full bg-cyan/15 px-3 py-1 font-body text-xs font-semibold tracking-wider text-cyan uppercase">
            Dev Only
          </span>
        </div>
      </InnerPageHeader>

      <main className="inner-page-container space-y-6 pt-28 pb-16 max-[860px]:pt-[96px]">
        {/* Header Intro */}
        <section className="ui-surface bg-[radial-gradient(circle_at_top_right,rgba(0,169,216,0.12),transparent_40%),#ffffff] p-6 sm:p-8">
          <p className="ui-eyebrow">Development Reference</p>
          <h1 className="mt-2 mb-3 font-display text-3xl font-bold text-ink sm:text-4xl">
            Design System
          </h1>
          <p className="max-w-3xl text-sm leading-6 text-ink/75 sm:text-base">
            A development-only reference for the customer booking site&apos;s visual foundations,
            typography, shared interface tokens, and interactive components. This route is
            intentionally excluded from production and site navigation.
          </p>
        </section>

        {/* Color foundations */}
        <SectionCard
          title="Color foundations"
          description="A warm, nature-inspired palette rooted in coastal sand, sunlit waters, deep ink typography, and high-contrast feedback."
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {colors.map((color) => (
              <div
                key={color.name}
                className="overflow-hidden rounded-xl border border-ink/10 bg-white p-3 shadow-xs"
              >
                <div
                  className={`h-14 w-full rounded-lg border border-ink/10 ${color.className}`}
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-semibold text-ink">{color.name}</p>
                <p className="font-mono text-xs text-ink/60">{color.value}</p>
                <p className="mt-1 text-xs text-ink/50">{color.role}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Typography */}
        <SectionCard
          title="Typography"
          description="Editorial serif headings paired with clean, geometric sans-serif interface typography."
        >
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <div className="space-y-4">
              <div>
                <p className="ui-eyebrow">Display · Playfair Display</p>
                <p className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  Escape to Island Tranquility
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink/75">
                  Playfair Display introduces coastal sophistication and editorial warmth to page
                  titles, marketing headlines, and package hero sections.
                </p>
              </div>

              <div className="border-t border-ink/10 pt-4">
                <p className="ui-eyebrow">Headline · Playfair Display</p>
                <h3 className="mt-1 font-display text-xl font-bold text-ink">
                  Overnight Beach Villa &amp; Cove Retreat
                </h3>
              </div>
            </div>

            <div className="space-y-4 rounded-xl border border-ink/10 bg-sand-soft/50 p-5">
              <div>
                <p className="ui-eyebrow">Body · Montserrat</p>
                <p className="mt-1 font-body text-sm leading-6 text-ink/80">
                  Montserrat serves as the primary interface typeface, providing clear, modern, and
                  comfortable readability for booking steps, dates, and terms.
                </p>
              </div>

              <div className="border-t border-ink/10 pt-3">
                <p className="ui-eyebrow">Eyebrow · Tracking 0.2em</p>
                <p className="mt-1 font-body text-xs font-semibold tracking-[0.2em] text-ink/60 uppercase">
                  Reservation Summary · Step 2 of 3
                </p>
              </div>

              <div className="border-t border-ink/10 pt-3">
                <p className="ui-label">Label · 13px Medium</p>
                <p className="mt-0.5 text-xs text-ink/65">Standard label above form controls.</p>
              </div>

              <div className="border-t border-ink/10 pt-3">
                <p className="ui-field-error">Validation Error · 12px High-contrast</p>
                <p className="mt-0.5 text-xs text-ink/65">
                  Clear, actionable error copy positioned below invalid inputs.
                </p>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Semantic statuses */}
        <SectionCard
          title="Semantic statuses"
          description="Status color communicates operational and reservation state: green confirms, amber requires action or verification, orange marks elapsed deadlines, red signals rejection or error, and slate marks cancelled bookings."
        >
          <p className="mb-4 text-xs text-ink/65">
            <strong>The Label Stays Rule:</strong> Never rely on color alone; every badge retains a
            concise, readable text label for complete clarity and accessibility.
          </p>
          <div className="flex flex-wrap gap-3">
            {statuses.map((status) => (
              <StatusBadge key={status.label} tone={status.tone}>
                {status.label}
              </StatusBadge>
            ))}
          </div>
        </SectionCard>

        {/* Buttons & Form Controls */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Buttons */}
          <SectionCard
            title="Buttons & actions"
            description="High-contrast controls with 10px rounded corners and cyan interactive focus states."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className="ui-button ui-button-primary"
                  onClick={() => setClickCount((c) => c + 1)}
                >
                  Primary action {clickCount > 0 ? `(${clickCount})` : ''}
                </button>
                <button type="button" className="ui-button ui-button-secondary">
                  Secondary action
                </button>
                <button type="button" className="ui-button ui-button-primary" disabled>
                  Disabled primary
                </button>
                <button type="button" className="ui-button ui-button-secondary" disabled>
                  Disabled
                </button>
              </div>

              <div className="border-t border-ink/10 pt-4">
                <p className="mb-2 text-xs font-semibold text-ink/70">Pill &amp; link controls</p>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-cyan px-3 py-1.5 font-body text-xs font-semibold text-white">
                    Active filter
                  </span>
                  <span className="inline-flex items-center rounded-full border border-ink/20 bg-white px-3 py-1.5 font-body text-xs font-medium text-ink">
                    Inactive filter
                  </span>
                  <Link to="/" className="text-xs font-semibold text-cyan underline hover:text-ink">
                    Text link anchor →
                  </Link>
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Form Controls */}
          <SectionCard
            title="Form controls"
            description="Clear input styles with explicit labels, focus outlines, and error feedback."
          >
            <div className="space-y-4">
              <div>
                <label htmlFor="dev-guest-name" className="ui-label block mb-1.5">
                  Guest full name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="dev-guest-name"
                  type="text"
                  className="ui-field"
                  placeholder="e.g. Maria Clara"
                  defaultValue="Maria Clara"
                />
              </div>

              <div>
                <label htmlFor="dev-package-select" className="ui-label block mb-1.5">
                  Package selection
                </label>
                <select id="dev-package-select" className="ui-field" defaultValue="overnight">
                  <option value="overnight">Overnight Beach Villa</option>
                  <option value="daytour">Day Tour Experience</option>
                  <option value="cove">Cove Adventure Package</option>
                </select>
              </div>

              <div>
                <label htmlFor="dev-contact-phone" className="ui-label block mb-1.5">
                  Contact phone <span className="text-rose-600">*</span>
                </label>
                <input
                  id="dev-contact-phone"
                  type="tel"
                  className="ui-field border-rose-500/80"
                  defaultValue="0912"
                  aria-invalid="true"
                  aria-describedby="dev-phone-error"
                />
                <p id="dev-phone-error" className="ui-field-error mt-1.5">
                  Please provide a valid 11-digit mobile number starting with 09.
                </p>
              </div>

              <div>
                <label htmlFor="dev-booking-ref" className="ui-label block mb-1.5">
                  Booking reference (Read only)
                </label>
                <input
                  id="dev-booking-ref"
                  type="text"
                  className="ui-field"
                  value="MNI-2026-89421"
                  disabled
                  readOnly
                />
              </div>
            </div>
          </SectionCard>
        </div>

        {/* Surface hierarchy */}
        <SectionCard
          title="Surface hierarchy & elevation"
          description="Layered surfaces create clear visual depth without relying on harsh black drop shadows."
        >
          <div className="rounded-2xl border border-sand bg-sand-soft p-5 sm:p-6">
            <p className="ui-eyebrow">Level 0: Application canvas</p>
            <p className="mt-1 text-xs text-ink/65">
              The soothing sand background (<code>--color-sand-soft: #f8f6ed</code>) grounds the
              entire customer booking flow.
            </p>

            <div className="mt-4 ui-surface p-5 sm:p-6">
              <p className="ui-eyebrow">Level 1: Primary card surface</p>
              <p className="mt-1 text-sm font-semibold text-ink">
                Elevated white surface with 20px radius and soft ambient shadow
              </p>
              <p className="mt-1 text-xs text-ink/70">
                Used for package cards, booking steps, confirmation summaries, and policy cards.
              </p>

              <div className="mt-4 ui-surface-muted p-4">
                <p className="ui-eyebrow">Level 2: Muted sub-surface</p>
                <p className="mt-1 text-sm font-medium text-ink">
                  Ice-tinted breakdown box (<code>rgba(246,251,255,.82)</code>) with 14px radius
                </p>
                <p className="mt-0.5 text-xs text-ink/65">
                  Used for price subtotals, stay summaries, notes, and grouped metadata.
                </p>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Design System Rules Reference */}
        <SectionCard
          title="Design system principles & guardrails"
          description="Key rules preserved across customer flows, documented in DESIGN.md."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-ink/10 bg-white p-4">
              <h3 className="text-sm font-semibold text-ink">The Editorial Balance Rule</h3>
              <p className="mt-1 text-xs leading-relaxed text-ink/70">
                Playfair Display is reserved for headlines and storytelling; all functional forms,
                labels, inputs, metadata, and status badges use Montserrat for crisp legibility.
              </p>
            </div>

            <div className="rounded-xl border border-ink/10 bg-white p-4">
              <h3 className="text-sm font-semibold text-ink">The Label Stays Rule</h3>
              <p className="mt-1 text-xs leading-relaxed text-ink/70">
                Never rely on color alone to convey booking or payment status. Every status badge
                must include an explicit, readable written label.
              </p>
            </div>

            <div className="rounded-xl border border-ink/10 bg-white p-4">
              <h3 className="text-sm font-semibold text-ink">
                The Authoritative Transparency Rule
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink/70">
                Prices, dates (<code>YYYY-MM-DD</code>), deposit deadlines (<code>Asia/Manila</code>
                ), and required amounts are always clear and prominent. Browser quotes are estimates
                until verified by backend creation.
              </p>
            </div>

            <div className="rounded-xl border border-ink/10 bg-white p-4">
              <h3 className="text-sm font-semibold text-ink">The Tropical Restraint Rule</h3>
              <p className="mt-1 text-xs leading-relaxed text-ink/70">
                Natural sand and clean white surfaces dominate the experience; vibrant cyan
                gradients and ocean blue are reserved for purposeful actions and primary feedback.
              </p>
            </div>
          </div>
        </SectionCard>
      </main>
    </div>
  )
}
