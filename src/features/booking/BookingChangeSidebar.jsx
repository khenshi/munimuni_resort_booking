import { useId, useState } from 'react'
import { bookingPanelClass } from '../../components/booking/layout/booking-styles'
import { formatBookingDate } from './format'
import { formatMoney } from '../offers/utils/public-package'
import BookingChangePaymentSummary from './BookingChangePaymentSummary'
import { isValidISODate } from '../offers/utils/availability'

export default function BookingChangeSidebar({
  reservation,
  draft,
  packageType,
  packageName,
  preview,
  estimate,
  isReviewing = false,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const contentId = useId()
  const isUpdating = isReviewing || estimate?.status === 'loading'
  const pricing = preview ?? estimate?.data
  const revisedTotal = pricing?.feeQuote?.revisedPayable
  const currentTotal = reservation.pricing?.totalAmount
  const estimateHeading = isUpdating
    ? 'Updating…'
    : estimate?.status === 'unchanged'
      ? 'No price changes yet'
      : estimate?.status === 'incomplete'
        ? 'Complete your selections'
        : estimate?.status === 'expired'
          ? 'Refresh your estimate'
          : estimate?.status === 'error'
            ? 'Couldn’t update estimate'
            : 'Ready when you are'
  const row = (label, value) => (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-xs text-ink/60">{label}</dt>
      <dd className="m-0 text-right text-[13px] font-medium text-ink">{value}</dd>
    </div>
  )
  const date = (value) => (isValidISODate(value) ? formatBookingDate(value) : 'Select date')
  return (
    <aside className={bookingPanelClass} aria-label="Booking change summary">
      <button
        type="button"
        className="hidden min-h-[76px] w-full cursor-pointer items-center justify-between gap-4 border-0 bg-white px-5 py-4 max-[980px]:flex"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className="text-left">
          <span className="block text-xs text-ink/60">Estimated new total</span>
          <span className="mt-1 block text-lg font-semibold text-ink">
            {revisedTotal ? formatMoney(revisedTotal) : estimateHeading}
          </span>
        </span>
        <span className="text-xs text-ocean">{isOpen ? 'Hide summary −' : 'View summary +'}</span>
      </button>
      <div
        id={contentId}
        className={`px-5 pt-[22px] pb-[18px] max-[980px]:border-t max-[980px]:border-ink/12 ${isOpen ? 'block' : 'block max-[980px]:hidden'}`}
      >
        <header className="pb-5" aria-live="polite" aria-busy={!preview && isUpdating}>
          <h2 className="m-0 font-body text-xs font-medium text-ink/60">
            {preview ? 'New booking total' : 'Estimated new total'}
          </h2>
          <p
            className={`${revisedTotal ? 'text-[30px]' : 'text-xl'} mt-2 leading-tight font-semibold tracking-[-.02em] text-ink`}
          >
            {revisedTotal ? formatMoney(revisedTotal) : estimateHeading}
          </p>
          {pricing ? (
            <>
              <p className="mt-2 text-xs leading-relaxed text-ink/60">
                Includes the change fee. Subject to staff approval.
              </p>
              <BookingChangePaymentSummary pricing={pricing} />
            </>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-ink/60">
              {estimate?.status === 'unchanged'
                ? 'Change your dates, package, guests, voucher or extras to see an updated estimate.'
                : estimate?.error ||
                  (isUpdating
                    ? 'Checking pricing and availability for your selections…'
                    : estimate?.status === 'expired'
                      ? 'Refresh to see the latest price for your changes.'
                      : 'Choose valid dates, guests and extras to see your updated price.')}
            </p>
          )}
          {!pricing && ['error', 'expired'].includes(estimate?.status) && estimate.canRetry && (
            <button
              type="button"
              className="ui-button ui-button-secondary mt-3"
              onClick={estimate.retry}
            >
              {estimate?.status === 'expired' ? 'Refresh estimate' : 'Try again'}
            </button>
          )}
          {currentTotal != null && (
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-ink/10 pt-3 text-xs text-ink/55">
              <span>Current booking total</span>
              <span>{formatMoney(currentTotal)}</span>
            </div>
          )}
        </header>
        <section className="border-t border-ink/10 py-4">
          <h3 className="font-body text-sm font-medium">Your proposed stay</h3>
          <p className="mt-3 text-sm font-semibold">{packageName}</p>
          <dl className="mt-4 grid gap-3">
            {row(packageType === 'OVERNIGHT' ? 'Check-in' : 'Visit date', date(draft.startDate))}
            {packageType === 'OVERNIGHT' && row('Check-out', date(draft.endDate))}
            {row(
              'Guests',
              `${draft.guestCount || '—'} ${draft.guestCount === '1' ? 'guest' : 'guests'}`,
            )}
            {row('Extras selected', draft.selectedExtras.length)}
          </dl>
        </section>
        <section className="border-t border-ink/10 py-4">
          <h3 className="font-body text-sm font-medium">Booking reference</h3>
          <p className="mt-2 break-all text-xs text-ink/60">{reservation.bookingReference}</p>
        </section>
        <p className="border-t border-ink/10 pt-4 text-xs leading-relaxed text-ink/60">
          Your booking stays unchanged until the resort approves your request. Submitting changes
          does not take a payment.
        </p>
      </div>
    </aside>
  )
}
