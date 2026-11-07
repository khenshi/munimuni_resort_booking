import { getRateNotice } from '../../../features/booking/rate-notice'
import { formatBookingDate } from '../../../features/booking/format'
import { isValidISODate } from '../../../features/offers/utils/availability'
import { bookingPanelClass, bookingDisclosureClass } from './booking-styles'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatMoney } from '../../../features/offers/utils/public-package'
import { getNightlyPricing } from '../../../features/booking/nightly-pricing'
import { getInitialPayment } from '../../../features/booking/payment'
import VoucherPricingEvidence from '../../../features/booking/VoucherPricingEvidence'

function SummaryDate({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-xs text-ink/60">{label}</dt>
      <dd className="m-0 text-right text-[13px] font-medium text-ink">
        {isValidISODate(value) ? (
          <time dateTime={value}>{formatBookingDate(value)}</time>
        ) : (
          'Select date'
        )}
      </dd>
    </div>
  )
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
  checkoutLocked = false,
}) {
  const [isOpen, setIsOpen] = useState(true)
  const nightly = !isLoadingQuote ? getNightlyPricing(quote?.pricing) : null
  const rateNotice = !isLoadingQuote ? getRateNotice(quote?.pricing, selectedOffer) : null
  const hasDiscount = Boolean(nightly && !nightly.mixed && rateNotice?.includes('off regular rate'))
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
  const showContactSection = step >= 3 || hasContactInfo

  return (
    <aside className={bookingPanelClass} aria-label="Booking summary">
      <button
        type="button"
        className="hidden min-h-[76px] w-full cursor-pointer items-center justify-between gap-4 border-0 bg-white px-5 py-4 max-[980px]:flex"
        aria-expanded={isOpen}
        aria-controls="reservation-summary-content"
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className="text-left">
          <span className="block text-xs text-ink/60">Your booking</span>
          <span className="mt-1 block text-lg font-semibold text-ink">
            {isLoadingQuote
              ? 'Updating…'
              : quote
                ? formatMoney(quote.pricing.totalAmount)
                : selectedOffer.title}
          </span>
        </span>
        <span className="text-xs text-ocean">{isOpen ? 'Hide summary −' : 'View summary +'}</span>
      </button>
      <div
        className={`px-5 pt-[22px] pb-[18px] max-[980px]:border-t max-[980px]:border-ink/12 ${isOpen ? 'block' : 'block max-[980px]:hidden'}`}
        id="reservation-summary-content"
      >
        <header className="pb-5" aria-live="polite">
          <h2
            id="reservation-summary-heading"
            className="m-0 font-body text-xs font-medium text-ink/60"
          >
            Booking total
          </h2>
          <p className="mt-2 text-[30px] leading-tight font-semibold tracking-[-.02em] text-ink">
            {isLoadingQuote
              ? 'Updating…'
              : quote
                ? formatMoney(quote.pricing.totalAmount)
                : 'Select your dates'}
          </p>
          <dl className="mt-5 grid gap-3" aria-label="Booking dates and guests">
            <SummaryDate
              label={isOvernight ? 'Check-in' : 'Visit date'}
              value={formData.checkInDate}
            />
            {isOvernight ? <SummaryDate label="Check-out" value={formData.checkOutDate} /> : null}
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs text-ink/60">Guests</dt>
              <dd className="m-0 text-right text-[13px] font-medium text-ink">
                {formData.guests || 'Not selected'}
                {formData.guests ? ` ${formData.guests === '1' ? 'guest' : 'guests'}` : ''}
              </dd>
            </div>
            {numberOfNights ? (
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-xs text-ink/60">Duration</dt>
                <dd className="m-0 text-[13px] font-medium text-ink">
                  {numberOfNights} {numberOfNights === 1 ? 'night' : 'nights'}
                </dd>
              </div>
            ) : null}
          </dl>
        </header>

        <details open className="group/stay border-t border-ink/10 py-3">
          <summary className={bookingDisclosureClass}>
            Stay details{' '}
            <span className="group-open/stay:rotate-180" aria-hidden="true">
              ⌄
            </span>
          </summary>
          <h3 className="mt-4 text-sm leading-relaxed font-medium text-ink">
            {selectedOffer.title}
          </h3>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs leading-relaxed">
            {hasDiscount ? (
              <del className="text-ink/45" aria-label="Regular nightly rate">
                {formatMoney(selectedOffer.basePrice)}
              </del>
            ) : null}
            <span className={hasDiscount ? 'font-medium text-ink' : 'text-ink/60'}>
              {isOvernight
                ? isLoadingQuote
                  ? 'Updating price…'
                  : nightly
                    ? `${formatMoney(nightly.average)} ${nightly.mixed ? 'average / night' : '/ night'}`
                    : quote
                      ? 'See booking total for your selected dates'
                      : 'Select dates to see your nightly rate'
                : selectedOffer.priceLabel || selectedOffer.priceInfo}
            </span>
            {rateNotice ? (
              <span className="text-ink/60">
                {hasDiscount ? rateNotice.replace(' off regular rate', ' off') : rateNotice}
              </span>
            ) : null}
          </div>
          {nightly && !nightly.mixed && nightly.nights > 1 ? (
            <p className="mt-1 text-xs text-ink/60">
              {nightly.nights} nights × {formatMoney(nightly.average)}
            </p>
          ) : null}
          {quote?.schedule?.checkInTime || quote?.schedule?.checkOutTime ? (
            <div className="mt-4">
              <p className="mb-2 text-[11px] font-medium text-ink/50">Stay schedule</p>
              <dl className="grid gap-2 text-xs text-ink/65">
                {quote.schedule.checkInTime ? (
                  <div className="flex justify-between gap-3">
                    <dt>{isOvernight ? 'Check-in' : 'Arrival'}</dt>
                    <dd className="m-0">From {quote.schedule.checkInTime}</dd>
                  </div>
                ) : null}
                {quote.schedule.checkOutTime ? (
                  <div className="flex justify-between gap-3">
                    <dt>{isOvernight ? 'Check-out' : 'Departure'}</dt>
                    <dd className="m-0">Until {quote.schedule.checkOutTime}</dd>
                  </div>
                ) : null}
              </dl>
            </div>
          ) : null}
          {formData.specialRequest ? (
            <p className="mt-3 text-xs leading-relaxed break-words text-ink/65">
              <span className="font-medium text-ink">Special request: </span>
              {formData.specialRequest}
            </p>
          ) : null}
        </details>

        {showContactSection && hasContactInfo ? (
          <details open className="group/contact border-t border-ink/10 py-3">
            <summary className={bookingDisclosureClass}>
              Primary contact{' '}
              <span className="group-open/contact:rotate-180" aria-hidden="true">
                ⌄
              </span>
            </summary>
            <dl className="mt-3 grid gap-2 text-xs text-ink/65">
              {guestFullName ? (
                <div className="flex justify-between gap-3">
                  <dt>Name</dt>
                  <dd className="m-0 max-w-[65%] text-right break-words">{guestFullName}</dd>
                </div>
              ) : null}
              {formData.email ? (
                <div className="flex justify-between gap-3">
                  <dt>Email</dt>
                  <dd className="m-0 max-w-[65%] text-right break-all">{formData.email}</dd>
                </div>
              ) : null}
              {formData.phone ? (
                <div className="flex justify-between gap-3">
                  <dt>Phone</dt>
                  <dd className="m-0 text-right">{formData.phone}</dd>
                </div>
              ) : null}
              {formData.address ? (
                <div className="flex justify-between gap-3">
                  <dt>Address</dt>
                  <dd className="m-0 max-w-[65%] text-right break-words">{formData.address}</dd>
                </div>
              ) : null}
            </dl>
          </details>
        ) : null}

        <section
          className="border-t border-ink/10 pt-4"
          aria-label="Price summary"
          aria-live="polite"
        >
          {isLoadingQuote ? (
            <p className="text-sm text-ink/55" role="status">
              Updating availability and price…
            </p>
          ) : quote ? (
            <>
              {nightly &&
              (nightly.mixed ||
                quote.extras?.length ||
                Number(quote.pricing.entranceSubtotal) > 0) ? (
                <details className="mb-4 group/rates">
                  <summary className={bookingDisclosureClass}>
                    View price details
                    <span className="group-open/rates:rotate-180" aria-hidden="true">
                      ⌄
                    </span>
                  </summary>
                  <dl className="mt-3 grid gap-3 text-xs text-ink/65">
                    {nightly.entries.map((entry) => (
                      <div
                        className="flex justify-between gap-3"
                        key={`${entry.date}-${entry.sourcePackageId}`}
                      >
                        <dt>
                          <time dateTime={entry.date}>{formatBookingDate(entry.date)}</time>
                        </dt>
                        <dd className="m-0 shrink-0 text-ink">{formatMoney(entry.subtotal)}</dd>
                      </div>
                    ))}
                    <div className="flex justify-between gap-3 border-t border-ink/10 pt-3 font-medium">
                      <dt>
                        Stay subtotal · {nightly.nights} {nightly.nights === 1 ? 'night' : 'nights'}
                      </dt>
                      <dd className="m-0 shrink-0 text-ink">
                        {formatMoney(quote.pricing.packageSubtotal)}
                      </dd>
                    </div>
                  </dl>
                </details>
              ) : null}
              {quote.extras?.length ? (
                <dl className="mb-4 grid gap-2.5 text-xs text-ink/65">
                  {quote.extras.map((extra) => (
                    <div className="flex justify-between gap-3" key={extra.id}>
                      <dt>
                        {extra.name}
                        {extra.quantity > 1 ? ` × ${extra.quantity}` : ''}
                      </dt>
                      <dd className="m-0 shrink-0 text-ink">{formatMoney(extra.subtotal)}</dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-3">
                    <dt>Extras subtotal</dt>
                    <dd className="m-0 text-ink">{formatMoney(quote.pricing.extrasSubtotal)}</dd>
                  </div>
                </dl>
              ) : null}
              <dl className="mb-4 grid gap-2 text-xs text-ink/65">
                <div className="flex justify-between gap-3">
                  <dt>Package subtotal</dt>
                  <dd className="m-0 text-ink">{formatMoney(quote.pricing.packageSubtotal)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Entrance subtotal</dt>
                  <dd className="m-0 text-ink">{formatMoney(quote.pricing.entranceSubtotal)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Extras subtotal</dt>
                  <dd className="m-0 text-ink">{formatMoney(quote.pricing.extrasSubtotal)}</dd>
                </div>
                <div className="flex justify-between gap-3 border-t border-ink/10 pt-2 font-medium">
                  <dt>Final total</dt>
                  <dd className="m-0 text-ink">{formatMoney(quote.pricing.totalAmount)}</dd>
                </div>
              </dl>
              <VoucherPricingEvidence
                compact
                pricing={quote.pricing}
                requestedCode={formData.voucherCode}
              />
              <dl>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs font-medium text-ink/65">
                  <dt>{payment.option === 'DOWNPAYMENT' ? 'Downpayment due now' : 'Due now'}</dt>
                  <dd className="m-0 text-base font-semibold text-ink">
                    {payment.amount ? formatMoney(payment.amount) : 'Updating…'}
                  </dd>
                </div>
              </dl>
              {!quote.availability.available ? (
                <p className="ui-field-error mt-3" role="status">
                  Unavailable for your selection
                </p>
              ) : null}
            </>
          ) : (
            <p className="text-sm leading-relaxed text-ink/55">
              Select dates and guests to see your total.
            </p>
          )}
        </section>
        {!checkoutLocked ? (
          <Link
            to={editSelectionTo}
            className="mt-3 inline-flex min-h-11 items-center text-xs font-medium text-ocean underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
          >
            Change package or dates
          </Link>
        ) : null}
      </div>
    </aside>
  )
}
