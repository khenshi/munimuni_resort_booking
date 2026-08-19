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
    <div className="grid grid-cols-2 items-start gap-3 max-[900px]:grid-cols-1">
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
          required
        />
        {checkInValidationMessage ? <p className={errorClass}>{checkInValidationMessage}</p> : null}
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
        />
      </div>

      {availabilityMessage ? (
        <p className="col-span-full my-0.5 rounded-[10px] border border-[rgba(179,66,0,.32)] bg-[rgba(255,179,71,.14)] px-2.5 py-2 text-[13px] leading-[1.4] text-[rgba(97,41,0,.9)]">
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
          required
        />
        {guestValidationMessage ? <p className={errorClass}>{guestValidationMessage}</p> : null}
        {guestCapacityHint ? (
          <p className="text-xs leading-[1.35] text-ink/70">{guestCapacityHint}</p>
        ) : null}
      </div>

      <div className={`${fieldClass} col-span-full`}>
        <label className={labelClass} htmlFor="specialRequest">
          Special Request (Optional)
        </label>
        <textarea
          id="specialRequest"
          rows="3"
          className={inputClass}
          value={formData.specialRequest}
          onChange={(e) => onChange('specialRequest', e.target.value)}
          placeholder="Any setup requests, celebration notes, or reminders"
        />
      </div>
    </div>
  )
}
