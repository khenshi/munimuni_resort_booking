import { formatMoney } from '../offers/utils/public-package'
import { formatManilaDateTime } from './format'

const statusCopy = {
  PENDING: 'Awaiting verified deposit or accommodation assignment.',
  CONFIRMED: 'Your required payment is verified and this booking is confirmed.',
  CHECKED_IN: 'Your stay is active and checked in.',
  CHECKED_OUT: 'Your stay has been completed and checked out.',
  REJECTED: 'The resort rejected this booking. Please contact the resort.',
  CANCELLED: 'This booking was cancelled.',
  EXPIRED: 'The payment window ended without an eligible pending proof or payment.',
}

export default function ReservationSummary({ reservation }) {
  const isOvernight = reservation.package.type === 'OVERNIGHT'
  const numberOfNights =
    reservation.stay.numberOfNights ??
    (reservation.stay.startDate && reservation.stay.endDate
      ? Math.max(
          1,
          Math.round(
            (new Date(`${reservation.stay.endDate}T00:00:00`) -
              new Date(`${reservation.stay.startDate}T00:00:00`)) /
              (24 * 60 * 60 * 1000),
          ),
        )
      : null)
  return (
    <section
      className="ui-surface p-5 max-[560px]:p-4"
      aria-labelledby="reservation-summary-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="ui-eyebrow">Booking reference</p>
          <h2
            id="reservation-summary-heading"
            className="mt-1 font-display text-[clamp(24px,4vw,34px)] text-ink break-all"
          >
            {reservation.bookingReference}
          </h2>
        </div>
        <span className="rounded-full bg-cyan/10 px-3 py-1.5 text-xs font-semibold text-cyan">
          {reservation.status}
        </span>
      </div>
      <p className="mt-3 text-sm text-ink/65">{statusCopy[reservation.status]}</p>
      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-ink/10 pt-5 text-sm max-[620px]:grid-cols-1">
        <div>
          <dt className="text-ink/50">Package</dt>
          <dd className="mt-1 font-semibold text-ink">{reservation.package.name}</dd>
        </div>
        {isOvernight && reservation.package.basePrice ? (
          <div>
            <dt className="text-ink/50">Price per night</dt>
            <dd className="mt-1 font-semibold text-ink">
              {formatMoney(reservation.package.basePrice)}
            </dd>
          </div>
        ) : null}
        {isOvernight && numberOfNights ? (
          <div>
            <dt className="text-ink/50">Duration</dt>
            <dd className="mt-1 font-semibold text-ink">
              {numberOfNights} {numberOfNights === 1 ? 'night' : 'nights'}
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="text-ink/50">Guests</dt>
          <dd className="mt-1 font-semibold text-ink">{reservation.stay.guestCount}</dd>
        </div>
        {isOvernight && reservation.pricing?.packageSubtotal ? (
          <div>
            <dt className="text-ink/50">Package subtotal</dt>
            <dd className="mt-1 font-semibold text-ink">
              {formatMoney(reservation.pricing.packageSubtotal)}
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="text-ink/50">Official total</dt>
          <dd className="mt-1 font-semibold text-ink">
            {formatMoney(reservation.pricing.totalAmount)}
          </dd>
        </div>
        {reservation.deposit?.requiredAmount && reservation.deposit?.paymentDeadline ? (
          <div>
            <dt className="text-ink/50">Required deposit</dt>
            <dd className="mt-1 font-semibold text-cyan">
              {formatMoney(reservation.deposit.requiredAmount)}
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="text-ink/50">Balance due</dt>
          <dd className="mt-1 font-semibold text-ink">
            {formatMoney(reservation.paymentSummary.balanceDue)}
          </dd>
        </div>
        {reservation.deposit?.paymentDeadline ? (
          <div>
            <dt className="text-ink/50">Payment deadline</dt>
            <dd className="mt-1 font-semibold text-ink">
              {formatManilaDateTime(reservation.deposit.paymentDeadline)}
            </dd>
          </div>
        ) : null}
      </dl>
    </section>
  )
}
