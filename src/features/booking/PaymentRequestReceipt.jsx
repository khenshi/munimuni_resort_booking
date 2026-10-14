import logo from '../../assets/logo.png'
import {
  getApprovedBookingReference,
  getPaymentRequestReference,
} from '../../api/booking-payment-requests'
import { formatMoney } from '../offers/utils/public-package'
import { formatManilaDateTime, formatPaymentOption, formatBookingDate } from './format'
import { SavedBookingSchedule } from './SavedBookingDetails'

const labels = {
  PENDING_REVIEW: 'Payment under review',
  APPROVED: 'Initial payment approved',
  REJECTED: 'Request not approved',
  REQUIRES_RECONCILIATION: 'Resort review required',
}
const messages = {
  PENDING_REVIEW:
    'Your payment proof is awaiting staff verification. This request is not a confirmed booking.',
  APPROVED:
    'Staff approved the initial payment and created a confirmed reservation. This document records the initial payment request; check the confirmed booking for its current status and balance.',
  REJECTED:
    'Staff did not approve this request. Its inventory hold was released. This document does not confirm a booking or an approved payment.',
  REQUIRES_RECONCILIATION:
    'Availability or payment details require resort review. No booking is secured. A refund or alternate date is not automatic.',
}
const conflicts = {
  PRICE_CHANGED: 'Package price changed before submission',
  INVENTORY_UNAVAILABLE: 'Requested inventory unavailable',
  AMOUNT_MISMATCH: 'Submitted amount differs from required initial payment',
}
const words = (value) => value?.replaceAll('_', ' ').toLowerCase() || 'Not available'
const money = (value) => (value == null ? 'Not available' : formatMoney(value))

function Field({ label, children }) {
  return (
    <div className="receipt-field">
      <dt>{label}</dt>
      <dd>{children ?? 'Not available'}</dd>
    </div>
  )
}

