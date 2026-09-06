export default function BookingStepGuestInfo({ formData, guestInfoErrors, onChange }) {
  const fieldClass = 'grid gap-1.5'
  const labelClass = 'ui-label'
  const inputClass = 'ui-field'
  const errorClass = 'ui-field-error'

  return (
    <div className="grid grid-cols-2 items-start gap-x-4 gap-y-4 max-[720px]:grid-cols-1">
      <header className="col-span-full mb-1">
        <h2 className="mt-1.5 font-display text-[26px] text-ink">Who should we expect?</h2>
        <p className="mt-1 text-sm leading-[1.6] text-ink/60">
          Enter the primary guest’s contact information for reservation updates.
        </p>
      </header>

      <div className={fieldClass}>
        <label className={labelClass} htmlFor="firstName">
          First Name
        </label>
        <input
          id="firstName"
          type="text"
          className={inputClass}
          autoComplete="given-name"
          value={formData.firstName}
          onChange={(e) => onChange('firstName', e.target.value)}
          aria-invalid={Boolean(guestInfoErrors?.firstName)}
          aria-describedby={guestInfoErrors?.firstName ? 'firstName-error' : undefined}
          required
        />
        {guestInfoErrors?.firstName ? (
          <p className={errorClass} id="firstName-error" role="alert">
            {guestInfoErrors.firstName}
          </p>
        ) : null}
      </div>

      <div className={fieldClass}>
        <label className={labelClass} htmlFor="lastName">
          Last Name
        </label>
        <input
          id="lastName"
          type="text"
          className={inputClass}
          autoComplete="family-name"
          value={formData.lastName}
          onChange={(e) => onChange('lastName', e.target.value)}
          aria-invalid={Boolean(guestInfoErrors?.lastName)}
          aria-describedby={guestInfoErrors?.lastName ? 'lastName-error' : undefined}
          required
        />
        {guestInfoErrors?.lastName ? (
          <p className={errorClass} id="lastName-error" role="alert">
            {guestInfoErrors.lastName}
          </p>
        ) : null}
      </div>

      <div className={fieldClass}>
        <label className={labelClass} htmlFor="phone">
          Mobile Number
        </label>
        <input
          id="phone"
          type="tel"
          className={inputClass}
          inputMode="tel"
          autoComplete="tel"
          maxLength={13}
          minLength={11}
          pattern="(09[0-9]{9}|\+639[0-9]{9})"
          title="Use 11 digits (09XXXXXXXXX) or +639XXXXXXXXX."
          value={formData.phone}
          onChange={(e) => onChange('phone', e.target.value)}
          placeholder="09XXXXXXXXX"
          aria-invalid={Boolean(guestInfoErrors?.phone)}
          aria-describedby={guestInfoErrors?.phone ? 'phone-error' : 'phone-hint'}
          required
        />
        {guestInfoErrors?.phone ? (
          <p className={errorClass} id="phone-error" role="alert">
            {guestInfoErrors.phone}
          </p>
        ) : null}
        <p className="text-xs leading-[1.35] text-ink/60" id="phone-hint">
          Enter a valid Philippine mobile number so the resort can reach you about this booking.
        </p>
      </div>

      <div className={fieldClass}>
        <label className={labelClass} htmlFor="email">
          Email Address
        </label>
        <input
          id="email"
          type="email"
          className={inputClass}
          autoComplete="email"
          value={formData.email}
          onChange={(e) => onChange('email', e.target.value)}
          aria-invalid={Boolean(guestInfoErrors?.email)}
          aria-describedby={guestInfoErrors?.email ? 'email-error' : undefined}
          required
        />
        {guestInfoErrors?.email ? (
          <p className={errorClass} id="email-error" role="alert">
            {guestInfoErrors.email}
          </p>
        ) : null}
      </div>

      <div className={`${fieldClass} col-span-full`}>
        <label className={labelClass} htmlFor="address">
          Address <span className="font-normal text-ink/45">(optional)</span>
        </label>
        <input
          id="address"
          type="text"
          className={inputClass}
          autoComplete="street-address"
          value={formData.address}
          onChange={(e) => onChange('address', e.target.value)}
        />
      </div>
    </div>
  )
}
