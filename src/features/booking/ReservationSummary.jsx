import { formatMoney } from '../offers/utils/public-package'
import { formatManilaDateTime, formatPaymentOption } from './format'
import { SavedBookingExtras, SavedBookingSchedule } from './SavedBookingDetails'

const statusCopy = {
  PENDING: 'Awaiting verified deposit or accommodation assignment.',
  CONFIRMED: 'Your booking is confirmed.',
  CHECKED_IN: 'Your stay is active and checked in.',
  CHECKED_OUT: 'Your stay has been completed and checked out.',
  REJECTED: 'The resort rejected this booking. Please contact the resort.',
  CANCELLED: 'This booking was cancelled.',
  EXPIRED: 'The payment window ended without an eligible pending proof or payment.',
}

const paymentStates = {
  UNPAID: 'Unpaid',
  PARTIALLY_PAID: 'Partially paid',
  PAID: 'Paid in full',
  REFUNDED: 'Refunded',
}

export default function ReservationSummary({ reservation }) {
  const isOvernight = reservation.package.type === 'OVERNIGHT'
  const paymentOption = formatPaymentOption(
    reservation.deposit?.paymentOption,
    reservation.deposit?.percentage,
  )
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
      className="min-w-0 rounded-[20px] border border-ink/10 bg-white p-5 sm:p-6"
      aria-labelledby="reservation-summary-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-ink/60">Booking reference</p>
          <h2
            id="reservation-summary-heading"
            className="mt-2 font-body text-[clamp(22px,3vw,28px)] leading-tight font-semibold tracking-tight text-ink break-all"
          >
            {reservation.bookingReference}
          </h2>
        </div>
        <span className="rounded-full bg-cyan/10 px-3 py-1.5 text-xs font-semibold text-cyan">
          {reservation.status}
        </span>
      </div>
      <p className="mt-3 text-sm text-ink/65">{statusCopy[reservation.status]}</p>
      {reservation.status === 'CONFIRMED' &&
      reservation.paymentSummary?.state === 'PARTIALLY_PAID' ? (
        <p className="mt-3 text-sm text-ink/75">
          Settle the remaining balance online or at the front desk before check-in.
        </p>
      ) : null}
      <section className="mt-5 border-t border-ink/10 pt-5">
        <h3 className="text-[15px] font-semibold text-ink">Your stay</h3>
        <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-4 text-[13px] max-[480px]:grid-cols-1">
          <div>
            <dt className="text-xs text-ink/60">Package</dt>
            <dd className="mt-1 font-medium text-ink">{reservation.package.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink/60">Guests</dt>
            <dd className="mt-1 font-medium text-ink">{reservation.stay.guestCount}</dd>
          </div>
          <SavedBookingSchedule booking={reservation} />
          {isOvernight && reservation.package.basePrice ? (
            <div>
              <dt className="text-xs text-ink/60">Price per night</dt>
              <dd className="mt-1 font-medium text-ink">
                {formatMoney(reservation.package.basePrice)}
              </dd>
            </div>
          ) : null}
          {isOvernight && numberOfNights ? (
            <div>
              <dt className="text-xs text-ink/60">Duration</dt>
              <dd className="mt-1 font-medium text-ink">
                {numberOfNights} {numberOfNights === 1 ? 'night' : 'nights'}
              </dd>
            </div>
          ) : null}
        </dl>
      </section>
      <section className="mt-5 border-t border-ink/10 pt-5">
        <h3 className="text-[15px] font-semibold text-ink">Payment details</h3>
        <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-4 text-[13px] max-[480px]:grid-cols-1">
          {isOvernight && reservation.pricing?.packageSubtotal ? (
            <div>
              <dt className="text-xs text-ink/60">Package subtotal</dt>
              <dd className="mt-1 font-medium text-ink">
                {formatMoney(reservation.pricing.packageSubtotal)}
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="text-xs text-ink/60">Official total</dt>
            <dd className="mt-1 font-medium text-ink">
              {formatMoney(reservation.pricing.totalAmount)}
            </dd>
          </div>
          {paymentOption ? (
            <div>
              <dt className="text-xs text-ink/60">Initial payment option</dt>
              <dd className="mt-1 font-medium text-ink">{paymentOption}</dd>
            </div>
          ) : null}
          {reservation.deposit?.requiredAmount ? (
            <div>
              <dt className="text-xs text-ink/60">Required initial payment</dt>
              <dd className="mt-1 font-medium text-ink">
                {formatMoney(reservation.deposit.requiredAmount)}
              </dd>
            </div>
          ) : null}
          {reservation.paymentSummary?.state ? (
            <div>
              <dt className="text-xs text-ink/60">Payment state</dt>
              <dd className="mt-1 font-medium text-ink">
                {paymentStates[reservation.paymentSummary.state] ??
                  reservation.paymentSummary.state}
              </dd>
            </div>
          ) : null}
          {reservation.paymentSummary?.netPaidAmount !== undefined ? (
            <div>
              <dt className="text-xs text-ink/60">Net verified payments</dt>
              <dd className="mt-1 font-medium text-ink">
                {formatMoney(reservation.paymentSummary.netPaidAmount)}
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="text-xs text-ink/60">Balance due</dt>
            <dd className="mt-1 font-medium text-ink">
              {formatMoney(reservation.paymentSummary.balanceDue)}
            </dd>
          </div>
          {reservation.deposit?.paymentDeadline ? (
            <div>
              <dt className="text-xs text-ink/60">Payment deadline</dt>
              <dd className="mt-1 font-medium text-ink">
                {formatManilaDateTime(reservation.deposit.paymentDeadline)}
              </dd>
            </div>
          ) : null}
        </dl>
      </section>
      <SavedBookingExtras booking={reservation} />
    </section>
  )
}
