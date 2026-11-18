import { PHILIPPINE_NATIONAL_PHONE_PATTERN } from '../utils/booking-form-utils'

export default function BookingStepGuestInfo({
  formData,
  guestInfoErrors,
  onChange,
  embedded = false,
  showAddress = true,
}) {
  const fieldClass = 'flex flex-col gap-1.5'
  const labelClass = 'text-[13px] font-semibold text-ink/75'
  const inputClass = 'ui-field text-[13px]'
  const errorClass = 'ui-field-error'

  return (
    <div className="grid grid-cols-2 items-start gap-x-5 gap-y-4.5 max-[720px]:grid-cols-1">
      {!embedded ? (
        <header className="col-span-full mb-1">
          <h2 className="font-display text-[25px] text-ink">Guest details</h2>
          <p className="mt-1 text-sm leading-[1.6] text-ink/60">
            Contact information for your booking.
          </p>
        </header>
      ) : null}

      {/* First Name */}
      <div className={fieldClass}>
        <label className={labelClass} htmlFor="firstName">
          First Name{' '}
          <span className="text-red-700" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="firstName"
          type="text"
          className={inputClass}
          autoComplete="given-name"
          maxLength={100}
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

      {/* Last Name */}
      <div className={fieldClass}>
        <label className={labelClass} htmlFor="lastName">
          Last Name{' '}
          <span className="text-red-700" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="lastName"
          type="text"
          className={inputClass}
          autoComplete="family-name"
          maxLength={100}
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

      {/* Phone number */}
      <div className={fieldClass}>
        <label className={labelClass} htmlFor="phone">
          Phone number{' '}
          <span className="text-red-700" aria-hidden="true">
            *
          </span>
        </label>
        <div className="relative">
          <span
            className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[13px] font-medium text-ink/75"
            aria-hidden="true"
          >
            +63
          </span>
          <input
            id="phone"
            type="tel"
            className={`${inputClass} pl-14`}
            inputMode="numeric"
            autoComplete="tel-national"
            pattern={PHILIPPINE_NATIONAL_PHONE_PATTERN}
            value={formData.phone.startsWith('+63') ? formData.phone.slice(3) : formData.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            onPaste={(event) => {
              event.preventDefault()
              onChange('phone', event.clipboardData.getData('text'))
            }}
            placeholder="9171234567"
            aria-invalid={Boolean(guestInfoErrors?.phone)}
            aria-describedby={guestInfoErrors?.phone ? 'phone-error phone-help' : 'phone-help'}
            required
          />
        </div>
        <p className="text-xs text-ink/55" id="phone-help">
          After +63, enter 10 digits for mobile or 9 for landline, without the leading 0.
        </p>
        {guestInfoErrors?.phone ? (
          <p className={errorClass} id="phone-error" role="alert">
            {guestInfoErrors.phone}
          </p>
        ) : null}
      </div>

      {/* Email Address */}
      <div className={fieldClass}>
        <label className={labelClass} htmlFor="email">
          Email Address{' '}
          <span className="text-red-700" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="email"
          type="email"
          className={inputClass}
          autoComplete="email"
          maxLength={320}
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

      {/* Address */}
      {showAddress && (
        <div className={`${fieldClass} col-span-full`}>
          <label className={labelClass} htmlFor="address">
            Address
          </label>
          <input
            id="address"
            type="text"
            className={inputClass}
            autoComplete="street-address"
            value={formData.address}
            onChange={(e) => onChange('address', e.target.value)}
            placeholder="City, Province or complete address"
          />
        </div>
      )}
    </div>
  )
}
