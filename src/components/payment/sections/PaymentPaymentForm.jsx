import { useState } from 'react'

export default function PaymentPaymentForm({
  checkoutMode,
  paymentOption,
  setPaymentOption,
  paymentMethod,
  setPaymentMethod,
  paymentAmount,
  remainingBalanceAfterPayment,
  errorMessage: externalErrorMessage,
  isProcessing,
  onSubmit,
  formatCurrency,
}) {
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: '',
  })
  const [localErrors, setLocalErrors] = useState({})
  const fieldGroupClass = 'mt-5'
  const labelClass = 'ui-label mb-1.5 block'
  const inputClass = 'ui-field'
  const errorTextClass = 'ui-field-error mt-1.5 block'

  const handleCardChange = (e) => {
    let { name, value } = e.target

    // simple formatting
    if (name === 'number') {
      value = value
        .replace(/\D/g, '')
        .replace(/(\d{4})(?=\d)/g, '$1 ')
        .trim()
        .substring(0, 19)
    } else if (name === 'expiry') {
      value = value
        .replace(/\D/g, '')
        .replace(/(\d{2})(\d{0,2})/, '$1/$2')
        .substring(0, 5)
    } else if (name === 'cvv') {
      value = value.replace(/\D/g, '').substring(0, 3)
    } else if (name === 'name') {
      value = value.replace(/[^a-zA-Z ]/g, '')
    }

    setCardDetails((prev) => ({ ...prev, [name]: value }))
    // clear errors when user types
    if (localErrors[name]) {
      setLocalErrors((prev) => ({ ...prev, [name]: null }))
    }
  }

  const validateAndSubmit = () => {
    if (paymentMethod === 'QR Ph') return onSubmit()

    const errors = {}
    // basic format checks
    if (!cardDetails.name.trim()) errors.name = 'Required'
    if (cardDetails.number.replace(/\s/g, '').length < 13) errors.number = 'Invalid Card'

    // simple expiry/invalid date check
    if (!/^\d{2}\/\d{2}$/.test(cardDetails.expiry)) {
      errors.expiry = 'Invalid (MM/YY)'
    } else {
      const [m, y] = cardDetails.expiry.split('/').map(Number)
      if (m < 1 || m > 12) {
        errors.expiry = 'Invalid Month'
      } else {
        const now = new Date()
        const currentMonth = now.getMonth() + 1
        const currentYear = Number(now.getFullYear().toString().slice(-2))

        if (y < currentYear || (y === currentYear && m < currentMonth)) {
          errors.expiry = 'Expired Card'
        }
      }
    }

    // cvv length check
    if (cardDetails.cvv.length < 3) errors.cvv = 'Invalid CVV'

    if (Object.keys(errors).length > 0) {
      setLocalErrors(errors)
      return
    }

    onSubmit(cardDetails)
  }

  return (
    <section
      className="ui-surface min-w-0 p-6 max-[560px]:p-4"
      aria-labelledby="payment-details-heading"
    >
      <header className="border-b border-ink/10 pb-5">
        <p className="ui-eyebrow">Final Step</p>
        <h2 className="mt-1.5 font-display text-[28px] text-ink" id="payment-details-heading">
          Payment details
        </h2>
        <p className="mt-1 text-sm leading-[1.6] text-ink/60">
          Choose how much to pay today, then select your preferred payment method.
        </p>
      </header>

      {checkoutMode === 'new' ? (
        <fieldset className={`${fieldGroupClass} border-0 p-0`}>
          <legend className={labelClass}>Payment amount</legend>
          <div className="grid grid-cols-2 gap-3 max-[620px]:grid-cols-1">
            <label
              className={`flex cursor-pointer items-center gap-3 rounded-[12px] border px-3.5 py-3 text-sm font-semibold transition-colors ${
                paymentOption === 'full'
                  ? 'border-cyan/45 bg-cyan/[.08] text-ink'
                  : 'border-ink/15 bg-white text-ink/70 hover:border-cyan/25'
              }`}
            >
              <input
                className="accent-cyan"
                type="radio"
                name="paymentType"
                value="full"
                checked={paymentOption === 'full'}
                onChange={(event) => setPaymentOption(event.target.value)}
              />
              Full payment
            </label>
            <label
              className={`flex cursor-pointer items-center gap-3 rounded-[12px] border px-3.5 py-3 text-sm font-semibold transition-colors ${
                paymentOption === 'downpayment'
                  ? 'border-cyan/45 bg-cyan/[.08] text-ink'
                  : 'border-ink/15 bg-white text-ink/70 hover:border-cyan/25'
              }`}
            >
              <input
                className="accent-cyan"
                type="radio"
                name="paymentType"
                value="downpayment"
                checked={paymentOption === 'downpayment'}
                onChange={(event) => setPaymentOption(event.target.value)}
              />
              50% downpayment
            </label>
          </div>
        </fieldset>
      ) : (
        <div className={fieldGroupClass}>
          <p className={labelClass}>Payment amount</p>
          <p className="text-ink-soft">Balance Payment (Remaining amount only)</p>
        </div>
      )}

      <div className={fieldGroupClass}>
        <label className={labelClass} htmlFor="payment-method">
          Payment Method
        </label>
        <select
          id="payment-method"
          className="ui-field"
          value={paymentMethod}
          onChange={(event) => {
            setPaymentMethod(event.target.value)
            setLocalErrors({})
          }}
        >
          <option value="Credit Card">Credit Card</option>
          <option value="Debit Card">Debit Card</option>
          <option value="QR Ph">QR Ph</option>
        </select>
      </div>

      {(paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') && (
        <div className="mt-5 flex flex-col gap-4 border-t border-ink/10 pt-5">
          <div>
            <label className={labelClass} htmlFor="cardholder-name">
              Cardholder name
            </label>
            <input
              id="cardholder-name"
              type="text"
              name="name"
              placeholder="John Doe"
              autoComplete="cc-name"
              className={`${inputClass} ${localErrors.name ? 'border-red-500 bg-[#fffcfc] focus:ring-red-500/10' : ''}`}
              value={cardDetails.name}
              onChange={handleCardChange}
              aria-invalid={Boolean(localErrors.name)}
              aria-describedby={localErrors.name ? 'cardholder-name-error' : undefined}
            />
            {localErrors.name && (
              <span className={errorTextClass} id="cardholder-name-error" role="alert">
                {localErrors.name}
              </span>
            )}
          </div>
          <div>
            <label className={labelClass} htmlFor="card-number">
              Card number
            </label>
            <input
              id="card-number"
              type="text"
              name="number"
              placeholder="0000 0000 0000 0000"
              inputMode="numeric"
              autoComplete="cc-number"
              className={`${inputClass} ${localErrors.number ? 'border-red-500 bg-[#fffcfc] focus:ring-red-500/10' : ''}`}
              value={cardDetails.number}
              onChange={handleCardChange}
              aria-invalid={Boolean(localErrors.number)}
              aria-describedby={localErrors.number ? 'card-number-error' : undefined}
            />
            {localErrors.number && (
              <span className={errorTextClass} id="card-number-error" role="alert">
                {localErrors.number}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4 max-[620px]:grid-cols-1">
            <div>
              <label className={labelClass} htmlFor="card-expiry">
                Expiry date
              </label>
              <input
                id="card-expiry"
                type="text"
                name="expiry"
                placeholder="MM/YY"
                inputMode="numeric"
                autoComplete="cc-exp"
                className={`${inputClass} ${localErrors.expiry ? 'border-red-500 bg-[#fffcfc] focus:ring-red-500/10' : ''}`}
                value={cardDetails.expiry}
                onChange={handleCardChange}
                aria-invalid={Boolean(localErrors.expiry)}
                aria-describedby={localErrors.expiry ? 'card-expiry-error' : undefined}
              />
              {localErrors.expiry && (
                <span className={errorTextClass} id="card-expiry-error" role="alert">
                  {localErrors.expiry}
                </span>
              )}
            </div>
            <div>
              <label className={labelClass} htmlFor="card-cvv">
                CVV
              </label>
              <input
                id="card-cvv"
                type="password"
                name="cvv"
                placeholder="***"
                inputMode="numeric"
                autoComplete="cc-csc"
                className={`${inputClass} ${localErrors.cvv ? 'border-red-500 bg-[#fffcfc] focus:ring-red-500/10' : ''}`}
                value={cardDetails.cvv}
                onChange={handleCardChange}
                aria-invalid={Boolean(localErrors.cvv)}
                aria-describedby={localErrors.cvv ? 'card-cvv-error' : undefined}
              />
              {localErrors.cvv && (
                <span className={errorTextClass} id="card-cvv-error" role="alert">
                  {localErrors.cvv}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {paymentMethod === 'QR Ph' && (
        <div className="mt-5 flex flex-col items-center gap-4 rounded-[18px] border border-cyan/15 bg-cyan/[.045] p-6">
          <img
            src="/images/qr-ph-demo.png"
            alt="QR Ph"
            className="h-auto w-full max-w-60 rounded-xl shadow-[0_10px_25px_rgba(0,0,0,.06)]"
          />
          <p className="max-w-60 text-center text-[.88rem] leading-[1.5] text-slate-600">
            Scan the code above to pay using any QR Ph-compatible app
          </p>
        </div>
      )}

      <div className="mt-5 rounded-[14px] border border-cyan/20 bg-cyan/[.07] p-4 text-ink">
        <div className="flex items-end justify-between gap-4">
          <span className="text-sm font-semibold">Payable now</span>
          <strong className="font-display text-[26px] leading-none text-cyan">
            {formatCurrency(paymentAmount)}
          </strong>
        </div>
        {remainingBalanceAfterPayment > 0 ? (
          <p className="mt-2 border-t border-cyan/15 pt-2 text-xs text-ink/60">
            Remaining balance after payment: {formatCurrency(remainingBalanceAfterPayment)}
          </p>
        ) : null}
      </div>

      {externalErrorMessage ? (
        <p
          className="mt-3 rounded-[10px] border border-red-500 bg-red-50 px-[.65rem] py-[.55rem] text-[.9rem] text-red-800"
          role="alert"
        >
          {externalErrorMessage}
        </p>
      ) : null}

      <button
        type="button"
        onClick={validateAndSubmit}
        disabled={isProcessing || paymentAmount <= 0}
        aria-busy={isProcessing}
        className="ui-button ui-button-primary mt-5 min-h-12 w-full text-sm"
      >
        {isProcessing
          ? 'Processing...'
          : checkoutMode === 'new'
            ? 'Confirm Payment'
            : 'Settle Balance'}
      </button>
    </section>
  )
}
