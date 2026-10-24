import logo from '../../assets/logo.png'
import ReservationSummary from './ReservationSummary'
import { formatBookingDate, formatManilaDateTime } from './format'
import { formatMoney } from '../offers/utils/public-package'
import { requestKinds, requestStatuses, settlementAmounts } from './booking-changes'

export default function BookingReceipt({
  reservation,
  registration,
  submissions = [],
  changeRecords = null,
}) {
  const contact = reservation.contact ?? {}
  return (
    <article
      className="payment-request-receipt booking-receipt"
      aria-label="Printable booking record"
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
          <p>BOOKING RECORD</p>
          <h1>Reservation summary</h1>
          <span>For your records</span>
        </div>
      </header>
      <section className="receipt-booking-summary">
        <ReservationSummary reservation={reservation} collapsible={false} />
      </section>
      <section>
        <h2>Guest contact</h2>
        <dl className="receipt-grid">
          <div>
            <dt>Guest name</dt>
            <dd>{[contact.firstName, contact.lastName].filter(Boolean).join(' ')}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{contact.email || 'Not provided'}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{contact.phone || 'Not provided'}</dd>
          </div>
          <div>
            <dt>Special requests</dt>
            <dd>{reservation.specialRequests || 'None provided'}</dd>
          </div>
          <div>
            <dt>Booking created (Manila time)</dt>
            <dd>{formatManilaDateTime(reservation.createdAt)}</dd>
          </div>
          {reservation.lifecycle?.checkedInAt ? (
            <div>
              <dt>Checked in (Manila time)</dt>
              <dd>{formatManilaDateTime(reservation.lifecycle.checkedInAt)}</dd>
            </div>
          ) : null}
          {reservation.lifecycle?.checkedOutAt ? (
            <div>
              <dt>Checked out (Manila time)</dt>
              <dd>{formatManilaDateTime(reservation.lifecycle.checkedOutAt)}</dd>
            </div>
          ) : null}
        </dl>
      </section>
      <section>
        <h2>Payment totals</h2>
        <dl className="receipt-grid">
          {[
            ['Entrance subtotal', reservation.pricing?.entranceSubtotal],
            ['Verified payments', reservation.paymentSummary?.paidAmount],
            ['Refunds paid', reservation.paymentSummary?.refundedAmount],
          ]
            .filter(([, value]) => value != null)
            .map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{formatMoney(value)}</dd>
              </div>
            ))}
        </dl>
      </section>
      <section>
        <h2>Booking requests &amp; refund agreements</h2>
        {changeRecords ? (
          changeRecords.length ? (
            changeRecords.map((request) => (
              <div key={request.id}>
                <h3>
                  {requestKinds[request.kind]} / {requestStatuses[request.status]}
                </h3>
                <p>
                  {formatManilaDateTime(request.createdAt)} / Booking version{' '}
                  {request.bookingVersion}
                </p>
                {request.guestMessage ? <p>{request.guestMessage}</p> : null}
                {request.settlement ? (
                  <dl className="receipt-grid">
                    {settlementAmounts(request.settlement).map(([label, amount]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{formatMoney(amount)}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p>
                    No refund agreement recorded for this request. Pending estimates are not paid
                    refunds.
                  </p>
                )}
              </div>
            ))
          ) : (
            <p>No booking requests or refund agreements recorded.</p>
          )
        ) : (
          <p>
            Refund agreement details are unavailable in this record. Verify your email and load
            request history before printing, or contact the resort for a closed booking.
          </p>
        )}
      </section>
      <section>
        <h2>Registered guests</h2>
        <p>
          {registration.registeredCount} of {registration.expectedCount} registered /{' '}
          {registration.complete ? 'Complete' : 'Incomplete'}
        </p>
        {registration.occupants?.length ? (
          <ul>
            {registration.occupants.map((guest) => (
              <li key={guest.id}>
                <strong>
                  {guest.firstName} {guest.lastName}
                </strong>{' '}
                / {guest.category}
                {guest.dateOfBirth ? ` / Born ${formatBookingDate(guest.dateOfBirth)}` : ''}
                {guest.email ? ` / ${guest.email}` : ''}
                {guest.phone ? ` / ${guest.phone}` : ''}
              </li>
            ))}
          </ul>
        ) : (
          <p>No guests registered yet.</p>
        )}
      </section>
      <section>
        <h2>Payment-proof history</h2>
        {submissions.length ? (
          <ul>
            {submissions.map((item) => (
              <li key={item.id}>
                <strong>
                  {formatMoney(item.amount)} / {item.status}
                </strong>
                <p>
                  {item.method?.replaceAll('_', ' ')} / Submitted{' '}
                  {formatManilaDateTime(item.submittedAt)}
                  {item.reviewedAt ? ` / Reviewed ${formatManilaDateTime(item.reviewedAt)}` : ''}
                </p>
                {item.externalReference ? (
                  <p>Transaction reference: {item.externalReference}</p>
                ) : null}
                {item.rejectionReason ? <p>Reason not approved: {item.rejectionReason}</p> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p>No payment-proof submissions recorded. Verified payment totals appear above.</p>
        )}
      </section>
      <footer className="receipt-footer">
        <strong>Booking record / not an official tax receipt</strong>
        <p>
          This document reflects the booking status and financial summary at the time of lookup.
          Pending payment proofs are not verified payments. Check guest self-service for the latest
          status. All times are in Asia/Manila.
        </p>
        <span>MuniMuni Resort / {reservation.bookingReference}</span>
      </footer>
    </article>
  )
}
