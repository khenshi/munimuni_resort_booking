import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatMoney } from '../../../features/offers/utils/public-package'
import { getInitialPayment } from '../../../features/booking/payment'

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
  step = 1,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const payment = getInitialPayment(quote, formData.paymentOption)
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

  const guestFullName = [formData.firstName, formData.lastName].filter(Boolean).join(' ')
  const hasContactInfo = Boolean(
    guestFullName || formData.email || formData.phone || formData.address,
  )
  const showContactSection = step >= 2 || hasContactInfo

  return (
    <aside
      className="sticky top-[108px] overflow-hidden rounded-[22px] border border-ink/10 bg-white shadow-[0_20px_50px_rgba(7,28,34,0.08),0_4px_16px_rgba(0,0,0,0.04)] max-[1024px]:static"
      aria-labelledby="reservation-summary-heading"
    >
      <button
        type="button"
        className="hidden w-full cursor-pointer items-center justify-between gap-4 border-0 bg-white px-4 py-3.5 text-left max-[1024px]:flex"
        aria-expanded={isOpen}
        aria-controls="reservation-summary-content"
        onClick={() => setIsOpen((current) => !current)}
      >
        <span>
          <span className="block text-xs font-medium text-ink/60">Selected stay</span>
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
        className={`max-[1024px]:border-t max-[1024px]:border-ink/10 ${isOpen ? 'block' : 'block max-[1024px]:hidden'}`}
        id="reservation-summary-content"
      >
        {selectedOffer.imageUrl ? (
          <img
            className="block aspect-[16/10] w-full object-cover max-[1024px]:hidden"
            src={selectedOffer.imageUrl}
            alt={`${selectedOffer.title} booking selection`}
          />
        ) : null}

        <div className="p-6 max-[1024px]:p-4.5">
          <h2
            className="font-display text-[24px] leading-tight text-ink max-[1024px]:hidden"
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
                <div>{formatDate(formData.checkInDate)}</div>
                {quote?.schedule?.checkInTime ? (
                  <div className="text-xs font-normal text-ink/50">
                    From {quote.schedule.checkInTime}
                  </div>
                ) : null}
              </dd>
            </div>
            {formData.checkOutDate ? (
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink/55">Check-out</dt>
                <dd className="m-0 text-right font-medium text-ink">
                  <div>{formatDate(formData.checkOutDate)}</div>
                  {quote?.schedule?.checkOutTime ? (
                    <div className="text-xs font-normal text-ink/50">
                      Until {quote.schedule.checkOutTime}
                    </div>
                  ) : null}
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
            {formData.specialRequest ? (
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink/55">Special request</dt>
                <dd className="m-0 max-w-[65%] text-right text-xs font-medium break-words text-ink">
                  {formData.specialRequest}
                </dd>
              </div>
            ) : null}
          </dl>

          {showContactSection ? (
            <div className="border-b border-ink/10 py-4">
              <h3 className="text-xs font-semibold text-ink/75">Primary contact</h3>
              {hasContactInfo ? (
                <dl className="mt-3 grid gap-2.5 text-sm">
                  {guestFullName ? (
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-ink/55">Name</dt>
                      <dd className="m-0 max-w-[65%] text-right font-medium break-words text-ink">
                        {guestFullName}
                      </dd>
                    </div>
                  ) : null}
                  {formData.email ? (
                    <div className="flex items-start justify-between text-sm gap-4">
                      <dt className="text-ink/55">Email</dt>
                      <dd className="m-0 max-w-[65%] text-right text-sm font-medium break-all text-ink">
                        {formData.email}
                      </dd>
                    </div>
                  ) : null}
                  {formData.phone ? (
                    <div className="flex items-start text-sm justify-between gap-4">
                      <dt className="text-ink/55">Phone</dt>
                      <dd className="m-0 text-right text-sm font-medium text-ink">
                        {formData.phone}
                      </dd>
                    </div>
                  ) : null}
                  {formData.address ? (
                    <div className="flex items-start text-sm justify-between gap-4">
                      <dt className="text-ink/55">Address</dt>
                      <dd className="m-0 max-w-[65%] text-right text-sm font-medium break-words text-ink">
                        {formData.address}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              ) : (
                <p className="mt-2 text-xs text-ink/50">Guest details will appear as entered.</p>
              )}
            </div>
          ) : null}

          <section
            className="mt-5 rounded-[18px] border border-cyan/25 bg-[linear-gradient(135deg,rgba(0,169,216,.08),rgba(21,63,66,.04))] p-4.5 shadow-sm"
            aria-live="polite"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-semibold text-ink/75">Price summary</h3>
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
                <div className="flex items-baseline justify-between gap-4 border-t border-cyan/15 pt-3">
                  <div>
                    <dt className="font-semibold text-ink">Booking total</dt>
                  </div>
                  <dd className="m-0 font-display text-[24px] font-semibold text-cyan">
                    {formatMoney(quote.pricing.totalAmount)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 text-ink/75">
                  <dt>
                    {payment.option === 'DOWNPAYMENT'
                      ? 'Downpayment due now'
                      : 'Full payment due now'}
                  </dt>
                  <dd className="m-0 font-semibold text-ink">
                    {payment.amount ? formatMoney(payment.amount) : 'Updating…'}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-3 text-sm leading-[1.5] text-ink/55">
                Complete valid dates and guest count to see an estimate.
              </p>
            )}
          </section>

          <div className="mt-4 flex items-center justify-between gap-4">
            <Link
              to={editSelectionTo}
              className="text-[13px] font-semibold text-cyan no-underline hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan/70"
            >
              Change package or dates
            </Link>
          </div>

          <p className="mt-4 rounded-[12px] border border-cyan/15 bg-cyan/[.04] p-3 text-xs leading-relaxed text-ink/60">
            Bookings and payment proofs are verified by resort staff before confirmation.
          </p>
        </div>
      </div>
    </aside>
  )
}
