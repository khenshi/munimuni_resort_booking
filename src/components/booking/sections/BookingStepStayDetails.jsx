export default function BookingStepStayDetails({
  selectedOffer,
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
  const labelClass = 'text-[13px] text-ink/80'
  const inputClass =
    'box-border w-full rounded-[10px] border border-ink/20 bg-white px-3 py-2.5 text-ink'
  const errorClass = 'text-xs leading-[1.35] text-[rgba(179,66,0,.92)]'

  return (
    <div className="grid grid-cols-2 items-start gap-3 max-[900px]:grid-cols-1">
      <div className={`${fieldClass} col-span-full`}>
        <label className={labelClass}>Selected Offer</label>
        <div className="flex items-center gap-3.5 rounded-[10px] border border-cyan/40 bg-cyan/10 px-3 py-2.5 max-[900px]:flex-col max-[900px]:items-start">
          {selectedOffer.imageUrl ? (
            <img
              className="aspect-4/3 w-40 shrink-0 basis-40 rounded-[10px] border border-ink/15 object-cover max-[900px]:w-full max-[900px]:max-w-[260px] max-[900px]:basis-auto"
              src={selectedOffer.imageUrl}
              alt={`${selectedOffer.title} preview`}
            />
          ) : null}
          <div className="grid gap-1 [&_strong]:text-ink">
            <span className="text-sm text-ink/75">
              <strong>Name:</strong> {selectedOffer.title}
            </span>
            <span className="text-sm text-ink/75">
              <strong>Price:</strong> {selectedOffer.priceInfo}
            </span>
            <span className="text-sm text-ink/75">
              <strong>Number of Pax:</strong> {selectedOffer.paxLabel || 'Not specified'}
            </span>
          </div>
        </div>
      </div>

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
