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
      'The resort received your details and proof. Inventory is held while staff verifies your initial payment. This is not yet a confirmed booking.',
  },
  REQUIRES_RECONCILIATION: {
    label: 'Resort review required',
    tone: 'bg-amber-100 text-amber-900',
    message:
      'The request could not hold inventory because availability or payment details conflicted. No booking is secured; please contact the resort for guidance.',
  },
  APPROVED: {
    label: 'Booking confirmed',
    tone: 'bg-emerald-100 text-emerald-800',
    message:
      'Staff approved your initial payment. Your confirmed reservation and verified payment were created together.',
  },
  REJECTED: {
    label: 'Request not approved',
    tone: 'bg-red-100 text-red-700',
    message:
      'The request was not approved and its inventory hold was released. Start again with current availability and a new payment request.',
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
    <section className="ui-surface p-5 max-[560px]:p-4" aria-live="polite">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="ui-eyebrow">Payment-request reference</p>
          <h2 className="mt-1 font-display text-[clamp(24px,4vw,34px)] break-all text-ink">
            {reference || 'Reference unavailable'}
          </h2>
        </div>
        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${presentation.tone}`}>
          {presentation.label}
        </span>
      </div>

      <p className="mt-3 text-sm leading-[1.6] text-ink/65">{presentation.message}</p>
      {request.status === 'APPROVED' && request.paymentOption === 'DOWNPAYMENT' ? (
        <p className="mt-3 text-sm text-ink/75">
          Your downpayment is verified. Open the confirmed booking to check its current balance and
          settle any remaining amount before check-in.
        </p>
      ) : null}

      {request.status === 'REQUIRES_RECONCILIATION' ? (
        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          {conflictCopy[request.conflict] || 'The submitted details need resort review.'} Inventory
          held: No. A refund or alternate date is not automatic.
        </p>
      ) : null}
      {request.status === 'PENDING_REVIEW' ? (
        <p className="mt-3 rounded-lg bg-cyan/[.07] p-3 text-sm text-ink/65">
          Inventory held: {request.inventoryHeld === false ? 'No' : 'Yes'}. There is no payment or
          review countdown.
        </p>
      ) : null}
      {request.status === 'REJECTED' && rejectionReason ? (
        <p className="ui-field-error mt-3 rounded-lg bg-red-50 p-3">{rejectionReason}</p>
      ) : null}

      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-ink/10 pt-5 text-sm max-[620px]:grid-cols-1">
        {booking?.package?.name ? (
          <div>
            <dt className="text-ink/50">Package</dt>
            <dd className="mt-1 font-semibold text-ink">{booking.package.name}</dd>
          </div>
        ) : null}
        {booking ? <SavedBookingSchedule booking={booking} /> : null}
        {booking?.stay?.guestCount ? (
          <div>
            <dt className="text-ink/50">Guests</dt>
            <dd className="mt-1 font-semibold text-ink">{booking.stay.guestCount}</dd>
          </div>
        ) : null}
        {total ? (
          <div>
            <dt className="text-ink/65">Booking total</dt>
            <dd className="mt-1 font-semibold text-ink">{formatMoney(total)}</dd>
          </div>
        ) : null}
        {paymentOption ? (
          <div>
            <dt className="text-ink/65">Initial payment option</dt>
            <dd className="mt-1 font-semibold text-ink">{paymentOption}</dd>
          </div>
        ) : null}
        {request.requiredInitialAmount ? (
          <div>
            <dt className="text-ink/65">Required initial payment</dt>
            <dd className="mt-1 font-semibold text-ink">
              {formatMoney(request.requiredInitialAmount)}
            </dd>
          </div>
        ) : null}
        {amount ? (
          <div>
            <dt className="text-ink/50">
              {request.paymentOption === 'DOWNPAYMENT'
                ? 'Submitted downpayment'
                : request.paymentOption === 'FULL'
                  ? 'Submitted full payment'
                  : 'Submitted payment'}
            </dt>
            <dd className="mt-1 font-semibold text-ink">{formatMoney(amount)}</dd>
          </div>
        ) : null}
        {request.method ? (
          <div>
            <dt className="text-ink/50">Payment method</dt>
            <dd className="mt-1 font-semibold text-ink">{request.method.replaceAll('_', ' ')}</dd>
          </div>
        ) : null}
        {submittedAt ? (
          <div>
            <dt className="text-ink/50">Submitted</dt>
            <dd className="mt-1 font-semibold text-ink">{formatManilaDateTime(submittedAt)}</dd>
          </div>
        ) : null}
        {bookingReference ? (
          <div>
            <dt className="text-ink/50">Confirmed booking reference</dt>
            <dd className="mt-1 font-semibold break-all text-cyan">{bookingReference}</dd>
          </div>
        ) : null}
      </dl>
      {booking ? <SavedBookingExtras booking={booking} /> : null}
      {proof?.url ? (
        <a
          className="mt-4 inline-block text-sm font-semibold text-cyan"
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
