import { Link } from 'react-router-dom'
import { formatMoney } from '../../../features/offers/utils/public-package'
import { buildFullName } from '../utils/booking-form-utils'
import BookingExtrasSelection from './BookingExtrasSelection'

function formatDate(value) {
  if (!value) return 'Not set'

  return new Intl.DateTimeFormat('en-PH', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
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

export default function BookingStepReview({
  formData,
  selectedOffer,
  onChange,
  onEditStep,
  quote,
  isCheckingAvailability,
  bookingExtras,
  isLoadingExtras,
  extrasError,
  onRetryExtras,
  onExtraQuantityValidityChange,
  extrasFieldError,
}) {
  const guestDisplayName = buildFullName(formData.firstName, formData.lastName)

  return (
    <div>
      <header className="mb-5">
        <h2 className="mt-1.5 font-display text-[26px] text-ink">Review your reservation</h2>
        <p className="mt-1 text-sm leading-[1.6] text-ink/60">
          Confirm your booking details before continuing to full payment.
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
          <ReviewRow
            label="Full payment due"
            value={formatMoney(quote?.payment?.requiredAmount ?? quote?.pricing?.totalAmount)}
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

        <BookingExtrasSelection
          extras={bookingExtras}
          selectedExtras={formData.selectedExtras}
          onChange={(selectedExtras) => onChange('selectedExtras', selectedExtras)}
          isLoading={isLoadingExtras}
          error={extrasError}
          onRetry={onRetryExtras}
          onQuantityValidityChange={onExtraQuantityValidityChange}
          fieldError={extrasFieldError}
          quote={quote}
          isCheckingAvailability={isCheckingAvailability}
        />

        {quote?.extras?.length || quote?.schedule ? (
          <section
            className="rounded-[14px] border border-ink/10 bg-white p-4"
            aria-label="Updated quote"
          >
            <p className="text-[10px] font-semibold tracking-[.16em] text-ink/45 uppercase">
              Updated quote
            </p>
            <h3 className="mt-1 font-display text-xl text-ink">Your selected extras</h3>
            {quote.extras?.length ? (
              <dl className="mt-3 grid gap-2.5 text-sm">
                {quote.extras.map((extra) => (
                  <ReviewRow
                    key={extra.id}
                    label={`${extra.name}${extra.quantity > 1 ? ` × ${extra.quantity}` : ''}`}
                    value={formatMoney(extra.subtotal)}
                  />
                ))}
                <ReviewRow
                  label="Extras subtotal"
                  value={formatMoney(quote.pricing?.extrasSubtotal)}
                />
              </dl>
            ) : (
              <p className="mt-3 text-sm text-ink/60">No optional extras selected.</p>
            )}
            {quote.schedule ? (
              <dl className="mt-3 grid gap-2.5 border-t border-ink/10 pt-3 text-sm">
                <ReviewRow label="Check-in time" value={quote.schedule.checkInTime} />
                <ReviewRow label="Check-out time" value={quote.schedule.checkOutTime} />
              </dl>
            ) : null}
          </section>
        ) : null}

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
            disabled={!quote?.availability.available || isCheckingAvailability}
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
          Continue to payment to select a method and attach your proof. Nothing is submitted yet.
        </p>
      </div>
    </div>
  )
}
