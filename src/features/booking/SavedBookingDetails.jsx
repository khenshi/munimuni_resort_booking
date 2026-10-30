import { formatMoney } from '../offers/utils/public-package'
import { formatBookingDate, formatManilaDateTime } from './format'
import VoucherPricingEvidence from './VoucherPricingEvidence'

const pricingLabels = {
  FLAT: 'Flat fee',
  PER_GUEST: 'Per guest',
  PER_NIGHT: 'Per night',
  PER_QUANTITY: 'Per quantity',
}

function savedScheduleValue(timestamp, date, clock) {
  if (timestamp) return formatManilaDateTime(timestamp)
  if (!date) return clock || null
  return `${formatBookingDate(date)}${clock ? ` · ${clock}` : ''}`
}

/** Use the saved schedule, never reinterpret an extra's effect or current settings. */
export function SavedBookingSchedule({ booking }) {
  const isOvernight = booking.package?.type === 'OVERNIGHT'
  const schedule = booking.schedule
  const arrival = savedScheduleValue(
    schedule?.scheduledCheckInAt,
    booking.stay?.startDate,
    schedule?.checkInTime,
  )
  const departure = savedScheduleValue(
    schedule?.scheduledCheckOutAt,
    isOvernight ? booking.stay?.endDate : booking.stay?.startDate,
    schedule?.checkOutTime,
  )
  const hasDeparture = schedule?.scheduledCheckOutAt || schedule?.checkOutTime || isOvernight
  return (
    <>
      {arrival ? (
        <div>
          <dt className="text-ink/65">{isOvernight ? 'Check-in' : 'Visit arrival'}</dt>
          <dd className="mt-1 font-semibold text-ink">
            {arrival}
            {schedule ? (
              <span className="mt-1 block text-xs font-normal text-ink/65">Manila time</span>
            ) : null}
          </dd>
        </div>
      ) : null}
      {hasDeparture && departure ? (
        <div>
          <dt className="text-ink/65">{isOvernight ? 'Check-out' : 'Visit departure'}</dt>
          <dd className="mt-1 font-semibold text-ink">
            {departure}
            {schedule ? (
              <span className="mt-1 block text-xs font-normal text-ink/65">Manila time</span>
            ) : null}
          </dd>
        </div>
      ) : null}
    </>
  )
}

/** Snapshot prices and quantities are rendered unchanged; no live catalog is consulted. */
export function SavedBookingExtras({ booking, title = 'Saved extras' }) {
  if (!Array.isArray(booking.extras)) return null
  return (
    <div className="mt-5 border-t border-ink/10 pt-5">
      <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
      {booking.extras.length ? (
        <ul className="mt-3 grid gap-3">
          {booking.extras.map((extra) => (
            <li className="flex items-start justify-between gap-4 text-sm" key={extra.id}>
              <div className="min-w-0">
                <p className="font-medium break-words text-ink">{extra.name}</p>
                <p className="mt-1 text-ink/65">
                  {pricingLabels[extra.pricingMode] || 'Saved price'} · {extra.quantity} ×{' '}
                  {formatMoney(extra.unitPrice)}
                </p>
              </div>
              <span className="shrink-0 font-semibold text-ink">{formatMoney(extra.subtotal)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-[13px] text-ink/65">No extras selected.</p>
      )}
      {booking.pricing?.extrasSubtotal !== undefined && booking.pricing.extrasSubtotal !== null ? (
        <dl className="mt-4 flex justify-between gap-4 border-t border-ink/10 pt-3 text-sm">
          <dt className="text-ink/65">Extras subtotal</dt>
          <dd className="font-semibold text-ink">{formatMoney(booking.pricing.extrasSubtotal)}</dd>
        </dl>
      ) : null}
    </div>
  )
}

export function SavedPricingEvidence({ booking }) {
  const pricing = booking?.pricing
  if (!pricing) return null
  return (
    <>
      <dl className="mt-4 grid gap-2 border-t border-ink/10 pt-3 text-sm">
        {pricing.packageSubtotal != null ? (
          <div className="flex justify-between gap-4">
            <dt className="text-ink/65">Package subtotal</dt>
            <dd className="font-semibold text-ink">{formatMoney(pricing.packageSubtotal)}</dd>
          </div>
        ) : null}
        {pricing.entranceSubtotal != null ? (
          <div className="flex justify-between gap-4">
            <dt className="text-ink/65">Entrance subtotal</dt>
            <dd className="font-semibold text-ink">{formatMoney(pricing.entranceSubtotal)}</dd>
          </div>
        ) : null}
        {pricing.extrasSubtotal != null ? (
          <div className="flex justify-between gap-4">
            <dt className="text-ink/65">Extras subtotal</dt>
            <dd className="font-semibold text-ink">{formatMoney(pricing.extrasSubtotal)}</dd>
          </div>
        ) : null}
        {pricing.totalAmount != null ? (
          <div className="flex justify-between gap-4">
            <dt className="text-ink/65">Final total</dt>
            <dd className="font-semibold text-ink">{formatMoney(pricing.totalAmount)}</dd>
          </div>
        ) : null}
      </dl>
      <VoucherPricingEvidence pricing={pricing} />
    </>
  )
}
