export default function BookingStepGuestInfo({ formData, guestInfoErrors, onChange }) {
  const fieldClass = 'grid gap-1.5'
  const labelClass = 'ui-label'
  const inputClass = 'ui-field'
  const errorClass = 'ui-field-error'

  return (
    <div className="grid grid-cols-2 items-start gap-3 max-[900px]:grid-cols-1">
      <div className={fieldClass}>
        <label className={labelClass} htmlFor="firstName">
          First Name
        </label>
        <input
          id="firstName"
          type="text"
          className={inputClass}
          value={formData.firstName}
          onChange={(e) => onChange('firstName', e.target.value)}
          required
        />
        {guestInfoErrors?.firstName ? (
          <p className={errorClass}>{guestInfoErrors.firstName}</p>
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
          value={formData.lastName}
          onChange={(e) => onChange('lastName', e.target.value)}
          required
        />
        {guestInfoErrors?.lastName ? (
          <p className={errorClass}>{guestInfoErrors.lastName}</p>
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
          inputMode="numeric"
          maxLength={13}
          value={formData.phone}
          onChange={(e) => onChange('phone', e.target.value)}
          placeholder="09XXXXXXXXX"
          required
        />
        {guestInfoErrors?.phone ? <p className={errorClass}>{guestInfoErrors.phone}</p> : null}
      </div>

      <div className={fieldClass}>
        <label className={labelClass} htmlFor="email">
          Email Address
        </label>
        <input
          id="email"
          type="email"
          className={inputClass}
          value={formData.email}
          onChange={(e) => onChange('email', e.target.value)}
          required
        />
        {guestInfoErrors?.email ? <p className={errorClass}>{guestInfoErrors.email}</p> : null}
      </div>

      <div className={`${fieldClass} col-span-full`}>
        <label className={labelClass} htmlFor="address">
          Address (Optional)
        </label>
        <input
          id="address"
          type="text"
          className={inputClass}
          value={formData.address}
          onChange={(e) => onChange('address', e.target.value)}
        />
      </div>
    </div>
  )
}
