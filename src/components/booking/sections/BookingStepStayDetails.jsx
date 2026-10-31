import GuestCounter from '../../shared/inputs/GuestCounter'
import { isValidISODate } from '../../../features/offers/utils/availability'
import OvernightAvailabilityCalendar from '../../packages/details/OvernightAvailabilityCalendar'

export default function BookingStepStayDetails({
  embedded = false,
  formData,
  minCheckInDate,
  checkInValidationMessage,
  guestValidationMessage,
  guestCapacityHint,
  maxAllowedGuests,
  onChange,
  availabilityMessage,
  selectedOffer,
  isCheckingAvailability,
  endDateError,
  guestInfoErrors,
  quoteInputError,
}) {
  const maxGuests = Number.isFinite(Number(maxAllowedGuests)) ? Number(maxAllowedGuests) : undefined
  const fieldClass = 'flex flex-col gap-1.5'
  const labelClass = 'text-[13px] font-semibold text-ink/75'
  const inputClass = 'ui-field text-[13px]'
  const errorClass = 'ui-field-error'
  const hasCompleteStay = Boolean(
    isValidISODate(formData.checkInDate) &&
    isValidISODate(formData.checkOutDate) &&
    formData.checkOutDate > formData.checkInDate,
  )
  const displayDate = (value) =>
    value
      ? new Intl.DateTimeFormat('en-PH', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          timeZone: 'Asia/Manila',
        }).format(new Date(`${value}T00:00:00+08:00`))
      : 'Select date'

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,.8fr)] items-start gap-x-6 gap-y-5 max-[720px]:grid-cols-1">
      {!embedded ? (
        <header className="col-span-full mb-1 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-[25px] text-ink">Dates & guests</h2>
          </div>
          {isCheckingAvailability ? (
            <span
              className="shrink-0 rounded-full border border-cyan/20 bg-cyan/[.08] px-3 py-1 text-xs font-semibold text-cyan"
              role="status"
            >
              Checking…
            </span>
          ) : null}
        </header>
      ) : null}

      <p className="col-span-full text-xs text-ink/60">
        <span className="text-red-700" aria-hidden="true">
          *
        </span>{' '}
        Required fields
      </p>

      <div className="col-span-full grid gap-2">
        <label className={labelClass} htmlFor="voucherCode">
          Voucher code <span className="font-normal text-ink/50">(optional)</span>
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            id="voucherCode"
            className={`${inputClass} min-w-0 flex-1 uppercase`}
            value={formData.voucherCode ?? ''}
            onChange={(event) => onChange('voucherCode', event.target.value)}
            placeholder="Enter voucher code"
            autoComplete="off"
            aria-invalid={Boolean(quoteInputError)}
            aria-describedby={quoteInputError ? 'voucherCode-error' : 'voucherCode-help'}
          />
          <span
            className="inline-flex min-h-11 items-center px-2 text-xs text-ink/60"
            id="voucherCode-help"
          >
            Price updates automatically
          </span>
        </div>
        {quoteInputError ? (
          <p className={errorClass} id="voucherCode-error" role="alert">
            {quoteInputError}
          </p>
        ) : null}
      </div>

      {/* Check-in Date */}
      <div className={fieldClass}>
        {selectedOffer?.type !== 'OVERNIGHT' ? (
          <label className={labelClass} htmlFor="checkInDate">
            Visit date{' '}
            <span className="text-red-700" aria-hidden="true">
              *
            </span>
          </label>
        ) : null}
        {selectedOffer?.type === 'OVERNIGHT' ? (
          <details
            id="booking-stay-dates"
            className="group/dates"
            open={
              !hasCompleteStay ||
              Boolean(
                checkInValidationMessage ||
                endDateError ||
                guestInfoErrors?.checkInDate ||
                guestInfoErrors?.checkOutDate,
              )
            }
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan [&::-webkit-details-marker]:hidden">
              <span className="flex-1">
                <span className="mb-1.5 block text-[13px] font-semibold text-ink/75">
                  Stay dates{' '}
                  <span className="text-red-700" aria-hidden="true">
                    *
                  </span>
                </span>
                <span className="ui-field flex items-center justify-between gap-3 text-[13px]">
                  <span>
                    {hasCompleteStay
                      ? `${displayDate(formData.checkInDate)} – ${displayDate(formData.checkOutDate)}`
                      : 'Select check-in and check-out'}
                  </span>
                  <span className="text-xs font-medium text-ocean">
                    <span className="group-open/dates:hidden">Edit</span>
                    <span className="hidden group-open/dates:inline">Done</span>
                  </span>
                </span>
              </span>
            </summary>
            <div className="mt-4">
              <OvernightAvailabilityCalendar
                checkInDate={formData.checkInDate}
                checkOutDate={formData.checkOutDate}
                onChange={({ checkInDate, checkOutDate }) => {
                  onChange('checkInDate', checkInDate)
                  onChange('checkOutDate', checkOutDate)
                  if (
                    checkOutDate > checkInDate &&
                    typeof window !== 'undefined' &&
                    window.requestAnimationFrame
                  ) {
                    window.requestAnimationFrame(() =>
                      document
                        .getElementById('booking-stay-dates')
                        ?.querySelector('summary')
                        ?.focus(),
                    )
                  }
                }}
              />
            </div>
          </details>
        ) : (
          <input
            id="checkInDate"
            type="date"
            className={inputClass}
            min={minCheckInDate}
            value={formData.checkInDate}
            onChange={(e) => onChange('checkInDate', e.target.value)}
            aria-invalid={Boolean(checkInValidationMessage || guestInfoErrors?.checkInDate)}
            aria-describedby={
              checkInValidationMessage || guestInfoErrors?.checkInDate
                ? 'checkInDate-error'
                : undefined
            }
            required
          />
        )}
        {selectedOffer?.type === 'OVERNIGHT' && (endDateError || guestInfoErrors?.checkOutDate) ? (
          <p className={errorClass} id="checkOutDate-error" role="alert">
            {endDateError || guestInfoErrors?.checkOutDate}
          </p>
        ) : null}
        {checkInValidationMessage || guestInfoErrors?.checkInDate ? (
          <p className={errorClass} id="checkInDate-error" role="alert">
            {checkInValidationMessage || guestInfoErrors?.checkInDate}
          </p>
        ) : null}
      </div>

      <div className="grid min-w-0 content-start gap-5">
        {/* Guests */}
        <div className={fieldClass}>
          <div className="flex items-center justify-between">
            <label className={labelClass} htmlFor="guests">
              Guests{' '}
              <span className="text-red-700" aria-hidden="true">
                *
              </span>
            </label>
            {maxGuests ? (
              <span className="text-xs font-medium text-ink/45">Max {maxGuests}</span>
            ) : null}
          </div>
          <GuestCounter
            id="guests"
            max={maxGuests}
            value={formData.guests}
            onChange={(value) => onChange('guests', value)}
            placeholder="Enter guest count"
            aria-invalid={Boolean(guestValidationMessage || guestInfoErrors?.guests)}
            aria-describedby={
              guestValidationMessage || guestInfoErrors?.guests
                ? 'guests-error'
                : guestCapacityHint
                  ? 'guests-hint'
                  : undefined
            }
            required
          />
          {guestValidationMessage || guestInfoErrors?.guests ? (
            <p className={errorClass} id="guests-error" role="alert">
              {guestValidationMessage || guestInfoErrors?.guests}
            </p>
          ) : null}
          {guestCapacityHint ? (
            <p className="text-xs leading-relaxed text-ink/60" id="guests-hint">
              {guestCapacityHint}
            </p>
          ) : null}
        </div>
        <details className="group/request" open={Boolean(guestInfoErrors?.specialRequest)}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-xs font-medium text-ocean focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan [&::-webkit-details-marker]:hidden">
            <span aria-hidden="true" className="group-open/request:hidden">
              +
            </span>
            <span aria-hidden="true" className="hidden group-open/request:inline">
              −
            </span>
            {formData.specialRequest ? 'Edit special request' : 'Add a special request'}{' '}
            <span className="font-normal text-ink/45">(optional)</span>
          </summary>
          <div className="mt-2 flex flex-col gap-1.5">
            <label className="sr-only" htmlFor="specialRequest">
              Special request
            </label>
            <textarea
              id="specialRequest"
              rows="3"
              maxLength={2000}
              className={`${inputClass} resize-y leading-relaxed`}
              value={formData.specialRequest}
              onChange={(e) => onChange('specialRequest', e.target.value)}
              placeholder="Any requests for your visit"
            />
            {guestInfoErrors?.specialRequest ? (
              <p className={errorClass} role="alert">
                {guestInfoErrors.specialRequest}
              </p>
            ) : null}
          </div>
        </details>
      </div>

      {/* Availability warning if unavailable (at bottom to avoid shifting fields) */}
      {availabilityMessage ? (
        <div
          className="col-span-full rounded-[12px] border border-amber-500/30 bg-amber-50/70 p-3.5 text-xs leading-[1.5] text-amber-900"
          role="alert"
        >
          {availabilityMessage}
        </div>
      ) : null}
    </div>
  )
}
