import { useId, useState } from 'react'
import { formatMoney } from '../offers/utils/public-package'
import { formatPaymentOption } from './format'
import { changeStatuses } from './booking-changes'
import {
  SavedBookingExtras,
  SavedBookingSchedule,
  SavedPricingEvidence,
} from './SavedBookingDetails'

const statusCopy = {
  CONFIRMED: 'Your booking is confirmed.',
  CHECKED_IN: 'Your stay is active and checked in.',
  CHECKED_OUT: 'Your stay has been completed and checked out.',
  CANCELLED: 'This booking was cancelled.',
}

const paymentStates = {
  UNPAID: 'Unpaid',
  PARTIALLY_PAID: 'Partially paid',
  PAID: 'Paid in full',
  REFUNDED: 'Refunded',
}

export default function ReservationSummary({ reservation, collapsible = true }) {
  const [expanded, setExpanded] = useState(!collapsible)
  const detailsId = useId()
  const headingId = useId()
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
  const headingContent = (
    <>
      <span className="min-w-0">
        <span className="block text-xs font-normal tracking-normal text-ink/60">
          Booking reference
        </span>
        <span
          id={headingId}
          className="mt-2 block font-body text-[clamp(22px,3vw,28px)] leading-tight font-semibold tracking-tight break-all text-ink"
        >
          {reservation.bookingReference}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-3">
        <span className="rounded-full bg-cyan/10 px-3 py-1.5 text-xs font-semibold tracking-normal text-cyan">
          {reservation.status}
        </span>
        {collapsible ? (
          <svg
            aria-hidden="true"
            className={`size-5 text-ink/50 transition-transform duration-150 motion-reduce:transition-none ${expanded ? 'rotate-180' : ''}`}
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="m5 7 5 5 5-5" />
          </svg>
        ) : null}
      </span>
    </>
  )
  return (
    <section
      className="min-w-0 rounded-[20px] border border-ink/10 bg-white p-5 sm:p-6"
      aria-labelledby={headingId}
    >
      <h2 className="m-0 font-body text-base leading-normal font-normal tracking-normal">
        {collapsible ? (
          <button
            type="button"
            className="flex min-h-11 w-full cursor-pointer flex-wrap items-center justify-between gap-3 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan"
            aria-label={expanded ? 'Collapse booking details' : 'Expand booking details'}
            aria-expanded={expanded}
            aria-controls={detailsId}
            onClick={() => setExpanded(!expanded)}
          >
            {headingContent}
          </button>
        ) : (
          <span className="flex flex-wrap items-start justify-between gap-3">{headingContent}</span>
        )}
      </h2>
      {!collapsible ? (
        <p className="mt-3 text-sm text-ink/65">{statusCopy[reservation.status]}</p>
      ) : null}
      {reservation.status === 'CONFIRMED' &&
      reservation.paymentSummary?.state === 'PARTIALLY_PAID' ? (
        <p className="mt-3 text-sm text-ink/75">
          Settle the remaining balance online or at the front desk before check-in.
        </p>
      ) : null}
      {reservation.changeStatus && reservation.changeStatus !== 'NONE' ? (
        <p role="status" className="mt-4 rounded-xl bg-cyan/10 p-3 text-sm text-ink">
          {changeStatuses[reservation.changeStatus] ??
            'Contact the resort about your booking request.'}
        </p>
      ) : null}
      {collapsible ? (
        <>
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-[13px] max-[480px]:grid-cols-1">
            <div>
              <dt className="text-xs text-ink/60">Package</dt>
              <dd className="mt-1 font-medium text-ink">
                {reservation.package.name} · {reservation.stay.guestCount}{' '}
                {reservation.stay.guestCount === 1 ? 'guest' : 'guests'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink/60">Balance due</dt>
              <dd className="mt-1 font-semibold text-ink">
                {formatMoney(reservation.paymentSummary.balanceDue)}
              </dd>
            </div>
            <SavedBookingSchedule booking={reservation} />
          </dl>
        </>
      ) : null}
      <div id={detailsId} hidden={!expanded}>
        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-ink/10 pt-5 text-sm">
          <div>
            <dt className="text-xs text-ink/60">Booking version</dt>
            <dd className="mt-1 font-medium">{reservation.bookingVersion ?? 'Unavailable'}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink/60">Change status</dt>
            <dd className="mt-1 font-medium">
              {changeStatuses[reservation.changeStatus] ?? 'Unavailable'}
            </dd>
          </div>
        </dl>
        {!collapsible ? (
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
        ) : null}
        <section className="mt-5 border-t border-ink/10 pt-5">
          <h3 className="text-[15px] font-semibold text-ink">Payment details</h3>
          <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-4 text-[13px] max-[480px]:grid-cols-1">
            {collapsible && isOvernight && numberOfNights ? (
              <div>
                <dt className="text-xs text-ink/60">Duration</dt>
                <dd className="mt-1 font-medium text-ink">
                  {numberOfNights} {numberOfNights === 1 ? 'night' : 'nights'}
                </dd>
              </div>
            ) : null}
            {collapsible && isOvernight && reservation.package.basePrice ? (
              <div>
                <dt className="text-xs text-ink/60">Price per night</dt>
                <dd className="mt-1 font-medium text-ink">
                  {formatMoney(reservation.package.basePrice)}
                </dd>
              </div>
            ) : null}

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
          </dl>
        </section>
        <SavedBookingExtras booking={reservation} />
        <SavedPricingEvidence booking={reservation} />
      </div>
    </section>
  )
}
