import { addDaysToISODate } from '../../packages/packages-list-page'
import OvernightAvailabilityCalendar from '../../packages/details/OvernightAvailabilityCalendar'

export default function BookingStepStayDetails({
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
}) {
  const maxGuests = Number.isFinite(Number(maxAllowedGuests)) ? Number(maxAllowedGuests) : undefined
  const fieldClass = 'flex flex-col gap-1.5'
  const labelClass = 'text-[13px] font-semibold text-ink/75'
  const inputClass = 'ui-field rounded-[12px]'
  const errorClass = 'ui-field-error'

  return (
    <div className="grid grid-cols-2 items-start gap-x-5 gap-y-4.5 max-[720px]:grid-cols-1">
      <header className="col-span-full mb-1 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-[26px] text-ink">When are you visiting?</h2>
          <p className="mt-1 text-sm leading-[1.6] text-ink/60">
            Confirm your dates and group size before adding guest information.
          </p>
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

      {/* Check-in Date */}
      <div className={fieldClass}>
        <label className={labelClass} htmlFor="checkInDate">
          Check-in / Visit Date
        </label>
        {selectedOffer?.type === 'OVERNIGHT' ? (
          <OvernightAvailabilityCalendar
            packageSlug={selectedOffer.slug}
            checkInDate={formData.checkInDate}
            checkOutDate={formData.checkOutDate}
            guestCount={formData.guests}
            onChange={(value) => onChange('checkInDate', value)}
          />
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
        {checkInValidationMessage || guestInfoErrors?.checkInDate ? (
          <p className={errorClass} id="checkInDate-error" role="alert">
            {checkInValidationMessage || guestInfoErrors?.checkInDate}
          </p>
        ) : null}
      </div>

      {/* Check-out Date (if overnight) */}
      {selectedOffer?.type === 'OVERNIGHT' ? (
        <div className={fieldClass}>
          <label className={labelClass} htmlFor="checkOutDate">
            Check-out Date
          </label>
          <input
            id="checkOutDate"
            type="date"
            className={inputClass}
            value={formData.checkOutDate}
            min={addDaysToISODate(formData.checkInDate, 1)}
            onChange={(e) => onChange('checkOutDate', e.target.value)}
            aria-invalid={Boolean(endDateError || guestInfoErrors?.checkOutDate)}
            aria-describedby={
              endDateError || guestInfoErrors?.checkOutDate ? 'checkOutDate-error' : undefined
            }
          />
          {endDateError || guestInfoErrors?.checkOutDate ? (
            <p className={errorClass} id="checkOutDate-error" role="alert">
              {endDateError || guestInfoErrors?.checkOutDate}
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Number of Guests */}
      <div className={fieldClass}>
        <div className="flex items-center justify-between">
          <label className={labelClass} htmlFor="guests">
            Number of Guests
          </label>
          {maxGuests ? (
            <span className="text-xs font-medium text-ink/45">Max {maxGuests}</span>
          ) : null}
        </div>
        <input
          id="guests"
          type="number"
          className={inputClass}
          min="1"
          max={maxGuests}
          value={formData.guests}
          onChange={(e) => onChange('guests', e.target.value)}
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
          <p className="text-xs leading-[1.35] text-ink/60" id="guests-hint">
            {guestCapacityHint}
          </p>
        ) : null}
      </div>

      {/* Special Request */}
      <div className={`${fieldClass} col-span-full`}>
        <label className={labelClass} htmlFor="specialRequest">
          Special request <span className="font-normal text-ink/45">(optional)</span>
        </label>
        <textarea
          id="specialRequest"
          rows="3"
          className={`${inputClass} resize-y leading-[1.6]`}
          value={formData.specialRequest}
          onChange={(e) => onChange('specialRequest', e.target.value)}
          placeholder="Any setup requests, celebration notes, or reminders"
        />
        {guestInfoErrors?.specialRequest ? (
          <p className={errorClass} role="alert">
            {guestInfoErrors.specialRequest}
          </p>
        ) : null}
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
