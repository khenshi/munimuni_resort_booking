import { formatMoney } from '../../../features/offers/utils/public-package'
import { buildFullName } from '../utils/booking-form-utils'

function formatDate(value) {
  if (!value) return 'Not set'

  return new Intl.DateTimeFormat('en-PH', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

function ReviewSection({ title, onEdit, children }) {
  return (
    <section className="rounded-[14px] border border-ink/10 bg-white p-4.5">
      <div className="flex items-center justify-between gap-4 border-b border-ink/10 pb-3">
        <h3 className="font-display text-xl text-ink">{title}</h3>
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
    <div className="grid grid-cols-[minmax(120px,.38fr)_minmax(0,1fr)] gap-3 max-[520px]:grid-cols-1 max-[520px]:gap-0.5">
      <dt className="text-ink/50">{label}</dt>
      <dd className="m-0 font-medium break-words text-ink/80">{value || 'Not provided'}</dd>
    </div>
  )
}

export default function BookingStepReview({ formData, selectedOffer, onEditStep, quote }) {
  const guestDisplayName = buildFullName(formData.firstName, formData.lastName)

  return (
    <div className="col-span-full">
      <header className="mb-5">
        <h2 className="font-display text-[26px] text-ink">Review your reservation</h2>
        <p className="mt-1 text-sm leading-[1.6] text-ink/60">
          Confirm your booking details before submitting your payment proof.
        </p>
      </header>

      <div className="grid gap-3.5">
        <ReviewSection title="Your stay" onEdit={() => onEditStep(1)}>
          <ReviewRow label="Offer" value={selectedOffer.title} />
          <ReviewRow
            label="Check-in"
            value={
              quote?.schedule?.checkInTime
                ? `${formatDate(formData.checkInDate)} (from ${quote.schedule.checkInTime})`
                : formatDate(formData.checkInDate)
            }
          />
          {formData.checkOutDate ? (
            <ReviewRow
              label="Check-out"
              value={
                quote?.schedule?.checkOutTime
                  ? `${formatDate(formData.checkOutDate)} (until ${quote.schedule.checkOutTime})`
                  : formatDate(formData.checkOutDate)
              }
            />
          ) : null}
          <ReviewRow
            label="Guests"
            value={`${formData.guests} guest${formData.guests === '1' ? '' : 's'}`}
          />
          <ReviewRow
            label="Total amount due"
            value={formatMoney(quote?.payment?.requiredAmount ?? quote?.pricing?.totalAmount)}
          />
          {formData.specialRequest ? (
            <ReviewRow label="Special request" value={formData.specialRequest} />
          ) : null}
        </ReviewSection>

        <ReviewSection title="Contact details" onEdit={() => onEditStep(3)}>
          <ReviewRow label="Name" value={guestDisplayName} />
          <ReviewRow label="Mobile" value={formData.phone} />
          <ReviewRow label="Email" value={formData.email} />
          {formData.address ? <ReviewRow label="Address" value={formData.address} /> : null}
        </ReviewSection>

        {quote?.extras?.length ? (
          <ReviewSection title="Selected extras" onEdit={() => onEditStep(2)}>
            {quote.extras.map((extra) => (
              <ReviewRow
                key={extra.id}
                label={`${extra.name}${extra.quantity > 1 ? ` × ${extra.quantity}` : ''}`}
                value={formatMoney(extra.subtotal)}
              />
            ))}
            <ReviewRow
              label="Extras subtotal"
              value={formatMoney(quote?.pricing?.extrasSubtotal)}
            />
          </ReviewSection>
        ) : (
          <div className="flex items-center justify-between rounded-[14px] border border-dashed border-ink/15 bg-white/70 px-4.5 py-3 text-xs text-ink/60">
            <span>No optional add-ons selected.</span>
            <button
              type="button"
              onClick={() => onEditStep(2)}
              className="cursor-pointer font-semibold text-cyan hover:underline"
            >
              + Add extras
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
