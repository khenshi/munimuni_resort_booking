import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatMoney } from '../../../features/offers/utils/public-package'

function formatDate(value) {
  if (!value) return 'Not selected'

  return new Intl.DateTimeFormat('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

function buildEditSelectionTo(detailsTo, formData) {
  if (!detailsTo || detailsTo === '/packages') return '/packages'

  const params = new URLSearchParams()
  if (formData.checkInDate) params.set('checkInDate', formData.checkInDate)
  if (formData.checkOutDate) params.set('checkOutDate', formData.checkOutDate)
  if (formData.guests) params.set('guests', formData.guests)
  const query = params.toString()

  return query ? `${detailsTo}?${query}` : detailsTo
}

export default function BookingReservationSummary({
  selectedOffer,
  formData,
  detailsTo,
  quote,
  isLoadingQuote,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const editSelectionTo = buildEditSelectionTo(detailsTo, formData)

  const isOvernight =
    selectedOffer?.type === 'OVERNIGHT' || selectedOffer?.offerType === 'overnight'
  const numberOfNights =
    isOvernight && formData.checkInDate && formData.checkOutDate
      ? Math.max(
          1,
          Math.round(
            (new Date(`${formData.checkOutDate}T00:00:00`) -
              new Date(`${formData.checkInDate}T00:00:00`)) /
              86400000,
          ),
        )
      : null

  return (
    <aside
      className="sticky top-[108px] overflow-hidden rounded-[20px] border border-ink/10 bg-white shadow-[0_18px_46px_rgba(22,32,51,.1)] max-[980px]:static"
      aria-labelledby="reservation-summary-heading"
    >
      <button
        type="button"
        className="hidden w-full cursor-pointer items-center justify-between gap-4 border-0 bg-white px-4 py-3.5 text-left max-[980px]:flex"
        aria-expanded={isOpen}
        aria-controls="reservation-summary-content"
        onClick={() => setIsOpen((current) => !current)}
      >
        <span>
          <span className="block text-[11px] font-semibold tracking-[.16em] text-ink/50 uppercase">
            Your selection
          </span>
          <span className="mt-0.5 block font-display text-lg text-ink">{selectedOffer.title}</span>
        </span>
        <span
          className={`text-cyan transition-transform ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        >
          ↓
        </span>
      </button>

      <div
        className={`max-[980px]:border-t max-[980px]:border-ink/10 ${isOpen ? 'block' : 'block max-[980px]:hidden'}`}
        id="reservation-summary-content"
      >
        {selectedOffer.imageUrl ? (
          <img
            className="block aspect-[16/10] w-full object-cover max-[980px]:hidden"
            src={selectedOffer.imageUrl}
            alt={`${selectedOffer.title} booking selection`}
          />
        ) : null}

        <div className="p-5 max-[980px]:p-4">
          <p className="ui-eyebrow max-[980px]:hidden">Your Selection</p>
          <h2
            className="mt-1.5 font-display text-[24px] leading-tight text-ink max-[980px]:hidden"
            id="reservation-summary-heading"
          >
            {selectedOffer.title}
          </h2>
          <p className="mt-2 text-sm font-semibold text-cyan">
            {selectedOffer.priceLabel || selectedOffer.priceInfo}
          </p>

          <dl className="mt-4 grid gap-3 border-y border-ink/10 py-4 text-sm">
            <div className="flex items-start justify-between gap-4">
              <dt className="text-ink/55">Check-in</dt>
              <dd className="m-0 text-right font-medium text-ink">
                {formatDate(formData.checkInDate)}
              </dd>
            </div>
            {formData.checkOutDate ? (
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink/55">Check-out</dt>
                <dd className="m-0 text-right font-medium text-ink">
                  {formatDate(formData.checkOutDate)}
                </dd>
              </div>
            ) : null}
            {numberOfNights ? (
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink/55">Duration</dt>
                <dd className="m-0 text-right font-medium text-ink">
                  {numberOfNights} {numberOfNights === 1 ? 'night' : 'nights'}
                </dd>
              </div>
            ) : null}
            <div className="flex items-start justify-between gap-4">
              <dt className="text-ink/55">Guests</dt>
              <dd className="m-0 text-right font-medium text-ink">
                {formData.guests || 'Not selected'}
              </dd>
            </div>
          </dl>

          <div className="border-b border-ink/10 py-4">
            <p className="text-[10px] font-semibold tracking-[.16em] text-ink/45 uppercase">
              Primary contact
            </p>
            <dl className="mt-3 grid gap-2.5 text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink/55">Name</dt>
                <dd className="m-0 max-w-[65%] text-right font-medium break-words text-ink">
                  {[formData.firstName, formData.lastName].filter(Boolean).join(' ') ||
                    'Not entered'}
                </dd>
              </div>
              <div className="flex items-start justify-between text-sm gap-4">
                <dt className="text-ink/55">Email</dt>
                <dd className="m-0 max-w-[65%] text-right text-sm font-medium break-all text-ink">
                  {formData.email || 'Not entered'}
                </dd>
              </div>
              <div className="flex items-start text-sm justify-between gap-4">
                <dt className="text-ink/55">Phone</dt>
                <dd className="m-0 text-right text-sm font-medium text-ink">
                  {formData.phone || 'Not entered'}
                </dd>
              </div>
              {formData.address ? (
                <div className="flex items-start text-sm justify-between gap-4">
                  <dt className="text-ink/55">Address</dt>
                  <dd className="m-0 max-w-[65%] text-right text-sm font-medium break-words text-ink">
                    {formData.address}
                  </dd>
                </div>
              ) : null}
              {formData.specialRequest ? (
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink/55">Request</dt>
                  <dd className="m-0 max-w-[65%] text-right text-xs font-medium break-words text-ink">
                    {formData.specialRequest}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>

          <section
            className="mt-4 rounded-[14px] border border-cyan/20 bg-cyan/[.06] p-3.5"
            aria-live="polite"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] font-semibold tracking-[.16em] text-ink/45 uppercase">
                Current estimate
              </p>
              {quote ? (
                <span
                  className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                    quote.availability.available
                      ? 'bg-cyan/12 text-cyan'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {quote.availability.available ? 'Available' : 'Unavailable'}
                </span>
              ) : null}
            </div>

            {isLoadingQuote ? (
              <p className="mt-3 text-sm text-ink/55" role="status">
                Updating availability and price…
              </p>
            ) : quote ? (
              <dl className="mt-3 grid gap-2.5 text-sm">
                {quote.stay.numberOfNights > 0 ? (
                  <div className="flex justify-between gap-4 text-ink/60">
                    <dt>Nights</dt>
                    <dd className="m-0 font-medium text-ink">{quote.stay.numberOfNights}</dd>
                  </div>
                ) : null}
                {quote.extras?.length ? (
                  <>
                    <div className="grid gap-1 border-t border-cyan/15 pt-3 text-ink/60">
                      <dt>Selected extras</dt>
                      {quote.extras.map((extra) => (
                        <dd className="m-0 flex justify-between gap-3" key={extra.id}>
                          <span>
                            {extra.name}
                            {extra.quantity > 1 ? ` × ${extra.quantity}` : ''}
                          </span>
                          <span className="font-medium text-ink">
                            {formatMoney(extra.subtotal)}
                          </span>
                        </dd>
                      ))}
                    </div>
                    <div className="flex justify-between gap-4 text-ink/60">
                      <dt>Extras subtotal</dt>
                      <dd className="m-0 font-semibold text-ink">
                        {formatMoney(quote.pricing.extrasSubtotal)}
                      </dd>
                    </div>
                  </>
                ) : null}
                {quote.schedule ? (
                  <div className="flex justify-between gap-4 text-ink/60">
                    <dt>Check-in time</dt>
                    <dd className="m-0 font-medium text-ink">{quote.schedule.checkInTime}</dd>
                  </div>
                ) : null}
                <div className="flex items-end justify-between gap-4 border-t border-cyan/15 pt-3">
                  <dt className="font-semibold text-ink">Estimated total</dt>
                  <dd className="m-0 font-display text-[24px] leading-none text-cyan">
                    {formatMoney(quote.pricing.totalAmount)}
                  </dd>
                </div>
                {quote.payment?.requiredAmount || quote.pricing?.totalAmount ? (
                  <div className="flex justify-between gap-4 text-ink/60">
                    <dt>Full payment required</dt>
                    <dd className="m-0 font-semibold text-ink">
                      {formatMoney(quote.payment?.requiredAmount ?? quote.pricing.totalAmount)}
                    </dd>
                  </div>
                ) : null}
              </dl>
            ) : (
              <p className="mt-3 text-sm leading-[1.5] text-ink/55">
                Complete valid dates and guest count to see an estimate.
              </p>
            )}

            <p className="mt-3 border-t border-cyan/15 pt-2.5 text-[10px] leading-[1.5] text-ink/50">
              Estimate only. No inventory is held; availability and pricing are checked again when
              you submit the booking and proof.
            </p>
          </section>

          <Link
            to={editSelectionTo}
            className="mt-4 inline-flex text-[13px] font-semibold text-cyan no-underline hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan/70"
          >
            Edit package or dates
          </Link>

          <p className="mt-4 rounded-[10px] bg-cyan/[.07] px-3 py-2.5 text-[11px] leading-[1.55] text-ink/60">
            Your booking and full-payment proof are submitted together. The booking is confirmed
            only after staff approval.
          </p>
        </div>
      </div>
    </aside>
  )
}
