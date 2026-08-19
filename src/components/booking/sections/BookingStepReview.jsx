import { Link } from 'react-router-dom'
import { buildFullName } from '../utils/booking-form-utils'

function formatCurrency(value) {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatDate(value) {
  if (!value) return 'Not set'

  return new Intl.DateTimeFormat('en-PH', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

function calculateCostBreakdown(selectedOffer, formData) {
  const guestCount = Math.max(1, Number.parseInt(formData.guests, 10) || 1)
  let offerCost = Number(selectedOffer?.price) || 0
  let offerLabel = selectedOffer.title

  if (selectedOffer?.offerType === 'daytour' && selectedOffer?.offerId === 'basic') {
    offerCost = (Number(selectedOffer?.price) || 0) * guestCount
    offerLabel = `${selectedOffer.title} × ${guestCount} guest${guestCount > 1 ? 's' : ''}`
  }

  return {
    offerLabel,
    offerCost,
    totalCost: offerCost,
  }
}

function ReviewSection({ eyebrow, title, onEdit, children }) {
  return (
    <section className="rounded-[14px] border border-ink/10 bg-white p-4">
      <div className="flex items-start justify-between gap-4 border-b border-ink/10 pb-3">
        <div>
          <p className="text-[10px] font-semibold tracking-[.16em] text-ink/45 uppercase">
            {eyebrow}
          </p>
          <h3 className="mt-1 font-display text-xl text-ink">{title}</h3>
        </div>
        <button
          type="button"
          className="cursor-pointer rounded-lg border border-transparent bg-transparent px-2.5 py-1.5 text-xs font-semibold text-cyan transition hover:border-cyan/20 hover:bg-cyan/[.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan/70"
          onClick={onEdit}
        >
          Edit
        </button>
      </div>
      <dl className="mt-3 grid gap-2.5 text-sm">{children}</dl>
    </section>
  )
}

function ReviewRow({ label, value }) {
  return (
    <div className="grid grid-cols-[minmax(100px,.38fr)_minmax(0,1fr)] gap-3 max-[520px]:grid-cols-1 max-[520px]:gap-0.5">
      <dt className="text-ink/50">{label}</dt>
      <dd className="m-0 font-medium break-words text-ink/80">{value || 'Not provided'}</dd>
    </div>
  )
}

export default function BookingStepReview({ formData, selectedOffer, onChange, onEditStep }) {
  const { offerLabel, offerCost, totalCost } = calculateCostBreakdown(selectedOffer, formData)
  const guestDisplayName = buildFullName(formData.firstName, formData.lastName)

  return (
    <div>
      <header className="mb-5">
        <p className="ui-eyebrow">Step 3</p>
        <h2 className="mt-1.5 font-display text-[26px] text-ink">Review your reservation</h2>
        <p className="mt-1 text-sm leading-[1.6] text-ink/60">
          Make sure everything looks right before continuing to payment.
        </p>
      </header>

      <div className="grid gap-3.5">
        <ReviewSection eyebrow="Reservation" title="Your stay" onEdit={() => onEditStep(1)}>
          <ReviewRow label="Offer" value={selectedOffer.title} />
          <ReviewRow label="Check-in" value={formatDate(formData.checkInDate)} />
          {formData.checkOutDate ? (
            <ReviewRow label="Check-out" value={formatDate(formData.checkOutDate)} />
          ) : null}
          <ReviewRow
            label="Guests"
            value={`${formData.guests} guest${formData.guests === '1' ? '' : 's'}`}
          />
          {formData.specialRequest ? (
            <ReviewRow label="Special request" value={formData.specialRequest} />
          ) : null}
        </ReviewSection>

        <ReviewSection eyebrow="Primary Guest" title="Contact details" onEdit={() => onEditStep(2)}>
          <ReviewRow label="Name" value={guestDisplayName} />
          <ReviewRow label="Mobile" value={formData.phone} />
          <ReviewRow label="Email" value={formData.email} />
          {formData.address ? <ReviewRow label="Address" value={formData.address} /> : null}
        </ReviewSection>

        <section className="overflow-hidden rounded-[14px] border border-cyan/20 bg-white">
          <div className="p-4">
            <p className="text-[10px] font-semibold tracking-[.16em] text-ink/45 uppercase">
              Payment Summary
            </p>
            <div className="mt-3 flex items-start justify-between gap-4 text-sm text-ink/65">
              <span>{offerLabel}</span>
              <span className="shrink-0 font-semibold text-ink">{formatCurrency(offerCost)}</span>
            </div>
          </div>
          <div className="flex items-end justify-between gap-4 border-t border-cyan/15 bg-cyan/[.07] px-4 py-3.5">
            <span className="text-sm font-semibold text-ink">Total amount</span>
            <span className="font-display text-[26px] leading-none text-cyan">
              {formatCurrency(totalCost)}
            </span>
          </div>
        </section>

        <label
          className={`flex cursor-pointer items-start gap-3 rounded-[14px] border p-4 transition-colors ${
            formData.termsAccepted
              ? 'border-cyan/35 bg-cyan/[.07]'
              : 'border-ink/10 bg-white hover:border-cyan/25'
          }`}
          htmlFor="termsAccepted"
        >
          <input
            id="termsAccepted"
            type="checkbox"
            className="mt-0.5 size-4 shrink-0 accent-cyan"
            checked={formData.termsAccepted}
            onChange={(event) => onChange('termsAccepted', event.target.checked)}
          />
          <span className="text-[13px] leading-[1.6] text-ink/70">
            I have reviewed my reservation and agree to the{' '}
            <Link
              className="font-semibold text-cyan underline decoration-cyan/35 underline-offset-2"
              to="/policies"
              target="_blank"
              rel="noopener noreferrer"
            >
              booking and cancellation policy
            </Link>
            .
          </span>
        </label>

        <p className="text-center text-[11px] leading-[1.5] text-ink/50">
          You’ll review payment details before the reservation is confirmed.
        </p>
      </div>
    </div>
  )
}
