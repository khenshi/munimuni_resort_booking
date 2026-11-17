import { useEffect, useId, useState } from 'react'
import { formatMoney } from '../offers/utils/public-package'
import { listPackages } from '../../api/packages'
import { getPackageGallery } from '../offers/utils/package-gallery'
import { changeStatuses } from './booking-changes'
import {
  SavedBookingExtras,
  SavedBookingSchedule,
  SavedPricingEvidence,
} from './SavedBookingDetails'

const statusLabels = {
  CONFIRMED: 'Confirmed',
  CHECKED_IN: 'Checked in',
  CHECKED_OUT: 'Completed',
  CANCELLED: 'Cancelled',
}
const paymentLabels = {
  UNPAID: 'Payment outstanding',
  PARTIALLY_PAID: 'Partially paid',
  PAID: 'Paid in full',
  REFUNDED: 'Refunded',
}
const money = (value) => (value == null ? 'Unavailable' : formatMoney(value))

// Catalog photos are decorative; booking prices and details remain the saved snapshot.
function BookingPhoto({ package: savedPackage }) {
  const [catalogPackage, setCatalogPackage] = useState(null)
  const [failedUrls, setFailedUrls] = useState([])
  useEffect(() => {
    if (!savedPackage.id) return
    let active = true
    const load = async () => {
      try {
        let page = 1
        let pages = 1
        do {
          const result = await listPackages(undefined, page)
          if (!active) return
          const match = result.data?.find((item) => item.id === savedPackage.id)
          if (match) {
            setCatalogPackage(match)
            return
          }
          pages = result.pagination?.totalPages ?? 1
          page++
        } while (page <= pages && active)
      } catch {
        // An unavailable catalog must never block the guest's saved booking.
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [savedPackage.id])
  const source = catalogPackage ?? savedPackage
  const photo = getPackageGallery({ ...source, title: savedPackage.name }).find(
    (item) => !failedUrls.includes(item.url),
  )
  if (!photo) return null
  return (
    <img
      src={photo.url}
      alt={photo.altText}
      className="h-20 w-20 shrink-0 rounded-xl object-cover outline-1 -outline-offset-1 outline-black/10 sm:h-28 sm:w-40"
      onError={() => setFailedUrls((current) => [...current, photo.url])}
    />
  )
}

export default function ManageBookingOverview({
  reservation,
  onPayment,
  canPay,
  onGuests,
  needsGuestDetails,
}) {
  const [expanded, setExpanded] = useState(false)
  const detailsId = useId()
  const payment = reservation.paymentSummary
  const hasBalance = payment?.balanceDue != null && Number(payment.balanceDue) > 0
  return (
    <section
      id="booking-overview"
      className="min-w-0 rounded-[20px] border border-ink/10 bg-white p-5 sm:p-6"
      aria-label={reservation.bookingReference}
    >
      <header className="grid grid-cols-1 gap-3 sm:flex sm:items-start sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
          <BookingPhoto
            key={reservation.package.id ?? reservation.package.name}
            package={reservation.package}
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="m-0 font-body text-xl leading-snug sm:text-[22px] font-semibold tracking-[-.02em]">
                {reservation.package.name}
              </h2>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${reservation.status === 'CANCELLED' ? 'bg-ink/5 text-ink/65' : 'bg-cyan/10 text-ocean'}`}
              >
                {statusLabels[reservation.status] ?? reservation.status}
              </span>
            </div>
            <p className="mt-2 break-all text-xs text-ink/55">
              Booking reference · {reservation.bookingReference}
            </p>
          </div>
        </div>
        {payment?.state && (
          <span className="justify-self-start rounded-full bg-ink/[.035] px-3 py-1.5 text-xs text-ink/65">
            {paymentLabels[payment.state] ?? 'Payment status unavailable'}
          </span>
        )}
      </header>
      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-[13px] sm:grid-cols-3">
        <SavedBookingSchedule booking={reservation} />
        <div>
          <dt className="text-xs text-ink/60">Guests</dt>
          <dd className="mt-1 font-medium">
            {reservation.stay.guestCount} {reservation.stay.guestCount === 1 ? 'guest' : 'guests'}
          </dd>
        </div>
      </dl>
      <dl className="mt-5 grid gap-3 border-y border-ink/10 py-5 sm:grid-cols-3 sm:gap-4">
        <div className="flex items-center justify-between gap-3 sm:block">
          <dt className="text-xs text-ink/60">Package &amp; extras</dt>
          <dd className="text-lg font-semibold tabular-nums sm:mt-2 sm:text-xl">
            {money(reservation.pricing?.totalAmount)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 sm:block">
          <dt className="text-xs text-ink/60">Already paid</dt>
          <dd className="text-lg font-semibold tabular-nums sm:mt-2 sm:text-xl">
            {money(payment?.netPaidAmount)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 sm:block">
          <dt className="text-xs text-ink/60">Balance remaining</dt>
          <dd
            className={`text-lg font-semibold tabular-nums sm:mt-2 sm:text-xl ${hasBalance ? 'text-ocean' : ''}`}
          >
            {money(payment?.balanceDue)}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-ink/55">
        Your balance reflects verified payments, refunds and any recorded fees or adjustments.
      </p>
      {hasBalance && reservation.status === 'CONFIRMED' && (
        <p className="mt-2 text-sm leading-relaxed text-ink/70">
          Settle the remaining balance online or at the front desk before check-in.
        </p>
      )}
      {reservation.changeStatus && reservation.changeStatus !== 'NONE' && (
        <p role="status" className="mt-4 rounded-xl bg-cyan/[.06] p-3 text-sm text-ink">
          {changeStatuses[reservation.changeStatus] ??
            'Contact the resort about your booking request.'}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {hasBalance && reservation.status === 'CONFIRMED' && (
          <button
            type="button"
            className={canPay ? 'ui-button ui-button-primary' : 'ui-button ui-button-secondary'}
            onClick={onPayment}
          >
            {canPay ? 'Pay remaining balance' : 'View payment status'}
          </button>
        )}
        {needsGuestDetails && (
          <button type="button" className="ui-button ui-button-secondary" onClick={onGuests}>
            Add guest details
          </button>
        )}
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-xs font-medium text-ocean focus-visible:outline-2 focus-visible:outline-cyan"
          aria-label={expanded ? 'Collapse booking details' : 'Expand booking details'}
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? 'Hide booking details' : 'View booking details'}
          <span aria-hidden="true">{expanded ? '−' : '+'}</span>
        </button>
      </div>
      <div id={detailsId} hidden={!expanded} className="mt-4 border-t border-ink/10 pt-4">
        <h3 className="font-body text-sm font-semibold">Booking contact</h3>
        <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-ink/60">Name</dt>
            <dd className="mt-1">
              {reservation.contact.firstName} {reservation.contact.lastName}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink/60">Email</dt>
            <dd className="mt-1 break-all">{reservation.contact.email || 'Not provided'}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink/60">Phone</dt>
            <dd className="mt-1">{reservation.contact.phone || 'Not provided'}</dd>
          </div>
        </dl>
        <h3 className="mt-5 font-body text-sm font-semibold">Payment details</h3>
        <p className="mt-2 text-xs text-ink/60">
          Saved prices for your package and extras. Your current balance above also includes any
          recorded fees and adjustments.
        </p>
        <SavedBookingExtras booking={reservation} />
        <SavedPricingEvidence booking={reservation} />
        {reservation.specialRequests && (
          <div className="mt-4 border-t border-ink/10 pt-4">
            <h3 className="font-body text-sm font-semibold">Special requests</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm text-ink/70">
              {reservation.specialRequests}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
