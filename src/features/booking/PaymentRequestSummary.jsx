import {
  getApprovedBookingReference,
  getPaymentRequestReference,
} from '../../api/booking-payment-requests'
import { formatMoney } from '../offers/utils/public-package'
import { formatManilaDateTime, formatPaymentOption } from './format'
import { SavedBookingExtras, SavedBookingSchedule } from './SavedBookingDetails'

const statusPresentation = {
  PENDING_REVIEW: {
    label: 'Payment under review',
    tone: 'bg-cyan/10 text-cyan',
    message:
      'The resort received your details and proof for staff review. Your booking is confirmed only after approval.',
  },
  REQUIRES_RECONCILIATION: {
    label: 'Resort review required',
    tone: 'bg-amber-100 text-amber-900',
    message:
      'Availability or payment details need resort review. No booking is confirmed; contact the resort before sending another payment.',
  },
  APPROVED: {
    label: 'Initial payment approved',
    tone: 'bg-emerald-100 text-emerald-800',
    message:
      'Staff approved your initial payment. Your confirmed reservation and verified payment were created together.',
  },
  REJECTED: {
    label: 'Request not approved',
    tone: 'bg-red-100 text-red-700',
    message:
      'The request was not approved and its inventory hold was released. Contact the resort about your submitted payment before starting another request.',
  },
}

const conflictCopy = {
  PRICE_CHANGED: 'The package price changed before submission.',
  INVENTORY_UNAVAILABLE: 'The requested inventory was no longer available.',
  AMOUNT_MISMATCH: 'The submitted payment amount did not match the required initial payment.',
}

export default function PaymentRequestSummary({ request }) {
  const presentation = statusPresentation[request.status] ?? {
    label: request.status || 'Request received',
    tone: 'bg-ink/5 text-ink',
    message: 'Refresh this request for its latest review status.',
  }
  const reference = getPaymentRequestReference(request)
  const bookingReference = getApprovedBookingReference(request)
  const amount = request.amount
  const submittedAt = request.submittedAt ?? request.createdAt
  const rejectionReason = request.rejectionReason ?? request.review?.rejectionReason
  const proof = request.proof
  const booking = request.booking
  const total = booking?.pricing?.totalAmount ?? request.totalAmount
  const paymentOption = formatPaymentOption(request.paymentOption, request.downpaymentPercentage)

  return (
    <section
      className="min-w-0 rounded-[20px] border border-ink/10 bg-white p-5 sm:p-6"
      aria-live="polite"
    >
      <div className="grid gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs text-ink/60">Payment-request reference</p>
            <h2 className="mt-2 font-body text-[clamp(22px,3vw,28px)] leading-tight font-semibold tracking-tight break-all text-ink">
              {reference || 'Reference unavailable'}
            </h2>
          </div>
          <span
            className={`inline-flex min-h-8 items-center rounded-full px-3 py-1 text-xs font-medium ${presentation.tone}`}
          >
            {presentation.label}
          </span>
        </div>

        <p className="text-[13px] leading-relaxed text-ink/65">{presentation.message}</p>
        {request.status === 'APPROVED' && request.paymentOption === 'DOWNPAYMENT' ? (
          <p className="text-[13px] leading-relaxed text-ink/75">
            Your downpayment is verified. Open the confirmed booking to check its current balance
            and settle any remaining amount before check-in.
          </p>
        ) : null}

        {request.status === 'REQUIRES_RECONCILIATION' ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            {conflictCopy[request.conflict] || 'The submitted details need resort review.'}{' '}
            Inventory held:{' '}
            {typeof request.inventoryHeld === 'boolean'
              ? request.inventoryHeld
                ? 'Yes'
                : 'No'
              : 'Not available'}
            . A refund or alternate date is not automatic.
          </p>
        ) : null}
        {request.status === 'PENDING_REVIEW' ? (
          <p className="text-xs leading-relaxed text-ink/60">
            Inventory held:{' '}
            {typeof request.inventoryHeld === 'boolean'
              ? request.inventoryHeld
                ? 'Yes'
                : 'No'
              : 'Not available'}
            . Staff review has no automatic expiry.
          </p>
        ) : null}
        {request.status === 'REJECTED' && rejectionReason ? (
          <p className="ui-field-error rounded-lg bg-red-50 p-3">{rejectionReason}</p>
        ) : null}
      </div>
      <section className="mt-5 border-t border-ink/10 pt-5">
        <h3 className="text-[15px] font-semibold text-ink">Your stay</h3>
        <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-4 text-[13px] max-[480px]:grid-cols-1">
          {booking?.package?.name ? (
            <div>
              <dt className="text-xs text-ink/60">Package</dt>
              <dd className="mt-1 font-medium text-ink">{booking.package.name}</dd>
            </div>
          ) : null}
          {booking?.stay?.guestCount ? (
            <div>
              <dt className="text-xs text-ink/60">Guests</dt>
              <dd className="mt-1 font-medium text-ink">{booking.stay.guestCount}</dd>
            </div>
          ) : null}
          {booking ? <SavedBookingSchedule booking={booking} /> : null}
        </dl>
      </section>
      {booking ? <SavedBookingExtras booking={booking} /> : null}
      <section className="mt-5 border-t border-ink/10 pt-5">
        <h3 className="text-[15px] font-semibold text-ink">Payment details</h3>
        <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-4 text-[13px] max-[480px]:grid-cols-1">
          {total ? (
            <div>
              <dt className="text-xs text-ink/60">Booking total</dt>
              <dd className="mt-1 font-medium text-ink">{formatMoney(total)}</dd>
            </div>
          ) : null}
          {paymentOption ? (
            <div>
              <dt className="text-xs text-ink/60">Initial payment option</dt>
              <dd className="mt-1 font-medium text-ink">{paymentOption}</dd>
            </div>
          ) : null}
          {request.requiredInitialAmount ? (
            <div>
              <dt className="text-xs text-ink/60">Required initial payment</dt>
              <dd className="mt-1 font-medium text-ink">
                {formatMoney(request.requiredInitialAmount)}
              </dd>
            </div>
          ) : null}
          {amount ? (
            <div>
              <dt className="text-xs text-ink/60">
                {request.paymentOption === 'DOWNPAYMENT'
                  ? 'Submitted downpayment'
                  : request.paymentOption === 'FULL'
                    ? 'Submitted full payment'
                    : 'Submitted payment'}
              </dt>
              <dd className="mt-1 font-medium text-ink">{formatMoney(amount)}</dd>
            </div>
          ) : null}
          {submittedAt ? (
            <div>
              <dt className="text-xs text-ink/60">Submitted</dt>
              <dd className="mt-1 font-medium text-ink">{formatManilaDateTime(submittedAt)}</dd>
            </div>
          ) : null}
          {bookingReference ? (
            <div>
              <dt className="text-xs text-ink/60">Confirmed booking reference</dt>
              <dd className="mt-1 font-semibold break-all text-cyan">{bookingReference}</dd>
            </div>
          ) : null}
        </dl>
      </section>
      {proof?.url ? (
        <a
          className="mt-4 inline-flex min-h-11 items-center text-[13px] font-medium text-ocean underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
          href={proof.url}
          target="_blank"
          rel="noreferrer"
        >
          View proof{proof.expiresAt ? ` until ${formatManilaDateTime(proof.expiresAt)}` : ''}
        </a>
      ) : null}
    </section>
  )
}