export default function PaymentRequestReceipt({ request }) {
  const booking = request.booking ?? {}
  const pkg = booking.package ?? {}
  const stay = booking.stay ?? {}
  const contact = booking.contact ?? {}
  const pricing = booking.pricing ?? {}
  const reference = getPaymentRequestReference(request)
  const bookingReference = getApprovedBookingReference(request)
  const extras = booking.extras ?? []
  const submittedAt = request.submittedAt ?? request.createdAt
  return (
    <article
      className="payment-request-receipt"
      aria-label="Printable payment request acknowledgment"
    >
      <header className="receipt-header">
        <div className="receipt-brand">
          <img src={logo} width="52" height="52" alt="" />
          <div>
            <strong>MuniMuni Resort</strong>
            <p>Guest booking services</p>
          </div>
        </div>
        <div className="receipt-title">
          <p>PAYMENT REQUEST</p>
          <h1>Acknowledgment</h1>
          <span>For your records</span>
        </div>
      </header>
      <div className="receipt-reference">
        <div>
          <span>Payment-request reference</span>
          <strong>{reference || 'Not available'}</strong>
        </div>
        <div>
          <span>Review status</span>
          <strong>{labels[request.status] ?? words(request.status)}</strong>
        </div>
      </div>
      <p className="receipt-status-note">
        {messages[request.status] ??
          'Review status is unavailable. Check the request for the latest information.'}
      </p>
      <section>
        <h2>01 / Request & review</h2>
        <dl className="receipt-grid">
          <Field label="Submitted (Manila time)">{formatManilaDateTime(submittedAt)}</Field>
          <Field label="Reviewed (Manila time)">
            {request.reviewedAt ? formatManilaDateTime(request.reviewedAt) : 'Not yet reviewed'}
          </Field>
          <Field label="Confirmed booking reference">{bookingReference || 'Not issued'}</Field>
          <Field label="Inventory held at time of lookup">
            {typeof request.inventoryHeld === 'boolean'
              ? request.inventoryHeld
                ? 'Yes'
                : 'No'
              : 'Not available'}
          </Field>
          {request.conflict ? (
            <Field label="Review conflict">
              {conflicts[request.conflict] ?? words(request.conflict)}
            </Field>
          ) : null}
          {(request.rejectionReason ?? request.review?.rejectionReason) ? (
            <Field label="Reason not approved">
              {request.rejectionReason ?? request.review?.rejectionReason}
            </Field>
          ) : null}
        </dl>
      </section>
      <section>
        <h2>02 / Guest contact</h2>
        <dl className="receipt-grid">
          <Field label="Guest name">
            {[contact.firstName, contact.lastName].filter(Boolean).join(' ') || 'Not available'}
          </Field>
          <Field label="Email">{contact.email}</Field>
          <Field label="Phone">{contact.phone}</Field>
          <Field label="Special requests">{booking.specialRequests || 'None provided'}</Field>
        </dl>
      </section>
      <section>
        <h2>03 / Package & stay</h2>
        <dl className="receipt-grid">
          <Field label="Package">{pkg.name}</Field>
          <Field label="Visit type">{words(pkg.type)}</Field>
          <Field label="Guests">{stay.guestCount}</Field>
          <Field label="Nights">{stay.numberOfNights}</Field>
          <Field label="Start date">{formatBookingDate(stay.startDate)}</Field>
          {pkg.type === 'OVERNIGHT' ? (
            <Field label="End date">{formatBookingDate(stay.endDate)}</Field>
          ) : null}
          <SavedBookingSchedule booking={booking} />
          <Field label="Package pricing">{words(pkg.pricingMode)}</Field>
          <Field label="Package base price">
            {pkg.basePrice == null ? 'Not applicable' : money(pkg.basePrice)}
          </Field>
          <Field label="Entrance price per guest">
            {pkg.entrancePricePerGuest == null
              ? 'Not applicable'
              : money(pkg.entrancePricePerGuest)}
          </Field>
          <Field label="Included guests">{pkg.includedGuests ?? 'Not specified'}</Field>
        </dl>
        <h3>Package inclusions</h3>
        {pkg.inclusions?.length ? (
          <ul>
            {[...pkg.inclusions]
              .sort((a, b) => a.position - b.position)
              .map((item, index) => (
                <li key={index}>{item.text}</li>
              ))}
          </ul>
        ) : (
          <p>No inclusions listed.</p>
        )}
        <h3>Accommodation requirements</h3>
        {pkg.accommodationRequirements?.length ? (
          <ul>
            {pkg.accommodationRequirements.map((item, index) => (
              <li key={item.accommodationTypeId ?? index}>
                {item.quantity} x {item.accommodationTypeName} / up to {item.maxGuestsPerUnit}{' '}
                guests per unit
              </li>
            ))}
          </ul>
        ) : (
          <p>No accommodation units required.</p>
        )}
      </section>
      <section>
        <h2>04 / Selected extras</h2>
        {extras.length ? (
          <table>
            <thead>
              <tr>
                <th>Extra / saved pricing</th>
                <th>Qty</th>
                <th>Unit price</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {extras.map((extra, index) => (
                <tr key={extra.id ?? index}>
                  <td>
                    <strong>{extra.name}</strong>
                    <small>
                      {words(extra.pricingMode)}
                      {extra.effect && extra.effect !== 'NONE'
                        ? ` / ${words(extra.effect)}${extra.earlyCheckInTime ? ` at ${extra.earlyCheckInTime} (Manila)` : ''}`
                        : ''}
                    </small>
                  </td>
                  <td>{extra.quantity}</td>
                  <td>{money(extra.unitPrice)}</td>
                  <td>{money(extra.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No extras selected.</p>
        )}
      </section>
      <section>
        <h2>05 / Price & submitted payment</h2>
        <div className="receipt-payment-columns">
          <dl className="receipt-totals">
            <Field label="Package subtotal">{money(pricing.packageSubtotal)}</Field>
            <Field label="Entrance subtotal">{money(pricing.entranceSubtotal)}</Field>
            <Field label="Guests charged entrance">{pricing.chargedEntranceGuestCount}</Field>
            <Field label="Extras subtotal">{money(pricing.extrasSubtotal)}</Field>
            <Field label="Booking total">{money(pricing.totalAmount ?? request.totalAmount)}</Field>
            <Field label="Quoted total at submission">{money(request.quotedTotalAmount)}</Field>
            <Field label="Request total">{money(request.totalAmount)}</Field>
          </dl>
          <dl className="receipt-totals">
            <Field label="Initial payment option">
              {formatPaymentOption(request.paymentOption, request.downpaymentPercentage) ??
                'Not available'}
            </Field>
            <Field label="Required initial payment">{money(request.requiredInitialAmount)}</Field>
            <Field label="Submitted payment amount">{money(request.amount)}</Field>
            <Field label="Payment method">{words(request.method)}</Field>
            <Field label="Proof record">
              {request.proof?.url
                ? 'Uploaded proof available through guest self-service'
                : 'Not available'}
            </Field>
            {request.proof?.expiresAt ? (
              <Field label="Current proof link expires (Manila time)">
                {formatManilaDateTime(request.proof.expiresAt)}
              </Field>
            ) : null}
          </dl>
        </div>
        <p className="receipt-small-note">
          Amounts are in Philippine pesos (PHP) and reflect the saved request. Submitted payment is
          verified only when staff approves it. Subsequent payments, refunds, and the current
          reservation balance are not included in this request record.
        </p>
      </section>
      <footer className="receipt-footer">
        <strong>Payment request acknowledgment / not an official tax receipt</strong>
        <p>
          Keep this reference private. Use guest self-service to check the latest review status and
          reopen the payment proof; proof links are temporary. All schedule and review times shown
          are in Asia/Manila.
        </p>
        <span>MuniMuni Resort / {reference}</span>
      </footer>
    </article>
  )
}
