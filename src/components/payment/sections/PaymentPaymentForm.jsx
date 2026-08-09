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
  const fieldGroupClass = 'mt-4'
  const labelClass =
    'mb-[.45rem] block text-[.85rem] font-bold tracking-[.08em] text-[#3a5876] uppercase'
  const inputClass =
    'box-border w-full rounded-xl border border-ink/20 bg-white px-[.85rem] py-3 font-body text-[.95rem] text-[#11263d] transition focus:border-cyan focus:outline-none focus:ring-3 focus:ring-cyan/10'
  const errorTextClass = 'mt-[.35rem] block text-[.78rem] font-medium text-red-600'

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
    <div className="mt-4 rounded-[20px] border border-ink/10 bg-white/90 p-5 shadow-[0_18px_44px_rgba(22,32,51,.08)] max-[560px]:rounded-2xl max-[560px]:p-4">
      <h2 className="mb-5 font-display text-[clamp(1.35rem,2.2vw,1.8rem)] text-ink">
        Payment Details
      </h2>

      {checkoutMode === 'new' ? (
        <div className={fieldGroupClass}>
          <label className={labelClass}>Payment Type</label>
          <div className="grid grid-cols-2 gap-[.65rem] max-[860px]:grid-cols-1">
            <label className="flex items-center gap-[.55rem] rounded-xl border border-ink/20 bg-white px-3 py-[.7rem] text-[.95rem] font-semibold text-[#14314d]">
              <input
                type="radio"
                name="paymentType"
                value="full"
                checked={paymentOption === 'full'}
                onChange={(event) => setPaymentOption(event.target.value)}
              />
              Full Payment
            </label>
            <label className="flex items-center gap-[.55rem] rounded-xl border border-ink/20 bg-white px-3 py-[.7rem] text-[.95rem] font-semibold text-[#14314d]">
              <input
                type="radio"
                name="paymentType"
                value="downpayment"
                checked={paymentOption === 'downpayment'}
                onChange={(event) => setPaymentOption(event.target.value)}
              />
              Downpayment (50%)
            </label>
          </div>
        </div>
      ) : (
        <div className={fieldGroupClass}>
          <label className={labelClass}>Payment Type</label>
          <p className="text-ink-soft">Balance Payment (Remaining amount only)</p>
        </div>
      )}

      <div className={fieldGroupClass}>
        <label className={labelClass} htmlFor="payment-method">
          Payment Method
        </label>
        <select
          id="payment-method"
          className="box-border w-full rounded-xl border border-ink/20 bg-white px-[.8rem] py-[.68rem] font-body text-[#11263d] focus:border-cyan focus:outline-none focus:ring-4 focus:ring-cyan/15"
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
        <div className="mt-5 flex flex-col gap-[.85rem] border-t border-dashed border-ink/15 pt-5">
          <div>
            <label className={labelClass}>Cardholder Name</label>
            <input
              type="text"
              name="name"
              placeholder="John Doe"
              className={`${inputClass} ${localErrors.name ? 'border-red-500 bg-[#fffcfc] focus:ring-red-500/10' : ''}`}
              value={cardDetails.name}
              onChange={handleCardChange}
            />
            {localErrors.name && <span className={errorTextClass}>{localErrors.name}</span>}
          </div>
          <div>
            <label className={labelClass}>Card Number</label>
            <input
              type="text"
              name="number"
              placeholder="0000 0000 0000 0000"
              className={`${inputClass} ${localErrors.number ? 'border-red-500 bg-[#fffcfc] focus:ring-red-500/10' : ''}`}
              value={cardDetails.number}
              onChange={handleCardChange}
            />
            {localErrors.number && <span className={errorTextClass}>{localErrors.number}</span>}
          </div>
          <div className="grid grid-cols-2 gap-[.85rem] max-[860px]:grid-cols-1">
            <div>
              <label className={labelClass}>Expiry Date</label>
              <input
                type="text"
                name="expiry"
                placeholder="MM/YY"
                className={`${inputClass} ${localErrors.expiry ? 'border-red-500 bg-[#fffcfc] focus:ring-red-500/10' : ''}`}
                value={cardDetails.expiry}
                onChange={handleCardChange}
              />
              {localErrors.expiry && <span className={errorTextClass}>{localErrors.expiry}</span>}
            </div>
            <div>
              <label className={labelClass}>CVV</label>
              <input
                type="password"
                name="cvv"
                placeholder="***"
                className={`${inputClass} ${localErrors.cvv ? 'border-red-500 bg-[#fffcfc] focus:ring-red-500/10' : ''}`}
                value={cardDetails.cvv}
                onChange={handleCardChange}
              />
              {localErrors.cvv && <span className={errorTextClass}>{localErrors.cvv}</span>}
            </div>
          </div>
        </div>
      )}

      {paymentMethod === 'QR Ph' && (
        <div className="mt-5 flex flex-col items-center gap-4 rounded-[18px] border border-ink/10 bg-white p-6">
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

      <div className="mt-4 rounded-[14px] border border-cyan/25 bg-cyan/10 px-[.85rem] py-[.7rem] text-[#123451] [&_p]:my-1">
        <p>
          <strong>Payable Now:</strong> {formatCurrency(paymentAmount)}
        </p>
        <p>
          <strong>Outstanding After Payment:</strong> {formatCurrency(remainingBalanceAfterPayment)}
        </p>
      </div>

      {externalErrorMessage ? (
        <p className="mt-3 rounded-[10px] border border-red-500 bg-red-50 px-[.65rem] py-[.55rem] text-[.9rem] text-red-800">
          {externalErrorMessage}
        </p>
      ) : null}

      <button
        type="button"
        onClick={validateAndSubmit}
        disabled={isProcessing || paymentAmount <= 0}
        className="mt-4 cursor-pointer rounded-xl border border-transparent bg-[#11263d] px-[1.1rem] py-[.82rem] font-body font-bold text-white transition-all hover:-translate-y-px hover:shadow-[0_12px_24px_rgba(17,38,61,.3)] disabled:cursor-not-allowed disabled:opacity-55 disabled:transform-none disabled:shadow-none"
      >
        {isProcessing
          ? 'Processing...'
          : checkoutMode === 'new'
            ? 'Confirm Payment'
            : 'Settle Balance'}
      </button>
    </div>
  )
}
