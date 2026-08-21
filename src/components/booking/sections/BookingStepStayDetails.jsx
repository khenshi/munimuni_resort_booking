export default function BookingStepStayDetails({
  formData,
  minCheckInDate,
  checkInValidationMessage,
  guestValidationMessage,
  guestCapacityHint,
  maxAllowedGuests,
  onChange,
  availabilityMessage,
}) {
  const maxGuests = Number.isFinite(Number(maxAllowedGuests)) ? Number(maxAllowedGuests) : undefined
  const fieldClass = 'grid gap-1.5'
  const labelClass = 'ui-label'
  const inputClass = 'ui-field'
  const errorClass = 'ui-field-error'

  return (
    <div className="grid grid-cols-2 items-start gap-x-4 gap-y-4 max-[720px]:grid-cols-1">
      <header className="col-span-full mb-1">
        <h2 className="mt-1.5 font-display text-[26px] text-ink">When are you visiting?</h2>
        <p className="mt-1 text-sm leading-[1.6] text-ink/60">
          Confirm your dates and group size before adding guest information.
        </p>
      </header>

      <div className={fieldClass}>
        <label className={labelClass} htmlFor="checkInDate">
          Check-in / Visit Date
        </label>
        <input
          id="checkInDate"
          type="date"
          className={inputClass}
          min={minCheckInDate}
          value={formData.checkInDate}
          onChange={(e) => onChange('checkInDate', e.target.value)}
          aria-invalid={Boolean(checkInValidationMessage)}
          aria-describedby={checkInValidationMessage ? 'checkInDate-error' : undefined}
          required
        />
        {checkInValidationMessage ? (
          <p className={errorClass} id="checkInDate-error" role="alert">
            {checkInValidationMessage}
          </p>
        ) : null}
      </div>

      <div className={fieldClass}>
        <label className={labelClass} htmlFor="checkOutDate">
          Check-out Date
        </label>
        <input
          id="checkOutDate"
          type="date"
          className={inputClass}
          value={formData.checkOutDate}
          readOnly
          aria-readonly="true"
        />
        <p className="text-[11px] leading-[1.35] text-ink/50">Calculated automatically</p>
      </div>

      {availabilityMessage ? (
        <p
          className="col-span-full my-0.5 rounded-[10px] border border-[rgba(179,66,0,.32)] bg-[rgba(255,179,71,.14)] px-2.5 py-2 text-[13px] leading-[1.4] text-[rgba(97,41,0,.9)]"
          role="alert"
        >
          {availabilityMessage}
        </p>
      ) : null}

      <div className={fieldClass}>
        <label className={labelClass} htmlFor="guests">
          Number of Guests
        </label>
        <input
          id="guests"
          type="number"
          className={inputClass}
          min="1"
          max={maxGuests}
          value={formData.guests}
          onChange={(e) => onChange('guests', e.target.value)}
          placeholder="Enter guest count"
          aria-invalid={Boolean(guestValidationMessage)}
          aria-describedby={
            guestValidationMessage ? 'guests-error' : guestCapacityHint ? 'guests-hint' : undefined
          }
          required
        />
        {guestValidationMessage ? (
          <p className={errorClass} id="guests-error" role="alert">
            {guestValidationMessage}
          </p>
        ) : null}
        {guestCapacityHint ? (
          <p className="text-xs leading-[1.35] text-ink/60" id="guests-hint">
            {guestCapacityHint}
          </p>
        ) : null}
      </div>

      <div className={`${fieldClass} col-span-full`}>
        <label className={labelClass} htmlFor="specialRequest">
          Special request <span className="font-normal text-ink/45">(optional)</span>
        </label>
        <textarea
          id="specialRequest"
          rows="3"
          className={`${inputClass} resize-y`}
          value={formData.specialRequest}
          onChange={(e) => onChange('specialRequest', e.target.value)}
          placeholder="Any setup requests, celebration notes, or reminders"
        />
      </div>
    </div>
  )
}
